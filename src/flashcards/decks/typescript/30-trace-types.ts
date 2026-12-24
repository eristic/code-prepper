import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'typescript',
  order: 30,
  stage: 'multiline',
  title: 'Interview snippets and type puzzles',
  cards: [
    {
      id: 'ts-30-two-sum',
      kind: 'output',
      prompt: 'What does this print?',
      code: `function twoSum(nums: number[], target: number) {
  const seen = new Map<number, number>();
  for (const [i, n] of nums.entries()) {
    const j = seen.get(target - n);
    if (j !== undefined) return [j, i];
    seen.set(n, i);
  }
}
console.log(twoSum([2, 8, 5, 4, 7], 9));`,
      accept: ['[ 2, 3 ]'],
      explain: 'At index 3 the value 4 finds its partner 5, which was stored at index 2.',
    },
    {
      id: 'ts-30-reverse-words',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const sentence = '  code is fun ';
const result = sentence
  .trim()
  .split(' ')
  .map((w) => [...w].reverse().join(''))
  .reverse()
  .join(' ');
console.log(result);`,
      accept: ['nuf si edoc'],
      explain: 'Each word is reversed, then the order of the words is reversed too.',
    },
    {
      id: 'ts-30-anagram',
      kind: 'fill',
      prompt: 'Fill the blank with the array method that puts the letters in order.',
      code: `function key(word: string): string {
  return [...word.toLowerCase()].___().join('');
}
const same = key('Listen') === key('Silent');
console.log(key('Tea'), same);`,
      expect: 'aet true',
      accept: ['sort', 'toSorted'],
      explain: 'Anagrams have the same letters, so their sorted forms match.',
    },
    {
      id: 'ts-30-running-max',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const prices: number[] = [3, 1, 4, 1, 5, 2];
let best = -Infinity;
const peaks = prices.map((p) => {
  best = Math.max(best, p);
  return best;
});
console.log(peaks.join(''));`,
      accept: ['334455'],
      explain: 'Each position records the largest value seen so far.',
    },
    {
      id: 'ts-30-binary-search',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const arr = [2, 4, 7, 9, 12, 15, 20];
let lo = 0, hi = arr.length - 1, steps = 0;
while (lo <= hi) {
  const mid = Math.floor((lo + hi) / 2);
  steps++;
  if (arr[mid] === 15) break;
  if (arr[mid] < 15) lo = mid + 1;
  else hi = mid - 1;
}
console.log(steps);`,
      accept: ['2'],
      explain: 'The first middle is 9 at index 3. The next is 15 at index 5, found on step 2.',
    },
    {
      id: 'ts-30-merge-intervals',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const spans: [number, number][] = [[6, 8], [1, 3], [2, 4], [8, 9]];
const merged: [number, number][] = [];
for (const [s, e] of spans.sort((a, b) => a[0] - b[0])) {
  const top = merged[merged.length - 1];
  if (top && s <= top[1]) top[1] = Math.max(top[1], e);
  else merged.push([s, e]);
}
console.log(merged.map((m) => m.join('-')).join(' '));`,
      accept: ['1-4 6-9'],
      explain: 'After sorting by start, 1-3 absorbs 2-4, and 6-8 absorbs 8-9 because they touch.',
    },
    {
      id: 'ts-30-union-switch',
      kind: 'output',
      verify: 'compile',
      prompt: 'What type does TypeScript compute for T?',
      code: `type Shape =
  | { kind: 'circle'; r: number }
  | { kind: 'square'; side: number };
function area(s: Shape) {
  switch (s.kind) {
    case 'circle': return 3 * s.r * s.r;
    case 'square': return s.side * s.side;
    default: { const rest: never = s; return rest; }
  }
}
type T = Parameters<typeof area>[0]['kind'];`,
      check: 'type _c = Expect<Equal<T, ___>>;',
      accept: ['\'circle\' | \'square\'', '\'square\' | \'circle\''],
      explain: 'area takes a Shape, and reading kind across the union gives both literal tags.',
    },
    {
      id: 'ts-30-keyof-constraint',
      kind: 'output',
      verify: 'compile',
      prompt: 'What type does TypeScript compute for T?',
      code: `function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { id: 1, name: 'Ada', admin: false };
const value = pluck(user, 'name');
type T = typeof value;`,
      check: 'type _c = Expect<Equal<T, ___>>;',
      accept: ['string'],
      explain: 'K is inferred as the literal name, so the return type T[K] is that property\'s type.',
    },
    {
      id: 'ts-30-mapped-conditional',
      kind: 'output',
      verify: 'compile',
      prompt: 'What type does TypeScript compute for T?',
      code: `type Model = { id: number; title: string; done: boolean };
type NumericKeys<M> = {
  [K in keyof M]: M[K] extends number | boolean ? K : never;
}[keyof M];
type T = NumericKeys<Model>;`,
      check: 'type _c = Expect<Equal<T, ___>>;',
      accept: ['\'id\' | \'done\'', '\'done\' | \'id\''],
      explain: 'Keys with number or boolean values map to their own name. never drops out of the union.',
    },
    {
      id: 'ts-30-return-type',
      kind: 'output',
      verify: 'compile',
      prompt: 'What type does TypeScript compute for T?',
      code: `function makeItem(label: string) {
  return { label, size: label.length, tags: [label] };
}
type Item = ReturnType<typeof makeItem>;
type T = Item['tags'][number];`,
      check: 'type _c = Expect<Equal<T, ___>>;',
      accept: ['string'],
      explain: 'tags is inferred as string[], and indexing an array type with number gives its element type.',
    },
  ],
};

export default level;
