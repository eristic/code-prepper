import type { QuestionMeta } from '../../types';

const meta: QuestionMeta = {
  id: 'kv-store',
  title: 'Key-Value Store with Transactions',
  track: 'backend',
  language: 'python',
  minutes: 60,
  summary:
    'Build a small in-memory database: basic reads and writes, prefix scans and counters, nested transactions, then snapshots you can restore and compare.',
  tags: ['State management', 'Transactions', 'API design'],
  files: ['store.py'],
};

export default meta;
