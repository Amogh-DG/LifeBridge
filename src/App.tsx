import { useState } from 'react';
import Call112 from './components/Call112';
import Header from './components/Header';
import { scenarios } from './data/scenarios';
import { useLang } from './i18n';
import Demo from './sections/Demo';
import Future from './sections/Future';
import Hero from './sections/Hero';
import { ClosingCta, Footer, HowItWorks, Problem, Trust, WhereItHelps } from './sections/Landing';
import Report from './sections/Report';

export default function App() {
  const { t } = useLang();
  // Shared so the report preview follows the sample picked in the demo.
  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:p-4">
        {t.skipToContent}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Problem />
        <Demo selectedId={selectedId} onSelect={setSelectedId} />
        <HowItWorks />
        <Trust />
        <Report selectedId={selectedId} />
        <WhereItHelps />
        <Future />
        <ClosingCta />
      </main>
      <Footer />
      <Call112 />
    </>
  );
}
