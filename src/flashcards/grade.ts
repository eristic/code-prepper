// Typed answers are compared after normalising the things that do not change
// meaning: quote style, spacing around punctuation, a trailing semicolon.
// Letter case always matters (True is not true).

const PUNCT = String.raw`[,:;()\[\]{}<>=+\-*/%|&!?.]`;

export function normalize(answer: string): string {
  return answer
    .trim()
    .replace(/[\u2018\u2019`"]/g, "'")
    .replace(/[\u201c\u201d]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(new RegExp(`\\s*(${PUNCT})\\s*`, 'g'), '$1')
    .replace(/;+$/, '');
}

export function isCorrect(answer: string, accept: string[]): boolean {
  const given = normalize(answer);
  return given !== '' && accept.some((a) => normalize(a) === given);
}
