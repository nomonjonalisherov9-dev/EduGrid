import React from 'react';
import { Grid3X3, Send, UserCheck, ShieldCheck } from 'lucide-react';
import { AUTHOR } from '../i18n/translations';
import { useApp } from '../context/AppContext';

export default function Footer({ onOpenAdmin }) {
  const { t } = useApp();

  return (
    <footer className="no-print mt-16 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-[#131C31]/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Brand summary */}
          <div className="flex items-start gap-3 max-w-md">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#0D9488] dark:from-[#818CF8] dark:to-[#2DD4BF] text-white shadow-sm">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                {t('brand.name')} — {t('brand.tagline')}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t('brand.subtitle')}
              </p>
            </div>
          </div>

          {/* Author, Telegram Channel & Admin Panel Button */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-100/90 dark:bg-[#0B1120]/70 border border-slate-200/70 dark:border-slate-700/60">
              <UserCheck className="h-4 w-4 text-[#4F46E5] dark:text-[#818CF8]" />
              <div className="text-xs leading-tight">
                <span className="block text-slate-500 dark:text-slate-400">
                  {t('brand.authorLabel')}
                </span>
                <span className="font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                  {AUTHOR.name}
                </span>
              </div>
            </div>

            <a
              href={AUTHOR.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#6366F1] text-white dark:text-[#0B1120] shadow-sm transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{AUTHOR.telegramHandle}</span>
            </a>

            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0D9488]/12 dark:bg-[#2DD4BF]/12 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/30 dark:border-[#2DD4BF]/30 hover:bg-[#0D9488] hover:text-white dark:hover:bg-[#2DD4BF] dark:hover:text-[#0B1120] transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{t('nav.admin')}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            © {new Date().getFullYear()} {t('brand.name')} · {AUTHOR.name}. {t('brand.allRights')}
          </span>
          <a
            href={AUTHOR.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#4F46E5] dark:text-[#818CF8] hover:underline font-medium"
          >
            {t('brand.telegramLabel')}: {AUTHOR.telegramHandle}
          </a>
        </div>
      </div>
    </footer>
  );
}
