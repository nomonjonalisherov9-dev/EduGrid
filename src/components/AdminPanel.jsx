import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Grid3X3,
  LayoutDashboard,
  FolderKanban,
  FileQuestion,
  Archive,
  Database,
  ArrowLeft,
  Sun,
  Moon,
  Send,
  UserCheck,
  Plus,
  Edit3,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AUTHOR } from '../i18n/translations';
import QuestionFormModal from './QuestionFormModal';

const LANGS = [
  { code: 'uz', label: 'UZ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

const COLOR_PRESETS = [
  '#4F46E5',
  '#0D9488',
  '#6366F1',
  '#F59E0B',
  '#EC4899',
  '#10B981',
  '#EF4444',
  '#3B82F6',
];

export default function AdminPanel({
  categories,
  questions,
  testSets,
  dbConnected,
  dbError,
  onRefresh,
  onExitAdmin,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onSaveQuestion,
  onDeleteQuestion,
  onBatchDeleteQuestions,
  onDeleteTestSet,
}) {
  const { lang, setLang, theme, toggleTheme, t, getCategoryName, addToast } = useApp();

  const [section, setSection] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Category form state
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({
    slug: '',
    name_uz: '',
    name_ru: '',
    name_en: '',
    color: '#4F46E5',
  });
  const [savingCat, setSavingCat] = useState(false);

  // Questions management state
  const [qSearch, setQSearch] = useState('');
  const [qCatFilter, setQCatFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState([]);
  const [qModalOpen, setQModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const stats = useMemo(() => {
    const easy = questions.filter((q) => q.difficulty === 'easy').length;
    const medium = questions.filter((q) => q.difficulty === 'medium').length;
    const hard = questions.filter((q) => q.difficulty === 'hard').length;
    const totalVariants = testSets.reduce((sum, s) => sum + (s.variant_count || 0), 0);
    return { easy, medium, hard, totalVariants };
  }, [questions, testSets]);

  const filteredQuestions = useMemo(() => {
    const query = qSearch.trim().toLowerCase();
    return questions.filter((q) => {
      if (qCatFilter !== 'all' && q.category_id !== qCatFilter) return false;
      if (!query) return true;
      return (
        q.question_text?.toLowerCase().includes(query) ||
        q.option_a?.toLowerCase().includes(query) ||
        q.option_b?.toLowerCase().includes(query) ||
        q.option_c?.toLowerCase().includes(query) ||
        q.option_d?.toLowerCase().includes(query)
      );
    });
  }, [questions, qSearch, qCatFilter]);

  const navItems = [
    { id: 'overview', label: t('admin.overview'), icon: LayoutDashboard },
    { id: 'categories', label: t('admin.categories'), icon: FolderKanban, badge: categories.length },
    { id: 'questions', label: t('admin.questions'), icon: FileQuestion, badge: questions.length },
    { id: 'testSets', label: t('admin.testSets'), icon: Archive, badge: testSets.length },
    { id: 'database', label: t('admin.database'), icon: Database },
  ];

  // Category CRUD handlers
  const openAddCategory = () => {
    setEditingCat(null);
    setCatForm({ slug: '', name_uz: '', name_ru: '', name_en: '', color: '#4F46E5' });
    setCatFormOpen(true);
  };

  const openEditCategory = (cat) => {
    setEditingCat(cat);
    setCatForm({
      slug: cat.slug || '',
      name_uz: cat.name_uz || '',
      name_ru: cat.name_ru || '',
      name_en: cat.name_en || '',
      color: cat.color || '#4F46E5',
    });
    setCatFormOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name_uz.trim()) {
      addToast(t('bank.validationError'), 'warning');
      return;
    }
    const slug =
      catForm.slug.trim() ||
      catForm.name_uz
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') ||
      `subject-${Date.now()}`;

    setSavingCat(true);
    try {
      const payload = {
        slug,
        name_uz: catForm.name_uz.trim(),
        name_ru: catForm.name_ru.trim() || catForm.name_uz.trim(),
        name_en: catForm.name_en.trim() || catForm.name_uz.trim(),
        color: catForm.color || '#4F46E5',
        icon: 'BookOpen',
      };
      if (editingCat) {
        await onUpdateCategory(editingCat.id, payload);
      } else {
        await onCreateCategory(payload);
      }
      setCatFormOpen(false);
    } catch (err) {
      addToast(err.message || 'Error', 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCat = async (id) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    await onDeleteCategory(id);
  };

  const toggleSelectQuestion = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(t('common.confirmDelete'))) return;
    await onBatchDeleteQuestions(selectedIds);
    setSelectedIds([]);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Sidebar Brand */}
      <div className="px-5 py-5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#0D9488] dark:from-[#818CF8] dark:to-[#2DD4BF] text-white shadow-sm">
            <Grid3X3 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-base font-extrabold text-[#0F172A] dark:text-[#E2E8F0] block">
              {t('brand.name')}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
              {t('admin.title')}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                active
                  ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120] shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {typeof item.badge === 'number' && (
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                    active
                      ? 'bg-white/20 text-white dark:bg-[#0B1120]/20 dark:text-[#0B1120]'
                      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('nav.backToSite')}
          </button>
        </div>
      </nav>

      {/* Bottom of Sidebar: Author & Clickable Telegram Channel */}
      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1120]/60">
        <div className="rounded-xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-3 space-y-2">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
            <div className="min-w-0 leading-tight">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {t('brand.authorLabel')}
              </span>
              <span className="block text-xs font-extrabold text-[#0F172A] dark:text-[#E2E8F0] truncate">
                {AUTHOR.name}
              </span>
            </div>
          </div>

          <a
            href={AUTHOR.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[#4F46E5]/10 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8] hover:bg-[#4F46E5] hover:text-white dark:hover:bg-[#818CF8] dark:hover:text-[#0B1120] transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{AUTHOR.telegramHandle}</span>
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9FC]/80 dark:bg-[#0B1120]/80">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#131C31]/90 backdrop-blur-xl sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#131C31] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-[#0B1120]/80 backdrop-blur-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-[#131C31] text-slate-700 dark:text-slate-200"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div className="flex items-center rounded-xl bg-slate-100 dark:bg-[#131C31] p-1 border border-slate-200/80 dark:border-slate-700/70">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                    lang === l.code
                      ? 'bg-white dark:bg-[#1E293B] text-[#4F46E5] dark:text-[#818CF8] shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-200"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#F59E0B]" />
              ) : (
                <Moon className="h-4 w-4 text-[#4F46E5]" />
              )}
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* 1. OVERVIEW */}
          {section === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Stat cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: t('admin.totalQuestions'),
                    value: questions.length,
                    color: '#4F46E5',
                  },
                  {
                    label: t('admin.totalCategories'),
                    value: categories.length,
                    color: '#0D9488',
                  },
                  {
                    label: t('admin.totalTestSets'),
                    value: testSets.length,
                    color: '#F59E0B',
                  },
                  {
                    label: t('admin.totalVariants'),
                    value: stats.totalVariants,
                    color: '#10B981',
                  },
                ].map((card, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-soft dark:shadow-soft-dark"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {card.label}
                    </span>
                    <p
                      className="mt-2 text-3xl font-extrabold"
                      style={{ color: card.color }}
                    >
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Charts row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Difficulty Distribution */}
                <div className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-soft dark:shadow-soft-dark space-y-4">
                  <h2 className="text-sm font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                    {t('admin.difficultyDist')}
                  </h2>
                  {[
                    { key: 'easy', count: stats.easy, color: '#10B981' },
                    { key: 'medium', count: stats.medium, color: '#F59E0B' },
                    { key: 'hard', count: stats.hard, color: '#EF4444' },
                  ].map((row) => {
                    const pct =
                      questions.length > 0
                        ? Math.round((row.count / questions.length) * 100)
                        : 0;
                    return (
                      <div key={row.key} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-slate-600 dark:text-slate-300">
                            {t(`common.${row.key}`)}
                          </span>
                          <span className="text-[#0F172A] dark:text-[#E2E8F0]">
                            {row.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-[#0B1120] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: row.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Category Distribution */}
                <div className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-5 shadow-soft dark:shadow-soft-dark space-y-3">
                  <h2 className="text-sm font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                    {t('admin.categoryDist')}
                  </h2>
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {categories.map((cat) => {
                      const count = questions.filter((q) => q.category_id === cat.id).length;
                      const pct =
                        questions.length > 0
                          ? Math.round((count / questions.length) * 100)
                          : 0;
                      return (
                        <div key={cat.id} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-700 dark:text-slate-300">
                              {getCategoryName(cat)}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {count} {t('common.questionsCount')}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 dark:bg-[#0B1120] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: cat.color || '#4F46E5',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. CATEGORIES MANAGEMENT */}
          {section === 'categories' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                  {t('admin.categories')} ({categories.length})
                </h2>
                <button
                  type="button"
                  onClick={openAddCategory}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] text-white dark:text-[#0B1120]"
                >
                  <Plus className="h-4 w-4" />
                  {t('admin.addCategory')}
                </button>
              </div>

              {catFormOpen && (
                <form
                  onSubmit={handleSaveCategory}
                  className="rounded-2xl bg-white dark:bg-[#131C31] border border-[#4F46E5]/40 p-5 shadow-soft space-y-4"
                >
                  <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                    {editingCat ? t('admin.editCategory') : t('admin.addCategory')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={catForm.name_uz}
                      onChange={(e) => setCatForm((f) => ({ ...f, name_uz: e.target.value }))}
                      placeholder={t('admin.nameUz')}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#0F172A] dark:text-[#E2E8F0]"
                    />
                    <input
                      type="text"
                      value={catForm.name_ru}
                      onChange={(e) => setCatForm((f) => ({ ...f, name_ru: e.target.value }))}
                      placeholder={t('admin.nameRu')}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#0F172A] dark:text-[#E2E8F0]"
                    />
                    <input
                      type="text"
                      value={catForm.name_en}
                      onChange={(e) => setCatForm((f) => ({ ...f, name_en: e.target.value }))}
                      placeholder={t('admin.nameEn')}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#0F172A] dark:text-[#E2E8F0]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-500">{t('admin.color')}:</span>
                      {COLOR_PRESETS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCatForm((f) => ({ ...f, color: c }))}
                          className={`h-6 w-6 rounded-full transition-transform ${
                            catForm.color === c ? 'scale-125 ring-2 ring-offset-2 ring-slate-400' : ''
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCatFormOpen(false)}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {t('common.cancel')}
                      </button>
                      <button
                        type="submit"
                        disabled={savingCat}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[#10B981] text-white"
                      >
                        {savingCat ? t('common.saving') : t('common.save')}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => {
                  const qCount = questions.filter((q) => q.category_id === cat.id).length;
                  return (
                    <div
                      key={cat.id}
                      className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-4 shadow-soft flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="h-10 w-10 rounded-xl shrink-0 flex items-center justify-center text-white font-extrabold text-sm"
                          style={{ backgroundColor: cat.color || '#4F46E5' }}
                        >
                          {getCategoryName(cat).slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#E2E8F0] truncate">
                            {getCategoryName(cat)}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {qCount} {t('common.questionsCount')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditCategory(cat)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#4F46E5] hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCat(cat.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444] hover:bg-[#EF4444]/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* 3. QUESTIONS MANAGEMENT */}
          {section === 'questions' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={qSearch}
                      onChange={(e) => setQSearch(e.target.value)}
                      placeholder={t('common.searchPlaceholder')}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-sm text-[#0F172A] dark:text-[#E2E8F0]"
                    />
                  </div>
                  <select
                    value={qCatFilter}
                    onChange={(e) => setQCatFilter(e.target.value)}
                    className="rounded-xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0]"
                  >
                    <option value="all">{t('common.allCategories')}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {getCategoryName(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {selectedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleBulkDelete}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EF4444] text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t('admin.deleteSelected')} ({selectedIds.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingQuestion(null);
                      setQModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120]"
                  >
                    <Plus className="h-4 w-4" />
                    {t('bank.addManual')}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 overflow-hidden shadow-soft">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-[#0B1120]/70 border-b border-slate-200 dark:border-slate-800 text-xs font-extrabold uppercase text-slate-500">
                      <tr>
                        <th className="p-3.5 w-10">
                          <input
                            type="checkbox"
                            checked={
                              filteredQuestions.length > 0 &&
                              selectedIds.length === filteredQuestions.length
                            }
                            onChange={(e) =>
                              setSelectedIds(
                                e.target.checked ? filteredQuestions.map((q) => q.id) : []
                              )
                            }
                          />
                        </th>
                        <th className="p-3.5">{t('bank.questionLabel')}</th>
                        <th className="p-3.5">{t('common.category')}</th>
                        <th className="p-3.5">{t('common.difficulty')}</th>
                        <th className="p-3.5 text-center">{t('common.correctAnswer')}</th>
                        <th className="p-3.5 text-right">{t('common.actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredQuestions.map((q) => {
                        const cat = categoryMap[q.category_id];
                        return (
                          <tr
                            key={q.id}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                          >
                            <td className="p-3.5">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(q.id)}
                                onChange={() => toggleSelectQuestion(q.id)}
                              />
                            </td>
                            <td className="p-3.5 font-medium text-[#0F172A] dark:text-[#E2E8F0] max-w-md truncate">
                              {q.question_text}
                            </td>
                            <td className="p-3.5 text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                              {cat ? getCategoryName(cat) : '-'}
                            </td>
                            <td className="p-3.5 text-xs font-bold whitespace-nowrap">
                              {t(`common.${q.difficulty}`)}
                            </td>
                            <td className="p-3.5 text-center">
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#10B981]/15 text-[#10B981] font-extrabold text-xs">
                                {q.correct_option}
                              </span>
                            </td>
                            <td className="p-3.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingQuestion(q);
                                  setQModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#4F46E5]"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (window.confirm(t('common.confirmDelete'))) {
                                    await onDeleteQuestion(q.id);
                                  }
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredQuestions.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-sm text-slate-500">
                            {t('common.noData')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. TEST SETS */}
          {section === 'testSets' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 overflow-hidden shadow-soft"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-[#0B1120]/70 border-b border-slate-200 dark:border-slate-800 text-xs font-extrabold uppercase text-slate-500">
                    <tr>
                      <th className="p-3.5">{t('generator.examTitleLabel')}</th>
                      <th className="p-3.5">{t('common.category')}</th>
                      <th className="p-3.5 text-center">{t('generator.variantCountLabel')}</th>
                      <th className="p-3.5 text-center">{t('common.questionsCount')}</th>
                      <th className="p-3.5">{t('common.createdAt')}</th>
                      <th className="p-3.5 text-right">{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {testSets.map((s) => {
                      const cat = s.category_id ? categoryMap[s.category_id] : null;
                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="p-3.5 font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                            {s.title}
                          </td>
                          <td className="p-3.5 text-xs text-slate-600 dark:text-slate-300">
                            {cat ? getCategoryName(cat) : t('common.allCategories')}
                          </td>
                          <td className="p-3.5 text-center font-bold">{s.variant_count}</td>
                          <td className="p-3.5 text-center font-bold">{s.questions_per_variant}</td>
                          <td className="p-3.5 text-xs text-slate-500">
                            {new Date(s.created_at).toLocaleDateString()}
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                if (window.confirm(t('common.confirmDelete'))) {
                                  await onDeleteTestSet(s.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {testSets.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-sm text-slate-500">
                          {t('common.noData')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* 5. DATABASE STATUS */}
          {section === 'database' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-white dark:bg-[#131C31] border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-soft space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      dbConnected
                        ? 'bg-[#10B981]/15 text-[#10B981]'
                        : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                    }`}
                  >
                    {dbConnected ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <AlertTriangle className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F172A] dark:text-[#E2E8F0]">
                      {dbConnected ? t('common.connected') : t('common.notConnected')}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {dbConnected
                        ? t('admin.dbConnectedDesc')
                        : t('admin.dbDisconnectedDesc')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onRefresh}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t('common.refresh')}
                </button>
              </div>

              {dbError && (
                <div className="rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 p-3 text-xs font-mono text-[#EF4444]">
                  {dbError}
                </div>
              )}
            </motion.div>
          )}
        </main>
      </div>

      {/* Question Add/Edit Modal */}
      <QuestionFormModal
        isOpen={qModalOpen}
        onClose={() => setQModalOpen(false)}
        categories={categories}
        editingQuestion={editingQuestion}
        defaultCategoryId={qCatFilter}
        onSubmit={onSaveQuestion}
      />
    </div>
  );
}
