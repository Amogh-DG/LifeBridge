import { useEffect, useRef, useState } from 'react';
import Call112 from './components/Call112';
import Footer from './components/Footer';
import Header from './components/Header';
import { firstScenario, scenarioById, type Scenario } from './data/scenarios';
import { useLang } from './i18n';
import About from './sections/About';
import Demo from './sections/Demo';
import Report from './sections/Report';

// Two pages, chosen by the URL hash: "How it works" opens first, and the tool is "Demo".
const onDemoPage = (hash: string) => hash === '#demo' || hash === '#report';
const scrollToHash = () => {
  const target = location.hash === '#demo' ? null : document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
  else scrollTo({ top: 0, behavior: 'instant' });
};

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
    scrollToHash();
  }, [demo]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:p-4">
        {t.skipToContent}
      </a>
      <Header demo={demo} />
      <main ref={main} id="main" tabIndex={-1} className="focus:outline-none">
        {/* The tool stays mounted, so ticks, the live result and the key survive switching. */}
        <div hidden={!demo} data-page="demo">
          <Demo selectedId={selectedId} onSelect={selectSample} onLive={setLive} />
          <Report key={live ? 'live' : selectedId} scenario={live ?? scenarioById(selectedId)} />
        </div>
        {!demo && <About />}
      </main>
      <Footer />
      <Call112 />
    </>
  );
}
