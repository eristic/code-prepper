import { useEffect, useRef } from 'react';
import { createRunnerFrame, type RunnerFrame } from '../runners/react/client';

/** Live preview of the candidate's React app, re-rendered shortly after each edit. */
export default function Preview({ files }: { files: Record<string, string> }) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<RunnerFrame | null>(null);
  const latest = useRef(files);
  latest.current = files;

  useEffect(() => {
    const f = createRunnerFrame(host.current!, true);
    frame.current = f;
    f.ready.then(() => f.send({ type: 'preview', files: latest.current }), () => {});
    return () => {
      f.destroy();
      frame.current = null;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const f = frame.current;
      f?.ready.then(() => f.send({ type: 'preview', files }), () => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [files]);

  return <div className="preview-host" ref={host} />;
}
