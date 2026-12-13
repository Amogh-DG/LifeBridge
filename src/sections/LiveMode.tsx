import { Check, FileAudio, ImageUp, LoaderCircle, Mic, Send, Square, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Brief from '../components/Brief';
import Corrections from '../components/Corrections';
import Recorder from '../components/Recorder';
import type { Scenario } from '../data/scenarios';
import { useLang } from '../i18n';
import { AUDIO_TYPES, IMAGE_TYPES, LiveError, MAX_TEXT, analyse, type ErrorKind, type Input } from '../lib/gemini';
import { applyFacts } from '../lib/live';
import type { Facts } from '../lib/request';
import { btnPrimary, btnSecondary } from '../lib/styles';
import { useDictation } from '../lib/useDictation';
import { useRecorder } from '../lib/useRecorder';

const STUDIO_URL = 'https://aistudio.google.com/apikey';

const field = 'w-full rounded-sm border-[1.5px] border-border-control bg-surface p-3 text-sm text-text';

export default function LiveMode({ onResult }: { onResult: (result: Scenario | null) => void }) {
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
  const request = useRef<AbortController | null>(null);
  const speech = useDictation(lang, (said) => write(`${latest.current} ${said}`.trim()));
  // A new key empties the audio file box after a recording replaces or deletes its file.
  const [audioBox, setAudioBox] = useState(0);
  const recorder = useRecorder((file) => {
    setAudio(file);
    setAudioBox((n) => n + 1);
  });
  // What produced the result on screen, sent again with any corrections.
  const sent = useRef<Input | null>(null);
  const [version, setVersion] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = stage !== null;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  const show = (answer: Scenario | null) => {
    setResult(answer);
    onResult(answer);
  };

  const run = async (input: Input) => {
    const controller = new AbortController();
    request.current = controller;
    setError(null);
    try {
      const answer = await analyse(input, setStage, controller.signal);
      sent.current = input;
      setLinked(null);
      setTicks({});
      setVersion((v) => v + 1);
      show(answer);
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof LiveError ? err.kind : 'server');
    }
    setStage(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    show(null);
    let recorded: File | null = null;
    if (speech.listening || recorder.recording) {
      setStage(0);
      if (speech.listening) await speech.finish();
      if (recorder.recording) recorded = await recorder.finish();
    }
    await run({ key, text: latest.current, image, audio: recorded ?? audio });
  };

  // The corrections show at once, and stay even if a new plan cannot be fetched.
  const update = (confirmed: Facts) => {
    if (!result || !sent.current) return;
    show(applyFacts(result, confirmed));
    void run({ ...sent.current, key, confirmed });
  };

  const stageIcon = (i: number, at: number) => {
    if (i < at) return <Check size={16} className="text-primary" aria-hidden="true" />;
    // Only the wait for Gemini is long enough to need a spinner.
    if (i === at && i === 1)
      return <LoaderCircle size={16} className="text-primary motion-safe:animate-spin" aria-hidden="true" />;
    return <span aria-hidden="true" className="size-4 rounded-full border-2 border-border-control" />;
  };

  const upload = (id: string, label: string, Icon: LucideIcon, accept: string[], set: (f: File | null) => void) => (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold">
        <Icon size={20} aria-hidden="true" />
        {label}
      </label>
      <input
        key={id === 'live-audio' ? audioBox : id}
        id={id}
        type="file"
        accept={accept.join(',')}
        onChange={(e) => set(e.target.files?.[0] ?? null)}
        className="mt-1 block min-h-12 w-full text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border-[1.5px] file:border-solid file:border-border-control file:bg-surface file:px-3 file:text-sm file:font-bold file:text-text"
      />
    </div>
  );

  return (
    <div onKeyDown={(e) => e.key === 'Escape' && setLinked(null)}>
      <form
        onSubmit={submit}
        noValidate
        aria-labelledby="live-title"
        className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-1 md:p-6"
      >
        <div>
          <h3 id="live-title" className="font-display text-lg font-bold">
            {t.live.title}
          </h3>
          <p className="mt-1 text-sm text-text-muted">{t.live.intro}</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <div>
            <label htmlFor="live-text" className="text-sm font-bold">
              {t.live.textLabel}
            </label>
            <textarea
              id="live-text"
              rows={5}
              maxLength={key.trim() ? undefined : MAX_TEXT}
              value={text}
              onChange={(e) => write(e.target.value)}
              className={`${field} mt-1 lg:min-h-64`}
            />
            {speech.supported ? (
              <>
                <button
                  type="button"
                  className={`${btnSecondary} mt-2`}
                  aria-pressed={speech.listening}
                  onClick={speech.toggle}
                >
                  {speech.listening ? <Square size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
                  {speech.listening ? t.live.stopDictation : t.live.dictate}
                </button>
                <p className="mt-1 text-xs text-text-muted">{t.live.speechNotice}</p>
                <p role="alert" className="text-xs font-bold text-critical-ink empty:hidden">
                  {speech.failed ? t.live.micError : ''}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-text-muted">{t.live.noSpeech}</p>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
              {upload('live-image', t.live.imageLabel, ImageUp, [...IMAGE_TYPES, '.heic', '.heif'], setImage)}
              {upload('live-audio', t.live.audioLabel, FileAudio, [...AUDIO_TYPES, 'audio/*'], setAudio)}
            </div>
            <Recorder
              recorder={recorder}
              audio={audio}
              onDelete={() => {
                setAudio(null);
                setAudioBox(audioBox + 1);
              }}
            />

            <div>
              <label htmlFor="live-key" className="text-sm font-bold">
                {t.live.keyLabel}
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  id="live-key"
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  aria-describedby="live-key-help"
                  className={`${field} min-h-12 sm:flex-1`}
                />
                <a
                  href={STUDIO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center text-sm font-bold text-primary underline"
                >
                  {t.live.getKey}
                </a>
              </div>
              <p id="live-key-help" className="mt-1 text-xs text-text-muted">
                {t.live.keyHelp}
              </p>
            </div>
          </div>
        </div>

        <p className="rounded-sm bg-surface-muted p-3 text-sm">{t.live.privacy}</p>

        <p
          role="alert"
          className="rounded-sm border-2 border-critical bg-critical-tint p-3 text-sm font-medium text-critical-ink empty:hidden"
        >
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
                  {stageIcon(i, stage)}
                  {name}
                </li>
              ))}
            </ol>
          )}
        </div>
      </form>

      {result && (
        <article
          aria-labelledby="live-brief-title"
          className="mt-6 overflow-clip rounded-lg border border-border bg-surface shadow-1"
        >
          <Brief
            scenario={result}
            linked={linked}
            setLinked={setLinked}
            ticks={ticks}
            onTick={(k, value) => setTicks({ ...ticks, [k]: value })}
            headingId="live-brief-title"
            onShare={() => onResult(result)}
            headingRef={heading}
          />
        </article>
      )}
      {result && <Corrections key={version} scenario={result} busy={busy} onUpdate={update} />}
    </div>
  );
}
