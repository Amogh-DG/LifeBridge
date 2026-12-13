import { Info, PhoneCall } from 'lucide-react';
import { useLang } from '../i18n';
import { container } from '../lib/styles';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t border-border bg-surface">
      <div className={`${container} space-y-2 py-8 text-xs text-text-muted`}>
        <p className="font-display text-base font-bold text-text">{t.appName}</p>
        <p className="flex gap-2">
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t.footer.disclaimer}
        </p>
        <p className="flex gap-2">
          <PhoneCall size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t.footer.reminder}
        </p>
        <p>
          <a href="https://github.com/Amogh-DG/LifeBridge" className="inline-block py-1 text-primary underline">
            {t.footer.repo}
          </a>
        </p>
      </div>
    </footer>
  );
}
