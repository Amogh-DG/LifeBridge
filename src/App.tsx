import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Call112 from './components/Call112';
import Footer from './components/Footer';
import Header from './components/Header';
import { firstScenario, scenarioById, type Scenario } from './data/scenarios';
import { useLang } from './i18n';
import Demo from './sections/Demo';
import Report from './sections/Report';

const About = lazy(() => import('./sections/About'));

// The tool is the front page. The explainer is a second page, chosen by the URL hash.
const explainer = ['#about', '#hero', '#problem', '#how', '#trust', '#uses', '#future', '#cta'];
const onAboutPage = (hash: string) => explainer.includes(hash);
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
    scrollToHash();
  }, [about]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:p-4">
        {t.skipToContent}
      </a>
      <Header />
      <main ref={main} id="main" tabIndex={-1} className="focus:outline-none">
        {/* The tool stays mounted, so ticks, the live result and the key survive switching. */}
        <div hidden={about} data-page="demo">
          <Demo selectedId={selectedId} onSelect={selectSample} onLive={setLive} />
          <Report key={live ? 'live' : selectedId} scenario={live ?? scenarioById(selectedId)} />
        </div>
        {about && (
          <Suspense>
            <About onShown={scrollToHash} />
          </Suspense>
        )}
      </main>
      <Footer />
      <Call112 />
    </>
  );
}
