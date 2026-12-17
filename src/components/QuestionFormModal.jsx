import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';

const LETTERS = ['A', 'B', 'C', 'D'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

export default function QuestionFormModal({
  isOpen,
  onClose,
  categories,
  editingQuestion,
  defaultCategoryId,
  onSubmit,
}) {
  const { t, getCategoryName, addToast } = useApp();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    category_id: '',
    difficulty: 'medium',
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A',
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingQuestion) {
      setForm({
        category_id: editingQuestion.category_id || categories[0]?.id || '',
        difficulty: editingQuestion.difficulty || 'medium',
        question_text: editingQuestion.question_text || '',
        option_a: editingQuestion.option_a || '',
        option_b: editingQuestion.option_b || '',
        option_c: editingQuestion.option_c || '',
        option_d: editingQuestion.option_d || '',
        correct_option: editingQuestion.correct_option || 'A',
      });
    } else {
      setForm({
        category_id:
          (defaultCategoryId && defaultCategoryId !== 'all' ? defaultCategoryId : '') ||
          categories[0]?.id ||
          '',
        difficulty: 'medium',
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'A',
      });
    }
  }, [isOpen, editingQuestion, defaultCategoryId, categories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.category_id ||
      !form.question_text.trim() ||
      !form.option_a.trim() ||
      !form.option_b.trim() ||
      !form.option_c.trim() ||
      !form.option_d.trim()
    ) {
      addToast(t('bank.validationError'), 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          category_id: form.category_id,
          difficulty: form.difficulty,
          question_text: form.question_text.trim(),
          option_a: form.option_a.trim(),
          option_b: form.option_b.trim(),
          option_c: form.option_c.trim(),
          option_d: form.option_d.trim(),
          correct_option: form.correct_option,
        },
        editingQuestion?.id
      );
      onClose();
    } catch (err) {
      addToast(err.message || 'Error', 'error');
    } finally {
      setSubmitting(false);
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
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#131C31]/95 backdrop-blur">
              <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                {editingQuestion ? t('bank.editQuestionTitle') : t('bank.addQuestionTitle')}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Category & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    {t('common.category')}
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8]"
                  >
                    <option value="">{t('common.selectCategory')}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {getCategoryName(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    {t('common.difficulty')}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTIES.map((diff) => {
                      const active = form.difficulty === diff;
                      const activeColors =
                        diff === 'easy'
                          ? 'bg-[#10B981] text-white border-[#10B981]'
                          : diff === 'medium'
                          ? 'bg-[#F59E0B] text-white border-[#F59E0B]'
                          : 'bg-[#EF4444] text-white border-[#EF4444]';
                      return (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, difficulty: diff }))}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            active
                              ? activeColors
                              : 'border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {t(`common.${diff}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  {t('bank.questionLabel')}
                </label>
                <textarea
                  rows={3}
                  value={form.question_text}
                  onChange={(e) => setForm((f) => ({ ...f, question_text: e.target.value }))}
                  placeholder={t('bank.questionPlaceholder')}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-4 py-3 text-sm text-[#0F172A] dark:text-[#E2E8F0] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8]"
                />
              </div>

              {/* A / B / C / D Options */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    A / B / C / D
                  </label>
                  <span className="text-xs font-medium text-[#10B981]">
                    {t('bank.markCorrectHint')}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {LETTERS.map((letter) => {
                    const key = `option_${letter.toLowerCase()}`;
                    const isCorrect = form.correct_option === letter;
                    return (
                      <div key={letter} className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, correct_option: letter }))}
                          title={t('common.correctAnswer')}
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold border transition-all ${
                            isCorrect
                              ? 'bg-[#10B981] border-[#10B981] text-white shadow-sm shadow-emerald-500/25'
                              : 'bg-[#F7F9FC] dark:bg-[#0B1120] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#10B981]'
                          }`}
                        >
                          {isCorrect ? <Check className="h-4 w-4" /> : letter}
                        </button>
                        <input
                          type="text"
                          value={form[key]}
                          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                          placeholder={`${letter}) ${t('bank.optionPlaceholder')}`}
                          className={`flex-1 rounded-xl border px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-[#E2E8F0] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                            isCorrect
                              ? 'border-[#10B981]/60 bg-[#10B981]/5 focus:ring-[#10B981]'
                              : 'border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] focus:ring-[#4F46E5] dark:focus:ring-[#818CF8]'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#6366F1] text-white dark:text-[#0B1120] shadow-sm disabled:opacity-60 transition-colors"
                >
                  <Save className="h-4 w-4" />
                  {submitting ? t('common.saving') : t('common.save')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
