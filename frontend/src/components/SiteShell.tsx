'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, Sun, Moon, Sparkles } from 'lucide-react';
import { PwaInstallButton } from './PwaInstallButton';
import { SafeMediaImage } from './SafeMediaImage';
import { useCmsState } from '@/lib/cmsClient';
import {
  AnnouncementStrip,
  ExploreWorkspaceMenu,
  GlobalQuickSearch,
  AlertsBellButton,
  EnterpriseFooter,
  WEBSITE_PAGE_LINKS
} from './WorkspaceChrome';

export const PUBLIC_NAV_LINKS = WEBSITE_PAGE_LINKS;

interface SiteShellProps {
  children: React.ReactNode;
}

/**
 * Shared global website shell across all 10 public pages:
 * preserves Dark/Light theme, renders interconnected navigation, PWA Install CTA,
 * and dynamic brand/company metadata managed via Admin CMS.
 */
export function SiteShell({ children }: SiteShellProps) {
  const pathname = usePathname();
  const { cms } = useCmsState();
  const [theme, setTheme] = useState<'dark' | 'light'>('light');

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = localStorage.getItem('ricoz_theme') as 'dark' | 'light' | null;
      if (saved) setTheme(saved);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('ricoz_theme', next);
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 antialiased ${theme === 'dark' ? 'dark' : ''}`}
      style={{ background: 'var(--page)', color: 'var(--ink)' }}
    >
      <AnnouncementStrip brandName={cms.siteSettings.brandName} />

      <header
        className="sticky top-0 z-40 w-full border-b backdrop-blur-xl"
        style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <SafeMediaImage
                src={cms.siteSettings.logoUrl}
                alt={`${cms.siteSettings.brandName} logo`}
                width={34}
                height={34}
                className="h-8 w-8 rounded-xl object-cover shadow-xs transition-transform group-hover:scale-105"
                fallback={
                  <div
                    className="h-8 w-8 rounded-xl flex items-center justify-center shadow-xs transition-transform group-hover:scale-105"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    <Bot className="h-4 w-4" />
                  </div>
                }
              />
              <span className="font-editorial text-lg font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                {cms.siteSettings.brandName}
              </span>
            </Link>
            <ExploreWorkspaceMenu />
          </div>

          <GlobalQuickSearch cms={cms} />

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors hover:opacity-90"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span>AI Workspace</span>
            </Link>
            <AlertsBellButton cms={cms} />
            <PwaInstallButton compact />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-full border cursor-pointer transition-colors"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              title="Switch Dark / Light Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="border-t" style={{ borderColor: 'var(--line)' }}>
          <nav
            aria-label="Global Website Navigation"
            className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center gap-1.5"
          >
            {PUBLIC_NAV_LINKS.map(item => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: isActive ? 'var(--accent)' : 'transparent',
                    color: isActive ? 'var(--on-accent)' : 'var(--ink-2)',
                    border: isActive ? '1px solid var(--accent)' : '1px solid transparent'
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      <EnterpriseFooter />
    </div>
  );
}
