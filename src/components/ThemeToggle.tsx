import { Moon, Sun } from 'lucide-react';
import { useLang } from '../i18n';
import { iconButton } from '../lib/styles';
import Tooltip from './Tooltip';

export default function ThemeToggle({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  const { t } = useLang();
  const Icon = dark ? Sun : Moon;
  const label = dark ? t.themeLight : t.themeDark;
  return (
    <Tooltip label={label}>
      <button type="button" onClick={onToggle} aria-label={label} className={iconButton}>
        <Icon size={20} aria-hidden="true" />
      </button>
    </Tooltip>
  );
}
