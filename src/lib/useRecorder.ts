import { useEffect, useRef, useState } from 'react';

const supported = !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

// Records the microphone into a file. The sound stays in this tab until the report is sent.
export function useRecorder(onFile: (file: File) => void) {
  const [recording, setRecording] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = useRef<MediaRecorder | null>(null);
  const starting = useRef(false);
  // Set when the page is left while the browser is still asking for permission.
  const abandoned = useRef(false);
  const ended = useRef<(file: File | null) => void>(() => {});
  const stop = () => {
    abandoned.current = starting.current;
    if (current.current?.state === 'recording') current.current.stop();
  };

  useEffect(() => {
    addEventListener('hashchange', stop);
    return () => {
      removeEventListener('hashchange', stop);
      stop();
    };
  }, []);

  const start = async () => {
    starting.current = true;
    abandoned.current = false;
    setFailed(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (abandoned.current) {
        stream.getTracks().forEach((track) => track.stop());
        starting.current = false;
        return;
      }
      // Low bit rate, so a long note still fits the upload limit.
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const file = new File(chunks, 'recording', { type: recorder.mimeType.split(';')[0] });
        setRecording(false);
        onFile(file);
        ended.current(file);
      };
      current.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setFailed(true);
    }
    starting.current = false;
  };

  const toggle = () => {
    if (recording) stop();
    else if (!starting.current) void start();
  };
  // Stops and hands over the file, for pressing Analyse while still recording.
  const finish = () =>
    new Promise<File | null>((done) => {
      ended.current = done;
      stop();
    });

  return { supported, recording, failed, toggle, finish };
}
