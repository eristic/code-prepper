import type { QuestionMeta } from '../../types';

const meta: QuestionMeta = {
  id: 'room-booking',
  title: 'Meeting Room Booking Service',
  track: 'backend',
  language: 'python',
  minutes: 60,
  summary:
    'Build the in-memory core of a room booking backend: bookings, conflict detection, recurring series with a waitlist, then search and reporting.',
  tags: ['Data modeling', 'Intervals', 'State'],
  files: ['booking.py'],
};

export default meta;
