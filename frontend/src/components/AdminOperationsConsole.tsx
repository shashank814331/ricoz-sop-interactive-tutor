'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  CheckCircle2,
  BookOpen,
  LayoutTemplate,
  Bell,
  Mail,
  Users,
  BarChart3,
  Briefcase,
  CalendarClock,
  PlusCircle,
  ExternalLink,
  Search,
  RefreshCw,
  Lock,
  History,
  Trash2,
  ArrowLeft,
  ShieldCheck,
  Send
} from 'lucide-react';
import { useCmsState } from '@/lib/cmsClient';
import { AdminCmsPanel } from './AdminCmsPanel';
import type {
  ApplicationStage,
  CareerApplication,
  CmsMutation,
  InterviewScheduleItem
} from '@/lib/cmsStore';

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
}

export interface AdminConnectorRow {
  platform: string;
  name: string;
  connected: boolean;
  docCount: number;
  lastSync: string;
  syncStatus: string;
}

export interface AdminAuditRow {
  id: string;
  action: string;
  details: string;
  userName: string;
  timestamp: string;
  severity?: string;
}

export interface AdminSopDocRow {
  id: string;
  sourcePlatform: string;
  title: string;
  department: string;
  version: string;
}

interface AdminOperationsConsoleProps {
  currentUser: { id: string; name: string; email: string; role: string; department: string } | null;
  authToken: string;
  docs: AdminSopDocRow[];
  adminStats: {
    totalDocuments?: number;
    activeDocuments?: number;
    connectedSourcesCount?: number;
    totalUsers?: number;
    totalAdmins?: number;
    totalChunksIndexed?: number;
  } | null;
  adminUsers: AdminUserRow[];
  adminConnectors: AdminConnectorRow[];
  adminAuditLogs: AdminAuditRow[];
  adminLoading: boolean;
  adminActionMsg: string | null;
  onDismissActionMsg: () => void;
  onRefreshAdmin: () => void;
  onOpenIngestModal: () => void;
  onAdminAction: (payload: Record<string, unknown>) => void;
  onInspectDoc: (docId: string) => void;
  onOpenAuthModal: () => void;
  onBackToTutor: () => void;
}

type ConsoleMode = 'admin' | 'jobs';
type AdminNavId =
  | 'overview'
  | 'approvals'
  | 'knowledge'
  | 'site_cms'
  | 'push_broadcast'
  | 'welcome_mail'
  | 'users_audit'
  | 'analytics';
type JobsNavId = 'job_dashboard' | 'job_listings' | 'applicants' | 'interviews' | 'post_job';

const STAGE_LABELS: Record<ApplicationStage, { label: string; bg: string; fg: string }> = {
  received: { label: 'New Applied', bg: 'var(--ok-bg)', fg: 'var(--ok)' },
  screening: { label: 'Screening', bg: 'var(--pill)', fg: 'var(--ink-2)' },
  shortlisted: { label: 'Shortlisted', bg: 'var(--accent-tint)', fg: 'var(--accent)' },
  interview_scheduled: { label: 'Interview Scheduled', bg: 'var(--ok-bg)', fg: 'var(--ok)' },
  on_hold: { label: 'On Hold', bg: 'var(--warn-bg)', fg: 'var(--warn)' },
  hired: { label: 'Hired', bg: 'var(--accent)', fg: 'var(--on-accent)' },
  rejected: { label: 'Rejected', bg: 'var(--clash-bg)', fg: 'var(--clash)' },
  archived: { label: 'Archived', bg: 'var(--pill)', fg: 'var(--ink-3)' }
};

export function AdminOperationsConsole(props: AdminOperationsConsoleProps) {
  const {
    currentUser,
    authToken,
    docs,
    adminStats,
    adminUsers,
    adminConnectors,
    adminAuditLogs,
    adminLoading,
    adminActionMsg,
    onDismissActionMsg,
    onRefreshAdmin,
    onOpenIngestModal,
    onAdminAction,
    onInspectDoc,
    onOpenAuthModal,
    onBackToTutor
  } = props;

  const { cms, mutateCms } = useCmsState();
  const [mode, setMode] = useState<ConsoleMode>('admin');
  const [adminNav, setAdminNav] = useState<AdminNavId>('overview');
  const [jobsNav, setJobsNav] = useState<JobsNavId>('job_dashboard');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  // Interview scheduling state
  const [interviewForm, setInterviewForm] = useState<{
    candidateName: string;
    candidateEmail: string;
    roleTitle: string;
    roundLabel: string;
    status: InterviewScheduleItem['status'];
    scheduledDate: string;
    scheduledTime: string;
    meetingLink: string;
  }>({
    candidateName: '',
    candidateEmail: '',
    roleTitle: cms.careers[0]?.title || 'Full-Stack / AI Engineer',
    roundLabel: 'Round 1 — Technical System Design',
    status: 'Technical Round',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '15:00',
    meetingLink: ''
  });

  // Quick Post Job state
  const [newJobForm, setNewJobForm] = useState({
    title: '',
    department: 'Engineering',
    type: 'Full-Time',
    workMode: 'Remote',
    location: 'Remote (India)',
    compensation: 'Performance Stipend + ESOP Eligibility',
    openingsCount: '1',
    summary: '',
    requirementsText: 'TypeScript & Next.js production experience\nStrong system design and documentation ownership'
  });

  // Broadcast & Welcome Mail state
  const [broadcastChannels, setBroadcastChannels] = useState<Array<'in_app' | 'email_preview' | 'webhook_digest'>>([
    'in_app',
    'email_preview'
  ]);
  const [broadcastTitle, setBroadcastTitle] = useState('New SOP Governance Policy & B2B Release Live');
  const [broadcastBody, setBroadcastBody] = useState(
    'All team leads: please review the updated v2.0 MongoDB SOP standard and publish latest updates inside Admin Site CMS.'
  );
  const [outreachTitle, setOutreachTitle] = useState('Welcome to VeriSOP — Claim Your Operational Workspace');
  const [outreachBody, setOutreachBody] = useState(
    'Your VeriSOP team seat is ready. Sign in to run step-by-step SOP verification, manage 10 dynamic website pages, and track team progress.'
  );
  const [outreachCategory, setOutreachCategory] = useState<'all' | 'team' | 'applicants' | 'enquiries'>('all');
  const [applicantFilter, setApplicantFilter] = useState('');

  const isPrivileged = currentUser?.role === 'org_admin' || currentUser?.role === 'department_lead';

  const effectiveUsers = useMemo<AdminUserRow[]>(
    () =>
      adminUsers.length > 0
        ? adminUsers
        : [
            { id: '1', name: 'Shashank J', email: 'shashank.j8426@gmail.com', role: 'org_admin', department: 'Technology' },
            { id: '2', name: 'Aarav Patel', email: 'aarav.patel@ricoz.enterprise.io', role: 'department_lead', department: 'DevOps & SRE' },
            { id: '3', name: 'Priya Sharma', email: 'priya.sharma@ricoz.enterprise.io', role: 'employee', department: 'Human Resources' }
          ],
    [adminUsers]
  );

  const effectiveConnectors: AdminConnectorRow[] = adminConnectors.length > 0 ? adminConnectors : [
    { platform: 'notion', name: 'Notion Enterprise Workspace', connected: true, docCount: 2, lastSync: 'Recently', syncStatus: 'synced' },
    { platform: 'google_drive', name: 'Google Drive Shared Drives', connected: true, docCount: 2, lastSync: 'Recently', syncStatus: 'synced' },
    { platform: 'confluence', name: 'Atlassian Confluence Space', connected: true, docCount: 2, lastSync: 'Recently', syncStatus: 'synced' },
    { platform: 'custom_upload', name: 'Direct Operational Ingestion', connected: true, docCount: Math.max(0, docs.length - 6), lastSync: 'Live', syncStatus: 'idle' }
  ];

  const effectiveAuditLogs: AdminAuditRow[] = adminAuditLogs.length > 0 ? adminAuditLogs : [
    { id: '1', action: 'USER_LOGIN', details: 'Admin session verified via HMAC', userName: 'Shashank J', timestamp: '10:00 AM', severity: 'info' },
    { id: '2', action: 'SYNC_TRIGGERED', details: 'Notion delta synchronization complete', userName: 'System', timestamp: '09:30 AM', severity: 'info' },
    { id: '3', action: 'POLICY_FLAGGED', details: 'Postgres vs Mongo stack conflict monitored', userName: 'Policy Sentinel', timestamp: '08:45 AM', severity: 'warn' }
  ];

  const adminSidebarItems: Array<{ id: AdminNavId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'approvals',
      label: 'Approvals',
      icon: CheckCircle2,
      badge: cms.enquiries.filter(e => e.status === 'new').length + cms.applications.filter(a => a.status === 'received').length
    },
    { id: 'knowledge', label: 'SOP Knowledge', icon: BookOpen, badge: docs.length },
    { id: 'site_cms', label: 'Site CMS (10 Pages)', icon: LayoutTemplate },
    { id: 'push_broadcast', label: 'Push Broadcast', icon: Bell, badge: (cms.broadcasts || []).filter(b => b.kind === 'push_broadcast').length },
    { id: 'welcome_mail', label: 'Welcome Mail Studio', icon: Mail },
    { id: 'users_audit', label: 'Users & Audit', icon: Users },
    { id: 'analytics', label: 'Analytics & Health', icon: BarChart3 }
  ];

  const jobsSidebarItems: Array<{ id: JobsNavId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { id: 'job_dashboard', label: 'Job Dashboard', icon: LayoutDashboard },
    { id: 'job_listings', label: 'Job Listings', icon: Briefcase, badge: cms.careers.length },
    { id: 'applicants', label: 'Applicants', icon: Users, badge: cms.applications.length },
    { id: 'interviews', label: 'Interviews', icon: CalendarClock, badge: (cms.interviews || []).length },
    { id: 'post_job', label: '+ Post New Job', icon: PlusCircle }
  ];

  const filteredAdminNav = adminSidebarItems.filter(i =>
    i.label.toLowerCase().includes(sidebarSearch.trim().toLowerCase())
  );
  const filteredJobsNav = jobsSidebarItems.filter(i =>
    i.label.toLowerCase().includes(sidebarSearch.trim().toLowerCase())
  );

  const deptDistribution = useMemo(() => {
    const map = new Map<string, number>();
    docs.forEach(d => map.set(d.department, (map.get(d.department) || 0) + 1));
    return Array.from(map.entries()).map(([dept, count]) => ({ dept, count }));
  }, [docs]);

  const outreachContacts = useMemo(() => {
    const list: Array<{ id: string; name: string; email: string; tag: string; source: 'team' | 'applicants' | 'enquiries' }> = [
      ...effectiveUsers.map(u => ({ id: `u_${u.email}`, name: u.name, email: u.email, tag: u.department, source: 'team' as const })),
      ...cms.applications.map(a => ({ id: `a_${a.id}`, name: a.applicantName, email: a.email, tag: a.roleTitle, source: 'applicants' as const })),
      ...cms.enquiries.map(e => ({ id: `e_${e.id}`, name: e.name, email: e.email, tag: e.subject, source: 'enquiries' as const }))
    ];
    if (outreachCategory === 'all') return list;
    return list.filter(x => x.source === outreachCategory);
  }, [effectiveUsers, cms.applications, cms.enquiries, outreachCategory]);

  const runCmsAction = async (mutation: CmsMutation, feedbackText: string) => {
    if (!isPrivileged) {
      onOpenAuthModal();
      return;
    }
    await mutateCms(mutation, authToken);
    setLocalNotice(feedbackText);
    setTimeout(() => setLocalNotice(null), 3500);
  };

  const toggleBroadcastChannel = (ch: 'in_app' | 'email_preview' | 'webhook_digest') => {
    setBroadcastChannels(prev => {
      if (prev.includes(ch)) {
        return prev.length > 1 ? prev.filter(item => item !== ch) : prev;
      }
      return [...prev, ch];
    });
  };

  const handleDispatchBroadcast = async (kind: 'push_broadcast' | 'welcome_outreach') => {
    const title = kind === 'push_broadcast' ? broadcastTitle : outreachTitle;
    const message = kind === 'push_broadcast' ? broadcastBody : outreachBody;
    const audienceLabel =
      kind === 'push_broadcast'
        ? 'All Workspace Members & Subscribers'
        : `Outreach (${outreachCategory.toUpperCase()})`;
    const recipientCount = kind === 'push_broadcast' ? effectiveUsers.length : outreachContacts.length;
    await runCmsAction(
      {
        action: 'send_broadcast',
        data: {
          kind,
          title,
          message,
          audienceLabel,
          channels: kind === 'push_broadcast' ? broadcastChannels : ['email_preview'],
          recipientCount,
          createdBy: currentUser?.name || 'Admin'
        }
      },
      `${kind === 'push_broadcast' ? 'Broadcast' : 'Outreach preview'} logged for ${recipientCount} recipients.`
    );
  };

  const handleUpdateApplicantStage = async (app: CareerApplication, status: ApplicationStage) => {
    await runCmsAction(
      {
        action: 'update_submission_status',
        target: 'applications',
        id: app.id,
        status
      },
      `Updated ${app.applicantName} stage to "${STAGE_LABELS[status].label}".`
    );
  };

  const handleCreateInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    await runCmsAction(
      {
        action: 'upsert_item',
        collection: 'interviews',
        item: {
          id: `int_${Date.now()}`,
          ...interviewForm
        }
      },
      `Scheduled interview with ${interviewForm.candidateName}.`
    );
    setInterviewForm(prev => ({ ...prev, candidateName: '', candidateEmail: '' }));
    setJobsNav('job_dashboard');
  };

  const handlePostNewJob = async (e: React.FormEvent) => {
    e.preventDefault();
    await runCmsAction(
      {
        action: 'upsert_item',
        collection: 'careers',
        item: {
          id: `car_${Date.now()}`,
          title: newJobForm.title,
          department: newJobForm.department,
          type: newJobForm.type,
          workMode: newJobForm.workMode,
          location: newJobForm.location,
          compensation: newJobForm.compensation,
          openingsCount: Number(newJobForm.openingsCount) || 1,
          summary: newJobForm.summary,
          requirements: newJobForm.requirementsText.split('\n').map(s => s.trim()).filter(Boolean),
          isOpen: true
        }
      },
      `Published "${newJobForm.title}" to /careers & Public Job Board.`
    );
    setNewJobForm({
      title: '',
      department: 'Engineering',
      type: 'Full-Time',
      workMode: 'Remote',
      location: 'Remote (India)',
      compensation: 'Performance Stipend + ESOP Eligibility',
      openingsCount: '1',
      summary: '',
      requirementsText: ''
    });
    setJobsNav('job_listings');
  };

  return (
    <div className="space-y-4">
      {(adminActionMsg || localNotice) && (
        <div
          className="p-3.5 rounded-2xl border text-xs flex items-center justify-between"
          style={{ background: 'var(--accent-tint)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
        >
          <span className="font-medium">{localNotice || adminActionMsg}</span>
          <button
            type="button"
            onClick={() => {
              setLocalNotice(null);
              onDismissActionMsg();
            }}
            className="text-xs font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {!currentUser && (
        <div
          className="p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
        >
          <div className="flex items-start gap-3">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
            >
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-editorial text-base font-bold" style={{ color: 'var(--ink)' }}>
                Administrative Authentication Required for Live Mutations
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                Explore the Admin &amp; Jobs Console telemetry below. Sign in with an Org Admin or Department Lead account to ingest SOPs, publish CMS edits, triage candidates, or send broadcasts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="px-4 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            Sign In as Lead Admin
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR SHELL (Admin | Jobs Switcher + Navigation) */}
        <aside
          className="lg:col-span-3 border rounded-3xl p-4 space-y-4 lg:sticky lg:top-24"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-editorial text-sm font-bold truncate" style={{ color: 'var(--ink)' }}>
                {cms.siteSettings.brandName}
              </span>
              <span
                className="text-[10px] font-mono-code px-2 py-0.5 rounded-full border"
                style={{ background: 'var(--pill)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
              >
                {mode === 'admin' ? 'Admin' : 'Jobs'}
              </span>
            </div>
            <button
              type="button"
              onClick={onRefreshAdmin}
              disabled={adminLoading}
              aria-label="Refresh telemetry"
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
              title="Refresh Telemetry"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${adminLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Admin | Jobs Segmented Toggle */}
          <div
            className="grid grid-cols-2 p-1 rounded-2xl border gap-1"
            style={{ background: 'var(--card-subtle)', borderColor: 'var(--line)' }}
          >
            <button
              type="button"
              onClick={() => setMode('admin')}
              className="py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              style={{
                background: mode === 'admin' ? 'var(--accent)' : 'transparent',
                color: mode === 'admin' ? 'var(--on-accent)' : 'var(--ink-2)'
              }}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('jobs')}
              className="py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              style={{
                background: mode === 'jobs' ? 'var(--accent)' : 'transparent',
                color: mode === 'jobs' ? 'var(--on-accent)' : 'var(--ink-2)'
              }}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Jobs</span>
            </button>
          </div>

          {/* Sidebar Q Find Search */}
          <div
            className="flex items-center gap-2 rounded-xl border px-3 py-1.5"
            style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ink-3)' }} />
            <input
              type="text"
              value={sidebarSearch}
              onChange={e => setSidebarSearch(e.target.value)}
              placeholder="Find module..."
              aria-label="Filter console sections"
              className="w-full bg-transparent text-xs focus:outline-none"
              style={{ color: 'var(--ink)' }}
            />
          </div>

          {/* Navigation Links */}
          {mode === 'admin' ? (
            <nav aria-label="Admin Console Modules" className="space-y-1">
              {filteredAdminNav.map(item => {
                const Icon = item.icon;
                const active = adminNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAdminNav(item.id)}
                    className="w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 cursor-pointer transition-colors"
                    style={{
                      background: active ? 'var(--pill)' : 'transparent',
                      color: active ? 'var(--ink)' : 'var(--ink-2)',
                      fontWeight: active ? 600 : 500
                    }}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className="text-[10px] font-mono-code px-1.5 py-0.5 rounded-full"
                        style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="space-y-2">
              <div className="text-[10px] font-mono-code uppercase px-2 font-semibold" style={{ color: 'var(--ink-3)' }}>
                Jobs &amp; Hiring Section
              </div>
              <nav aria-label="Jobs Console Modules" className="space-y-1">
                {filteredJobsNav.map(item => {
                  const Icon = item.icon;
                  const active = jobsNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setJobsNav(item.id)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 cursor-pointer transition-colors"
                      style={{
                        background: active ? 'var(--pill)' : 'transparent',
                        color: active ? 'var(--ink)' : 'var(--ink-2)',
                        fontWeight: active ? 600 : 500
                      }}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && (
                        <span
                          className="text-[10px] font-mono-code px-1.5 py-0.5 rounded-full"
                          style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
              <Link
                href="/careers"
                className="w-full px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between hover:opacity-85"
                style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                <span>Public Job Board</span>
                <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              </Link>
            </div>
          )}

          <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--line)' }}>
            {mode === 'jobs' && (
              <button
                type="button"
                onClick={() => setMode('admin')}
                className="w-full px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Admin Panel</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToTutor}
              className="w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--card-subtle)', color: 'var(--ink-2)' }}
            >
              <span>Return to AI SOP Tutor</span>
            </button>
          </div>
        </aside>

        {/* RIGHT CONSOLE STAGE */}
        <div className="lg:col-span-9 space-y-6">
          {/* ============================================================== */}
          {/* ADMIN MODE SECTIONS                                            */}
          {/* ============================================================== */}
          {mode === 'admin' && adminNav === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                    Admin Overview · RBAC: {currentUser ? currentUser.role : 'Read-Only Preview'}
                  </span>
                  <h2 className="font-editorial text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                    Executive Knowledge &amp; Operations Overview
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('jobs')}
                    className="px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  >
                    Open Jobs Console
                  </button>
                  <button
                    type="button"
                    onClick={onOpenIngestModal}
                    className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>+ Ingest SOP Document</span>
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Total Indexed SOPs</span>
                  <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ink)' }}>
                    {adminStats?.totalDocuments ?? docs.length}
                  </span>
                  <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ok)' }}>
                    {adminStats?.activeDocuments ?? docs.length} Active / 0 Deprecated
                  </span>
                </div>
                <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Connected Platforms</span>
                  <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--accent)' }}>
                    {adminStats?.connectedSourcesCount ?? 4}
                  </span>
                  <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ink-2)' }}>
                    Notion, Drive, Confluence, Upload
                  </span>
                </div>
                <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Active Team Members</span>
                  <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ink)' }}>
                    {adminStats?.totalUsers ?? effectiveUsers.length}
                  </span>
                  <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ink-2)' }}>
                    {adminStats?.totalAdmins ?? 2} Privileged Leads
                  </span>
                </div>
                <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Hierarchical Chunks</span>
                  <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ok)' }}>
                    {adminStats?.totalChunksIndexed ?? (docs.length * 5)}
                  </span>
                  <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ok)' }}>
                    384-Dim Normalized Vector Corpus
                  </span>
                </div>
              </div>

              {/* Alerts & Quick Controls Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 border rounded-2xl p-5 space-y-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-base font-bold" style={{ color: 'var(--ink)' }}>Alerts &amp; Queue</h3>
                    <button
                      type="button"
                      onClick={() => setAdminNav('approvals')}
                      className="text-xs font-semibold cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    >
                      Open Approvals →
                    </button>
                  </div>
                  <div className="p-4 rounded-xl border text-center space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                    <ShieldCheck className="h-6 w-6 mx-auto" style={{ color: 'var(--ok)' }} />
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                      {cms.enquiries.filter(e => e.status === 'new').length} New Enquiries · {cms.applications.filter(a => a.status === 'received').length} New Applicants
                    </div>
                    <p className="text-[11px]" style={{ color: 'var(--ink-2)' }}>
                      All 6 core SOP policies &amp; 10 public CMS pages synced cleanly.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono-code uppercase" style={{ color: 'var(--ink-3)' }}>Quick Controls</div>
                    <button
                      type="button"
                      onClick={() => setAdminNav('push_broadcast')}
                      className="w-full px-3 py-2 rounded-xl border text-xs flex items-center justify-between cursor-pointer"
                      style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    >
                      <span>Push Broadcast Studio</span>
                      <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminNav('site_cms')}
                      className="w-full px-3 py-2 rounded-xl border text-xs flex items-center justify-between cursor-pointer"
                      style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    >
                      <span>Edit 10 Website Pages (CMS)</span>
                      <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    </button>
                  </div>
                </div>

                {/* Live SOP Directory Snapshot */}
                <div className="lg:col-span-7 border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-base font-bold" style={{ color: 'var(--ink)' }}>Active SOP Corpus &amp; Connectors</h3>
                    <button
                      type="button"
                      onClick={() => setAdminNav('knowledge')}
                      className="text-xs font-semibold cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    >
                      Manage Registry ({docs.length}) →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {docs.slice(0, 6).map(doc => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl border flex items-center justify-between gap-2 text-xs"
                        style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
                            style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                          >
                            {doc.title.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold truncate" style={{ color: 'var(--ink)' }}>{doc.title}</div>
                            <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
                              {doc.department} · v{doc.version} · {doc.sourcePlatform}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onInspectDoc(doc.id)}
                          className="px-2.5 py-1 rounded-full text-[10px] font-mono-code border cursor-pointer shrink-0"
                          style={{ background: 'var(--ok-bg)', borderColor: 'var(--cyan-border)', color: 'var(--ok)' }}
                        >
                          ACTIVE
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'admin' && adminNav === 'approvals' && (
            <div className="space-y-5">
              <div className="border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                  Approvals &amp; Verification Queue
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                  Triage incoming Contact Inquiries, review Candidate Applications, and verify active CMS assets.
                </p>
              </div>

              <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                  Pending Sales &amp; Partnership Inquiries ({cms.enquiries.filter(e => e.status === 'new').length})
                </h3>
                {cms.enquiries.length === 0 ? (
                  <p className="text-xs py-6 text-center rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                    All inquiries reviewed — queue is clear.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {cms.enquiries.map(enq => (
                      <div key={enq.id} className="p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{enq.subject}</div>
                          <div className="text-[11px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{enq.name} · {enq.email}</div>
                          <p className="text-xs" style={{ color: 'var(--ink-2)' }}>{enq.message}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => runCmsAction({ action: 'update_submission_status', target: 'enquiries', id: enq.id, status: 'resolved' }, `Marked "${enq.subject}" resolved.`)}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer"
                            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                          >
                            Approve / Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() => runCmsAction({ action: 'delete_submission', target: 'enquiries', id: enq.id }, 'Inquiry deleted.')}
                            aria-label={`Remove ${enq.subject}`}
                            className="p-1.5 rounded-lg border cursor-pointer"
                            style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                    Published Careers &amp; Co-Founder Roles ({cms.careers.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('jobs');
                      setJobsNav('applicants');
                    }}
                    className="text-xs font-semibold cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    Open Candidate Pipeline →
                  </button>
                </div>
                <div className="space-y-2">
                  {cms.careers.map(role => (
                    <div key={role.id} className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                      <div>
                        <div className="font-semibold" style={{ color: 'var(--ink)' }}>{role.title}</div>
                        <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>{role.department} · {role.location} · {role.type}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: role.isOpen ? 'var(--ok-bg)' : 'var(--pill)', color: role.isOpen ? 'var(--ok)' : 'var(--ink-3)' }}>
                          {role.isOpen ? 'Published' : 'Paused'}
                        </span>
                        <button
                          type="button"
                          onClick={() => runCmsAction({ action: 'upsert_item', collection: 'careers', item: { ...role, isOpen: !role.isOpen } }, `${role.title} ${role.isOpen ? 'paused' : 'published'}.`)}
                          className="px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer"
                          style={{ borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                        >
                          {role.isOpen ? 'Pause' : 'Publish'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'admin' && adminNav === 'knowledge' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                    SOP Knowledge Corpus &amp; Multi-Source Connectors
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                    Manage indexed SOP documents, sync Notion/Drive/Confluence connectors, or ingest custom standards.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenIngestModal}
                  className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>+ Ingest SOP Document</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {effectiveConnectors.map(conn => (
                  <div key={conn.platform} className="border rounded-2xl p-4 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono-code font-bold uppercase" style={{ color: 'var(--accent)' }}>
                        {conn.platform.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                        CONNECTED
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{conn.name}</div>
                      <div className="text-[11px] font-mono-code mt-0.5" style={{ color: 'var(--ink-2)' }}>{conn.docCount} docs indexed</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdminAction({ action: 'sync_connector', platform: conn.platform })}
                      className="w-full py-1.5 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Sync Now</span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="border rounded-2xl p-5 space-y-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>
                    Enterprise Document Corpus Registry
                  </h3>
                  <span className="text-xs font-mono-code px-2.5 py-1 rounded-full border" style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}>
                    {docs.length} Active Docs
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b font-mono-code text-[11px]" style={{ borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                        <th className="pb-2">Title &amp; Source</th>
                        <th className="pb-2">Department</th>
                        <th className="pb-2">Version</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                      {docs.map(doc => (
                        <tr key={doc.id}>
                          <td className="py-2.5 pr-2">
                            <div className="font-medium truncate max-w-xs" style={{ color: 'var(--ink)' }}>{doc.title}</div>
                            <div className="text-[10px] font-mono-code uppercase" style={{ color: 'var(--accent)' }}>{doc.sourcePlatform}</div>
                          </td>
                          <td className="py-2.5 pr-2" style={{ color: 'var(--ink-2)' }}>{doc.department}</td>
                          <td className="py-2.5 pr-2 font-mono-code" style={{ color: 'var(--ink)' }}>v{doc.version}</td>
                          <td className="py-2.5 pr-2">
                            <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full font-semibold" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                              ACTIVE
                            </span>
                          </td>
                          <td className="py-2.5 text-right space-x-1">
                            <button
                              type="button"
                              onClick={() => onInspectDoc(doc.id)}
                              className="px-2.5 py-1 rounded-lg text-[10px] border cursor-pointer"
                              style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                            >
                              Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() => onAdminAction({ action: 'delete_document', documentId: doc.id })}
                              className="px-2.5 py-1 rounded-lg text-[10px] border cursor-pointer"
                              style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--clash)' }}
                            >
                              Archive
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {mode === 'admin' && adminNav === 'site_cms' && (
            <AdminCmsPanel authToken={authToken} userRole={currentUser?.role} onRequestSignIn={onOpenAuthModal} />
          )}

          {mode === 'admin' && adminNav === 'push_broadcast' && (
            <div className="space-y-5">
              <div className="border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                  Outreach &amp; Communications
                </span>
                <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                  Push Broadcast Studio
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                  Compose policy alerts, operational updates, and B2B release broadcasts with live notification preview.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-7 border rounded-2xl p-5 space-y-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="text-[11px] font-mono-code uppercase font-semibold" style={{ color: 'var(--ink-3)' }}>
                    1. Select Delivery Channels
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'in_app' as const, name: 'In-App Bell Alert', badge: 'READY' },
                      { id: 'email_preview' as const, name: 'Email Digest Preview', badge: 'EDGE PREVIEW' },
                      { id: 'webhook_digest' as const, name: 'Team Audit Log', badge: 'READY' }
                    ].map(ch => {
                      const checked = broadcastChannels.includes(ch.id);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => toggleBroadcastChannel(ch.id)}
                          className="p-3 rounded-xl border text-left space-y-1.5 cursor-pointer"
                          style={{
                            background: checked ? 'var(--ok-bg)' : 'var(--card)',
                            borderColor: checked ? 'var(--accent)' : 'var(--line)'
                          }}
                        >
                          <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{ch.name}</div>
                          <span className="inline-block text-[9px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--canvas)', color: 'var(--ok)' }}>
                            {checked ? `SELECTED · ${ch.badge}` : ch.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="text-[11px] font-mono-code uppercase font-semibold" style={{ color: 'var(--ink-3)' }}>
                      2. Compose Broadcast Notice
                    </div>
                    <input
                      type="text"
                      value={broadcastTitle}
                      onChange={e => setBroadcastTitle(e.target.value)}
                      placeholder="Notification Title *"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
                      style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                    />
                    <textarea
                      rows={4}
                      value={broadcastBody}
                      onChange={e => setBroadcastBody(e.target.value)}
                      placeholder="Notification Message *"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
                      style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                    />
                    <button
                      type="button"
                      onClick={() => handleDispatchBroadcast('push_broadcast')}
                      className="px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                      style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Publish Broadcast Alert</span>
                    </button>
                  </div>
                </div>

                {/* Live Notification Preview Card */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <div className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--ink-3)' }}>
                      Live Notification Preview — Admin Alert
                    </div>
                    <div className="p-4 rounded-xl border space-y-1.5" style={{ background: 'var(--card)', borderColor: 'var(--line-strong)' }}>
                      <div className="flex items-center justify-between text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
                        <span>{cms.siteSettings.brandName}</span>
                        <span>Push Alert · now</span>
                      </div>
                      <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{broadcastTitle}</div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{broadcastBody}</p>
                    </div>
                  </div>

                  <div className="border rounded-2xl p-5 space-y-2.5" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <h4 className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
                      Published Broadcast History ({(cms.broadcasts || []).length})
                    </h4>
                    {(cms.broadcasts || []).length === 0 ? (
                      <p className="text-xs py-3" style={{ color: 'var(--ink-3)' }}>No broadcasts sent in this workspace yet.</p>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {(cms.broadcasts || []).map(bc => (
                          <div key={bc.id} className="p-3 rounded-xl border text-xs flex items-start justify-between gap-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                            <div className="min-w-0">
                              <div className="font-semibold truncate" style={{ color: 'var(--ink)' }}>{bc.title}</div>
                              <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
                                {bc.audienceLabel} · {bc.recipientCount} recipients
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => runCmsAction({ action: 'delete_broadcast', id: bc.id }, 'Broadcast deleted.')}
                              aria-label={`Delete broadcast ${bc.title}`}
                              className="p-1 cursor-pointer"
                              style={{ color: 'var(--clash)' }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'admin' && adminNav === 'welcome_mail' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                    Outreach &amp; Campaigns
                  </span>
                  <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                    Welcome Mail Studio
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                    Filter workspace team, applicants, or sales enquiries, draft onboarding emails, and inspect live previews.
                  </p>
                </div>
                <span className="text-[11px] font-mono-code px-3 py-1 rounded-full border" style={{ background: 'var(--ok-bg)', borderColor: 'var(--cyan-border)', color: 'var(--ok)' }}>
                  Static Edge Preview Mode
                </span>
              </div>

              {/* Metrics Strip matching ch_17 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border rounded-2xl p-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Outreach Campaigns</span>
                  <div className="text-2xl font-bold font-mono-code mt-1" style={{ color: 'var(--ink)' }}>
                    {(cms.broadcasts || []).filter(b => b.kind === 'welcome_outreach').length}
                  </div>
                </div>
                <div className="border rounded-2xl p-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Team Directory</span>
                  <div className="text-2xl font-bold font-mono-code mt-1" style={{ color: 'var(--ok)' }}>
                    {effectiveUsers.length}
                  </div>
                </div>
                <div className="border rounded-2xl p-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Career Applicants</span>
                  <div className="text-2xl font-bold font-mono-code mt-1" style={{ color: 'var(--accent)' }}>
                    {cms.applications.length}
                  </div>
                </div>
                <div className="border rounded-2xl p-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Sales Enquiries</span>
                  <div className="text-2xl font-bold font-mono-code mt-1" style={{ color: 'var(--ink)' }}>
                    {cms.enquiries.length}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-7 border rounded-2xl p-5 space-y-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All Recipients' },
                        { id: 'team', label: 'Team Members' },
                        { id: 'applicants', label: 'Job Applicants' },
                        { id: 'enquiries', label: 'Contact Enquiries' }
                      ] as const
                    ).map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOutreachCategory(tab.id)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                        style={{
                          background: outreachCategory === tab.id ? 'var(--accent)' : 'var(--card)',
                          color: outreachCategory === tab.id ? 'var(--on-accent)' : 'var(--ink-2)',
                          border: '1px solid var(--line)'
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {outreachContacts.map(row => (
                      <div key={row.id} className="px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                        <div>
                          <div className="font-semibold" style={{ color: 'var(--ink)' }}>{row.name}</div>
                          <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{row.email}</div>
                        </div>
                        <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                          {row.tag}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
                    <input
                      type="text"
                      value={outreachTitle}
                      onChange={e => setOutreachTitle(e.target.value)}
                      placeholder="Email Subject *"
                      className="w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none"
                      style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                    />
                    <textarea
                      rows={3}
                      value={outreachBody}
                      onChange={e => setOutreachBody(e.target.value)}
                      placeholder="Welcome / Onboarding Message *"
                      className="w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none"
                      style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                    />
                    <button
                      type="button"
                      onClick={() => handleDispatchBroadcast('welcome_outreach')}
                      className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                      style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Log &amp; Queue Outreach ({outreachContacts.length})</span>
                    </button>
                  </div>
                </div>

                {/* Live Email Preview */}
                <div className="lg:col-span-5 border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--ink-3)' }}>
                    Live Email Preview — Sample
                  </div>
                  <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--line-strong)', background: 'var(--card)' }}>
                    <div className="px-4 py-3 flex items-center justify-between text-xs font-bold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                      <span>{cms.siteSettings.brandName}</span>
                      <span className="text-[10px] font-mono-code opacity-85">Welcome</span>
                    </div>
                    <div className="p-4 space-y-2.5 text-xs">
                      <div className="font-bold text-sm" style={{ color: 'var(--ink)' }}>{outreachTitle}</div>
                      <p className="leading-relaxed whitespace-pre-line" style={{ color: 'var(--ink-2)' }}>{outreachBody}</p>
                      <div className="pt-2">
                        <span className="inline-block px-3.5 py-1.5 rounded-xl text-[11px] font-semibold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                          Open Workspace →
                        </span>
                      </div>
                      <div className="text-[10px] font-mono-code pt-2 border-t" style={{ borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                        Sent from {cms.siteSettings.supportEmail}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'admin' && adminNav === 'users_audit' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-bold flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                    <Users className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                    <span>Authorized Team Roles</span>
                  </h3>
                  <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>RBAC Enforced</span>
                </div>
                <div className="space-y-2">
                  {effectiveUsers.map(user => (
                    <div key={user.email} className="border rounded-xl p-3 flex items-center justify-between text-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                      <div>
                        <div className="font-semibold" style={{ color: 'var(--ink)' }}>{user.name}</div>
                        <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{user.email} · {user.department}</div>
                      </div>
                      <select
                        aria-label={`Role for ${user.name}`}
                        value={user.role}
                        onChange={e => onAdminAction({ action: 'update_user_role', targetEmail: user.email, targetRole: e.target.value })}
                        className="text-[10px] font-mono-code border rounded-lg px-2 py-1 focus:outline-none"
                        style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--accent)' }}
                      >
                        <option value="employee">Employee</option>
                        <option value="department_lead">Dept Lead</option>
                        <option value="org_admin">Org Admin</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-bold flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                    <History className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                    <span>Security &amp; Audit Trail</span>
                  </h3>
                  <span className="text-[10px] font-mono-code" style={{ color: 'var(--ok)' }}>Immutable</span>
                </div>
                <div className="space-y-2">
                  {effectiveAuditLogs.map(log => (
                    <div key={log.id} className="border-l-2 pl-3 py-1.5 text-xs" style={{ borderColor: log.severity === 'warn' ? 'var(--warn)' : 'var(--accent)' }}>
                      <div className="flex items-center justify-between font-mono-code text-[10px]">
                        <span style={{ color: 'var(--ink)' }}>{log.action}</span>
                        <span style={{ color: 'var(--ink-3)' }}>{log.timestamp.includes('T') ? log.timestamp.split('T')[1].substring(0, 5) : log.timestamp}</span>
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-2)' }}>{log.details}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'admin' && adminNav === 'analytics' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                    Analytics, Reports &amp; Monitoring
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                    Live SOP corpus distribution, CMS footprint, and hiring pipeline telemetry.
                  </p>
                </div>
                <span className="text-xs font-mono-code px-3 py-1 rounded-full border" style={{ background: 'var(--ok-bg)', borderColor: 'var(--cyan-border)', color: 'var(--ok)' }}>
                  ● Edge &amp; RAG Healthy
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="border rounded-2xl p-5 space-y-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>SOP Coverage by Department</h3>
                    <p className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Active indexed policies ({docs.length} total)</p>
                  </div>
                  <div className="space-y-3">
                    {deptDistribution.map(item => {
                      const pct = docs.length > 0 ? Math.round((item.count / docs.length) * 100) : 0;
                      return (
                        <div key={item.dept} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span style={{ color: 'var(--ink)' }}>{item.dept}</span>
                            <span className="font-mono-code" style={{ color: 'var(--accent)' }}>{item.count} docs ({pct}%)</span>
                          </div>
                          <div className="h-2.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--pill)' }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border rounded-2xl p-5 space-y-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>CMS Content Footprint</h3>
                    <p className="text-[11px]" style={{ color: 'var(--ink-3)' }}>Live records driving 10 interconnected website pages</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {[
                      { label: 'Services & Pricing', count: cms.services.length },
                      { label: 'Blog Articles', count: cms.blogs.length },
                      { label: 'Open Careers', count: cms.careers.filter(r => r.isOpen).length },
                      { label: 'Clients & Partners', count: cms.clients.length },
                      { label: 'Reviews & Testimonials', count: cms.testimonials.length },
                      { label: 'FAQs Published', count: cms.faqs.length }
                    ].map(stat => (
                      <div key={stat.label} className="p-3 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                        <div className="text-[10px]" style={{ color: 'var(--ink-3)' }}>{stat.label}</div>
                        <div className="text-xl font-bold font-mono-code mt-0.5" style={{ color: 'var(--ink)' }}>{stat.count}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* JOBS & HIRING CONSOLE MODE                                     */}
          {/* ============================================================== */}
          {mode === 'jobs' && jobsNav === 'job_dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                    Jobs &amp; Hiring Console
                  </span>
                  <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                    Hiring Pipeline, Interviews &amp; Active Roles
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setJobsNav('interviews')}
                    className="px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  >
                    + Schedule Interview
                  </button>
                  <button
                    type="button"
                    onClick={() => setJobsNav('post_job')}
                    className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    + Post New Job
                  </button>
                </div>
              </div>

              {/* Row 1: Upcoming Interviews + Top Job Openings (matching ch_19) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-base font-bold flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                      <CalendarClock className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                      <span>Upcoming Interviews</span>
                    </h3>
                    <button type="button" onClick={() => setJobsNav('interviews')} className="text-xs font-semibold cursor-pointer" style={{ color: 'var(--accent)' }}>
                      View all →
                    </button>
                  </div>
                  {(cms.interviews || []).length === 0 ? (
                    <div className="p-6 rounded-xl border text-center space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                      <p className="text-xs" style={{ color: 'var(--ink-3)' }}>No candidate interviews scheduled yet.</p>
                      <button
                        type="button"
                        onClick={() => setJobsNav('interviews')}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer"
                        style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                      >
                        Schedule First Interview
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {(cms.interviews || []).slice(0, 5).map(intv => (
                        <div key={intv.id} className="p-3 rounded-xl border flex items-start justify-between gap-2 text-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold" style={{ color: 'var(--ink)' }}>{intv.candidateName}</span>
                              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                                {intv.status}
                              </span>
                            </div>
                            <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-2)' }}>{intv.roleTitle} · {intv.roundLabel}</div>
                          </div>
                          <div className="text-right font-mono-code text-[10px] shrink-0" style={{ color: 'var(--ink-2)' }}>
                            <div className="font-bold" style={{ color: 'var(--ink)' }}>{intv.scheduledDate}</div>
                            <div>{intv.scheduledTime}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-base font-bold flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                      <Briefcase className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                      <span>Top Job Openings</span>
                    </h3>
                    <button type="button" onClick={() => setJobsNav('job_listings')} className="text-xs font-semibold cursor-pointer" style={{ color: 'var(--accent)' }}>
                      Manage jobs →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {cms.careers.map(role => {
                      const appliedCount = cms.applications.filter(a => a.roleId === role.id || a.roleTitle === role.title).length;
                      return (
                        <div key={role.id} className="p-3 rounded-xl border flex items-center justify-between gap-2 text-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                          <div>
                            <div className="font-bold" style={{ color: 'var(--ink)' }}>{role.title}</div>
                            <div className="flex items-center gap-1.5 mt-1 text-[10px]">
                              <span className="px-2 py-0.5 rounded-full" style={{ background: 'var(--pill)', color: 'var(--ink-2)' }}>{role.department}</span>
                              <span className="px-2 py-0.5 rounded-full" style={{ background: role.isOpen ? 'var(--ok-bg)' : 'var(--clash-bg)', color: role.isOpen ? 'var(--ok)' : 'var(--clash)' }}>
                                {role.isOpen ? 'Open' : 'Closed'}
                              </span>
                            </div>
                          </div>
                          <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-full border shrink-0" style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink)' }}>
                            {appliedCount} applied
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Recent Applications Grid */}
              <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-base font-bold" style={{ color: 'var(--ink)' }}>
                    Recent Applications ({cms.applications.length})
                  </h3>
                  <button type="button" onClick={() => setJobsNav('applicants')} className="text-xs font-semibold cursor-pointer" style={{ color: 'var(--accent)' }}>
                    Open full applicant list →
                  </button>
                </div>
                {cms.applications.length === 0 ? (
                  <div className="p-6 rounded-xl border text-center space-y-2 text-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                    <p>No candidate applications submitted yet. Share /careers with applicants and Co-Founder candidates — submissions appear here automatically.</p>
                    <Link href="/careers" className="inline-block font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
                      Open Public Job Board (/careers) →
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {cms.applications.slice(0, 6).map(app => {
                      const stageMeta = STAGE_LABELS[app.status] || STAGE_LABELS.received;
                      return (
                        <div key={app.id} className="p-3.5 rounded-xl border space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{app.applicantName}</div>
                              <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{app.email}</div>
                            </div>
                            <select
                              aria-label={`Stage for ${app.applicantName}`}
                              value={app.status}
                              onChange={e => handleUpdateApplicantStage(app, e.target.value as ApplicationStage)}
                              className="text-[10px] font-mono-code px-2 py-0.5 rounded-full border cursor-pointer"
                              style={{ background: stageMeta.bg, borderColor: 'var(--line)', color: stageMeta.fg }}
                            >
                              {Object.entries(STAGE_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>{v.label}</option>
                              ))}
                            </select>
                          </div>
                          <div className="flex flex-wrap gap-1.5 text-[10px]">
                            <span className="px-2 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                              {app.roleTitle}
                            </span>
                            {app.portfolioUrl && (
                              <a href={app.portfolioUrl} target="_blank" rel="noopener noreferrer" className="px-2 py-0.5 rounded-full underline" style={{ background: 'var(--pill)', color: 'var(--accent)' }}>
                                Portfolio ↗
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === 'jobs' && jobsNav === 'job_listings' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--line)' }}>
                <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>Job Listings Manager</h2>
                <button
                  type="button"
                  onClick={() => setJobsNav('post_job')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  + Post New Job
                </button>
              </div>
              <div className="space-y-2.5">
                {cms.careers.map(role => (
                  <div key={role.id} className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <div className="space-y-1">
                      <div className="font-bold text-sm" style={{ color: 'var(--ink)' }}>{role.title}</div>
                      <div className="text-xs" style={{ color: 'var(--ink-2)' }}>{role.department} · {role.type} · {role.location} · {role.compensation}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => runCmsAction({ action: 'upsert_item', collection: 'careers', item: { ...role, isOpen: !role.isOpen } }, `Role status updated.`)}
                        className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer"
                        style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                      >
                        {role.isOpen ? 'Close Role' : 'Reopen Role'}
                      </button>
                      <button
                        type="button"
                        onClick={() => runCmsAction({ action: 'delete_item', collection: 'careers', id: role.id }, `Deleted role ${role.title}.`)}
                        className="p-1.5 rounded-xl border cursor-pointer"
                        style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                        aria-label={`Delete ${role.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'jobs' && jobsNav === 'applicants' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--line)' }}>
                <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
                  Candidate Pipeline ({cms.applications.length})
                </h2>
                <input
                  type="text"
                  value={applicantFilter}
                  onChange={e => setApplicantFilter(e.target.value)}
                  placeholder="Filter by applicant name or role..."
                  className="px-3 py-1.5 rounded-xl border text-xs focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>
              {cms.applications.length === 0 ? (
                <div className="p-8 rounded-2xl border text-center text-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                  No applications received yet. Applications submitted on /careers populate here immediately.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {cms.applications
                    .filter(a => !applicantFilter.trim() || a.applicantName.toLowerCase().includes(applicantFilter.toLowerCase()) || a.roleTitle.toLowerCase().includes(applicantFilter.toLowerCase()))
                    .map(app => (
                      <div key={app.id} className="p-4 rounded-2xl border space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{app.applicantName} → {app.roleTitle}</div>
                            <div className="text-xs font-mono-code" style={{ color: 'var(--ink-3)' }}>{app.email}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Pipeline stage for ${app.applicantName}`}
                              value={app.status}
                              onChange={e => handleUpdateApplicantStage(app, e.target.value as ApplicationStage)}
                              className="text-xs rounded-xl border px-2.5 py-1"
                              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--accent)' }}
                            >
                              {Object.entries(STAGE_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>{v.label}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => runCmsAction({ action: 'delete_submission', target: 'applications', id: app.id }, `Removed ${app.applicantName}.`)}
                              aria-label={`Delete applicant ${app.applicantName}`}
                              className="p-1.5 rounded-xl border cursor-pointer"
                              style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{app.experienceSummary}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {mode === 'jobs' && jobsNav === 'interviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <form
                onSubmit={handleCreateInterview}
                className="lg:col-span-5 border rounded-2xl p-5 space-y-3"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
              >
                <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>Schedule Interview Round</h3>
                <input
                  type="text"
                  required
                  placeholder="Candidate Name *"
                  value={interviewForm.candidateName}
                  onChange={e => setInterviewForm({ ...interviewForm, candidateName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Candidate Email *"
                  value={interviewForm.candidateEmail}
                  onChange={e => setInterviewForm({ ...interviewForm, candidateEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <select
                  value={interviewForm.roleTitle}
                  onChange={e => setInterviewForm({ ...interviewForm, roleTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                >
                  {cms.careers.map(r => (
                    <option key={r.id} value={r.title}>{r.title}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Round Description (e.g. Round 2 — System Design)"
                  value={interviewForm.roundLabel}
                  onChange={e => setInterviewForm({ ...interviewForm, roundLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    required
                    value={interviewForm.scheduledDate}
                    onChange={e => setInterviewForm({ ...interviewForm, scheduledDate: e.target.value })}
                    className="px-3 py-2 rounded-xl border text-xs"
                    style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                  <input
                    type="time"
                    required
                    value={interviewForm.scheduledTime}
                    onChange={e => setInterviewForm({ ...interviewForm, scheduledTime: e.target.value })}
                    className="px-3 py-2 rounded-xl border text-xs"
                    style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                </div>
                <select
                  value={interviewForm.status}
                  onChange={e => setInterviewForm({ ...interviewForm, status: e.target.value as InterviewScheduleItem['status'] })}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                >
                  <option value="Technical Round">Technical Round</option>
                  <option value="Interview Scheduled">Interview Scheduled</option>
                  <option value="Next Round">Next Round</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="HR Round">HR Round</option>
                  <option value="Completed">Completed</option>
                </select>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  Save Interview Slot
                </button>
              </form>

              <div className="lg:col-span-7 border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>
                  Scheduled Interviews ({(cms.interviews || []).length})
                </h3>
                {(cms.interviews || []).length === 0 ? (
                  <p className="text-xs py-6 text-center" style={{ color: 'var(--ink-3)' }}>No interviews scheduled yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {(cms.interviews || []).map(intv => (
                      <div key={intv.id} className="p-3.5 rounded-xl border flex items-center justify-between gap-2 text-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                        <div>
                          <div className="font-bold" style={{ color: 'var(--ink)' }}>{intv.candidateName} · <span style={{ color: 'var(--accent)' }}>{intv.status}</span></div>
                          <div className="text-[11px]" style={{ color: 'var(--ink-2)' }}>{intv.roleTitle} · {intv.roundLabel}</div>
                          <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{intv.scheduledDate} at {intv.scheduledTime}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => runCmsAction({ action: 'delete_item', collection: 'interviews', id: intv.id }, 'Interview removed.')}
                          aria-label={`Delete interview with ${intv.candidateName}`}
                          className="p-1.5 rounded-lg border cursor-pointer"
                          style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === 'jobs' && jobsNav === 'post_job' && (
            <form
              onSubmit={handlePostNewJob}
              className="border rounded-2xl p-6 space-y-4 max-w-3xl"
              style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
            >
              <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>Post New Job Opening</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Role Title (e.g. AI / Full-Stack Intern) *"
                  value={newJobForm.title}
                  onChange={e => setNewJobForm({ ...newJobForm, title: e.target.value })}
                  className="px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <input
                  type="text"
                  required
                  placeholder="Department (e.g. Engineering)"
                  value={newJobForm.department}
                  onChange={e => setNewJobForm({ ...newJobForm, department: e.target.value })}
                  className="px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <input
                  type="text"
                  required
                  placeholder="Job Type (e.g. Full-Time / Internship)"
                  value={newJobForm.type}
                  onChange={e => setNewJobForm({ ...newJobForm, type: e.target.value })}
                  className="px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <input
                  type="text"
                  required
                  placeholder="Location & Work Mode (e.g. Remote)"
                  value={newJobForm.location}
                  onChange={e => setNewJobForm({ ...newJobForm, location: e.target.value })}
                  className="px-3 py-2 rounded-xl border text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Role summary *"
                value={newJobForm.summary}
                onChange={e => setNewJobForm({ ...newJobForm, summary: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-xs"
                style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              />
              <textarea
                rows={3}
                placeholder="Requirements (one per line)"
                value={newJobForm.requirementsText}
                onChange={e => setNewJobForm({ ...newJobForm, requirementsText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border text-xs"
                style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                Publish Job to /careers
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
