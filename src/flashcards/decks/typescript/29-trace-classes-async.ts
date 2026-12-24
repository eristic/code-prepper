import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'typescript',
  order: 29,
  stage: 'multiline',
  title: 'Tracing classes and async',
  cards: [
    {
      id: 'ts-29-class-state',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Stack {
  private items: number[] = [];
  push(n: number) {
    this.items.push(n);
    return this;
  }
  pop() { return this.items.pop(); }
}
const s = new Stack().push(1).push(2).push(3);
s.pop();
console.log(s.pop());`,
      accept: ['2'],
      explain: 'push returns this so calls chain. The first pop removes 3 and the second returns 2.',
    },
    {
      id: 'ts-29-super-call',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Animal {
  constructor(public name: string) {}
  speak() { return \`\${this.name} makes a sound\`; }
}
class Dog extends Animal {
  speak() { return super.speak().replace('a sound', 'woof'); }
}
const pet: Animal = new Dog('Rex');
console.log(pet.speak());`,
      accept: ['Rex makes woof'],
      explain: 'The object is a Dog, so its speak runs, which edits the string returned by the parent.',
    },
    {
      id: 'ts-29-static-counter',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Ticket {
  static count = 0;
  readonly id: number;
  constructor() {
    this.id = ++Ticket.count;
  }
}
const a = new Ticket();
const b = new Ticket();
console.log(a.id, b.id, Ticket.count);`,
      accept: ['1 2 2'],
      explain: 'count lives on the class and is shared, while each instance stores the value it was given.',
    },
    {
      id: 'ts-29-getter-setter',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Temp {
  private c = 0;
  get f() { return this.c * 2 + 30; }
  set f(v: number) { this.c = (v - 30) / 2; }
  get celsius() { return this.c; }
}
const t = new Temp();
t.f = 50;
console.log(t.celsius, t.f);`,
      accept: ['10 50'],
      explain: 'Assigning to f runs the setter, storing 10. Reading f converts it back to 50.',
    },
    {
      id: 'ts-29-this-callback',
      kind: 'fill',
      prompt: 'Fill the blank with the parameter list and arrow so that this still refers to the object.',
      code: `class Adder {
  base = 10;
  addAll(nums: number[]) {
    return nums.map(___ this.base + n);
  }
}
console.log(new Adder().addAll([1, 2]));`,
      expect: '[ 11, 12 ]',
      accept: ['(n) =>', 'n =>', '(n: number) =>'],
      explain: 'An arrow function has no this of its own, so it uses the this of addAll.',
    },
    {
      id: 'ts-29-sync-micro-macro',
      kind: 'output',
      prompt: 'What does this print? Type the lines separated by spaces.',
      code: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
queueMicrotask(() => console.log('D'));
console.log('E');`,
      accept: ['A E C D B'],
      explain: 'Synchronous logs run first, then microtasks in queue order, then the timer.',
    },
    {
      id: 'ts-29-async-order',
      kind: 'output',
      prompt: 'What does this print? Type the lines separated by spaces.',
      code: `async function load() {
  console.log('1');
  await null;
  console.log('2');
}
const p = load();
console.log('3');
await p;`,
      accept: ['1 3 2'],
      explain: 'An async function runs synchronously up to its first await, then yields to the caller.',
    },
    {
      id: 'ts-29-promise-chain',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const result = await Promise.resolve(2)
  .then((n) => n * 3)
  .then((n) => {
    if (n > 5) throw new Error('big');
    return n;
  })
  .catch((e: Error) => e.message.length)
  .then((n) => n + 1);
console.log(result);`,
      accept: ['4'],
      explain: '6 is over 5 so it throws. catch returns the length of big, 3, and the chain carries on.',
    },
    {
      id: 'ts-29-try-finally',
      kind: 'output',
      prompt: 'What does this print?',
      code: `async function run(): Promise<string> {
  const log: string[] = [];
  try {
    await Promise.reject(new Error('no'));
    log.push('try');
  } catch {
    log.push('catch');
  } finally { log.push('finally'); }
  return log.join(' ');
}
console.log(await run());`,
      accept: ['catch finally'],
      explain: 'The awaited rejection throws before try is pushed. catch runs, then finally.',
    },
    {
      id: 'ts-29-promise-all',
      kind: 'fill',
      prompt: 'Fill the blank with the Promise method that waits for all and keeps input order.',
      code: `const wait = (ms: number, v: string) =>
  new Promise<string>((res) => setTimeout(() => res(v), ms));
const parts = await Promise.___([
  wait(10, 'x'),
  wait(0, 'y'),
]);
console.log(parts.join(''));`,
      expect: 'xy',
      accept: ['all'],
      explain: 'Promise.all returns results in the order of the input array, not the order they finish.',
    },
  ],
};

export default level;
