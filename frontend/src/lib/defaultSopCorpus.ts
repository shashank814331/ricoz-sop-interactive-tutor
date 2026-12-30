export interface StoredSOPDocument {
  id: string;
  sourcePlatform: 'notion' | 'google_drive' | 'confluence' | 'custom_upload';
  title: string;
  sourceUrl: string;
  category: string;
  department: string;
  version: string;
  effectiveDate: string;
  author: string;
  tags: string[];
  content: string;
  status?: 'active' | 'deprecated' | 'in_review';
  chunksCount?: number;
  lastSyncedAt?: string;
  createdByUserId?: string;
  createdAt: string;
}

export const CUSTOM_DOCS_STORAGE_KEY = 'verisop_custom_docs_v1';

/**
 * Canonical enterprise SOP corpus shared between server API routes and
 * static edge deployments so Tutor Chat, Stepper, and Knowledge Base
 * never boot empty on Cloudflare Pages.
 */
export const DEFAULT_SOP_DOCUMENTS: StoredSOPDocument[] = [
  {
    id: 'doc_tech_stack_001',
    sourcePlatform: 'notion',
    title: 'RicoZ Tech Stack & Engineering Standards SOP',
    sourceUrl: 'https://notion.so/ricoz/tech-stack-sop-v2',
    category: 'Engineering Standards',
    department: 'Technology',
    version: '2.0',
    effectiveDate: '2026-10-01',
    author: 'Technology Operations',
    tags: ['Engineering Standards', 'Technology', 'notion'],
    status: 'active',
    chunksCount: 5,
    lastSyncedAt: '2026-10-01T00:00:00Z',
    createdAt: '2026-10-01T00:00:00Z',
    content: `Standard Operating Procedure: Full-Stack Web Development Architecture
1. Mandatory Technology Stack: All new full stack web development projects must use Next.js for frontend, Node.js + Express.js for backend, and MongoDB for database management.
2. Architecture Cleanliness: Build reusable modular components, maintain consistent formatting with ESLint/Prettier, and implement clean layered architecture.
3. Security & Validation: Implement proper authentication, role-based authorization, input validation on every endpoint, and robust error handling.
4. Git Collaboration: Use Git and GitHub with descriptive branch names (feat/ or fix/) and peer pull-request reviews.
5. Independent Progress Milestone: Interns and engineers must achieve at least 45% independent development progress before requesting group teammate allocation.`
  },
  {
    id: 'doc_leave_pto_005',
    sourcePlatform: 'google_drive',
    title: 'Leave, PTO & Emergency Absence SOP',
    sourceUrl: 'https://drive.google.com/file/d/1LeavePolicyRicoZ2026/view',
    category: 'Human Resources',
    department: 'People & HR',
    version: '2.1',
    effectiveDate: '2026-09-01',
    author: 'People & Culture',
    tags: ['Human Resources', 'People & HR', 'google_drive'],
    status: 'active',
    chunksCount: 5,
    lastSyncedAt: '2026-09-01T00:00:00Z',
    createdAt: '2026-09-01T00:00:00Z',
    content: `HR SOP: Leave Application, PTO, and Emergency Absences
1. Leave Balance Verification: Check your accrued leave balance in the portal under My Time -> Leave & Time Off before submitting.
2. Notice Period Requirement: Submit standard planned annual leave requests at least 5 business days in advance for manager approval.
3. Emergency & Sick Leave Notification: For unexpected medical or emergency absences, notify your department lead in First Chat within 2 hours of shift start.
4. Formal Portal Submission: Fill out the leave type, dates, and designated peer handover contact in the portal submission form.
5. Executive Approval for Extended Leave: Continuous leave exceeding 10 business days requires secondary approval from HR Operations.`
  },
  {
    id: 'doc_reimbursement_006',
    sourcePlatform: 'notion',
    title: 'Finance & Expense Reimbursement SOP',
    sourceUrl: 'https://notion.so/ricoz/finance-reimbursement-sop',
    category: 'Finance & Operations',
    department: 'Finance',
    version: '1.4',
    effectiveDate: '2026-10-01',
    author: 'Finance Department',
    tags: ['Finance & Operations', 'Finance', 'notion'],
    status: 'active',
    chunksCount: 5,
    lastSyncedAt: '2026-10-01T00:00:00Z',
    createdAt: '2026-10-01T00:00:00Z',
    content: `Finance Standard Operating Procedure: Business Expense Reimbursement
1. Pre-Approval Verification: Any project or operational purchase exceeding 2,500 INR requires documented pre-approval from the Department Lead.
2. Valid GST Invoices: Ensure the tax invoice explicitly mentions FIRSTRICOZ PRIVATE LIMITED with date and line-item details.
3. Portal Expense Claim: Navigate to the Finance/Payments section, select the expense category, enter exact amounts, and attach PDF receipts.
4. Submission Deadline: All reimbursement claims must be submitted within 30 days of the transaction date.
5. Manager & Finance Audit: The department manager verifies project relevance, after which Finance processes disbursement within 7 business days.`
  },
  {
    id: 'doc_customer_refund_007',
    sourcePlatform: 'confluence',
    title: 'Customer Refund & Service Cancellation SOP',
    sourceUrl: 'https://confluence.ricoz.in/wiki/spaces/OPS/pages/customer-refunds',
    category: 'Customer Operations',
    department: 'Operations',
    version: '2.0',
    effectiveDate: '2026-09-15',
    author: 'Operations Team',
    tags: ['Customer Operations', 'Operations', 'confluence'],
    status: 'active',
    chunksCount: 5,
    lastSyncedAt: '2026-09-15T00:00:00Z',
    createdAt: '2026-09-15T00:00:00Z',
    content: `Operations SOP: Customer Refund and Dispute Escalation
1. Eligibility Assessment: Check if the refund request falls within the 14-day service trial window or satisfies SLA outage breach criteria.
2. Account Audit: Verify user account status, payment gateway transaction ID, and active project deliverables in the admin dashboard.
3. Exception Flagging: If the customer requests a refund outside the 14-day window due to technical failure, document the incident ticket ID.
4. Approval Tier Routing: Refunds under 5,000 INR require Operations Lead sign-off; amounts above 5,000 INR escalate to the Executive Sponsor.
5. Payment Gateway Dispatch: Once approved, trigger the refund dispatch via Razorpay/Stripe dashboard and send the confirmation receipt to the client within 24 hours.`
  },
  {
    id: 'doc_technical_incident_008',
    sourcePlatform: 'confluence',
    title: 'P1 Production Incident & Bug Escalation SOP',
    sourceUrl: 'https://confluence.ricoz.in/wiki/spaces/TECH/pages/incident-response',
    category: 'Engineering & DevOps',
    department: 'Technology',
    version: '3.0',
    effectiveDate: '2026-10-15',
    author: 'SRE & Platform Team',
    tags: ['Engineering & DevOps', 'Technology', 'confluence'],
    status: 'active',
    chunksCount: 5,
    lastSyncedAt: '2026-10-15T00:00:00Z',
    createdAt: '2026-10-15T00:00:00Z',
    content: `Engineering SOP: Production Outage and Bug Escalation Response
1. Severity Assessment: Classify severity within 5 minutes: P1 Critical (total service outage), P2 High (major degradation), or P3 Normal.
2. War Room Activation: For P1/P2 incidents, immediately create a dedicated Slack war room channel (#incident-YYYYMMDD) and summon on-call engineers.
3. Mitigation & Rollback First: Prioritize customer uptime over root-cause investigation: trigger automated container rollback or DNS failover immediately.
4. Stakeholder Communication: Send hourly status updates to internal leadership and update the public status page within 15 minutes of confirmation.
5. Post-Mortem & Remediation: Publish a comprehensive Blameless Post-Mortem within 48 hours with prevention action items logged in Jira.`
  },
  {
    id: 'doc_onboarding_009',
    sourcePlatform: 'google_drive',
    title: 'New Employee 7-Day Technical Onboarding SOP',
    sourceUrl: 'https://drive.google.com/file/d/1OnboardingGuide2026/view',
    category: 'People & Culture',
    department: 'People & HR',
    version: '1.5',
    effectiveDate: '2026-09-01',
    author: 'People & HR Operations',
    tags: ['People & Culture', 'People & HR', 'google_drive'],
    status: 'active',
    chunksCount: 5,
    lastSyncedAt: '2026-09-01T00:00:00Z',
    createdAt: '2026-09-01T00:00:00Z',
    content: `Onboarding SOP: 7-Day Technical Onboarding Journey
1. Day 1 System & Workspace Setup: Complete company email setup, join First Chat, configure 2FA, and verify RicoZ dashboard access.
2. Day 2 Development Environment: Clone assigned project repositories, install standardized Next.js/Node.js tooling, and verify local build passes.
3. Day 3 Architecture & Standards Review: Review the 30-Day Master Playbook, Git branch naming rules, and RACI matrices with your mentor.
4. Day 4 First PR Submission: Claim an introductory good-first-issue, open a descriptive pull request, and complete peer code review.
5. Day 5–7 Operational Independence: Achieve check-in compliance, participate in daily standups, and progress toward the 45% independent milestone.`
  }
];

export function readCustomSopDocs(): StoredSOPDocument[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_DOCS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredSOPDocument[]) : [];
  } catch {
    return [];
  }
}

export function persistCustomSopDoc(doc: StoredSOPDocument): StoredSOPDocument[] {
  const existing = readCustomSopDocs().filter(item => item.id !== doc.id);
  const next = [doc, ...existing];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_DOCS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  return next;
}

export function removeCustomSopDoc(docId: string): StoredSOPDocument[] {
  const next = readCustomSopDocs().filter(item => item.id !== docId);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_DOCS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  return next;
}

export function mergeSopDocuments<T extends { id: string }>(baseDocs: T[], customDocs: T[]): T[] {
  const seen = new Set<string>();
  const merged: T[] = [];
  for (const item of [...customDocs, ...baseDocs]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function createLocalCustomSopDocument(input: {
  title: string;
  content: string;
  category: string;
  department: string;
  version: string;
  sourcePlatform: 'notion' | 'google_drive' | 'confluence' | 'custom_upload';
  sourceUrl: string;
  authorName?: string;
  createdByUserId?: string;
  sanitize: (value: string) => string;
  countChunks: (content: string) => number;
}): { error?: string; document?: StoredSOPDocument } {
  const cleanTitle = input.sanitize(input.title);
  const cleanContent = input.sanitize(input.content);
  const cleanCategory = input.sanitize(input.category || 'Engineering');
  const cleanDepartment = input.sanitize(input.department || 'Technology');
  const cleanVersion = input.sanitize(input.version || '1.0');
  const cleanUrl = input.sanitize(input.sourceUrl || 'https://internal.ricoz.in/docs/custom-sop');

  if (cleanTitle.length < 3) {
    return { error: 'Document title must be at least 3 characters.' };
  }
  if (cleanContent.length < 20) {
    return { error: 'Document must contain at least 20 characters of operational procedure text.' };
  }

  const nowIso = new Date().toISOString();
  const parsedChunks = input.countChunks(cleanContent);
  return {
    document: {
      id: `doc_custom_${Date.now()}`,
      sourcePlatform: input.sourcePlatform,
      title: cleanTitle,
      sourceUrl: /^https?:\/\//i.test(cleanUrl) ? cleanUrl : 'https://internal.ricoz.in/docs/custom-sop',
      category: cleanCategory,
      department: cleanDepartment,
      version: cleanVersion,
      effectiveDate: nowIso.split('T')[0],
      author: `${input.authorName || 'Team Member'} (${cleanDepartment})`,
      tags: [cleanCategory, cleanDepartment, input.sourcePlatform],
      status: 'active',
      chunksCount: parsedChunks > 0 ? parsedChunks : Math.max(1, cleanContent.split('\n').filter(Boolean).length),
      lastSyncedAt: nowIso,
      createdByUserId: input.createdByUserId,
      createdAt: nowIso,
      content: cleanContent
    }
  };
}
