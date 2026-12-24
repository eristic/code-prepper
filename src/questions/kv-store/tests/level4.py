import unittest
from store import KeyValueStore


class Level4(unittest.TestCase):
    def setUp(self):
        self.db = KeyValueStore()
        self.db.set("a", 1)
        self.db.set("b", 2)

    def test_01_snapshot_ids(self):
        """snapshot returns ids s1, s2, ..."""
        self.assertEqual(self.db.snapshot(), "s1")
        self.assertEqual(self.db.snapshot(), "s2")

    def test_02_restore(self):
        """restore brings back the data as it was at the snapshot"""
        sid = self.db.snapshot()
        self.db.set("a", 100)
        self.db.delete("b")
        self.db.set("c", 3)
        self.assertIs(self.db.restore(sid), True)
        self.assertEqual(self.db.scan(""), [("a", 1), ("b", 2)])
        self.assertIs(self.db.restore("s99"), False, "unknown snapshot id")

    def test_03_snapshot_is_a_copy(self):
        """a snapshot can be restored more than once"""
        sid = self.db.snapshot()
        self.db.set("a", 100)
        self.db.restore(sid)
        self.db.set("a", 200)
        self.db.set("d", 4)
        self.db.restore(sid)
        self.assertEqual(self.db.scan(""), [("a", 1), ("b", 2)], "changes after a restore must not leak into the snapshot")

    def test_04_diff(self):
        """diff lists keys added, removed and changed since the snapshot"""
        self.db.set("c", 3)
        sid = self.db.snapshot()
        self.db.set("a", 100)      # changed
        self.db.set("b", 2)        # same value: not a change
        self.db.delete("c")        # removed
        self.db.set("z", 26)       # added
        self.db.set("y", 25)       # added
        self.assertEqual(self.db.diff(sid), {"added": ["y", "z"], "removed": ["c"], "changed": ["a"]})
        self.assertIsNone(self.db.diff("s99"), "unknown snapshot id")

    def test_05_diff_unchanged(self):
        """diff is empty when nothing changed"""
        sid = self.db.snapshot()
        self.assertEqual(self.db.diff(sid), {"added": [], "removed": [], "changed": []})

    def test_06_restore_in_transaction(self):
        """a restore inside a transaction can be rolled back"""
        sid = self.db.snapshot()
        self.db.set("a", 50)
        self.db.begin()
        self.db.restore(sid)
        self.assertEqual(self.db.get("a"), 1)
        self.db.rollback()
        self.assertEqual(self.db.get("a"), 50)

    def test_07_snapshots_survive_rollback(self):
        """a snapshot taken inside a rolled-back transaction still exists"""
        self.db.begin()
        self.db.set("a", 77)
        sid = self.db.snapshot()
        self.db.rollback()
        self.assertEqual(self.db.get("a"), 1)
        self.assertIs(self.db.restore(sid), True)
        self.assertEqual(self.db.get("a"), 77)
