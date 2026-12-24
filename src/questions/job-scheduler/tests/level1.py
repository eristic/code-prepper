import unittest
from scheduler import Scheduler


class Level1(unittest.TestCase):
    def setUp(self):
        self.s = Scheduler()

    def test_01_add_job(self):
        """add_job registers a new job"""
        self.assertIs(self.s.add_job("build", 5), True)
        self.assertIs(self.s.add_job("test", 3, 2), True)

    def test_02_add_job_rejects(self):
        """add_job rejects duplicates and non-positive durations"""
        self.s.add_job("build", 5)
        self.assertIs(self.s.add_job("build", 9), False, "duplicate id")
        self.assertIs(self.s.add_job("zero", 0), False, "duration 0")
        self.assertIs(self.s.add_job("neg", -1), False, "negative duration")
        self.assertEqual(self.s.get_job("build")["duration"], 5, "a rejected add must not change the job")

    def test_03_get_job(self):
        """get_job returns the job as a dict"""
        self.s.add_job("build", 5)
        self.s.add_job("test", 3, 2)
        self.assertEqual(self.s.get_job("build"), {"id": "build", "duration": 5, "priority": 0, "status": "pending"})
        self.assertEqual(self.s.get_job("test"), {"id": "test", "duration": 3, "priority": 2, "status": "pending"})
        self.assertIsNone(self.s.get_job("deploy"), "unknown job")

    def test_04_complete(self):
        """complete marks a pending job as done"""
        self.s.add_job("build", 5)
        self.assertIs(self.s.complete("build"), True)
        self.assertEqual(self.s.get_job("build")["status"], "done")

    def test_05_complete_rejects(self):
        """complete returns False for unknown or finished jobs"""
        self.s.add_job("build", 5)
        self.s.complete("build")
        self.assertIs(self.s.complete("build"), False, "already done")
        self.assertIs(self.s.complete("deploy"), False, "unknown job")

    def test_06_pending(self):
        """pending lists unfinished jobs alphabetically"""
        for job in ["test", "build", "lint"]:
            self.s.add_job(job, 1)
        self.assertEqual(self.s.pending(), ["build", "lint", "test"])
        self.s.complete("lint")
        self.assertEqual(self.s.pending(), ["build", "test"])
