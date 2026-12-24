import unittest
from store import KeyValueStore


class Level3(unittest.TestCase):
    def setUp(self):
        self.db = KeyValueStore()
        self.db.set("a", 1)
        self.db.set("b", 2)

    def test_01_rollback(self):
        """rollback undoes every change made since begin"""
        self.db.begin()
        self.db.set("a", 100)
        self.db.set("c", 3)
        self.db.delete("b")
        self.db.incr("n")
        self.assertIs(self.db.rollback(), True)
        self.assertEqual(self.db.scan(""), [("a", 1), ("b", 2)])

    def test_02_reads_see_changes(self):
        """reads inside a transaction see its uncommitted changes"""
        self.db.begin()
        self.db.set("a", 100)
        self.db.delete("b")
        self.assertEqual(self.db.get("a"), 100)
        self.assertIsNone(self.db.get("b"))
        self.assertEqual(self.db.count(), 1)

    def test_03_commit(self):
        """commit keeps the changes and closes the transaction"""
        self.db.begin()
        self.db.set("a", 100)
        self.assertIs(self.db.commit(), True)
        self.assertEqual(self.db.get("a"), 100)
        self.assertIs(self.db.rollback(), False, "nothing is open after a commit")
        self.assertEqual(self.db.get("a"), 100)

    def test_04_no_transaction(self):
        """rollback and commit return False when no transaction is open"""
        self.assertIs(self.db.rollback(), False)
        self.assertIs(self.db.commit(), False)
        self.assertEqual(self.db.depth(), 0)

    def test_05_nested_rollback(self):
        """rollback only undoes the innermost transaction"""
        self.db.begin()
        self.db.set("a", 10)
        self.db.begin()
        self.db.set("a", 20)
        self.db.set("z", 26)
        self.assertEqual(self.db.depth(), 2)
        self.db.rollback()
        self.assertEqual(self.db.get("a"), 10, "the outer transaction's change should survive")
        self.assertIsNone(self.db.get("z"))
        self.assertEqual(self.db.depth(), 1)
        self.db.rollback()
        self.assertEqual(self.db.get("a"), 1)
        self.assertEqual(self.db.depth(), 0)

    def test_06_commit_all(self):
        """commit closes every open transaction at once"""
        self.db.begin()
        self.db.set("a", 10)
        self.db.begin()
        self.db.set("b", 20)
        self.assertIs(self.db.commit(), True)
        self.assertEqual(self.db.depth(), 0)
        self.assertEqual(self.db.scan(""), [("a", 10), ("b", 20)])
        self.assertIs(self.db.rollback(), False)
