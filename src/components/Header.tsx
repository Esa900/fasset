import type { User } from 'firebase/auth';
import { Bell } from 'lucide-react';
import { copy } from '../i18n';
import type { Language } from '../types';

interface HeaderProps {
  lang: Language;
  user: User | null;
  unreadCount: number;
  onSignIn: () => void;
  onOpenNotifications: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  lang,
  user,
  unreadCount,
  onSignIn,
  onOpenNotifications,
  onNavigateSection,
}: HeaderProps) {
  const t = copy[lang].nav;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#offer"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('offer');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded"
        >
          FassetVoucher
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#offer"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('offer');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.offer}
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('how-it-works');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.howItWorks}
          </a>
          <a
            href="#pay-usdt"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('pay-usdt');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.payUsdt}
          </a>
          <a
            href="#notifications"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('notifications');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.notifications}
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 cursor-pointer"
            >
              <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.notificationBoxBtn}</span>
              {unreadCount > 0 && (
                <span className="font-mono tabular-nums text-emerald-100">
                  ({unreadCount})
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer"
            >
              {t.signIn}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
