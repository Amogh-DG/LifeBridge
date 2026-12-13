import { motion } from 'framer-motion';
import { useLang } from '../i18n';
import { dur, easeOut } from '../lib/motion';

export default function LangToggle() {
  const { t, lang, setLang } = useLang();
  return (
    <div role="group" aria-label={t.langGroup} className="flex rounded-md border-[1.5px] border-border-control">
      {(['en', 'hi'] as const).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`relative min-h-11 min-w-11 cursor-pointer px-2 text-sm font-bold first:rounded-l-[10px] last:rounded-r-[10px] ${lang === code ? 'text-on-primary' : 'bg-surface text-text hover:bg-surface-muted'}`}
        >
          {lang === code && (
            <motion.span
              layoutId="lang-indicator"
              transition={{ duration: dur.base, ease: easeOut }}
              className="absolute inset-0 rounded-[inherit] bg-primary"
            />
          )}
          <span className="relative">{t.langNames[code]}</span>
        </button>
      ))}
    </div>
  );
}
