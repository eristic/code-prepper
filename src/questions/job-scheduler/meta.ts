import type { QuestionMeta } from '../../types';

const meta: QuestionMeta = {
  id: 'job-scheduler',
  title: 'Job Scheduler with Dependencies',
  track: 'backend',
  language: 'python',
  minutes: 60,
  summary:
    'Build the planning core of a build system: register jobs, add dependencies without cycles, run them in priority order, then simulate a pool of workers.',
  tags: ['Graphs', 'Ordering', 'Simulation'],
  files: ['scheduler.py'],
};

export default meta;
