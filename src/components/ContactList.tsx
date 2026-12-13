import { CircleAlert } from 'lucide-react';
import { useLang } from '../i18n';
import type { Contact } from '../lib/validate';
import { Badge } from './Badges';

// Every contact shows its source and whether it has been checked.
export default function ContactList({ contacts }: { contacts: Contact[] }) {
  const { t } = useLang();
  if (contacts.length === 0) return <p className="mt-2 text-sm text-text-muted">{t.demo.noContacts}</p>;
  return (
    <ul className="mt-2 space-y-2">
      {contacts.map((c) => (
        <li
          key={c.phone}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm border border-border p-3 text-sm"
        >
          <span className="w-full font-bold">{c.name}</span>
          <a href={`tel:${c.phone}`} className="inline-flex min-h-12 items-center font-bold text-primary underline">
            {t.demo.call} {c.phone}
          </a>
          {c.verified && c.lastVerified ? (
            <Badge>{t.demo.verified}</Badge>
          ) : (
            <Badge icon={CircleAlert} className="bg-medium-tint text-medium-ink">
              {t.demo.verifyBeforeUse}
            </Badge>
          )}
          <span className="w-full text-xs text-text-muted">
            <a href={c.sourceUrl} className="underline">
              {t.demo.source}
            </a>
            {' · '}
            {c.lastVerified ? `${t.demo.lastVerified}: ${c.lastVerified}` : t.demo.notVerifiedYet}
          </span>
        </li>
      ))}
    </ul>
  );
}
