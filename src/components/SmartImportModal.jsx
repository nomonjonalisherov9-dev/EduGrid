import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles, FileText, Trash2, Upload, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseSmartImportText, SAMPLE_IMPORT_TEXT } from '../utils/parser';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function SmartImportModal({
  isOpen,
  onClose,
  categories,
  defaultCategoryId,
  onBatchSave,
}) {
  const { lang, t, getCategoryName, addToast } = useApp();
  const [rawText, setRawText] = useState('');
  const [parsed, setParsed] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCategoryId(
        (defaultCategoryId && defaultCategoryId !== 'all' ? defaultCategoryId : '') ||
          categories[0]?.id ||
          ''
      );
    }
  }, [isOpen, defaultCategoryId, categories]);

  useEffect(() => {
    setParsed(parseSmartImportText(rawText));
  }, [rawText]);

  const handleLoadSample = () => {
    setRawText(SAMPLE_IMPORT_TEXT[lang] || SAMPLE_IMPORT_TEXT.uz);
  };

  const handleSetCorrect = (tempId, letter) => {
    setParsed((prev) =>
      prev.map((item) =>
        item.tempId === tempId ? { ...item, correct_option: letter } : item
      )
    );
  };

  const handleRemoveItem = (tempId) => {
    setParsed((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const handleImportAll = async () => {
    if (!categoryId) {
      addToast(t('common.selectCategory'), 'warning');
      return;
    }
    if (parsed.length === 0) return;

    setSaving(true);
    try {
      const payload = parsed.map((item) => ({
        category_id: categoryId,
        difficulty,
        question_text: item.question_text,
        option_a: item.option_a,
        option_b: item.option_b,
        option_c: item.option_c,
        option_d: item.option_d,
        correct_option: item.correct_option,
      }));
      await onBatchSave(payload);
      setRawText('');
      onClose();
    } catch (err) {
      addToast(err.message || 'Import error', 'error');
    } finally {
      setSaving(false);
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
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488]/15 dark:bg-[#2DD4BF]/15 text-[#0D9488] dark:text-[#2DD4BF]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                    {t('smartImport.title')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                    {t('smartImport.subtitle')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Settings Bar */}
            <div className="px-6 py-3 bg-[#F7F9FC] dark:bg-[#0B1120]/70 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {t('smartImport.defaultCategoryLabel')}:
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131C31] px-3 py-1.5 text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                >
                  <option value="">{t('common.selectCategory')}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {getCategoryName(cat)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {t('smartImport.defaultDifficultyLabel')}:
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131C31] px-3 py-1.5 text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                >
                  <option value="easy">{t('common.easy')}</option>
                  <option value="medium">{t('common.medium')}</option>
                  <option value="hard">{t('common.hard')}</option>
                </select>
              </div>
            </div>

            {/* Body Split */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
              {/* Left: Raw text input */}
              <div className="p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('smartImport.inputLabel')}
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#4F46E5]/10 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8] hover:bg-[#4F46E5]/20 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {t('smartImport.loadSample')}
                    </button>
                    {rawText && (
                      <button
                        type="button"
                        onClick={() => setRawText('')}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-500 hover:text-[#EF4444] transition-colors"
                      >
                        {t('smartImport.clear')}
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={t('smartImport.placeholder')}
                  className="flex-1 min-h-[280px] w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] p-4 text-sm font-mono text-[#0F172A] dark:text-[#E2E8F0] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8] resize-none"
                />

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t('smartImport.formatHint')}
                </p>
              </div>

              {/* Right: Parsed live preview */}
              <div className="p-5 flex flex-col gap-3 bg-[#F7F9FC]/60 dark:bg-[#0B1120]/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('smartImport.previewTitle')}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#10B981]/15 text-[#10B981]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {parsed.length} {t('common.questionsCount')}
                  </span>
                </div>

                {parsed.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                    <Sparkles className="h-8 w-8 mb-2 opacity-40" />
                    <p className="text-sm max-w-xs">{t('smartImport.noParsed')}</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {parsed.map((item, idx) => (
                      <div
                        key={item.tempId}
                        className="rounded-xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 p-3.5 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="text-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                            <span className="text-[#4F46E5] dark:text-[#818CF8] mr-1.5">
                              {idx + 1}.
                            </span>
                            {item.question_text}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.tempId)}
                            className="p-1 rounded-lg text-slate-400 hover:text-[#EF4444]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {LETTERS.map((letter) => {
                            const text = item[`option_${letter.toLowerCase()}`];
                            const isCorrect = item.correct_option === letter;
                            return (
                              <button
                                key={letter}
                                type="button"
                                onClick={() => handleSetCorrect(item.tempId, letter)}
                                className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                                  isCorrect
                                    ? 'bg-[#10B981]/15 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7] font-bold'
                                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 hover:border-[#10B981]/60'
                                }`}
                              >
                                <span className="font-extrabold mr-1">{letter})</span>
                                {text}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={saving || parsed.length === 0}
                onClick={handleImportAll}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#0D9488] hover:bg-[#0F766E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0B1120] shadow-sm disabled:opacity-50 transition-colors"
              >
                <Upload className="h-4 w-4" />
                {saving
                  ? t('common.saving')
                  : `${t('smartImport.importBtn')} (${parsed.length})`}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
