import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'python',
  order: 26,
  stage: 'multiline',
  title: 'Interview snippets',
  cards: [
    {
      id: 'py-26-reverse-words',
      kind: 'output',
      prompt: 'What does this print?',
      code: `text = 'to be or not'
words = text.split()
words.reverse()
result = ' '.join(words)
print(result.title())`,
      accept: ['Not Or Be To'],
      explain: 'The words are reversed as whole units, then title() capitalizes each one.',
    },
    {
      id: 'py-26-running-max',
      kind: 'output',
      prompt: 'What does this print?',
      code: `best = []
high = 0
for n in [3, 1, 4, 2, 5]:
    high = max(high, n)
    best.append(high)
print(best)`,
      accept: ['[3, 3, 4, 4, 5]'],
      explain: 'Each position records the largest value seen so far.',
    },
    {
      id: 'py-26-two-sum',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i

print(two_sum([2, 8, 5, 7], 12))`,
      accept: ['(2, 3)'],
      explain: 'When 7 is reached, its partner 5 is already stored at index 2.',
    },
    {
      id: 'py-26-anagram',
      kind: 'output',
      prompt: 'What does this print?',
      code: `from collections import Counter
def anagram(a, b):
    return Counter(a) == Counter(b)

x = anagram('listen', 'silent')
y = anagram('aab', 'abb')
print(x, y)`,
      accept: ['True False'],
      explain: 'Counter compares how often each letter appears, and aab and abb differ.',
    },
    {
      id: 'py-26-generator-pipeline',
      kind: 'output',
      prompt: 'What does this print?',
      code: `nums = range(1, 6)
squares = (n * n for n in nums)
odd = (s for s in squares if s % 2)
first = next(odd)
rest = sum(odd)
print(first, rest)`,
      accept: ['1 34'],
      explain: 'The odd squares are 1, 9 and 25. next takes 1, leaving 9 + 25 for sum.',
    },
    {
      id: 'py-26-binary-search',
      kind: 'output',
      prompt: 'What does this print?',
      code: `nums = [1, 3, 5, 7, 9, 11, 13]
lo, hi, steps = 0, len(nums) - 1, 0
while lo <= hi:
    mid = (lo + hi) // 2
    steps += 1
    if nums[mid] == 11:
        break
    elif nums[mid] < 11:
        lo = mid + 1
    else:
        hi = mid - 1
print(mid, steps)`,
      accept: ['5 2'],
      explain: 'The first middle is index 3 (value 7), and the next is index 5 (value 11).',
    },
    {
      id: 'py-26-merge-intervals',
      kind: 'output',
      prompt: 'What does this print?',
      code: `spans = [(5, 7), (1, 3), (2, 4)]
merged = []
for start, end in sorted(spans):
    if merged and start <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], end)
    else:
        merged.append([start, end])
print(merged)`,
      accept: ['[[1, 4], [5, 7]]'],
      explain: 'After sorting, (2, 4) overlaps (1, 3) and extends it. (5, 7) starts a new interval.',
    },
    {
      id: 'py-26-memo-decorator',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def memo(f):
    cache = {}
    def wrapper(n):
        if n not in cache:
            print(n, end=' ')
            cache[n] = f(n)
        return cache[n]
    return wrapper

double = memo(lambda n: n * 2)
print(double(4) + double(4) + double(1))`,
      accept: ['4 1 18'],
      explain: 'Each new argument is printed once, and the repeat of 4 comes from the cache. The sum is 8 + 8 + 2.',
    },
    {
      id: 'py-26-fill-yield',
      kind: 'fill',
      prompt: 'Fill the blank with the keyword that turns countdown into a generator.',
      code: `def countdown(n):
    while n > 0:
        ___ n
        n -= 1

print(list(countdown(3)))`,
      expect: '[3, 2, 1]',
      accept: ['yield'],
      explain: 'yield makes this a generator that hands out one value at a time. return would give back a single number.',
    },
    {
      id: 'py-26-fill-counter',
      kind: 'fill',
      prompt: 'Fill the blank with the class to import.',
      code: `from collections import ___
votes = ['x', 'y', 'x', 'z', 'x']
tally = Counter(votes)
name, count = tally.most_common(1)[0]
print(name, count)`,
      expect: 'x 3',
      accept: ['Counter'],
      explain: 'Counter counts each item, and most_common(1) returns the top (item, count) pair.',
    },
  ],
};

export default level;
