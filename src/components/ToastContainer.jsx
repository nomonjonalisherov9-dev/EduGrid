import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isWarn = toast.type === 'warning';
          const Icon = isError ? XCircle : isWarn ? AlertTriangle : CheckCircle2;
          const colorClass = isError
            ? 'border-[#EF4444]/40 bg-white dark:bg-[#131C31] text-[#EF4444]'
            : isWarn
            ? 'border-[#F59E0B]/40 bg-white dark:bg-[#131C31] text-[#F59E0B]'
            : 'border-[#10B981]/40 bg-white dark:bg-[#131C31] text-[#10B981]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg ${colorClass}`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] flex-1">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
