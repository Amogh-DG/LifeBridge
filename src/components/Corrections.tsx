import { RefreshCw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import type { Facts } from '../lib/request';
import { btnSecondary } from '../lib/styles';

type Props = { scenario: Scenario; busy: boolean; onUpdate: (facts: Facts) => void };

const field = 'mt-1 w-full rounded-sm border-[1.5px] border-border-control bg-surface p-3 text-sm text-text';

// Lets the person fix what was read wrongly. One line per place or person.
export default function Corrections({ scenario, busy, onUpdate }: Props) {
  const { t, lang } = useLang();
  const a = scenario.analysis;
  const [incidentType, setIncidentType] = useState(() => a.incidentType[lang]);
  const [places, setPlaces] = useState(() => a.locationClues.map((x) => x[lang]).join('\n'));
  const [people, setPeople] = useState(() => a.peopleAtRisk.map((x) => x[lang]).join('\n'));
  const lines = (text: string) =>
    text
      .split('\n')
      .map((line) => line.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 20);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!busy)
      onUpdate({
        incidentType: incidentType.trim().slice(0, 200),
        locationClues: lines(places),
        peopleAtRisk: lines(people),
      });
  };

  return (
    <form
      onSubmit={submit}
      aria-labelledby="fix-title"
      className="mt-4 rounded-lg border border-border bg-surface p-4 shadow-1 md:p-6"
    >
      <h3 id="fix-title" className="font-display text-lg font-bold">
        {t.fix.title}
      </h3>
      <p className="mt-1 text-xs text-text-muted">{t.fix.note}</p>
      <label className="mt-3 block text-sm font-bold">
        {t.demo.incident}
        <input
          value={incidentType}
          maxLength={200}
          onChange={(e) => setIncidentType(e.target.value)}
          className={`${field} min-h-12`}
        />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="mt-3 block text-sm font-bold">
          {t.demo.locationClues}
          <textarea rows={3} value={places} onChange={(e) => setPlaces(e.target.value)} className={field} />
        </label>
        <label className="mt-3 block text-sm font-bold">
          {t.demo.peopleAtRisk}
          <textarea rows={3} value={people} onChange={(e) => setPeople(e.target.value)} className={field} />
        </label>
      </div>
      <button type="submit" className={`${btnSecondary} mt-3`} aria-disabled={busy}>
        <RefreshCw size={20} aria-hidden="true" />
        {t.fix.update}
      </button>
    </form>
  );
}
