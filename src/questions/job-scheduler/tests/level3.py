import unittest
from scheduler import Scheduler


class Level3(unittest.TestCase):
    def setUp(self):
        self.s = Scheduler()
        self.s.add_job("a", 1, 0)
        self.s.add_job("b", 1, 5)
        self.s.add_job("c", 1, 1)
        self.s.add_job("d", 1, 9)
        self.s.add_dependency("b", "a")
        self.s.add_dependency("d", "c")

    def test_01_ready_priority(self):
        """ready puts higher priority first, then sorts by id"""
        self.assertEqual(self.s.ready(), ["c", "a"])
        self.s.add_job("e", 1, 1)
        self.s.add_job("f", 1, 7)
        self.assertEqual(self.s.ready(), ["f", "c", "e", "a"])

    def test_02_next_job(self):
        """next_job returns the first ready job"""
        self.assertEqual(self.s.next_job(), "c")
        self.s.complete("c")
        self.assertEqual(self.s.next_job(), "d", "d is unblocked and has the highest priority")
        self.assertIsNone(Scheduler().next_job(), "nothing to do")

    def test_03_run_all(self):
        """run_all completes everything in priority order, respecting dependencies"""
        self.assertEqual(self.s.run_all(), ["c", "d", "a", "b"])
        self.assertEqual(self.s.pending(), [])
        self.assertEqual(self.s.get_job("b")["status"], "done")

    def test_04_run_all_partial(self):
        """run_all only reports the jobs it completed"""
        self.s.complete("a")
        self.assertEqual(self.s.run_all(), ["b", "c", "d"])
        self.assertEqual(self.s.run_all(), [], "nothing left the second time")
        self.assertIsNone(self.s.next_job())

    def test_05_blocked_by(self):
        """blocked_by lists every unfinished job that must run first"""
        self.s.add_job("z", 1)
        self.s.add_dependency("z", "b")
        self.s.add_dependency("z", "d")
        self.assertEqual(self.s.blocked_by("z"), ["a", "b", "c", "d"], "includes indirect dependencies")
        self.assertEqual(self.s.blocked_by("b"), ["a"])
        self.assertEqual(self.s.blocked_by("a"), [])
        self.assertEqual(self.s.blocked_by("nope"), [], "unknown job")

    def test_06_blocked_by_skips_done(self):
        """blocked_by leaves out jobs that are already done"""
        self.s.add_job("z", 1)
        self.s.add_dependency("z", "b")
        self.s.complete("a")
        self.assertEqual(self.s.blocked_by("z"), ["b"])
        self.s.complete("b")
        self.assertEqual(self.s.blocked_by("z"), [])
