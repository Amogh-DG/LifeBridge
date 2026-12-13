import { useEffect, useState } from 'react';
import { useLang } from '../i18n';

export function useShare() {
  const { t } = useLang();
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const id = setTimeout(() => setStatus(''), 4000);
    return () => clearTimeout(id);
  }, [status]);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(t.demo.copied);
    } catch {
      setStatus(t.demo.copyFailed);
    }
  };
  const share = async (title: string, text: string) => {
    if (!navigator.share) return copy(text);
    try {
      await navigator.share({ title, text });
      setStatus(t.demo.shared);
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError')) await copy(text);
    }
  };
  return { status, setStatus, copy, share };
}
