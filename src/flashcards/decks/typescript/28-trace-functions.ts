import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'typescript',
  order: 28,
  stage: 'multiline',
  title: 'Tracing functions and closures',
  cards: [
    {
      id: 'ts-28-counter-closure',
      kind: 'output',
      prompt: 'What does this print?',
      code: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const a = makeCounter();
const b = makeCounter();
a();
console.log(a(), b());`,
      accept: ['2 1'],
      explain: 'Each call to makeCounter creates its own count. a has been called twice, b once.',
    },
    {
      id: 'ts-28-var-vs-let',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const fns: Array<() => number> = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
for (let j = 0; j < 3; j++) {
  fns.push(() => j);
}
console.log(fns[0](), fns[4]());`,
      accept: ['3 1'],
      explain: 'var shares one i, which ends at 3. let gives each iteration its own j.',
    },
    {
      id: 'ts-28-higher-order',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const twice =
  (fn: (n: number) => number) =>
  (x: number) => fn(fn(x));
const addThree = (n: number) => n + 3;
const double = (n: number) => n * 2;
console.log(twice(addThree)(1), twice(double)(3));`,
      accept: ['7 12'],
      explain: 'Each function is applied twice: 1 to 4 to 7, and 3 to 6 to 12.',
    },
    {
      id: 'ts-28-curry',
      kind: 'fill',
      prompt: 'Fill the blank with the call that passes the last number to the curried function.',
      code: `const add =
  (a: number) =>
  (b: number) =>
  (c: number) => a + b + c;
const addTen = add(4)(6);
console.log(___);`,
      expect: '15',
      accept: ['addTen(5)', 'add(4)(6)(5)'],
      explain: 'addTen already holds 4 and 6, so it needs 5 more to reach 15.',
    },
    {
      id: 'ts-28-recursive-flatten',
      kind: 'output',
      prompt: 'What does this print?',
      code: `type Nested = number | Nested[];
function flat(x: Nested): number[] {
  if (typeof x === 'number') return [x];
  return x.flatMap(flat);
}
const r = flat([1, [2, [3, 4]], 5]);
console.log(r.join(''), r.length);`,
      accept: ['12345 5'],
      explain: 'flat recurses into every nested array and concatenates the numbers in order.',
    },
    {
      id: 'ts-28-fibonacci-calls',
      kind: 'output',
      prompt: 'What does this print?',
      code: `let calls = 0;
function fib(n: number): number {
  calls++;
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}
const result = fib(4);
console.log(result, calls);`,
      accept: ['3 9'],
      explain: 'fib(4) is 3. The call tree has 1 + 5 calls for fib(3) and 3 calls for fib(2).',
    },
    {
      id: 'ts-28-memoise',
      kind: 'output',
      prompt: 'What does this print?',
      code: `let work = 0;
const cache = new Map<number, number>();
function square(n: number): number {
  const hit = cache.get(n);
  if (hit !== undefined) return hit;
  work++;
  cache.set(n, n * n);
  return n * n;
}
console.log(square(3) + square(4) + square(3), work);`,
      accept: ['34 2'],
      explain: 'The second square(3) comes from the cache, so work only increases for 3 and 4.',
    },
    {
      id: 'ts-28-generic-pick',
      kind: 'output',
      prompt: 'What does this print?',
      code: `function last<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}
const n = last([1, 2, 3]) ?? 0;
const s = last<string>([]) ?? 'empty';
console.log(n + 1, s);`,
      accept: ['4 empty'],
      explain: 'last returns 3 for the numbers and undefined for the empty array, which falls back.',
    },
    {
      id: 'ts-28-debounce-like',
      kind: 'output',
      prompt: 'What does this print?',
      code: `function collapse<T>(fn: (v: T) => void) {
  let pending: T | undefined;
  return {
    call: (v: T) => { pending = v; },
    flush: () => { if (pending !== undefined) fn(pending); pending = undefined; },
  };
}
const d = collapse((s: string) => console.log(s));
d.call('a'); d.call('ab'); d.flush(); d.flush();`,
      accept: ['ab'],
      explain: 'Only the latest pending value is kept, and the second flush finds nothing to send.',
    },
    {
      id: 'ts-28-compose-reduce',
      kind: 'fill',
      prompt: 'Fill the blank with the expression that feeds the running value into the next function.',
      code: `type Step = (n: number) => number;
const pipe = (...fns: Step[]) =>
  (start: number) =>
    fns.reduce((value, fn) => ___, start);
const run = pipe((n) => n + 2, (n) => n * 5);
console.log(run(1));`,
      expect: '15',
      accept: ['fn(value)'],
      explain: 'reduce applies each function to the previous result: 1 + 2 is 3, then 3 * 5 is 15.',
    },
  ],
};

export default level;
