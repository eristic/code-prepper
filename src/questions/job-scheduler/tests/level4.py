import unittest
from scheduler import Scheduler


class Level4(unittest.TestCase):
    def diamond(self):
        s = Scheduler()
        s.add_job("a", 3)
        s.add_job("b", 2)
        s.add_job("c", 4)
        s.add_job("d", 1)
        s.add_dependency("c", "a")
        s.add_dependency("d", "a")
        s.add_dependency("d", "b")
        return s

    def test_01_single_worker(self):
        """schedule with one worker runs jobs back to back in priority order"""
        s = Scheduler()
        s.add_job("x", 2, 1)
        s.add_job("y", 3, 5)
        s.add_job("z", 4, 3)
        self.assertEqual(s.schedule(1), {"makespan": 9, "start_times": {"y": 0, "z": 3, "x": 7}})

    def test_02_worker_limit(self):
        """schedule never runs more jobs at once than there are workers"""
        s = Scheduler()
        s.add_job("x", 2, 1)
        s.add_job("y", 2, 5)
        s.add_job("z", 2, 3)
        self.assertEqual(s.schedule(2), {"makespan": 4, "start_times": {"y": 0, "z": 0, "x": 2}})
        self.assertEqual(s.schedule(3)["makespan"], 2)

    def test_03_dependencies(self):
        """schedule starts a job only after its dependencies finish"""
        result = self.diamond().schedule(2)
        self.assertEqual(result["start_times"], {"a": 0, "b": 0, "c": 3, "d": 3})
        self.assertEqual(result["makespan"], 7)

    def test_04_simulation_only(self):
        """schedule does not change any job and rejects fewer than one worker"""
        s = self.diamond()
        s.schedule(2)
        self.assertEqual(s.pending(), ["a", "b", "c", "d"])
        self.assertIsNone(s.schedule(0))
        self.assertEqual(Scheduler().schedule(2), {"makespan": 0, "start_times": {}})

    def test_05_skips_done(self):
        """schedule plans only the jobs that are still pending"""
        s = self.diamond()
        s.complete("a")
        result = s.schedule(1)
        self.assertNotIn("a", result["start_times"])
        self.assertEqual(result["start_times"], {"b": 0, "c": 2, "d": 6}, "one worker: b, then c, then d (alphabetical at equal priority)")
        self.assertEqual(result["makespan"], 7)

    def test_06_critical_path(self):
        """critical_path is the shortest possible total time with unlimited workers"""
        s = self.diamond()
        self.assertEqual(s.critical_path(), 7, "a (3) then c (4)")
        s.complete("a")
        self.assertEqual(s.critical_path(), 4, "done jobs take no time")
        self.assertEqual(Scheduler().critical_path(), 0)

    def test_07_critical_path_chain(self):
        """critical_path follows the longest chain, not the most jobs"""
        s = Scheduler()
        s.add_job("long", 10)
        for name, after in [("s1", None), ("s2", "s1"), ("s3", "s2")]:
            s.add_job(name, 2)
            if after:
                s.add_dependency(name, after)
        self.assertEqual(s.critical_path(), 10)
        s.add_job("s4", 5)
        s.add_dependency("s4", "s3")
        self.assertEqual(s.critical_path(), 11)
        self.assertEqual(s.schedule(8)["makespan"], 11, "with enough workers the schedule matches the critical path")
