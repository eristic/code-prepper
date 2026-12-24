import type { FlashLevel } from '../../types';

const level: FlashLevel = {
  lang: 'python',
  order: 25,
  stage: 'multiline',
  title: 'Tracing classes',
  cards: [
    {
      id: 'py-25-account-state',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Account:
    def __init__(self, balance):
        self.balance = balance
    def take(self, amount):
        if amount <= self.balance:
            self.balance -= amount

acct = Account(50)
acct.take(30)
acct.take(30)
print(acct.balance)`,
      accept: ['20'],
      explain: 'The first withdrawal leaves 20. The second asks for more than that, so nothing changes.',
    },
    {
      id: 'py-25-class-vs-instance',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Dog:
    legs = 4

a, b = Dog(), Dog()
a.legs = 3
Dog.legs = 5
print(a.legs, b.legs)`,
      accept: ['3 5'],
      explain: 'a has its own instance attribute. b has none, so it reads the updated class attribute.',
    },
    {
      id: 'py-25-shared-list',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Team:
    members = []
    def join(self, name):
        self.members.append(name)

red, blue = Team(), Team()
red.join('Al')
blue.join('Di')
print(red.members)`,
      accept: ['[\'Al\', \'Di\']'],
      explain: 'members is one list on the class, and both instances append to it.',
    },
    {
      id: 'py-25-super-call',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Animal:
    def speak(self):
        return 'hmm'

class Cat(Animal):
    def speak(self):
        return super().speak() + ' meow'

print(Cat().speak())`,
      accept: ['hmm meow'],
      explain: 'super().speak() runs the Animal method, then Cat adds to its result.',
    },
    {
      id: 'py-25-method-resolution',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Base:
    def name(self):
        return 'base'
    def hello(self):
        return 'hi ' + self.name()

class Child(Base):
    def name(self):
        return 'child'
print(Child().hello())`,
      accept: ['hi child'],
      explain: 'hello is inherited, but self is a Child, so self.name() finds the override.',
    },
    {
      id: 'py-25-dunder-add-eq',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Money:
    def __init__(self, n):
        self.n = n
    def __add__(self, other):
        return Money(self.n + other.n)
    def __eq__(self, other):
        return self.n == other.n

total = Money(2) + Money(3)
print(total == Money(5), total is Money(5))`,
      accept: ['True False'],
      explain: '== calls __eq__ and compares the values. is checks for the very same object.',
    },
    {
      id: 'py-25-len-getitem',
      kind: 'output',
      prompt: 'What does this print?',
      code: `class Deck:
    def __init__(self):
        self.cards = ['A', 'K', 'Q']
    def __len__(self):
        return len(self.cards)
    def __getitem__(self, i):
        return self.cards[i]
d = Deck()
print(len(d), d[-1], 'K' in d)`,
      accept: ['3 Q True'],
      explain: 'len() and indexing call the dunder methods, and in can search through __getitem__.',
    },
    {
      id: 'py-25-dataclass-eq',
      kind: 'output',
      prompt: 'What does this print?',
      code: `from dataclasses import dataclass
@dataclass
class Point:
    x: int
    y: int = 0

p = Point(1)
q = Point(1, 0)
print(p == q, p.y)`,
      accept: ['True 0'],
      explain: 'A dataclass compares instances field by field, and y defaults to 0.',
    },
    {
      id: 'py-25-fill-property',
      kind: 'fill',
      prompt: 'Fill the blank with the decorator that lets area be read without parentheses.',
      code: `class Square:
    def __init__(self, side):
        self.side = side
    @___
    def area(self):
        return self.side ** 2

print(Square(4).area)`,
      expect: '16',
      accept: ['property'],
      explain: 'property lets a method be read like an attribute, with no parentheses.',
    },
    {
      id: 'py-25-fill-super',
      kind: 'fill',
      prompt: 'Fill the blank with the call that refers to the parent class.',
      code: `class User:
    def __init__(self, name):
        self.name = name

class Admin(User):
    def __init__(self, name):
        ___.__init__(name)
        self.role = 'admin'
a = Admin('Kim')
print(a.name, a.role)`,
      expect: 'Kim admin',
      accept: ['super()', 'super(Admin,self)'],
      explain: 'super() gives access to the parent class, so User.__init__ sets the name.',
    },
  ],
};

export default level;
