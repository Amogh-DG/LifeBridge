import { useEffect } from 'react';
import Future from './Future';
import Hero from './Hero';
import { ClosingCta, HowItWorks, Problem, Trust, WhereItHelps } from './Landing';

// The explainer page. Loaded only when visited, to keep the tool's first download small.
export default function About({ onShown }: { onShown: () => void }) {
  // A link to one of these sections can only scroll once they exist.
  useEffect(onShown, [onShown]);
  return (
    <>
      <Hero />
      <Problem />
      <HowItWorks />
      <Trust />
      <WhereItHelps />
      <Future />
      <ClosingCta />
    </>
  );
}
