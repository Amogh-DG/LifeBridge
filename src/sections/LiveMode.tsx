import { Check, FileAudio, ImageUp, LoaderCircle, Mic, Send, Square, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Brief from '../components/Brief';
import type { Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { AUDIO_TYPES, IMAGE_TYPES, LiveError, analyse, type ErrorKind } from '../lib/gemini';
import { btnPrimary, btnSecondary } from '../lib/styles';

const STUDIO_URL = 'https://aistudio.google.com/apikey';

// The parts of the Web Speech API used here; TypeScript has no types for it.
type Recognition = {
  lang: string;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: (e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
  onerror: () => void;
  onend: () => void;
};
const speech = window as unknown as Record<string, (new () => Recognition) | undefined>;
const SpeechRecognition = speech.SpeechRecognition ?? speech.webkitSpeechRecognition;

const field = 'w-full rounded-sm border-[1.5px] border-border-control bg-surface p-3 text-sm text-text';

export default function LiveMode() {
  const { t, lang } = useLang();
  // Component state only: the key is gone on reload and is never stored or logged.
  const [key, setKey] = useState('');
  const [text, setText] = useState('');
  // Latest text, readable right after the last dictated phrase arrives.
  const latest = useRef('');
  const write = (value: string) => {
    latest.current = value;
    setText(value);
  };
  const [image, setImage] = useState<File | null>(null);
  const [audio, setAudio] = useState<File | null>(null);
  const [stage, setStage] = useState<number | null>(null);
  const [error, setError] = useState<ErrorKind | null>(null);
  const [result, setResult] = useState<Scenario | null>(null);
  const [linked, setLinked] = useState<number | null>(null);
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState(false);
  const request = useRef<AbortController | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = stage !== null;

  useEffect(() => {
    // The demo page is only hidden when you leave it, so stop listening on every address change.
    const stop = () => recognition.current?.stop();
    addEventListener('hashchange', stop);
    return () => {
      removeEventListener('hashchange', stop);
      request.current?.abort();
      stop();
    };
  }, []);
  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  const dictate = () => {
    if (listening) return recognition.current?.stop();
    const r = new SpeechRecognition!();
    r.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    r.continuous = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const said = e.results[i];
        if (said.isFinal) write(`${latest.current} ${said[0].transcript.trim()}`.trim());
      }
    };
    r.onerror = () => setMicError(true);
    r.onend = () => setListening(false);
    recognition.current = r;
    setMicError(false);
    setListening(true);
    r.start();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const controller = new AbortController();
    request.current = controller;
    setError(null);
    setResult(null);
    try {
      // The last phrase arrives after stop(), so wait for the end before reading the text.
      const r = recognition.current;
      if (listening && r) {
        setStage(0);
        await new Promise<void>((done) => {
          const end = r.onend;
          r.onend = () => {
            end();
            done();
          };
          r.stop();
        });
      }
      const answer = await analyse({ key, text: latest.current, image, audio }, setStage, controller.signal);
      setLinked(null);
      setTicks({});
      setResult(answer);
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof LiveError ? err.kind : 'server');
    }
    setStage(null);
  };

  const upload = (id: string, label: string, Icon: LucideIcon, accept: string[], set: (f: File | null) => void) => (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold">
        <Icon size={20} aria-hidden="true" />
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept={accept.join(',')}
        onChange={(e) => set(e.target.files?.[0] ?? null)}
        className="mt-1 block min-h-12 w-full text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border-[1.5px] file:border-solid file:border-border-control file:bg-surface file:px-3 file:text-sm file:font-bold file:text-text"
      />
    </div>
  );

  return (
    <div className="mt-6" onKeyDown={(e) => e.key === 'Escape' && setLinked(null)}>
      <form onSubmit={submit} noValidate aria-labelledby="live-title" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-1 md:p-6">
        <div>
          <h3 id="live-title" className="font-display text-lg font-bold">
            {t.live.title}
          </h3>
          <p className="mt-1 text-sm text-text-muted">{t.live.intro}</p>
        </div>

        <div>
          <label htmlFor="live-key" className="text-sm font-bold">
            {t.live.keyLabel}
          </label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input id="live-key" type="password" autoComplete="off" spellCheck={false} value={key} onChange={(e) => setKey(e.target.value)} aria-describedby="live-key-help" className={`${field} min-h-12 sm:flex-1`} />
            <a href={STUDIO_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center text-sm font-bold text-primary underline">
              {t.live.getKey}
            </a>
          </div>
          <p id="live-key-help" className="mt-1 text-xs text-text-muted">
            {t.live.keyHelp}
          </p>
        </div>

        <div>
          <label htmlFor="live-text" className="text-sm font-bold">
            {t.live.textLabel}
          </label>
          <textarea id="live-text" rows={5} value={text} onChange={(e) => write(e.target.value)} className={`${field} mt-1`} />
          {SpeechRecognition ? (
            <>
              <button type="button" className={`${btnSecondary} mt-2`} aria-pressed={listening} onClick={dictate}>
                {listening ? <Square size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
                {listening ? t.live.stopDictation : t.live.dictate}
              </button>
              <p className="mt-1 text-xs text-text-muted">{t.live.speechNotice}</p>
              <p role="alert" className="text-xs font-bold text-critical-ink empty:hidden">
                {micError ? t.live.micError : ''}
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-text-muted">{t.live.noSpeech}</p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {upload('live-image', t.live.imageLabel, ImageUp, [...IMAGE_TYPES, '.heic', '.heif'], setImage)}
          {upload('live-audio', t.live.audioLabel, FileAudio, [...AUDIO_TYPES, 'audio/*'], setAudio)}
        </div>

        <p className="rounded-sm bg-surface-muted p-3 text-sm">{t.live.privacy}</p>

        <p role="alert" className="rounded-sm border-2 border-critical bg-critical-tint p-3 text-sm font-medium text-critical-ink empty:hidden">
          {error ? t.live.errors[error] : ''}
        </p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="submit" className={btnPrimary} aria-disabled={busy}>
            <Send size={20} aria-hidden="true" />
            {t.live.analyse}
          </button>
          {busy && (
            <button type="button" className={btnSecondary} onClick={() => request.current?.abort()}>
              {t.live.cancel}
            </button>
          )}
        </div>

        <div role="status" className="text-sm empty:hidden">
          {stage !== null && (
            <ol className="space-y-1">
              {t.live.stages.map((name, i) => (
                <li key={name} className={`flex items-center gap-2 ${i === stage ? 'font-bold' : 'text-text-muted'}`}>
                  {i < stage ? (
                    <Check size={16} className="text-primary" aria-hidden="true" />
                  ) : i === stage && i === 1 ? (
                    <LoaderCircle size={16} className="text-primary motion-safe:animate-spin" aria-hidden="true" />
                  ) : (
                    <span aria-hidden="true" className="size-4 rounded-full border-2 border-border-control" />
                  )}
                  {name}
                </li>
              ))}
            </ol>
          )}
        </div>
      </form>

      {result && (
        <article aria-labelledby="live-brief-title" className="mt-4 overflow-clip rounded-lg border border-border bg-surface shadow-1">
          <Brief
            scenario={result}
            linked={linked}
            setLinked={setLinked}
            ticks={ticks}
            onTick={(k, value) => setTicks({ ...ticks, [k]: value })}
            headingId="live-brief-title"
            headingRef={heading}
          />
        </article>
      )}
    </div>
  );
}
