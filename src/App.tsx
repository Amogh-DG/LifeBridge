import { useEffect, useRef, useState } from 'react';
import Call112 from './components/Call112';
import Header from './components/Header';
import { scenarios } from './data/scenarios';
import { useLang } from './i18n';
import Demo from './sections/Demo';
import Future from './sections/Future';
import Hero from './sections/Hero';
import { ClosingCta, Footer, HowItWorks, Problem, Trust, WhereItHelps } from './sections/Landing';
import Report from './sections/Report';

// The demo and its report live on their own page, chosen by the URL hash.
const onDemoPage = (hash: string) => hash === '#demo' || hash === '#report';

export default function App() {
  const { t } = useLang();
  // Shared so the report preview follows the sample picked in the demo.
  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  const [demo, setDemo] = useState(() => onDemoPage(location.hash));
  const main = useRef<HTMLElement>(null);
  const navigated = useRef(false);
  useEffect(() => {
    const change = () => {
      // The skip link stays on the current page.
      if (location.hash === '#main') return;
      navigated.current = true;
      setDemo(onDemoPage(location.hash));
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
  }, [demo]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:p-4">
        {t.skipToContent}
      </a>
      <Header />
      <main ref={main} id="main" tabIndex={-1} className="focus:outline-none">
        {/* Both pages stay mounted, so ticks, the live result and the key survive switching. */}
        <div hidden={demo}>
          <Hero />
          <Problem />
          <HowItWorks />
          <Trust />
          <WhereItHelps />
          <Future />
          <ClosingCta />
        </div>
        <div hidden={!demo} data-page="demo">
          <Demo selectedId={selectedId} onSelect={setSelectedId} />
          <Report selectedId={selectedId} />
        </div>
      </main>
      <Footer />
      <Call112 />
    </>
  );
}
