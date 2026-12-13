import type { Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { en } from '../i18n/en';
import { hi } from '../i18n/hi';

// What to say to the 112 operator, in both languages. It is spoken to 112, so it always keeps the place.
export default function CallScript({ scenario }: { scenario: Scenario }) {
  const { t } = useLang();
  const a = scenario.analysis;
  return (
    <section
      aria-labelledby="script-title"
      className="mt-6 wrap-anywhere rounded-lg border border-border bg-surface p-4 shadow-1 md:p-6 print:hidden"
    >
      <h3 id="script-title" className="font-display text-lg font-bold">
        {t.script.title}
      </h3>
      <p className="mt-1 text-xs text-text-muted">{t.script.note}</p>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        {(
          [
            ['en', en.script],
            ['hi', hi.script],
          ] as const
        ).map(([code, words]) => {
          const said = (items: { en: string; hi: string }[]) => items.map((x) => x[code]).join(', ') || words.unknown;
          return (
            <div key={code} lang={code} className="space-y-2 text-sm">
              <p>{words.opening}</p>
              <p>
                <strong>{words.what}:</strong> {a.incidentType[code]}
              </p>
              <p>
                <strong>{words.where}:</strong> {said(a.locationClues)}
              </p>
              <p>
                <strong>{words.who}:</strong> {said(a.peopleAtRisk)}
              </p>
              {scenario.offline && scenario.input.content.en && (
                <p>
                  <strong>{words.said}:</strong> {scenario.input.content.en}
                </p>
              )}
              <p>{words.closing}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
