import { useEffect, useRef, useState } from 'react';

// The parts of the Web Speech API used here; TypeScript has no types for it.
type Recognition = {
  lang: string;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: (e: {
    resultIndex: number;
    results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
  }) => void;
  onerror: () => void;
  onend: () => void;
};
declare global {
  interface Window {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  }
}
const SpeechRecognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;

// Browser speech to text. `onPhrase` receives each finished phrase.
export function useDictation(lang: 'en' | 'hi', onPhrase: (phrase: string) => void) {
  const [listening, setListening] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = useRef<Recognition | null>(null);
  const ended = useRef<() => void>(() => {});

  useEffect(() => {
    // The demo page is only hidden when you leave it, so stop listening on every address change.
    const stop = () => current.current?.stop();
    addEventListener('hashchange', stop);
    return () => {
      removeEventListener('hashchange', stop);
      stop();
    };
  }, []);

  const toggle = () => {
    if (listening) return current.current?.stop();
    if (!SpeechRecognition) return;
    const r = new SpeechRecognition();
    r.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    r.continuous = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const said = e.results[i];
        if (said.isFinal) onPhrase(said[0].transcript.trim());
      }
    };
    r.onerror = () => setFailed(true);
    r.onend = () => {
      setListening(false);
      ended.current();
    };
    current.current = r;
    setFailed(false);
    setListening(true);
    r.start();
  };

  // The last phrase arrives after stop(), so callers wait for the end before reading the text.
  const finish = () =>
    new Promise<void>((done) => {
      ended.current = done;
      current.current?.stop();
    });

  return { supported: !!SpeechRecognition, listening, failed, toggle, finish };
}
