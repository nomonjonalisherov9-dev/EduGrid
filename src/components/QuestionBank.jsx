import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Sparkles,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  BookOpen,
  Layers,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import QuestionFormModal from './QuestionFormModal';
import SmartImportModal from './SmartImportModal';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuestionBank({
  categories,
  questions,
  loading,
  onSaveQuestion,
  onBatchSaveQuestions,
  onDeleteQuestion,
}) {
  const { t, getCategoryName } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [importOpen, setImportOpen] = useState(false);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts = { all: questions.length };
    questions.forEach((q) => {
      counts[q.category_id] = (counts[q.category_id] || 0) + 1;
    });
    return counts;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (selectedCategory !== 'all' && q.category_id !== selectedCategory) return false;
      if (selectedDifficulty !== 'all' && q.difficulty !== selectedDifficulty) return false;
      if (!query) return true;
      return (
        q.question_text?.toLowerCase().includes(query) ||
        q.option_a?.toLowerCase().includes(query) ||
        q.option_b?.toLowerCase().includes(query) ||
        q.option_c?.toLowerCase().includes(query) ||
        q.option_d?.toLowerCase().includes(query)
      );
    });
  }, [questions, selectedCategory, selectedDifficulty, searchQuery]);

  const handleOpenAdd = () => {
    setEditingQuestion(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (q) => {
    setEditingQuestion(q);
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    await onDeleteQuestion(id);
  };

  const getDifficultyStyle = (diff) => {
    if (diff === 'easy') return 'bg-[#10B981]/12 text-[#10B981] border-[#10B981]/25';
    if (diff === 'hard') return 'bg-[#EF4444]/12 text-[#EF4444] border-[#EF4444]/25';
    return 'bg-[#F59E0B]/12 text-[#F59E0B] border-[#F59E0B]/25';
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#E2E8F0]">
            {t('bank.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {t('bank.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-[#0D9488]/12 dark:bg-[#2DD4BF]/12 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/30 dark:border-[#2DD4BF]/30 hover:bg-[#0D9488] hover:text-white dark:hover:bg-[#2DD4BF] dark:hover:text-[#0B1120] transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            {t('bank.smartImport')}
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#6366F1] text-white dark:text-[#0B1120] shadow-md shadow-indigo-500/20 transition-colors"
          >
            <Plus className="h-4 w-4" />
            {t('bank.addManual')}
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition-all ${
            selectedCategory === 'all'
              ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120] border-transparent shadow-sm'
              : 'bg-white/90 dark:bg-[#131C31]/90 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:border-[#4F46E5]/50'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>{t('common.allCategories')}</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[11px] ${
              selectedCategory === 'all'
                ? 'bg-white/20 text-white dark:bg-[#0B1120]/20 dark:text-[#0B1120]'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            {categoryCounts.all || 0}
          </span>
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition-all ${
                active
                  ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120] border-transparent shadow-sm'
                  : 'bg-white/90 dark:bg-[#131C31]/90 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:border-[#4F46E5]/50'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: active ? 'currentColor' : cat.color || '#4F46E5' }}
              />
              <span>{getCategoryName(cat)}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] ${
                  active
                    ? 'bg-white/20 text-white dark:bg-[#0B1120]/20 dark:text-[#0B1120]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {categoryCounts[cat.id] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Difficulty Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('common.searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#131C31] border border-slate-200/90 dark:border-slate-700/80 text-sm text-[#0F172A] dark:text-[#E2E8F0] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8] shadow-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#131C31] border border-slate-200/90 dark:border-slate-700/80 shadow-sm">
          {['all', 'easy', 'medium', 'hard'].map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setSelectedDifficulty(diff)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                selectedDifficulty === diff
                  ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t(`common.${diff}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Questions Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 rounded-2xl bg-white/70 dark:bg-[#131C31]/70 border border-slate-200/70 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="rounded-2xl bg-white/90 dark:bg-[#131C31]/90 border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <BookOpen className="h-10 w-10 mx-auto text-slate-400 mb-3" />
          <h3 className="text-base font-bold text-[#0F172A] dark:text-[#E2E8F0]">
            {t('bank.emptyTitle')}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t('bank.emptyDesc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredQuestions.map((q, index) => {
            const cat = categoryMap[q.category_id];
            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.25) }}
                whileHover={{ y: -3 }}
                className="group rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/70 p-5 shadow-soft dark:shadow-soft-dark hover:border-[#4F46E5]/40 dark:hover:border-[#818CF8]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Meta Row */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {cat && (
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                          style={{
                            backgroundColor: `${cat.color || '#4F46E5'}18`,
                            color: cat.color || '#4F46E5',
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: cat.color || '#4F46E5' }}
                          />
                          {getCategoryName(cat)}
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${getDifficultyStyle(
                          q.difficulty
                        )}`}
                      >
                        {t(`common.${q.difficulty}`)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(q)}
                        title={t('common.edit')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#4F46E5] dark:hover:text-[#818CF8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(q.id)}
                        title={t('common.delete')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Question text */}
                  <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-[#E2E8F0] leading-snug mb-3.5">
                    {q.question_text}
                  </h3>

                  {/* Options A/B/C/D */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LETTERS.map((letter) => {
                      const val = q[`option_${letter.toLowerCase()}`];
                      const isCorrect = q.correct_option === letter;
                      return (
                        <div
                          key={letter}
                          className={`flex items-start gap-2 px-3 py-2 rounded-xl text-xs sm:text-[13px] border ${
                            isCorrect
                              ? 'bg-[#10B981]/12 border-[#10B981]/40 text-[#065F46] dark:text-[#6EE7B7] font-semibold'
                              : 'bg-[#F7F9FC] dark:bg-[#0B1120]/70 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span
                            className={`font-extrabold shrink-0 ${
                              isCorrect ? 'text-[#10B981]' : 'text-slate-400'
                            }`}
                          >
                            {letter})
                          </span>
                          <span className="flex-1 break-words">{val}</span>
                          {isCorrect && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981] shrink-0 mt-0.5" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <QuestionFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        categories={categories}
        editingQuestion={editingQuestion}
        defaultCategoryId={selectedCategory}
        onSubmit={onSaveQuestion}
      />

      <SmartImportModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        categories={categories}
        defaultCategoryId={selectedCategory}
        onBatchSave={onBatchSaveQuestions}
      />
    </div>
  );
}
