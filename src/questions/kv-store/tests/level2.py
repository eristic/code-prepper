import unittest
from store import KeyValueStore


def pairs(value):
    return [tuple(p) for p in value]


class Level2(unittest.TestCase):
    def setUp(self):
        self.db = KeyValueStore()

    def test_01_scan(self):
        """scan returns the pairs whose key starts with the prefix, sorted by key"""
        self.db.set("user:2", "ben")
        self.db.set("order:1", "book")
        self.db.set("user:1", "ana")
        self.db.set("username", "x")
        self.assertEqual(pairs(self.db.scan("user:")), [("user:1", "ana"), ("user:2", "ben")])
        self.assertEqual(pairs(self.db.scan("zzz")), [])

    def test_02_scan_all(self):
        """scan with an empty prefix returns everything"""
        self.db.set("b", 2)
        self.db.set("a", 1)
        self.assertEqual(pairs(self.db.scan("")), [("a", 1), ("b", 2)])

    def test_03_incr_new(self):
        """incr starts a missing key from zero"""
        self.assertEqual(self.db.incr("hits"), 1)
        self.assertEqual(self.db.incr("score", 10), 10)
        self.assertEqual(self.db.get("hits"), 1)

    def test_04_incr_existing(self):
        """incr adds to an existing integer and returns the new value"""
        self.db.set("hits", 5)
        self.assertEqual(self.db.incr("hits"), 6)
        self.assertEqual(self.db.incr("hits", 4), 10)
        self.assertEqual(self.db.incr("hits", -3), 7)
        self.assertEqual(self.db.get("hits"), 7)

    def test_05_incr_not_a_number(self):
        """incr leaves a non-integer value alone and returns None"""
        self.db.set("name", "ana")
        self.assertIsNone(self.db.incr("name"))
        self.assertEqual(self.db.get("name"), "ana")

    def test_06_count_value(self):
        """count_value counts the keys holding a given value"""
        self.db.set("a", "red")
        self.db.set("b", "blue")
        self.db.set("c", "red")
        self.assertEqual(self.db.count_value("red"), 2)
        self.assertEqual(self.db.count_value("green"), 0)
        self.db.delete("a")
        self.assertEqual(self.db.count_value("red"), 1)
