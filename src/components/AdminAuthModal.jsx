import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Eye, EyeOff, X, ShieldCheck, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ADMIN_PASSWORD = 'n1monjon_alisherov';

export default function AdminAuthModal({ isOpen, onClose, onSuccess }) {
  const { t, addToast } = useApp();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setError(false);
      setShowPassword(false);
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError(false);
      addToast(t('admin.unlockedToast'), 'success');
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F46E5]/12 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="text-base font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                  {t('admin.loginTitle')}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {t('admin.loginSubtitle')}
              </p>

              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoFocus
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(false);
                  }}
                  placeholder={t('admin.passwordPlaceholder')}
                  className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] bg-[#F7F9FC] dark:bg-[#0B1120] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    error
                      ? 'border-[#EF4444] focus:ring-[#EF4444]'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-xs font-bold text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/25 rounded-xl px-3.5 py-2.5"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{t('admin.wrongPassword')}</span>
                </motion.div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#6366F1] text-white dark:text-[#0B1120] shadow-sm transition-colors"
                >
                  <Lock className="h-4 w-4" />
                  {t('admin.loginBtn')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
