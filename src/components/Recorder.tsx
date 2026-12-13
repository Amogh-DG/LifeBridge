import { Mic, Square, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLang } from '../i18n';
import { btnSecondary } from '../lib/styles';
import type { useRecorder } from '../lib/useRecorder';

function Player({ file, label }: { file: File; label: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (audio.current) audio.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  // The person's own recording, played back to them: there are no captions to offer.
  // eslint-disable-next-line jsx-a11y/media-has-caption
  return <audio ref={audio} controls aria-label={label} className="min-h-12 w-full max-w-full" />;
}

type Props = { recorder: ReturnType<typeof useRecorder>; audio: File | null; onDelete: () => void };

export default function Recorder({ recorder, audio, onDelete }: Props) {
  const { t } = useLang();
  if (!recorder.supported) return <p className="text-xs text-text-muted">{t.live.noRecorder}</p>;
  return (
    <div className="space-y-2">
      <button type="button" className={btnSecondary} aria-pressed={recorder.recording} onClick={recorder.toggle}>
        {recorder.recording ? <Square size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
        {recorder.recording ? t.live.stopRecording : t.live.record}
      </button>
      <p role="alert" className="text-xs font-bold text-critical-ink empty:hidden">
        {recorder.failed ? t.live.micError : ''}
      </p>
      {audio && !recorder.recording && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Player file={audio} label={t.live.playback} />
          <button type="button" className={btnSecondary} onClick={onDelete}>
            <Trash2 size={20} aria-hidden="true" />
            {t.live.deleteAudio}
          </button>
        </div>
      )}
    </div>
  );
}
