import Future from './Future';
import Hero from './Hero';
import { ClosingCta, HowItWorks, Problem, Trust, WhereItHelps } from './Landing';

// The explainer page. Part of the main download, so it still opens with the network off.
export default function About() {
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
