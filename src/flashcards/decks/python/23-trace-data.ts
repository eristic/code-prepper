import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'python',
  order: 23,
  stage: 'multiline',
  title: 'Tracing data structures',
  cards: [
    {
      id: 'py-23-alias-vs-copy',
      kind: 'output',
      prompt: 'What does this print?',
      code: `a = [1, 2, 3]
b = a
c = a[:]
b.append(4)
c.append(5)
print(a)`,
      accept: ['[1, 2, 3, 4]'],
      explain: 'b is the same list as a, while c is a separate copy. Only the append through b changes a.',
    },
    {
      id: 'py-23-count-letters',
      kind: 'output',
      prompt: 'What does this print?',
      code: `counts = {}
for ch in 'banana':
    counts[ch] = counts.get(ch, 0) + 1
best = max(counts, key=counts.get)
print(best, counts[best])`,
      accept: ['a 3'],
      explain: 'The counts are b 1, a 3, n 2. max with key=counts.get returns the key with the largest count.',
    },
    {
      id: 'py-23-stack-queue',
      kind: 'output',
      prompt: 'What does this print?',
      code: `from collections import deque
items = deque([1, 2, 3])
items.append(4)
first = items.popleft()
last = items.pop()
print(first, last, list(items))`,
      accept: ['1 4 [2, 3]'],
      explain: 'popleft removes from the front like a queue, and pop removes from the end like a stack.',
    },
    {
      id: 'py-23-mutate-arg',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def change(nums):
    nums.append(3)
    nums = [0]
    nums.append(9)

data = [1, 2]
change(data)
print(data)`,
      accept: ['[1, 2, 3]'],
      explain: 'The first append changes the caller list. Rebinding nums then points it at a new list that data never sees.',
    },
    {
      id: 'py-23-group-by-length',
      kind: 'output',
      prompt: 'What does this print?',
      code: `words = ['hi', 'cat', 'yo', 'dog']
groups = {}
for w in words:
    groups.setdefault(len(w), []).append(w)
print(groups[2])`,
      accept: ['[\'hi\', \'yo\']'],
      explain: 'setdefault creates a list for each new length, then the word is appended to it.',
    },
    {
      id: 'py-23-grid-shared-rows',
      kind: 'output',
      prompt: 'What does this print?',
      code: `grid = [[0] * 2] * 3
grid[0][0] = 7
total = 0
for row in grid:
    total += sum(row)
print(total)`,
      accept: ['21'],
      explain: 'Multiplying the outer list repeats the same row three times, so the 7 appears in every row.',
    },
    {
      id: 'py-23-sort-two-keys',
      kind: 'output',
      prompt: 'What does this print?',
      code: `people = [('Zed', 30), ('Amy', 25), ('Bob', 30)]
people.sort(key=lambda p: (-p[1], p[0]))
names = []
for name, age in people:
    names.append(name)
print(*names)`,
      accept: ['Bob Zed Amy'],
      explain: 'The key sorts by age from high to low, then by name, so Bob comes before Zed.',
    },
    {
      id: 'py-23-shallow-nested',
      kind: 'output',
      prompt: 'What does this print?',
      code: `original = [[1], [2]]
copy = list(original)
copy[0].append(9)
copy[1] = [5]
copy.append([6])
print(original)`,
      accept: ['[[1, 9], [2]]'],
      explain: 'list() makes a shallow copy. The inner lists are shared, but replacing or adding outer items only affects the copy.',
    },
    {
      id: 'py-23-fill-get',
      kind: 'fill',
      prompt: 'Fill the blank with the dict method that returns a default for a missing key.',
      code: `stock = {'apple': 2}
order = ['apple', 'pear', 'pear']
for item in order:
    stock[item] = stock.___(item, 0) + 1
print(stock)`,
      expect: '{\'apple\': 3, \'pear\': 2}',
      accept: ['get', 'setdefault'],
      explain: 'get returns 0 for a key that is not there yet, so pear can be counted safely.',
    },
    {
      id: 'py-23-fill-sorted-key',
      kind: 'fill',
      prompt: 'Fill the blank with the keyword argument name that tells sorted what to compare.',
      code: `words = ['pear', 'fig', 'apple']
by_size = sorted(words, ___=len)
for w in words:
    by_size.append(w[0])
print(by_size[:3])`,
      expect: '[\'fig\', \'pear\', \'apple\']',
      accept: ['key'],
      explain: 'sorted takes a key function, and len orders the words from shortest to longest.',
    },
  ],
};

export default level;
