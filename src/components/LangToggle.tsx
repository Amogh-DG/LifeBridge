import { useLang } from '../i18n';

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
          className={`min-h-11 min-w-11 cursor-pointer px-2 text-sm font-bold first:rounded-l-[10px] last:rounded-r-[10px] ${lang === code ? 'bg-primary text-on-primary' : 'bg-surface text-text hover:bg-surface-muted'}`}
        >
          {t.langNames[code]}
        </button>
      ))}
    </div>
  );
}
