import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'typescript',
  order: 27,
  stage: 'multiline',
  title: 'Tracing objects and references',
  cards: [
    {
      id: 'ts-27-shared-reference',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const a = { count: 1 };
const b = a;
const c = { ...a };
b.count += 1;
c.count += 5;
console.log(a.count, b.count, c.count);`,
      accept: ['2 2 6'],
      explain: 'b is the same object as a, while c is a separate copy made before the changes.',
    },
    {
      id: 'ts-27-shallow-spread',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const original = { name: 'kit', tags: ['a'] };
const copy = { ...original };
copy.name = 'fox';
copy.tags.push('b');
console.log(original.name, original.tags.length);`,
      accept: ['kit 2'],
      explain: 'Spread copies only the top level. The tags array is still shared by both objects.',
    },
    {
      id: 'ts-27-mutate-vs-reassign',
      kind: 'output',
      prompt: 'What does this print?',
      code: `function update(list: number[]) {
  list.push(4);
  list = [0];
  list.push(9);
}
const nums = [1, 2, 3];
update(nums);
console.log(nums);`,
      accept: ['[ 1, 2, 3, 4 ]'],
      explain: 'The first push changes the caller\'s array. Reassigning the parameter only repoints the local name.',
    },
    {
      id: 'ts-27-destructure-defaults',
      kind: 'output',
      prompt: 'What does this print?',
      code: `type Opts = { size?: number | null; label?: string };
function show({ size = 10, label = 'none' }: Opts) {
  console.log(size, label);
}
show({ size: null, label: undefined });`,
      accept: ['null none'],
      explain: 'Defaults apply only for undefined, so null is kept as is.',
    },
    {
      id: 'ts-27-nullish-chain',
      kind: 'output',
      prompt: 'What does this print?',
      code: `type User = { profile?: { age?: number; nick?: string } };
const u: User = { profile: { age: 0, nick: '' } };
const age = u.profile?.age ?? 18;
const nick = u.profile?.nick || 'anon';
console.log(age, nick);`,
      accept: ['0 anon'],
      explain: '?? keeps 0 because it is not null or undefined, but || replaces the falsy empty string.',
    },
    {
      id: 'ts-27-entries-loop',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const stock: Record<string, number> = { apple: 2, pear: 0, fig: 5 };
const have: string[] = [];
for (const [fruit, qty] of Object.entries(stock)) {
  if (qty) have.push(fruit);
}
console.log(have.join(','));`,
      accept: ['apple,fig'],
      explain: 'pear has a quantity of 0, which is falsy, so it is skipped.',
    },
    {
      id: 'ts-27-map-count',
      kind: 'fill',
      prompt: 'Fill the blank with the Map method name that reads a count.',
      code: `const counts = new Map<string, number>();
for (const ch of 'banana') {
  counts.set(ch, (counts.___(ch) ?? 0) + 1);
}
console.log(counts.get('a'), counts.size);`,
      expect: '3 3',
      accept: ['get'],
      explain: 'get returns the current count or undefined, which ?? turns into 0. The letters are b, a, n.',
    },
    {
      id: 'ts-27-json-round-trip',
      kind: 'output',
      prompt: 'What does this print?',
      code: `const data = {
  id: 1,
  note: undefined,
  greet: () => 'hi',
  when: null,
};
const clone = JSON.parse(JSON.stringify(data));
console.log(Object.keys(clone).join(','));`,
      accept: ['id,when'],
      explain: 'JSON.stringify drops undefined values and functions but keeps null.',
    },
    {
      id: 'ts-27-rest-pattern',
      kind: 'fill',
      prompt: 'Fill the blank with the destructuring entry that gathers all remaining properties into others.',
      code: `const user = { id: 7, name: 'Mo', role: 'dev' };
// pull id out, keep everything else
const { id, ___ } = user;
const keys = Object.keys(others);
console.log(id, keys.join(','));`,
      expect: '7 name,role',
      accept: ['...others'],
      explain: 'A rest element collects every property that was not destructured by name.',
    },
    {
      id: 'ts-27-deep-clone',
      kind: 'fill',
      prompt: 'Fill the blank with the built-in function that makes a deep copy.',
      code: `const board = { rows: [[0, 0]] };
const next = ___(board);
next.rows[0][0] = 1;
next.rows.push([2, 2]);
console.log(board.rows[0][0], next.rows[0][0]);`,
      expect: '0 1',
      accept: ['structuredClone'],
      explain: 'structuredClone copies nested arrays too, so changing next leaves board alone.',
    },
  ],
};

export default level;
