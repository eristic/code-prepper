import unittest
from scheduler import Scheduler


class Level2(unittest.TestCase):
    def setUp(self):
        self.s = Scheduler()
        for job in ["compile", "lint", "package", "test"]:
            self.s.add_job(job, 2)

    def test_01_add_dependency(self):
        """add_dependency links two jobs"""
        self.assertIs(self.s.add_dependency("test", "compile"), True)
        self.assertIs(self.s.add_dependency("package", "test"), True)
        self.assertIs(self.s.add_dependency("package", "lint"), True)
        self.assertEqual(self.s.dependencies("package"), ["lint", "test"], "dependencies are sorted")
        self.assertEqual(self.s.dependencies("compile"), [])
        self.assertEqual(self.s.dependencies("nope"), [], "unknown job")

    def test_02_add_dependency_rejects(self):
        """add_dependency rejects unknown jobs, self-links and repeats"""
        self.assertIs(self.s.add_dependency("test", "nope"), False, "unknown dependency")
        self.assertIs(self.s.add_dependency("nope", "test"), False, "unknown job")
        self.assertIs(self.s.add_dependency("test", "test"), False, "a job cannot depend on itself")
        self.s.add_dependency("test", "compile")
        self.assertIs(self.s.add_dependency("test", "compile"), False, "already linked")

    def test_03_cycles(self):
        """add_dependency refuses to create a cycle"""
        self.s.add_dependency("test", "compile")
        self.s.add_dependency("package", "test")
        self.assertIs(self.s.add_dependency("compile", "test"), False, "direct cycle")
        self.assertIs(self.s.add_dependency("compile", "package"), False, "cycle through test")
        self.assertEqual(self.s.dependencies("compile"), [], "a refused link must not be stored")
        self.assertIs(self.s.add_dependency("lint", "compile"), True, "unrelated links still work")

    def test_04_ready(self):
        """ready lists pending jobs whose dependencies are all done"""
        self.s.add_dependency("test", "compile")
        self.s.add_dependency("package", "test")
        self.s.add_dependency("package", "lint")
        self.assertEqual(self.s.ready(), ["compile", "lint"])

    def test_05_complete_needs_dependencies(self):
        """complete refuses a job whose dependencies are not done"""
        self.s.add_dependency("test", "compile")
        self.assertIs(self.s.complete("test"), False)
        self.assertEqual(self.s.get_job("test")["status"], "pending")
        self.s.complete("compile")
        self.assertIs(self.s.complete("test"), True)

    def test_06_ready_updates(self):
        """ready changes as jobs are completed"""
        self.s.add_dependency("test", "compile")
        self.s.add_dependency("package", "test")
        self.s.add_dependency("package", "lint")
        self.s.complete("compile")
        self.assertEqual(self.s.ready(), ["lint", "test"])
        self.s.complete("test")
        self.assertEqual(self.s.ready(), ["lint"], "package still waits for lint")
        self.s.complete("lint")
        self.assertEqual(self.s.ready(), ["package"])
        self.s.complete("package")
        self.assertEqual(self.s.ready(), [])
