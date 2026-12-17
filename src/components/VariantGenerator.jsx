import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Shuffle, Sliders, AlertCircle, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateExamVariants } from '../utils/shuffler';
import VariantPreviewAndPrint from './VariantPreviewAndPrint';

const QUICK_VARIANT_COUNTS = [2, 3, 4, 6];

export default function VariantGenerator({
  categories,
  questions,
  onSaveTestSet,
}) {
  const { t, getCategoryName, addToast } = useApp();

  const [examTitle, setExamTitle] = useState('');
  const [institution, setInstitution] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [variantCount, setVariantCount] = useState(4);
  const [questionsPerVariant, setQuestionsPerVariant] = useState(10);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [includeStudentHeader, setIncludeStudentHeader] = useState(true);

  const [generated, setGenerated] = useState(null);
  const [savingToDb, setSavingToDb] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const filteredPool = useMemo(() => {
    return questions.filter((q) => {
      if (categoryId !== 'all' && q.category_id !== categoryId) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [questions, categoryId, difficulty]);

  const effectivePerVariant = Math.min(
    Math.max(1, Number(questionsPerVariant) || 1),
    Math.max(1, filteredPool.length)
  );

  const handleGenerate = () => {
    if (filteredPool.length === 0) {
      addToast(t('generator.notEnoughQuestions'), 'warning');
      return;
    }

    const selectedCat = categories.find((c) => c.id === categoryId);
    const defaultTitle = selectedCat
      ? `${getCategoryName(selectedCat)} — ${t('brand.name')}`
      : `${t('common.allCategories')} — ${t('brand.name')}`;

    const finalTitle = examTitle.trim() || defaultTitle;

    const { variants, answerKeys } = generateExamVariants({
      questions: filteredPool,
      variantCount,
      questionsPerVariant: effectivePerVariant,
      shuffleQuestions,
      shuffleOptions,
    });

    setGenerated({
      title: finalTitle,
      institution: institution.trim(),
      category_id: categoryId === 'all' ? null : categoryId,
      variant_count: variants.length,
      questions_per_variant: effectivePerVariant,
      shuffle_questions: shuffleQuestions,
      shuffle_options: shuffleOptions,
      includeStudentHeader,
      variants,
      answerKeys,
    });
    setIsSaved(false);
  };

  const handleSaveToDb = async () => {
    if (!generated) return;
    setSavingToDb(true);
    try {
      await onSaveTestSet({
        title: generated.title,
        institution: generated.institution,
        category_id: generated.category_id,
        variant_count: generated.variant_count,
        questions_per_variant: generated.questions_per_variant,
        shuffle_questions: generated.shuffle_questions,
        shuffle_options: generated.shuffle_options,
        variants_data: generated.variants,
        answer_keys: generated.answerKeys,
      });
      setIsSaved(true);
    } catch (err) {
      addToast(err.message || 'Save error', 'error');
    } finally {
      setSavingToDb(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#E2E8F0]">
          {t('generator.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {t('generator.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Settings Panel */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="no-print lg:col-span-4 rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-soft dark:shadow-soft-dark space-y-5 lg:sticky lg:top-24"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <Sliders className="h-4 w-4 text-[#4F46E5] dark:text-[#818CF8]" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#E2E8F0]">
              {t('generator.settingsTitle')}
            </h2>
          </div>

          {/* Exam Title */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('generator.examTitleLabel')}
            </label>
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder={t('generator.examTitlePlaceholder')}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-[#E2E8F0] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            />
          </div>

          {/* Institution */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('generator.institutionLabel')}
            </label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder={t('generator.institutionPlaceholder')}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-[#E2E8F0] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            />
          </div>

          {/* Subject & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                {t('common.category')}
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
              >
                <option value="all">{t('common.allCategories')}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryName(cat)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                {t('common.difficulty')}
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
              >
                <option value="all">{t('common.all')}</option>
                <option value="easy">{t('common.easy')}</option>
                <option value="medium">{t('common.medium')}</option>
                <option value="hard">{t('common.hard')}</option>
              </select>
            </div>
          </div>

          {/* Available pool badge */}
          <div
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold ${
              filteredPool.length > 0
                ? 'bg-[#10B981]/10 text-[#10B981]'
                : 'bg-[#F59E0B]/12 text-[#F59E0B]'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {filteredPool.length === 0 && <AlertCircle className="h-4 w-4" />}
              {t('generator.availableQuestions')}:
            </span>
            <span>
              {filteredPool.length} {t('common.questionsCount')}
            </span>
          </div>

          {/* Variant Count */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('generator.variantCountLabel')}
              </label>
              <span className="text-xs font-extrabold text-[#4F46E5] dark:text-[#818CF8]">
                {variantCount}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {QUICK_VARIANT_COUNTS.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setVariantCount(num)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    variantCount === num
                      ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120] border-transparent'
                      : 'bg-[#F7F9FC] dark:bg-[#0B1120] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {num}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={26}
                value={variantCount}
                onChange={(e) =>
                  setVariantCount(Math.min(26, Math.max(1, Number(e.target.value) || 1)))
                }
                className="w-16 py-2 px-2 rounded-xl text-center text-xs font-bold border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#E2E8F0]"
              />
            </div>
          </div>

          {/* Questions per Variant */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('generator.questionsPerVariantLabel')}
              </label>
              <span className="text-xs font-extrabold text-[#0D9488] dark:text-[#2DD4BF]">
                {filteredPool.length > 0 ? effectivePerVariant : 0} / {filteredPool.length}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={Math.max(1, filteredPool.length)}
              value={effectivePerVariant}
              disabled={filteredPool.length === 0}
              onChange={(e) => setQuestionsPerVariant(Number(e.target.value))}
              className="w-full accent-[#4F46E5] dark:accent-[#818CF8]"
            />
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 pt-1">
            {[
              {
                checked: shuffleQuestions,
                set: setShuffleQuestions,
                label: t('generator.shuffleQuestions'),
              },
              {
                checked: shuffleOptions,
                set: setShuffleOptions,
                label: t('generator.shuffleOptions'),
              },
              {
                checked: includeStudentHeader,
                set: setIncludeStudentHeader,
                label: t('generator.includeStudentHeader'),
              },
            ].map((opt, idx) => (
              <label
                key={idx}
                className="flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm text-slate-700 dark:text-slate-300"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          {/* Generate CTA */}
          <button
            type="button"
            disabled={filteredPool.length === 0}
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-extrabold bg-gradient-to-r from-[#4F46E5] to-[#0D9488] dark:from-[#818CF8] dark:to-[#2DD4BF] text-white dark:text-[#0B1120] shadow-lg shadow-indigo-500/20 hover:opacity-95 disabled:opacity-50 transition-all"
          >
            <Shuffle className="h-4 w-4" />
            {t('generator.generateBtn')}
          </button>
        </motion.div>

        {/* Right Preview Area */}
        <div className="lg:col-span-8">
          {!generated ? (
            <div className="no-print rounded-2xl bg-white/90 dark:bg-[#131C31]/90 border border-dashed border-slate-300 dark:border-slate-700 p-12 sm:p-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4F46E5]/10 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8]">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                {t('generator.noGeneratedTitle')}
              </h3>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {t('generator.noGeneratedDesc')}
              </p>
            </div>
          ) : (
            <VariantPreviewAndPrint
              title={generated.title}
              institution={generated.institution}
              variants={generated.variants}
              answerKeys={generated.answerKeys}
              includeStudentHeader={generated.includeStudentHeader}
              onSaveToDb={handleSaveToDb}
              savingToDb={savingToDb}
              isSaved={isSaved}
            />
          )}
        </div>
      </div>
    </div>
  );
}
