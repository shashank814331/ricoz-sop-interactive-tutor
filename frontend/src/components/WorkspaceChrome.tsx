'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Search,
  ChevronDown,
  Bell,
  X,
  ArrowRight,
  MessageSquarePlus,
  ExternalLink,
  BookOpen,
  Briefcase,
  HelpCircle,
  FileText,
  Layers,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useCmsState } from '@/lib/cmsClient';
import { DEFAULT_SOP_DOCUMENTS } from '@/lib/defaultSopCorpus';
import type { CmsMutation, CmsState } from '@/lib/cmsStore';

export type WorkspaceTabId = 'tutor' | 'stepper' | 'knowledge' | 'compliance' | 'admin' | 'pitch';

export const WEBSITE_PAGE_LINKS = [
  { href: '/', label: 'Home & App' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services & Pricing' },
  { href: '/blog', label: 'Blog & Insights' },
  { href: '/careers', label: 'Careers & Hiring' },
  { href: '/clients', label: 'Clients & Partners' },
  { href: '/testimonials', label: 'Testimonials' },
  { href: '/faqs', label: 'FAQs' },
  { href: '/contact', label: 'Contact Us' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' }
] as const;

export function AnnouncementStrip({
  brandName,
  onPrimaryAction
}: {
  brandName: string;
  onPrimaryAction?: () => void;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      className="border-b px-4 sm:px-6 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
      style={{ background: 'var(--card-subtle)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="h-5 w-5 rounded-md flex items-center justify-center shrink-0 text-[10px] font-bold"
          style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
        >
          ★
        </span>
        <span className="truncate">
          <strong style={{ color: 'var(--ink)' }}>{brandName}:</strong> Verified SOP RAG Engine, Policy Conflict Shield, Jobs Console &amp; 10-Page Admin CMS live 24/7.
        </span>
        <Link
          href="/services"
          className="font-semibold inline-flex items-center gap-1 shrink-0 hover:underline"
          style={{ color: 'var(--accent)' }}
        >
          <span>Learn more</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="px-2.5 py-1 rounded-full border text-[11px] font-medium cursor-pointer hover:opacity-80"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
        >
          Dismiss
        </button>
        {onPrimaryAction ? (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            Start Free
          </button>
        ) : (
          <Link
            href="/"
            className="px-3 py-1 rounded-full text-[11px] font-semibold"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            Open App
          </Link>
        )}
      </div>
    </div>
  );
}

export function ExploreWorkspaceMenu({
  onSelectTab
}: {
  onSelectTab?: (tab: WorkspaceTabId) => void;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const appModules: Array<{ id: WorkspaceTabId; label: string; desc: string }> = [
    { id: 'tutor', label: 'AI SOP Tutor Chat', desc: 'Cited operational answers' },
    { id: 'stepper', label: 'Interactive Stepper', desc: 'Prerequisite execution tracking' },
    { id: 'knowledge', label: 'SOP Knowledge Base', desc: 'Unified Notion/Drive/Confluence docs' },
    { id: 'compliance', label: 'Compliance Shield', desc: 'Version conflict & SecOps monitor' },
    { id: 'admin', label: 'Admin & Jobs Console', desc: 'CMS, Hiring, Broadcasts & RBAC' },
    { id: 'pitch', label: 'Investor Pitch Deck', desc: '9-slide interactive SaaS deck' }
  ];

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className="px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
        style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
      >
        <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
        <span>Explore Workspace</span>
        <ChevronDown className="h-3.5 w-3.5" style={{ color: 'var(--ink-3)' }} />
      </button>

      {open && (
        <div
          className="absolute left-0 mt-2 w-[340px] sm:w-[460px] rounded-2xl border p-4 shadow-xl z-50 grid grid-cols-1 sm:grid-cols-2 gap-4"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', boxShadow: 'var(--shadow)' }}
        >
          <div>
            <div className="text-[10px] font-mono-code uppercase font-semibold mb-2 px-2" style={{ color: 'var(--ink-3)' }}>
              AI &amp; Admin Workspace
            </div>
            <div className="space-y-1">
              {appModules.map(mod =>
                onSelectTab ? (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(mod.id);
                      setOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl hover:opacity-85 transition-colors cursor-pointer block"
                    style={{ background: 'var(--card)' }}
                  >
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>{mod.label}</div>
                    <div className="text-[10px]" style={{ color: 'var(--ink-3)' }}>{mod.desc}</div>
                  </button>
                ) : (
                  <Link
                    key={mod.id}
                    href={`/?tab=${mod.id}`}
                    onClick={() => setOpen(false)}
                    className="px-2.5 py-1.5 rounded-xl hover:opacity-85 transition-colors block"
                    style={{ background: 'var(--card)' }}
                  >
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>{mod.label}</div>
                    <div className="text-[10px]" style={{ color: 'var(--ink-3)' }}>{mod.desc}</div>
                  </Link>
                )
              )}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-mono-code uppercase font-semibold mb-2 px-2" style={{ color: 'var(--ink-3)' }}>
              10 Dynamic CMS Pages
            </div>
            <div className="space-y-0.5">
              {WEBSITE_PAGE_LINKS.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center justify-between hover:opacity-80"
                  style={{ color: 'var(--ink)' }}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-3 w-3" style={{ color: 'var(--ink-3)' }} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  kind: 'Page' | 'SOP' | 'Role' | 'Blog' | 'Service' | 'FAQ';
  href?: string;
  tab?: WorkspaceTabId;
}

export function GlobalQuickSearch({
  cms,
  onSelectTab,
  extraSops = []
}: {
  cms: CmsState;
  onSelectTab?: (tab: WorkspaceTabId) => void;
  extraSops?: Array<{ id: string; title: string; department: string; version: string }>;
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement?.tagName || '').toUpperCase())
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setFocused(false);
        inputRef.current?.blur();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const allHits = useMemo<SearchHit[]>(() => {
    const sops = extraSops.length > 0 ? extraSops : DEFAULT_SOP_DOCUMENTS;
    return [
      ...WEBSITE_PAGE_LINKS.map(p => ({
        id: `pg_${p.href}`,
        title: p.label,
        subtitle: `Public CMS Page (${p.href})`,
        kind: 'Page' as const,
        href: p.href
      })),
      ...sops.map(d => ({
        id: `sop_${d.id}`,
        title: d.title,
        subtitle: `${d.department} · v${d.version}`,
        kind: 'SOP' as const,
        tab: 'knowledge' as const,
        href: '/?tab=knowledge'
      })),
      ...cms.careers.map(c => ({
        id: `car_${c.id}`,
        title: c.title,
        subtitle: `${c.department} · ${c.location}`,
        kind: 'Role' as const,
        href: '/careers'
      })),
      ...cms.blogs.map(b => ({
        id: `blg_${b.id}`,
        title: b.title,
        subtitle: `${b.category} · ${b.publishedAt}`,
        kind: 'Blog' as const,
        href: '/blog'
      })),
      ...cms.services.map(s => ({
        id: `srv_${s.id}`,
        title: s.name,
        subtitle: `${s.price} · ${s.billingCycle}`,
        kind: 'Service' as const,
        href: '/services'
      })),
      ...cms.faqs.map(f => ({
        id: `faq_${f.id}`,
        title: f.question,
        subtitle: `FAQ · ${f.category}`,
        kind: 'FAQ' as const,
        href: '/faqs'
      }))
    ];
  }, [cms, extraSops]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allHits.slice(0, 6);
    return allHits
      .filter(h => h.title.toLowerCase().includes(q) || h.subtitle.toLowerCase().includes(q))
      .slice(0, 8);
  }, [allHits, query]);

  return (
    <div ref={wrapRef} className="relative flex-1 min-w-[200px] max-w-md">
      <div
        className="flex items-center gap-2 rounded-full border px-3 py-1.5"
        style={{ background: 'var(--card-subtle)', borderColor: focused ? 'var(--accent)' : 'var(--line)' }}
      >
        <Search className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ink-3)' }} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setFocused(true)}
          onChange={e => {
            setQuery(e.target.value);
            setFocused(true);
          }}
          placeholder="Search (/) for SOPs, pages, roles, FAQs..."
          aria-label="Global workspace search"
          className="w-full bg-transparent text-xs focus:outline-none"
          style={{ color: 'var(--ink)' }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="p-0.5 rounded-full cursor-pointer"
            style={{ color: 'var(--ink-3)' }}
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {focused && (
        <div
          className="absolute left-0 right-0 mt-1.5 rounded-2xl border p-2 shadow-xl z-50 max-h-80 overflow-y-auto space-y-1"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', boxShadow: 'var(--shadow)' }}
        >
          {filtered.length === 0 ? (
            <div className="text-xs px-3 py-4 text-center" style={{ color: 'var(--ink-3)' }}>
              No matching pages, SOPs, or roles found.
            </div>
          ) : (
            filtered.map(hit =>
              hit.tab && onSelectTab ? (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(hit.tab as WorkspaceTabId);
                    setFocused(false);
                    setQuery('');
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 hover:opacity-85 cursor-pointer"
                  style={{ background: 'var(--card)' }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate" style={{ color: 'var(--ink)' }}>{hit.title}</div>
                    <div className="text-[10px] truncate" style={{ color: 'var(--ink-3)' }}>{hit.subtitle}</div>
                  </div>
                  <span
                    className="text-[10px] font-mono-code px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                  >
                    {hit.kind}
                  </span>
                </button>
              ) : (
                <Link
                  key={hit.id}
                  href={hit.href || '/'}
                  onClick={() => {
                    setFocused(false);
                    setQuery('');
                  }}
                  className="px-3 py-2 rounded-xl flex items-center justify-between gap-2 hover:opacity-85"
                  style={{ background: 'var(--card)' }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate" style={{ color: 'var(--ink)' }}>{hit.title}</div>
                    <div className="text-[10px] truncate" style={{ color: 'var(--ink-3)' }}>{hit.subtitle}</div>
                  </div>
                  <span
                    className="text-[10px] font-mono-code px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                  >
                    {hit.kind}
                  </span>
                </Link>
              )
            )
          )}
        </div>
      )}
    </div>
  );
}

export function AlertsBellButton({ cms }: { cms: CmsState }) {
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnClick = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnClick);
    return () => document.removeEventListener('mousedown', closeOnClick);
  }, []);

  const broadcasts = cms.broadcasts || [];
  const totalCount = broadcasts.length + cms.enquiries.filter(e => e.status === 'new').length + cms.applications.filter(a => a.status === 'received').length;

  return (
    <div ref={popRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-label="Notifications and Broadcasts"
        className="p-2 rounded-full border relative cursor-pointer transition-colors"
        style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
        title="Live Alerts & Admin Broadcasts"
      >
        <Bell className="h-3.5 w-3.5" />
        {totalCount > 0 && (
          <span
            className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full text-[9px] font-bold flex items-center justify-center"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            {totalCount > 9 ? '9+' : totalCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-80 rounded-2xl border p-4 shadow-xl z-50 space-y-3"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', boxShadow: 'var(--shadow)' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold" style={{ color: 'var(--ink)' }}>Stay Ahead With Live Alerts</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close alerts" className="cursor-pointer">
              <X className="h-3.5 w-3.5" style={{ color: 'var(--ink-3)' }} />
            </button>
          </div>
          <div className="p-3 rounded-xl space-y-1.5 text-[11px]" style={{ background: 'var(--card)', color: 'var(--ink-2)' }}>
            <div className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} /><span>Policy conflict &amp; security guard alerts</span></div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ok)' }} /><span>{cms.applications.length} job applications · {cms.enquiries.length} inquiries</span></div>
            <div className="flex items-center gap-2"><AlertTriangle className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--warn)' }} /><span>{broadcasts.length} Admin broadcasts published</span></div>
          </div>
          {broadcasts.slice(0, 3).map(bc => (
            <div key={bc.id} className="p-2.5 rounded-xl border text-xs space-y-0.5" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <div className="font-semibold" style={{ color: 'var(--ink)' }}>{bc.title}</div>
              <div className="text-[11px] line-clamp-2" style={{ color: 'var(--ink-2)' }}>{bc.message}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EnterpriseFooter({
  onSelectTab
}: {
  onSelectTab?: (tab: WorkspaceTabId) => void;
}) {
  const { cms, mutateCms } = useCmsState();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [fbForm, setFbForm] = useState({ name: '', email: '', subject: 'Platform UI/UX Feedback', message: '' });
  const [fbSaved, setFbSaved] = useState(false);

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    await mutateCms({
      action: 'submit_contact',
      data: {
        name: fbForm.name,
        email: fbForm.email,
        company: 'Platform User Feedback',
        subject: fbForm.subject,
        message: fbForm.message
      }
    } as CmsMutation);
    setFbSaved(true);
    setFbForm({ name: '', email: '', subject: 'Platform UI/UX Feedback', message: '' });
    setTimeout(() => {
      setFbSaved(false);
      setFeedbackOpen(false);
    }, 1800);
  };

  return (
    <footer
      className="border-t px-4 sm:px-6 py-10 text-xs transition-colors"
      style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="space-y-2.5 lg:col-span-1">
          <div className="font-editorial font-bold text-base" style={{ color: 'var(--ink)' }}>
            {cms.siteSettings.brandName}
          </div>
          <p className="leading-relaxed text-[11px]">{cms.siteSettings.heroSubtitle}</p>
          <p className="font-mono-code text-[10px]" style={{ color: 'var(--ink-3)' }}>
            {cms.siteSettings.companyName}
          </p>
        </div>

        <div className="space-y-2">
          <div className="font-semibold" style={{ color: 'var(--ink)' }}>Workspace</div>
          <div className="flex flex-col gap-1.5 text-[11px]">
            {[
              { id: 'tutor' as const, label: 'AI SOP Tutor', icon: Sparkles },
              { id: 'stepper' as const, label: 'Interactive Stepper', icon: Layers },
              { id: 'knowledge' as const, label: 'Knowledge Base', icon: BookOpen },
              { id: 'compliance' as const, label: 'Compliance Monitor', icon: ShieldCheck },
              { id: 'admin' as const, label: 'Admin & Jobs Console', icon: Lock }
            ].map(item =>
              onSelectTab ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="text-left hover:underline cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>{item.label}</span>
                </button>
              ) : (
                <Link key={item.id} href={`/?tab=${item.id}`} className="hover:underline">
                  {item.label}
                </Link>
              )
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold" style={{ color: 'var(--ink)' }}>Company</div>
          <div className="flex flex-col gap-1.5 text-[11px]">
            <Link href="/about" className="hover:underline">About Us</Link>
            <Link href="/services" className="hover:underline">Services &amp; B2B Pricing</Link>
            <Link href="/clients" className="hover:underline">Clients &amp; Partners</Link>
            <Link href="/careers" className="hover:underline">Careers &amp; Co-Founders</Link>
            <Link href="/contact" className="hover:underline">Contact Us</Link>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold" style={{ color: 'var(--ink)' }}>Resources</div>
          <div className="flex flex-col gap-1.5 text-[11px]">
            <Link href="/blog" className="hover:underline inline-flex items-center gap-1"><FileText className="h-3 w-3" /><span>Blog &amp; Insights</span></Link>
            <Link href="/testimonials" className="hover:underline">Testimonials</Link>
            <Link href="/faqs" className="hover:underline inline-flex items-center gap-1"><HelpCircle className="h-3 w-3" /><span>FAQs</span></Link>
            <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:underline">Terms of Service</Link>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold" style={{ color: 'var(--ink)' }}>Connect &amp; Support</div>
          <div className="flex flex-col gap-1.5 text-[11px]">
            <span className="font-mono-code text-[10px]" style={{ color: 'var(--ink-3)' }}>{cms.siteSettings.supportEmail}</span>
            <span className="text-[10px] leading-snug" style={{ color: 'var(--ink-3)' }}>{cms.siteSettings.officeAddress}</span>
            <Link href="/careers" className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--accent)' }}>
              <Briefcase className="h-3 w-3" />
              <span>Public Job Board ({cms.careers.filter(r => r.isOpen).length})</span>
            </Link>
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="mt-1 px-3 py-1.5 rounded-xl border text-[11px] font-medium inline-flex items-center gap-1.5 w-fit cursor-pointer"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            >
              <MessageSquarePlus className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span>Feedback</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className="max-w-7xl mx-auto mt-8 pt-5 border-t flex flex-wrap items-center justify-between gap-3 text-[11px]"
        style={{ borderColor: 'var(--line)', color: 'var(--ink-3)' }}
      >
        <span>© {new Date().getFullYear()} {cms.siteSettings.brandName} · {cms.siteSettings.companyName}. All rights reserved.</span>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link href="/terms" className="hover:underline">Terms of Service</Link>
        </div>
      </div>

      {feedbackOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
          style={{ background: 'rgba(6, 20, 16, 0.5)' }}
          onClick={() => setFeedbackOpen(false)}
        >
          <form
            onSubmit={handleFeedback}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border p-6 space-y-3 shadow-2xl"
            style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>Send Platform Feedback</h3>
              <button type="button" onClick={() => setFeedbackOpen(false)} className="cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            {fbSaved ? (
              <div className="p-3 rounded-xl text-xs" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                Feedback logged into Admin Console Inbox! Thank you.
              </div>
            ) : (
              <>
                <input
                  type="text"
                  required
                  minLength={2}
                  placeholder="Your Name *"
                  value={fbForm.name}
                  onChange={e => setFbForm({ ...fbForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email *"
                  value={fbForm.email}
                  onChange={e => setFbForm({ ...fbForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  placeholder="Share UI/UX feedback, bug reports, or feature requests..."
                  value={fbForm.message}
                  onChange={e => setFbForm({ ...fbForm, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  Submit Feedback to Admin Inbox
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </footer>
  );
}
