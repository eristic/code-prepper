import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'python',
  order: 24,
  stage: 'multiline',
  title: 'Tracing functions',
  cards: [
    {
      id: 'py-24-default-keyword',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def price(base, tax=2, tip=0):
    return base + tax + tip

a = price(10)
b = price(10, tip=5)
print(a, b)`,
      accept: ['12 17'],
      explain: 'a uses both defaults. b keeps tax at 2 and sets tip to 5 by name.',
    },
    {
      id: 'py-24-factorial',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

print(fact(4))`,
      accept: ['24'],
      explain: 'The calls unwind as 4 * 3 * 2 * 1.',
    },
    {
      id: 'py-24-fibonacci',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(6))`,
      accept: ['8'],
      explain: 'With fib(0) = 0 and fib(1) = 1 the sequence is 0, 1, 1, 2, 3, 5, 8.',
    },
    {
      id: 'py-24-mutable-default',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def add(item, bag=[]):
    bag.append(item)
    return bag

add(1)
add(2, [])
print(add(3))`,
      accept: ['[1, 3]'],
      explain: 'The default list is created once and reused. The call with its own list does not touch it.',
    },
    {
      id: 'py-24-finally-flow',
      kind: 'output',
      prompt: 'What does this print? Type the lines separated by spaces.',
      code: `def run(x):
    try:
        print(10 // x)
    except ZeroDivisionError:
        print('err')
    finally:
        print('end')

run(0)`,
      accept: ['err end'],
      explain: 'Dividing by zero jumps to except, and finally always runs afterwards.',
    },
    {
      id: 'py-24-closure-counter',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc

a, b = make_counter(), make_counter()
a()
print(a(), b())`,
      accept: ['2 1'],
      explain: 'Each counter closes over its own count. a has been called twice and b once.',
    },
    {
      id: 'py-24-flatten',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out += flatten(x)
        else:
            out.append(x)
    return out

print(flatten([1, [2, [3, 4]], 5]))`,
      accept: ['[1, 2, 3, 4, 5]'],
      explain: 'Each nested list is flattened by a recursive call and its items are added in order.',
    },
    {
      id: 'py-24-function-argument',
      kind: 'output',
      prompt: 'What does this print?',
      code: `def apply_twice(f, x):
    return f(f(x))

def step(n):
    return n * 3 - 1

print(apply_twice(step, 2))`,
      accept: ['14'],
      explain: 'step(2) is 5, and step(5) is 14.',
    },
    {
      id: 'py-24-fill-global',
      kind: 'fill',
      prompt: 'Fill the blank with the keyword that lets add change the outer variable.',
      code: `total = 0

def add(n):
    ___ total
    total += n

add(4)
add(6)
print(total)`,
      expect: '10',
      accept: ['global'],
      explain: 'global lets the function rebind the module-level name. Without it, total += n raises UnboundLocalError.',
    },
    {
      id: 'py-24-fill-finally',
      kind: 'fill',
      prompt: 'Fill the blank with the keyword for the block that always runs.',
      code: `log = []
try:
    log.append('a')
    int('x')
except ValueError:
    log.append('b')
___:
    log.append('c')
print(''.join(log))`,
      expect: 'abc',
      accept: ['finally'],
      explain: 'finally runs whether or not an exception happened. else would be skipped here because one did.',
    },
  ],
};

export default level;
