import { useMemo } from 'react';
import { marked } from 'marked';

/** Renders trusted markdown (the question content shipped with the app). */
export default function Markdown({ source }: { source: string }) {
  const html = useMemo(() => marked.parse(source, { async: false }) as string, [source]);
  return <div className="markdown" dangerouslySetInnerHTML={{ __html: html }} />;
}
