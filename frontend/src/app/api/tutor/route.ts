export const dynamic = 'force-static';
import { NextResponse } from 'next/server';
import {
  TutorQuerySchema,
  sanitizeInput,
  screenPromptInjection,
  checkRateLimit,
  redactSecrets
} from '@/lib/securityGuard';
import { dataStore, StoredSOPDocument, UserAppSettings } from '@/lib/dataStore';
import { verifyToken } from '@/lib/auth';
import {
  extractStepsFromContent,
  rankSopDocuments,
  evaluateHybridRagQuery,
  RagStep,
  RagExternalResult
} from '@/lib/ragEngine';

// External Real LLM Invocation Handler when custom API key is present
async function invokeExternalLLM(
  settings: UserAppSettings,
  userQuery: string,
  topDoc: StoredSOPDocument
): Promise<{ answer: string; steps: RagStep[] } | null> {
  if (!settings.apiKey || settings.llmProvider === 'local-rag') {
    return null;
  }

  try {
    if (settings.llmProvider === 'gemini-1.5') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${settings.apiKey}`;
      const systemInstruction = `You are the RicoZ Enterprise SOP Interactive Tutor. Answer strictly based on the following authorized procedure document.
Document Title: ${topDoc.title} (v${topDoc.version})
Document Content:
${topDoc.content}

Format your reply cleanly with an introductory operational note, then numbered steps:
1. First step description
2. Second step description
Include no speculative instructions outside this document.`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemInstruction}\n\nEmployee Query: ${userQuery}` }] }],
          generationConfig: { temperature: settings.temperature || 0.2, maxOutputTokens: 1000 }
        })
      });

      if (res.ok) {
        const json = await res.json();
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return { answer: text, steps: extractStepsFromContent(text) };
        }
      }
    } else if (settings.llmProvider === 'openai-gpt4o') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.modelName || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are the RicoZ Enterprise SOP Interactive Tutor. Answer strictly based on the authorized procedure:\nTitle: ${topDoc.title}\nContent:\n${topDoc.content}`
            },
            { role: 'user', content: userQuery }
          ],
          temperature: settings.temperature || 0.2
        })
      });

      if (res.ok) {
        const json = await res.json();
        const text = json.choices?.[0]?.message?.content;
        if (text) {
          return { answer: text, steps: extractStepsFromContent(text) };
        }
      }
    }
  } catch (err) {
    console.warn('External LLM invocation error, falling back to local hybrid RAG:', err);
  }

  return null;
}

export async function POST(request: Request) {
  try {
    // 0. Extract Session & Settings
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    const session = token ? verifyToken(token) : null;
    const userSettings = dataStore.getSettings(session?.id);

    // 1. Rate Limiting Check
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateLimit = checkRateLimit(ip, 60, 60000); // 60 requests per minute
    if (!rateLimit.allowed) {
      return NextResponse.json({
        success: false,
        error: 'Too many queries. Rate limit exceeded for this session.',
        code: 'RATE_LIMIT_EXCEEDED'
      }, { status: 429 });
    }

    // 2. Parse & Validate Payload
    const rawBody = await request.json();
    const validationResult = TutorQuerySchema.safeParse(rawBody);

    if (!validationResult.success) {
      return NextResponse.json({
        success: false,
        error: 'Invalid question format.',
        details: validationResult.error.issues,
        code: 'VALIDATION_ERROR'
      }, { status: 400 });
    }

    const { question, sessionId } = validationResult.data;

    // 3. Sanitize and Screen Prompt for Injection Attempts before external calls
    const sanitizedQuestion = sanitizeInput(question);
    const screenResult = screenPromptInjection(sanitizedQuestion);

    if (!screenResult.isSafe) {
      return NextResponse.json({
        success: false,
        error: 'Query rejected by Enterprise Cybersecurity Guard: Detected prompt injection or policy breach pattern.',
        code: 'SECURITY_VIOLATION',
        details: { threat: screenResult.threatDetected }
      }, { status: 403 });
    }

    // 4. Retrieve All Live Organizational Documents & Check Optional External LLM
    const allDocuments = dataStore.getAllDocuments();
    let externalResult: RagExternalResult | null = null;
    if (
      allDocuments.length > 0 &&
      userSettings &&
      userSettings.apiKey &&
      userSettings.llmProvider !== 'local-rag'
    ) {
      const topDoc = rankSopDocuments(sanitizedQuestion, allDocuments)[0].doc;
      const llmOutput = await invokeExternalLLM(userSettings, sanitizedQuestion, topDoc);
      if (llmOutput && llmOutput.steps.length > 0) {
        externalResult = { ...llmOutput, provider: userSettings.llmProvider };
      }
    }

    // 5. Execute Shared Deterministic Hybrid RAG Engine (with secret redaction)
    const ragResult = evaluateHybridRagQuery({
      question,
      documents: allDocuments,
      guard: { sanitizeInput, screenPromptInjection, redactSecrets },
      sessionId,
      externalResult
    });

    return NextResponse.json(ragResult.payload, { status: ragResult.status });

  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg, code: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}

