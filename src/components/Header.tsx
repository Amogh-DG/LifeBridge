import { LifeBuoy, Menu, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLang } from '../i18n';
import { container, iconButton } from '../lib/styles';
import LangToggle from './LangToggle';
import Tooltip from './Tooltip';
import ThemeToggle from './ThemeToggle';

// Only sections that exist on the page. Add each id here when its section is built.
const sections = ['problem', 'demo', 'how', 'trust', 'report', 'future'] as const;

export default function Header() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const toggleTheme = () => {
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    setDark(!dark);
  };
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    menuButton.current?.focus();
  };
  const links = (className: string) =>
    sections.map((id) => (
      <a key={id} href={`#${id}`} className={className} onClick={() => setOpen(false)}>
        {t.nav[id]}
      </a>
    ));

  return (
    <header className="border-b border-border bg-surface" onKeyDown={(e) => open && e.key === 'Escape' && close()}>
      <div className={`${container} flex h-14 items-center gap-2 md:gap-3 lg:gap-4`}>
        <a href="#hero" className="flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap font-display text-base font-bold md:text-lg">
          <LifeBuoy size={24} className="text-primary" aria-hidden="true" />
          {t.appName}
        </a>
        <nav aria-label={t.navLabel} className="hidden lg:block">
          <div className="flex gap-4">
            {links('inline-flex min-h-12 items-center whitespace-nowrap text-sm text-text-muted hover:text-text')}
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden lg:block">
            <ThemeToggle dark={dark} onToggle={toggleTheme} />
          </div>
          <LangToggle />
          <span className="lg:hidden">
            <Tooltip label={t.menu}>
              <button
                ref={menuButton}
                type="button"
                aria-expanded={open}
                aria-controls="sections-menu"
                onClick={() => setOpen(!open)}
                aria-label={t.menu}
                className={`${iconButton} lg:hidden`}
              >
                {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </button>
            </Tooltip>
          </span>
        </div>
      </div>
      {open && (
        <nav
          id="sections-menu"
          aria-label={t.navLabel}
          className="border-t border-border lg:hidden"
        >
          <div className={`${container} flex flex-col py-2`}>
            {links('flex min-h-12 items-center border-b border-border text-base')}
            <div className="my-3">
              <ThemeToggle dark={dark} onToggle={toggleTheme} />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
