import { Languages } from 'lucide-react';
import { useState } from 'react';
import { asReceived, htmlLang, originalKey, type Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { btnSecondary } from '../lib/styles';
import { LangTag, SourceChip } from './Badges';
import ReportText from './ReportText';

type Props = { scenario: Scenario; linked: number | null; onToggle: (i: number) => void };

// The report as it arrived, with its quoted phrases and, for samples, a translation.
export default function ReportReceived({ scenario, linked, onToggle }: Props) {
  const { t, lang } = useLang();
  const [showGloss, setShowGloss] = useState(true);
  const facts = scenario.analysis.reported;
  const received = asReceived(scenario.input.content, scenario.lang);
  if (!received) return null;
  const original = originalKey(scenario.lang);
  // The other language to show under the report: mixed reports follow the interface.
  const glosses = { hi: 'en', mixed: lang, en: lang === 'hi' ? 'hi' : null } as const;
  const gloss = scenario.live ? null : glosses[original];

  return (
    <figure className="mt-3 border-l-[3px] border-border-control pl-3">
      <figcaption className="flex flex-wrap items-center gap-2 text-xs font-bold text-text-muted">
        {t.demo.reportReceived}
        <SourceChip source={scenario.input.type} />
        <LangTag lang={scenario.lang} />
      </figcaption>
      <blockquote className="mt-1 text-sm" lang={htmlLang(scenario.lang)}>
        <ReportText
          text={received}
          quotes={facts.map((f) => asReceived(f.quote, scenario.lang))}
          linked={linked}
          onToggle={onToggle}
        />
      </blockquote>
      {gloss && (
        <>
          {showGloss && (
            <div id="report-gloss" className="mt-3">
              <p className="text-xs font-bold text-text-muted">{t.demo.translation}</p>
              <p className="mt-1 text-sm text-text-muted" lang={gloss}>
                <ReportText
                  text={scenario.input.content[gloss]}
                  quotes={facts.map((f) => f.quote[gloss])}
                  linked={linked}
                  onToggle={onToggle}
                />
              </p>
            </div>
          )}
          <button
            type="button"
            aria-expanded={showGloss}
            aria-controls="report-gloss"
            onClick={() => setShowGloss(!showGloss)}
            className={`${btnSecondary} mt-2`}
          >
            <Languages size={20} aria-hidden="true" />
            {showGloss ? t.demo.hideTranslation : t.demo.showTranslation}
          </button>
        </>
      )}
    </figure>
  );
}
