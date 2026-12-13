import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { en } from './en';
import { hi } from './hi';

const dictionaries = { en, hi };
type Lang = keyof typeof dictionaries;

const LangContext = createContext<{ lang: Lang; t: typeof en; setLang: (l: Lang) => void } | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const t = dictionaries[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
  }, [lang, t]);
  return <LangContext.Provider value={{ lang, t, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error('useLang must be used inside LangProvider');
  return value;
}
