import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Printer,
  Copy,
  FileDown,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  KeyRound,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatAnswerKeysText, downloadWordDocument } from '../utils/shuffler';
import { AUTHOR } from '../i18n/translations';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function VariantPreviewAndPrint({
  title,
  institution,
  variants,
  answerKeys,
  includeStudentHeader = true,
  onSaveToDb,
  savingToDb = false,
  isSaved = false,
}) {
  const { t, addToast } = useApp();
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);

  const safeIdx = Math.min(activeVariantIdx, Math.max(0, variants.length - 1));
  const currentVariant = variants[safeIdx];

  const triggerPrint = (mode = 'all') => {
    document.body.classList.remove('print-mode-variants', 'print-mode-keys');
    if (mode === 'variants') document.body.classList.add('print-mode-variants');
    if (mode === 'keys') document.body.classList.add('print-mode-keys');

    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.body.classList.remove('print-mode-variants', 'print-mode-keys');
      }, 300);
    }, 60);
  };

  const handleCopyKeys = async () => {
    const text = formatAnswerKeysText(answerKeys, t('generator.variantLabel'), title);
    try {
      await navigator.clipboard.writeText(text);
      addToast(t('common.copied'), 'success');
    } catch {
      addToast('Clipboard error', 'error');
    }
  };

  const handleDownloadWord = () => {
    downloadWordDocument({
      title,
      institution,
      variants,
      answerKeys,
      includeStudentHeader,
      labels: {
        variantLabel: t('generator.variantLabel'),
        answerKeysTitle: t('generator.answerKeysTitle'),
        studentName: t('generator.studentName'),
        studentGroup: t('generator.studentGroup'),
        studentDate: t('generator.studentDate'),
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Action Toolbar (Hidden in print) */}
      <div className="no-print rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-4 shadow-soft dark:shadow-soft-dark flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {onSaveToDb && (
            <button
              type="button"
              disabled={savingToDb || isSaved}
              onClick={onSaveToDb}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                isSaved
                  ? 'bg-[#10B981]/15 text-[#10B981] cursor-default'
                  : 'bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#6366F1] text-white dark:text-[#0B1120] shadow-sm'
              }`}
            >
              {isSaved ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {savingToDb
                ? t('common.saving')
                : isSaved
                ? t('generator.savedSuccess')
                : t('generator.saveToDbBtn')}
            </button>
          )}

          <button
            type="button"
            onClick={() => triggerPrint('all')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0D9488] hover:bg-[#0F766E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0B1120] transition-colors"
          >
            <Printer className="h-4 w-4" />
            {t('generator.printAll')}
          </button>

          <button
            type="button"
            onClick={() => triggerPrint('variants')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            {t('generator.printVariantsOnly')}
          </button>

          <button
            type="button"
            onClick={() => triggerPrint('keys')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <KeyRound className="h-3.5 w-3.5" />
            {t('generator.printKeysOnly')}
          </button>

          <button
            type="button"
            onClick={handleDownloadWord}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <FileDown className="h-3.5 w-3.5" />
            {t('generator.downloadWord')}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAnswers((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
            showAnswers
              ? 'bg-[#10B981]/12 border-[#10B981]/40 text-[#10B981]'
              : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          {showAnswers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {t('generator.showAnswersInPreview')}
        </button>
      </div>

      {/* Screen Preview: Variant Tabs + Sheet */}
      <div className="no-print space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {variants.map((v, idx) => (
            <button
              key={v.label}
              type="button"
              onClick={() => setActiveVariantIdx(idx)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition-all ${
                idx === safeIdx
                  ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120] border-transparent shadow-sm'
                  : 'bg-white dark:bg-[#131C31] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#4F46E5]'
              }`}
            >
              {t('generator.variantLabel')} {v.label}
            </button>
          ))}
        </div>

        {currentVariant && (
          <motion.div
            key={currentVariant.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-6 sm:p-8 shadow-soft dark:shadow-soft-dark"
          >
            {/* Exam Header */}
            <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-5 mb-6">
              {institution && (
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {institution}
                </p>
              )}
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                {title}
              </h2>
              <div className="mt-2 inline-flex items-center px-3.5 py-1 rounded-full text-xs font-extrabold bg-[#4F46E5]/10 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8]">
                {t('generator.variantLabel')} {currentVariant.label}
              </div>

              {includeStudentHeader && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-left text-xs text-slate-600 dark:text-slate-400 pt-4 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <span>{t('generator.studentName')}</span>
                  <span>{t('generator.studentGroup')}</span>
                  <span>{t('generator.studentDate')}</span>
                </div>
              )}
            </div>

            {/* Questions List */}
            <div className="space-y-5">
              {currentVariant.questions.map((q) => (
                <div key={`${currentVariant.label}-${q.number}`} className="space-y-2.5">
                  <p className="text-sm sm:text-[15px] font-bold text-[#0F172A] dark:text-[#E2E8F0] leading-snug">
                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-lg bg-[#4F46E5]/10 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8] text-xs font-extrabold mr-2">
                      {q.number}
                    </span>
                    {q.question_text}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                    {LETTERS.map((letter) => {
                      const isCorrect = showAnswers && q.correct_option === letter;
                      return (
                        <div
                          key={letter}
                          className={`px-3 py-2 rounded-xl text-xs sm:text-sm border ${
                            isCorrect
                              ? 'bg-[#10B981]/12 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7] font-bold'
                              : 'bg-[#F7F9FC] dark:bg-[#0B1120]/70 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="font-extrabold mr-1.5">{letter})</span>
                          {q.options[letter]}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Unified Answer Keys Table (Screen) */}
        <div className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-soft dark:shadow-soft-dark">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#0D9488] dark:text-[#2DD4BF]" />
              <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                {t('generator.answerKeysTitle')}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCopyKeys}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-200 hover:bg-[#4F46E5] hover:text-white transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
              {t('generator.copyKeys')}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2.5 px-3 text-left text-xs font-extrabold uppercase text-slate-500 dark:text-slate-400">
                    #
                  </th>
                  {answerKeys.map((vk) => (
                    <th
                      key={vk.label}
                      className="py-2.5 px-3 text-center text-xs font-extrabold uppercase text-[#4F46E5] dark:text-[#818CF8]"
                    >
                      {t('generator.variantLabel')} {vk.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(answerKeys[0]?.keys || []).map((_, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2 px-3 font-bold text-slate-500 dark:text-slate-400">
                      {rowIdx + 1}
                    </td>
                    {answerKeys.map((vk) => (
                      <td key={vk.label} className="py-2 px-3 text-center">
                        <span className="inline-flex items-center justify-center h-7 w-7 rounded-lg bg-[#10B981]/12 text-[#10B981] font-extrabold text-xs">
                          {vk.keys[rowIdx]?.answer || '-'}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ============================================================
          DEDICATED PRINT LAYOUT (Hidden on screen, crisp on A4 print)
         ============================================================ */}
      <div className="hidden print-only text-[#0F172A] bg-white">
        {/* All Variants Section */}
        <div className="print-section-variants">
          {variants.map((variant, vIdx) => (
            <div
              key={variant.label}
              className={vIdx > 0 ? 'print-page-break' : ''}
            >
              <div className="text-center border-b-2 border-slate-800 pb-3 mb-4">
                {institution && (
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    {institution}
                  </p>
                )}
                <h1 className="text-lg font-extrabold mt-0.5">{title}</h1>
                <p className="text-sm font-bold mt-1">
                  {t('generator.variantLabel')} {variant.label}
                </p>

                {includeStudentHeader && (
                  <div className="mt-3 flex justify-between text-xs text-slate-700 pt-2 border-t border-slate-300">
                    <span>{t('generator.studentName')}</span>
                    <span>{t('generator.studentGroup')}</span>
                    <span>{t('generator.studentDate')}</span>
                  </div>
                )}
              </div>

              <div className="space-y-3.5">
                {variant.questions.map((q) => (
                  <div key={q.number} className="print-avoid-break">
                    <p className="text-[13px] font-bold mb-1">
                      {q.number}. {q.question_text}
                    </p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 pl-4 text-[12px]">
                      {LETTERS.map((letter) => (
                        <div key={letter}>
                          <span className="font-bold mr-1">{letter})</span>
                          {q.options[letter]}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Answer Keys Page */}
        <div className="print-section-keys print-page-break">
          <div className="text-center border-b-2 border-slate-800 pb-3 mb-5">
            {institution && <p className="text-xs text-slate-600">{institution}</p>}
            <h1 className="text-lg font-extrabold">
              {title} — {t('generator.answerKeysTitle')}
            </h1>
          </div>

          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="border border-slate-400 px-2 py-1.5 bg-slate-100">#</th>
                {answerKeys.map((vk) => (
                  <th
                    key={vk.label}
                    className="border border-slate-400 px-2 py-1.5 bg-slate-100 font-bold"
                  >
                    {t('generator.variantLabel')} {vk.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(answerKeys[0]?.keys || []).map((_, rowIdx) => (
                <tr key={rowIdx}>
                  <td className="border border-slate-400 px-2 py-1 text-center font-bold bg-slate-50">
                    {rowIdx + 1}
                  </td>
                  {answerKeys.map((vk) => (
                    <td
                      key={vk.label}
                      className="border border-slate-400 px-2 py-1 text-center font-bold"
                    >
                      {vk.keys[rowIdx]?.answer || '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-6 text-[10px] text-center text-slate-500">
            {t('brand.name')} · {t('brand.authorLabel')}: {AUTHOR.name} ({AUTHOR.telegramHandle})
          </p>
        </div>
      </div>
    </div>
  );
}
