import { LifeBuoy } from 'lucide-react';
import { useState } from 'react';
import { useLang } from '../i18n';
import { container } from '../lib/styles';
import LangToggle from './LangToggle';
import ThemeToggle from './ThemeToggle';

export default function Header({ demo }: { demo: boolean }) {
  const { t } = useLang();
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const toggleTheme = () => {
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    setDark(!dark);
  };
  // The two pages of the site.
  const pages = [
    { href: '#hero', label: t.nav.how, current: !demo },
    { href: '#demo', label: t.nav.demo, current: demo },
  ];

  return (
    <header className="border-b border-border bg-surface">
      <div className={`${container} flex flex-wrap items-center gap-x-4 md:flex-nowrap`}>
        <a
          href="#hero"
          className="flex min-h-14 shrink-0 items-center gap-2 whitespace-nowrap font-display text-base font-bold md:text-lg"
        >
          <LifeBuoy size={24} className="text-primary" aria-hidden="true" />
          {t.appName}
        </a>
        {/* Below the name on a phone, beside it from 768px. */}
        <nav aria-label={t.navLabel} className="order-last flex w-full gap-4 md:order-none md:w-auto">
          {pages.map((p) => (
            <a
              key={p.href}
              href={p.href}
              aria-current={p.current ? 'page' : undefined}
              className={`inline-flex min-h-12 items-center whitespace-nowrap border-b-2 text-sm ${p.current ? 'border-primary font-bold text-text' : 'border-transparent text-text-muted hover:text-text'}`}
            >
              {p.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle dark={dark} onToggle={toggleTheme} />
          <LangToggle />
        </div>
      </div>
    </header>
  );
}
