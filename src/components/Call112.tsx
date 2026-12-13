import { Phone } from 'lucide-react';
import { useLang } from '../i18n';

export default function Call112() {
  const { t } = useLang();
  return (
    <a
      href="tel:112"
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex min-h-12 items-center justify-center gap-2 rounded-full bg-critical px-6 text-sm font-bold text-on-critical shadow-2 md:left-auto md:right-8"
    >
      <Phone size={20} aria-hidden="true" />
      {t.call112}
    </a>
  );
}
