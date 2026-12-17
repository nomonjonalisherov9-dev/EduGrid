import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { translations } from '../i18n/translations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // localStorage is ONLY used for UI language and theme preferences (never for DB data)
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('edugrid_lang');
      return ['uz', 'ru', 'en'].includes(saved) ? saved : 'uz';
    } catch {
      return 'uz';
    }
  });

  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem('edugrid_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('edugrid_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('edugrid_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((nextLang) => {
    if (['uz', 'ru', 'en'].includes(nextLang)) {
      setLangState(nextLang);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const t = useCallback(
    (path) => {
      const parts = path.split('.');
      let current = translations[lang] || translations.uz;
      for (const p of parts) {
        if (current && Object.prototype.hasOwnProperty.call(current, p)) {
          current = current[p];
        } else {
          return path;
        }
      }
      return current;
    },
    [lang]
  );

  const getCategoryName = useCallback(
    (category) => {
      if (!category) return '';
      if (lang === 'ru') return category.name_ru || category.name_uz || category.name_en;
      if (lang === 'en') return category.name_en || category.name_uz || category.name_ru;
      return category.name_uz || category.name_en || category.name_ru;
    },
    [lang]
  );

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        toggleTheme,
        t,
        getCategoryName,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
