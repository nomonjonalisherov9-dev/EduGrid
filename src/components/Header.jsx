import React from 'react';
import { motion } from 'framer-motion';
import {
  Grid3X3,
  BookOpen,
  Shuffle,
  Archive,
  Sun,
  Moon,
  Database,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const LANGS = [
  { code: 'uz', label: 'UZ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export default function Header({
  activeTab,
  setActiveTab,
  dbConnected,
  counts,
}) {
  const { lang, setLang, theme, toggleTheme, t } = useApp();

  const navItems = [
    { id: 'bank', label: t('nav.bank'), icon: BookOpen, count: counts.questions },
    { id: 'generator', label: t('nav.generator'), icon: Shuffle },
    { id: 'saved', label: t('nav.saved'), icon: Archive, count: counts.testSets },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#0B1120]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo */}
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className="flex items-center gap-2.5 group text-left shrink-0"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#0D9488] dark:from-[#818CF8] dark:to-[#2DD4BF] text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#E2E8F0]">
                  {t('brand.name')}
                </span>
                <span
                  title={dbConnected ? t('common.connected') : t('common.notConnected')}
                  className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    dbConnected
                      ? 'bg-[#10B981]/12 text-[#10B981]'
                      : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                  }`}
                >
                  <Database className="h-2.5 w-2.5" />
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hidden sm:block">
                {t('brand.tagline')}
              </p>
            </div>
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#131C31]/90 border border-slate-200/70 dark:border-slate-700/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#4F46E5] dark:bg-[#818CF8] shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{item.label}</span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`relative z-10 text-xs px-1.5 py-0.5 rounded-md font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/80 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language + Theme + Admin */}
          <div className="flex items-center gap-2">
            {/* 3-Language Switcher */}
            <div className="flex items-center rounded-xl bg-slate-100 dark:bg-[#131C31] p-1 border border-slate-200/80 dark:border-slate-700/70">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                    lang === l.code
                      ? 'bg-white dark:bg-[#1E293B] text-[#4F46E5] dark:text-[#818CF8] shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Light / Dark Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
              aria-label={theme === 'dark' ? t('theme.light') : t('theme.dark')}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-200 hover:border-[#4F46E5]/50 dark:hover:border-[#818CF8]/50 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#F59E0B]" />
              ) : (
                <Moon className="h-4 w-4 text-[#4F46E5]" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Bottom-row Nav */}
        <div className="flex md:hidden items-center gap-1 pb-2.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white'
                    : 'bg-slate-100 dark:bg-[#131C31] text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
