import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'typescript',
  order: 26,
  stage: 'multiline',
  title: 'Tracing array pipelines',
  cards: [
    {
      id: 'ts-26-filter-map-reduce',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const nums: number[] = [1, 2, 3, 4, 5];
const total = nums
  .filter((n) => n % 2 === 1)
  .map((n) => n * 10)
  .reduce((sum, n) => sum + n, 0);
console.log(total);`,
      accept: ['90'],
      explain: 'The odd numbers 1, 3, 5 become 10, 30, 50, which add up to 90.',
    },
    {
      id: 'ts-26-default-sort',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const scores: number[] = [10, 1, 5, 25];
const a = [...scores].sort();
const b = [...scores].sort(
  (x, y) => y - x
);
console.log(a[1], b[1]);`,
      accept: ['10 10'],
      explain: 'Without a comparator sort compares strings, giving [1, 10, 25, 5]. Descending numeric order is [25, 10, 5, 1].',
    },
    {
      id: 'ts-26-slice-splice',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const letters: string[] = ['a', 'b', 'c', 'd', 'e'];
const part = letters.slice(1, 3);
const removed = letters.splice(1, 3);
letters.push(part[0]);
console.log(part.join(''), removed.join(''), letters.join(''));`,
      accept: ['bc bcd aeb'],
      explain: 'slice(1, 3) copies indexes 1 and 2. splice(1, 3) removes three items from the original, then b is pushed back on.',
    },
    {
      id: 'ts-26-set-dedupe',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const visits: number[] = [3, 1, 3, 2, 1, 3];
const unique = [...new Set(visits)];
const labels = unique.map(
  (id) => \`#\${id}\`
);
console.log(labels.join(','));`,
      accept: ['#3,#1,#2'],
      explain: 'A Set keeps only the first occurrence of each value, in insertion order.',
    },
    {
      id: 'ts-26-flatmap',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const words: string[] = ['hi', 'ok'];
const result = words.flatMap(
  (w) => [w, w.toUpperCase()]
);
const last = result[result.length - 1];
console.log(result.length, last);`,
      accept: ['4 OK'],
      explain: 'flatMap flattens each returned pair by one level, giving hi, HI, ok, OK.',
    },
    {
      id: 'ts-26-push-loop',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const out: number[] = [];
for (let i = 0; i < 4; i++) {
  if (i === 2) continue;
  out.push(i * i);
}
out.unshift(out.length);
console.log(out);`,
      accept: ['[ 3, 0, 1, 9 ]'],
      explain: 'The loop pushes 0, 1, 9 and skips 2. unshift then puts the length, 3, at the front.',
    },
    {
      id: 'ts-26-group-object',
      kind: 'fill',
      prompt: 'Fill the blank with the operator that supplies an empty array the first time a key is seen.',
      code: `const names: string[] = ['ann', 'bob', 'amy'];
const groups: Record<string, string[]> = {};
for (const name of names) {
  const key = name[0];
  groups[key] = groups[key] ___ [];
  groups[key].push(name);
}
console.log(groups['a'].join('+'));`,
      expect: 'ann+amy',
      accept: ['??', '||'],
      explain: 'On a new key groups[key] is undefined, so the fallback empty array is stored before pushing.',
    },
    {
      id: 'ts-26-map-grouping',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const nums: number[] = [1, 2, 3, 4, 5, 6, 7];
const byRest = new Map<number, number[]>();
for (const n of nums) {
  const key = n % 3;
  byRest.set(key, [...(byRest.get(key) ?? []), n]);
}
console.log([...byRest.keys()].join(''), byRest.get(1)?.join(''));`,
      accept: ['120 147'],
      explain: 'Keys are inserted as remainders 1, 2, 0 first appear. The numbers with remainder 1 are 1, 4, 7.',
    },
    {
      id: 'ts-26-sort-by-length',
      kind: 'fill',
      prompt: 'Fill the blank with the comparator expression that sorts shortest word first.',
      code: `const words: string[] = ['ccc', 'a', 'dddd', 'bb'];
const sorted = [...words].sort(
  (a, b) => ___
);
console.log(sorted.join(' '));`,
      expect: 'a bb ccc dddd',
      accept: ['a.length - b.length'],
      explain: 'A negative result puts a before b, so subtracting b.length from a.length sorts ascending.',
    },
    {
      id: 'ts-26-find-index-method',
      kind: 'fill',
      prompt: 'Fill the blank with the array method name.',
      code: `const temps: number[] = [12, 18, 25, 31, 22];
const hot = temps.___((t) => t > 20);
const rest = temps.slice(hot);
// count what is left from that point
console.log(hot, rest.length);`,
      expect: '2 3',
      accept: ['findIndex'],
      explain: 'findIndex returns the position of the first match, 25 at index 2, leaving three items from there.',
    },
  ],
};

export default level;
