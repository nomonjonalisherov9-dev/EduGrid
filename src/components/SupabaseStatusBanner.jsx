import React from 'react';
import { AlertTriangle, Database, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SupabaseStatusBanner({ configured, dbError, onRetry }) {
  const { t } = useApp();

  if (configured && !dbError) return null;

  return (
    <div className="no-print mb-6 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 dark:bg-[#F59E0B]/10 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/20 text-[#F59E0B]">
          {configured ? <AlertTriangle className="h-5 w-5" /> : <Database className="h-5 w-5" />}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#E2E8F0]">
            {configured ? t('supabaseBanner.errorTitle') : t('supabaseBanner.title')}
          </h3>

          {configured ? (
            <div className="mt-1 space-y-1.5">
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {t('supabaseBanner.errorHint')}
              </p>
              <p className="text-xs font-mono text-[#EF4444] break-all">{dbError}</p>
            </div>
          ) : (
            <div className="mt-1.5 space-y-2">
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {t('supabaseBanner.desc')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
                <div className="rounded-xl bg-white/80 dark:bg-[#131C31]/80 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/70">
                  {t('supabaseBanner.step1')}
                </div>
                <div className="rounded-xl bg-white/80 dark:bg-[#131C31]/80 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/70">
                  {t('supabaseBanner.step2')}
                </div>
                <div className="rounded-xl bg-white/80 dark:bg-[#131C31]/80 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/70">
                  {t('supabaseBanner.step3')}
                </div>
              </div>
            </div>
          )}
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#4F46E5] transition-colors shrink-0 self-start"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t('common.refresh')}
          </button>
        )}
      </div>
    </div>
  );
}
