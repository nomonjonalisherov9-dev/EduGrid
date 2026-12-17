import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Shuffle,
  Sparkles,
  Printer,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  ArrowRight,
  BookOpen,
  Layers,
  Archive,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const AUTOPLAY_INTERVAL_MS = 5000;

export default function HeroSlider({ counts, onNavigate }) {
  const { t } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const slides = [
    {
      id: 'shuffler',
      badge: t('slider.slide1Badge'),
      title: t('slider.slide1Title'),
      desc: t('slider.slide1Desc'),
      cta: t('slider.slide1Cta'),
      targetTab: 'generator',
      icon: Shuffle,
      gradient:
        'from-[#4F46E5]/15 via-[#4F46E5]/5 to-[#0D9488]/15 dark:from-[#818CF8]/20 dark:via-[#131C31]/80 dark:to-[#2DD4BF]/15',
      accentColor: 'text-[#4F46E5] dark:text-[#818CF8]',
      badgeBg: 'bg-[#4F46E5]/12 dark:bg-[#818CF8]/20 text-[#4F46E5] dark:text-[#818CF8]',
    },
    {
      id: 'smart-import',
      badge: t('slider.slide2Badge'),
      title: t('slider.slide2Title'),
      desc: t('slider.slide2Desc'),
      cta: t('slider.slide2Cta'),
      targetTab: 'bank',
      icon: Sparkles,
      gradient:
        'from-[#0D9488]/15 via-[#0D9488]/5 to-[#4F46E5]/15 dark:from-[#2DD4BF]/20 dark:via-[#131C31]/80 dark:to-[#818CF8]/15',
      accentColor: 'text-[#0D9488] dark:text-[#2DD4BF]',
      badgeBg: 'bg-[#0D9488]/12 dark:bg-[#2DD4BF]/20 text-[#0D9488] dark:text-[#2DD4BF]',
    },
    {
      id: 'print-export',
      badge: t('slider.slide3Badge'),
      title: t('slider.slide3Title'),
      desc: t('slider.slide3Desc'),
      cta: t('slider.slide3Cta'),
      targetTab: 'saved',
      icon: Printer,
      gradient:
        'from-[#6366F1]/15 via-[#10B981]/5 to-[#0D9488]/15 dark:from-[#818CF8]/20 dark:via-[#131C31]/80 dark:to-[#10B981]/15',
      accentColor: 'text-[#10B981]',
      badgeBg: 'bg-[#10B981]/12 text-[#10B981]',
    },
  ];

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!autoplay || isHovered) return undefined;
    const timer = setInterval(nextSlide, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [autoplay, isHovered, nextSlide]);

  const current = slides[activeIndex];
  const SlideIcon = current.icon;

  return (
    <section
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="no-print mb-8 relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-700/70 bg-white/85 dark:bg-[#131C31]/85 backdrop-blur-xl shadow-soft dark:shadow-soft-dark"
    >
      {/* Dynamic Soft Gradient Backdrop */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${current.gradient} transition-colors duration-700 pointer-events-none`}
      />

      <div className="relative z-10 p-6 sm:p-8 lg:p-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Slide Content */}
          <div className="lg:col-span-8 min-h-[175px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.32, ease: 'easeOut' }}
                className="space-y-3.5"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wider uppercase w-fit border border-current/15 shadow-sm backdrop-blur-sm bg-white/60 dark:bg-[#0B1120]/50">
                  <SlideIcon className={`h-3.5 w-3.5 ${current.accentColor}`} />
                  <span className={current.accentColor}>{current.badge}</span>
                </div>

                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#E2E8F0] leading-tight">
                  {current.title}
                </h2>

                <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {current.desc}
                </p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate(current.targetTab)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#6366F1] text-white dark:text-[#0B1120] shadow-md shadow-indigo-500/20 transition-all hover:translate-x-0.5"
                  >
                    <span>{current.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Live Stats Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-white/85 dark:bg-[#0B1120]/70 border border-slate-200/80 dark:border-slate-700/70 p-4 sm:p-5 backdrop-blur-md space-y-3">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('slider.liveStats')}
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-[#F7F9FC] dark:bg-[#131C31] p-3 text-center border border-slate-200/60 dark:border-slate-800">
                  <BookOpen className="h-4 w-4 mx-auto text-[#4F46E5] dark:text-[#818CF8] mb-1" />
                  <span className="block text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                    {counts.questions}
                  </span>
                  <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                    {t('common.questionsCount')}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F9FC] dark:bg-[#131C31] p-3 text-center border border-slate-200/60 dark:border-slate-800">
                  <Layers className="h-4 w-4 mx-auto text-[#0D9488] dark:text-[#2DD4BF] mb-1" />
                  <span className="block text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                    {counts.categories}
                  </span>
                  <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                    {t('admin.totalCategories')}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F9FC] dark:bg-[#131C31] p-3 text-center border border-slate-200/60 dark:border-slate-800">
                  <Archive className="h-4 w-4 mx-auto text-[#10B981] mb-1" />
                  <span className="block text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                    {counts.testSets}
                  </span>
                  <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                    {t('nav.saved')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls Bar: Dots + Autoplay Toggle + Prev/Next */}
        <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
          {/* Slide Indicators */}
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? 'w-8 bg-[#4F46E5] dark:bg-[#818CF8]'
                    : 'w-2.5 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          {/* Autoplay & Arrows */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoplay((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                autoplay
                  ? 'bg-[#10B981]/12 border-[#10B981]/30 text-[#10B981]'
                  : 'bg-slate-100 dark:bg-[#0B1120] border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              {autoplay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoplay ? t('slider.autoplayOn') : t('slider.autoplayOff')}</span>
            </button>

            <button
              type="button"
              onClick={prevSlide}
              aria-label={t('slider.prev')}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 dark:bg-[#0B1120]/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#4F46E5] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label={t('slider.next')}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 dark:bg-[#0B1120]/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#4F46E5] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Smooth Autoplay Progress Line */}
      {autoplay && !isHovered && (
        <motion.div
          key={`progress-${activeIndex}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: AUTOPLAY_INTERVAL_MS / 1000, ease: 'linear' }}
          style={{ transformOrigin: 'left' }}
          className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#4F46E5] to-[#0D9488] dark:from-[#818CF8] dark:to-[#2DD4BF]"
        />
      )}
    </section>
  );
}
