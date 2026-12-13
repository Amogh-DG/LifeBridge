import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/hind/600.css';
import '@fontsource/hind/700.css';
import '@fontsource/mukta/400.css';
import '@fontsource/mukta/500.css';
import '@fontsource/mukta/700.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { LangProvider } from './i18n';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('No #root element');
createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <LangProvider>
        {/* Only the animation features this site uses; `strict` rejects the full `motion` component. */}
        <LazyMotion features={domAnimation} strict>
          <MotionConfig reducedMotion="user">
            <App />
          </MotionConfig>
        </LazyMotion>
      </LangProvider>
    </ErrorBoundary>
  </StrictMode>,
);
