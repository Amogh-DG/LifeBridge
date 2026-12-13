import { useEffect, useRef, useState } from 'react';
import Call112 from './components/Call112';
import Header from './components/Header';
import { firstScenario, scenarioById, type Scenario } from './data/scenarios';
import { useLang } from './i18n';
import Demo from './sections/Demo';
import Future from './sections/Future';
import Hero from './sections/Hero';
import { ClosingCta, Footer, HowItWorks, Problem, Trust, WhereItHelps } from './sections/Landing';
import Report from './sections/Report';

// The tool is the front page. The explainer is a second page, chosen by the URL hash.
const explainer = ['#about', '#hero', '#problem', '#how', '#trust', '#uses', '#future', '#cta'];
const onAboutPage = (hash: string) => explainer.includes(hash);

export default function App() {
  const { t } = useLang();
  // Shared so the report preview follows the sample picked in the demo.
  const [selectedId, setSelectedId] = useState(firstScenario.id);
  // A live result takes over the report until a sample is picked again.
  const [live, setLive] = useState<Scenario | null>(null);
  const selectSample = (id: string) => {
    setSelectedId(id);
    setLive(null);
  };
  const [about, setAbout] = useState(() => onAboutPage(location.hash));
  const main = useRef<HTMLElement>(null);
  const navigated = useRef(false);
  useEffect(() => {
    const change = () => {
      // The skip link stays on the current page.
      if (location.hash === '#main') return;
      navigated.current = true;
      setAbout(onAboutPage(location.hash));
    };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  // The target was hidden when the browser tried to scroll to it, so scroll once the page is shown.
  useEffect(() => {
    if (!navigated.current && !location.hash) return;
    if (navigated.current) main.current?.focus({ preventScroll: true });
    const target = location.hash === '#demo' ? null : document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
    else scrollTo({ top: 0, behavior: 'instant' });
  }, [about]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:p-4">
        {t.skipToContent}
      </a>
      <Header />
      <main ref={main} id="main" tabIndex={-1} className="focus:outline-none">
        {/* Both pages stay mounted, so ticks, the live result and the key survive switching. */}
        <div hidden={about} data-page="demo">
          <Demo selectedId={selectedId} onSelect={selectSample} onLive={setLive} />
          <Report key={live ? 'live' : selectedId} scenario={live ?? scenarioById(selectedId)} />
        </div>
        <div hidden={!about}>
          <Hero />
          <Problem />
          <HowItWorks />
          <Trust />
          <WhereItHelps />
          <Future />
          <ClosingCta />
        </div>
      </main>
      <Footer />
      <Call112 />
    </>
  );
}
