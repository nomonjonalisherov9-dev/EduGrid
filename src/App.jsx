import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import {
  isSupabaseConfigured,
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  fetchQuestions,
  createQuestion,
  createQuestionsBatch,
  updateQuestion,
  deleteQuestion,
  deleteQuestionsBatch,
  fetchTestSets,
  createTestSet,
  deleteTestSet,
} from './lib/supabase';
import AnimatedBackground from './components/AnimatedBackground';
import Header from './components/Header';
import HeroSlider from './components/HeroSlider';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import SupabaseStatusBanner from './components/SupabaseStatusBanner';
import QuestionBank from './components/QuestionBank';
import VariantGenerator from './components/VariantGenerator';
import SavedTestSets from './components/SavedTestSets';
import AdminPanel from './components/AdminPanel';
import AdminAuthModal from './components/AdminAuthModal';

function EduGridApp() {
  const { t, addToast } = useApp();

  const [mode, setMode] = useState('main'); // 'main' | 'admin'
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminAuthOpen, setAdminAuthOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('bank'); // 'bank' | 'generator' | 'saved'

  const handleRequestAdmin = () => {
    if (adminUnlocked) {
      setMode('admin');
    } else {
      setAdminAuthOpen(true);
    }
  };

  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [testSets, setTestSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(null);

  const loadAllData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setDbError(null);
      return;
    }

    setLoading(true);
    setDbError(null);
    try {
      const [cats, qs, sets] = await Promise.all([
        fetchCategories(),
        fetchQuestions(),
        fetchTestSets(),
      ]);
      setCategories(cats);
      setQuestions(qs);
      setTestSets(sets);
    } catch (err) {
      setDbError(err.message || 'Supabase error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const dbConnected = isSupabaseConfigured && !dbError;

  // Category CRUD
  const handleCreateCategory = async (payload) => {
    const created = await createCategory(payload);
    setCategories((prev) => [...prev, created]);
    addToast(t('admin.categorySaved'), 'success');
  };

  const handleUpdateCategory = async (id, payload) => {
    const updated = await updateCategory(id, payload);
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
    addToast(t('admin.categorySaved'), 'success');
  };

  const handleDeleteCategory = async (id) => {
    await deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setQuestions((prev) => prev.filter((q) => q.category_id !== id));
    addToast(t('admin.categoryDeleted'), 'success');
  };

  // Question CRUD
  const handleSaveQuestion = async (payload, editingId) => {
    if (editingId) {
      const updated = await updateQuestion(editingId, payload);
      setQuestions((prev) => prev.map((q) => (q.id === editingId ? updated : q)));
      addToast(t('bank.updatedToast'), 'success');
    } else {
      const created = await createQuestion(payload);
      setQuestions((prev) => [created, ...prev]);
      addToast(t('bank.savedToast'), 'success');
    }
  };

  const handleBatchSaveQuestions = async (items) => {
    const inserted = await createQuestionsBatch(items);
    setQuestions((prev) => [...inserted.reverse(), ...prev]);
    addToast(`${inserted.length} ${t('smartImport.importedToast')}`, 'success');
  };

  const handleDeleteQuestion = async (id) => {
    await deleteQuestion(id);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    addToast(t('bank.deletedToast'), 'success');
  };

  const handleBatchDeleteQuestions = async (ids) => {
    await deleteQuestionsBatch(ids);
    setQuestions((prev) => prev.filter((q) => !ids.includes(q.id)));
    addToast(t('bank.deletedToast'), 'success');
  };

  // Test Sets CRUD
  const handleSaveTestSet = async (payload) => {
    const created = await createTestSet(payload);
    setTestSets((prev) => [created, ...prev]);
    addToast(t('generator.savedSuccess'), 'success');
  };

  const handleDeleteTestSet = async (id) => {
    await deleteTestSet(id);
    setTestSets((prev) => prev.filter((s) => s.id !== id));
    addToast(t('saved.deletedToast'), 'success');
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <AnimatedBackground />

      {mode === 'admin' ? (
        <AdminPanel
          categories={categories}
          questions={questions}
          testSets={testSets}
          dbConnected={dbConnected}
          dbError={dbError}
          onRefresh={loadAllData}
          onExitAdmin={() => setMode('main')}
          onCreateCategory={handleCreateCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
          onSaveQuestion={handleSaveQuestion}
          onDeleteQuestion={handleDeleteQuestion}
          onBatchDeleteQuestions={handleBatchDeleteQuestions}
          onDeleteTestSet={handleDeleteTestSet}
        />
      ) : (
        <>
          <Header
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            dbConnected={dbConnected}
            counts={{
              questions: questions.length,
              testSets: testSets.length,
            }}
          />

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <SupabaseStatusBanner
              configured={isSupabaseConfigured}
              dbError={dbError}
              onRetry={loadAllData}
            />

            <HeroSlider
              counts={{
                questions: questions.length,
                categories: categories.length,
                testSets: testSets.length,
              }}
              onNavigate={setActiveTab}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'bank' && (
                  <QuestionBank
                    categories={categories}
                    questions={questions}
                    loading={loading}
                    onSaveQuestion={handleSaveQuestion}
                    onBatchSaveQuestions={handleBatchSaveQuestions}
                    onDeleteQuestion={handleDeleteQuestion}
                  />
                )}

                {activeTab === 'generator' && (
                  <VariantGenerator
                    categories={categories}
                    questions={questions}
                    onSaveTestSet={handleSaveTestSet}
                  />
                )}

                {activeTab === 'saved' && (
                  <SavedTestSets
                    testSets={testSets}
                    categories={categories}
                    loading={loading}
                    onDeleteTestSet={handleDeleteTestSet}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <Footer onOpenAdmin={handleRequestAdmin} />
        </>
      )}

      <AdminAuthModal
        isOpen={adminAuthOpen}
        onClose={() => setAdminAuthOpen(false)}
        onSuccess={() => {
          setAdminUnlocked(true);
          setAdminAuthOpen(false);
          setMode('admin');
        }}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <EduGridApp />
    </AppProvider>
  );
}
