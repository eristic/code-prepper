import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'python',
  order: 22,
  stage: 'multiline',
  title: 'Tracing loops',
  cards: [
    {
      id: 'py-22-sum-evens',
      kind: 'output',
      prompt: 'What does this print?',
      code: `total = 0
for n in range(1, 7):
    if n % 2 == 0:
        total += n
print(total)`,
      accept: ['12'],
      explain: 'Only the even values 2, 4 and 6 are added, giving 12.',
    },
    {
      id: 'py-22-range-step-down',
      kind: 'output',
      prompt: 'What does this print?',
      code: `result = []
for i in range(10, 0, -3):
    result.append(i)
last = result[-1]
print(result, last)`,
      accept: ['[10, 7, 4, 1] 1'],
      explain: 'range counts down by 3 and stops before reaching 0, so it yields 10, 7, 4, 1.',
    },
    {
      id: 'py-22-build-string',
      kind: 'output',
      prompt: 'What does this print?',
      code: `word = 'code'
out = ''
for ch in word:
    out = ch + out
    if len(out) == 3:
        break
print(out)`,
      accept: ['doc'],
      explain: 'Each letter goes in front, giving c, oc, doc. The break then stops the loop before e.',
    },
    {
      id: 'py-22-while-continue',
      kind: 'output',
      prompt: 'What does this print?',
      code: `n = 0
total = 0
while n < 6:
    n += 1
    if n == 3:
        continue
    total += n
print(total)`,
      accept: ['18'],
      explain: 'n runs from 1 to 6 and 3 is skipped, so the total is 21 - 3 = 18.',
    },
    {
      id: 'py-22-nested-pairs',
      kind: 'output',
      prompt: 'What does this print? Type the lines separated by spaces.',
      code: `count = 0
for i in range(4):
    for j in range(i):
        count += 1
    if i == 2:
        print(count)
print(count)`,
      accept: ['3 6'],
      explain: 'The inner loop runs i times. The count is 0 + 1 + 2 = 3 when i is 2, then 6 after i is 3.',
    },
    {
      id: 'py-22-enumerate-pick',
      kind: 'output',
      prompt: 'What does this print?',
      code: `letters = ['a', 'b', 'c', 'd']
picked = ''
for i, ch in enumerate(letters, start=1):
    if i % 2 == 0:
        picked += ch * i
print(picked)`,
      accept: ['bbdddd'],
      explain: 'Numbering starts at 1, so b is number 2 and d is number 4. Each is repeated that many times.',
    },
    {
      id: 'py-22-zip-shortest',
      kind: 'output',
      prompt: 'What does this print?',
      code: `names = ['Ann', 'Bo', 'Cy']
scores = [3, 5]
report = []
for name, score in zip(names, scores):
    report.append(f'{name}:{score}')
print(','.join(report))`,
      accept: ['Ann:3,Bo:5'],
      explain: 'zip stops at the shortest input, so Cy is never paired.',
    },
    {
      id: 'py-22-for-else',
      kind: 'output',
      prompt: 'What does this print? Type the lines separated by spaces.',
      code: `for n in [9, 15, 21]:
    if n % 5 == 0:
        print('found', n)
        break
else:
    print('none')
print(n)`,
      accept: ['found 15 15'],
      explain: '15 is divisible by 5, so the loop breaks and skips else. n keeps the value 15.',
    },
    {
      id: 'py-22-fill-enumerate',
      kind: 'fill',
      prompt: 'Fill the blank with the built-in that gives each item together with its index.',
      code: `colors = ['red', 'green', 'blue']
found = -1
for i, color in ___(colors):
    if color == 'green':
        found = i
print(found)`,
      expect: '1',
      accept: ['enumerate'],
      explain: 'enumerate yields (index, item) pairs, and green is at index 1.',
    },
    {
      id: 'py-22-fill-break',
      kind: 'fill',
      prompt: 'Fill the blank with the keyword that makes the program print this.',
      code: `total = 0
for n in [4, 7, -1, 9]:
    if n < 0:
        ___
    total += n
print(total)`,
      expect: '11',
      accept: ['break'],
      explain: 'break leaves the loop at -1, so only 4 and 7 are added. continue would also add 9.',
    },
  ],
};

export default level;
