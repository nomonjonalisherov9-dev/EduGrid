import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Archive, Calendar, Layers, Trash2, Eye, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import VariantPreviewAndPrint from './VariantPreviewAndPrint';

export default function SavedTestSets({
  testSets,
  categories,
  loading,
  onDeleteTestSet,
}) {
  const { t, getCategoryName } = useApp();
  const [selectedSet, setSelectedSet] = useState(null);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    await onDeleteTestSet(id);
    if (selectedSet?.id === id) setSelectedSet(null);
  };

  if (selectedSet) {
    return (
      <div className="space-y-5">
        <div className="no-print flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedSet(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#4F46E5] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('saved.title')}
          </button>
        </div>

        <VariantPreviewAndPrint
          title={selectedSet.title}
          institution={selectedSet.institution}
          variants={selectedSet.variants_data || []}
          answerKeys={selectedSet.answer_keys || []}
          includeStudentHeader
          isSaved
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#E2E8F0]">
          {t('saved.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {t('saved.subtitle')}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-40 rounded-2xl bg-white/70 dark:bg-[#131C31]/70 border border-slate-200/70 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : testSets.length === 0 ? (
        <div className="rounded-2xl bg-white/90 dark:bg-[#131C31]/90 border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <Archive className="h-10 w-10 mx-auto text-slate-400 mb-3" />
          <h3 className="text-base font-bold text-[#0F172A] dark:text-[#E2E8F0]">
            {t('saved.emptyTitle')}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t('saved.emptyDesc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {testSets.map((set, idx) => {
            const cat = set.category_id ? categoryMap[set.category_id] : null;
            return (
              <motion.div
                key={set.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.25) }}
                whileHover={{ y: -3 }}
                className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-soft dark:shadow-soft-dark flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#4F46E5]/10 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8]">
                      <Layers className="h-3.5 w-3.5" />
                      {cat ? getCategoryName(cat) : t('common.allCategories')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(set.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#E2E8F0] line-clamp-2">
                    {set.title}
                  </h3>
                  {set.institution && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      {set.institution}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1120]">
                      {set.variant_count} {t('common.variantsCount')}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1120]">
                      {set.questions_per_variant} {t('common.questionsCount')}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(set.created_at).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSet(set)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0D9488] hover:bg-[#0F766E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0B1120] transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {t('saved.openPreview')}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
