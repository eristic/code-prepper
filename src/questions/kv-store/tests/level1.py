import unittest
from store import KeyValueStore


class Level1(unittest.TestCase):
    def setUp(self):
        self.db = KeyValueStore()

    def test_01_set_get(self):
        """get returns what set stored"""
        self.db.set("user:1", "ana")
        self.db.set("visits", 3)
        self.assertEqual(self.db.get("user:1"), "ana")
        self.assertEqual(self.db.get("visits"), 3)

    def test_02_get_missing(self):
        """get returns None for a key that was never set"""
        self.assertIsNone(self.db.get("nope"))

    def test_03_overwrite(self):
        """set replaces an existing value"""
        self.db.set("color", "red")
        self.db.set("color", "blue")
        self.assertEqual(self.db.get("color"), "blue")
        self.assertEqual(self.db.count(), 1, "overwriting must not add a second key")

    def test_04_delete(self):
        """delete removes a key and reports whether it existed"""
        self.db.set("color", "red")
        self.assertIs(self.db.delete("color"), True)
        self.assertIsNone(self.db.get("color"))
        self.assertIs(self.db.delete("color"), False, "deleting a missing key should return False")

    def test_05_count(self):
        """count returns the number of keys"""
        self.assertEqual(self.db.count(), 0)
        self.db.set("a", 1)
        self.db.set("b", 2)
        self.assertEqual(self.db.count(), 2)
        self.db.delete("a")
        self.assertEqual(self.db.count(), 1)

    def test_06_keys(self):
        """keys returns every key in alphabetical order"""
        for key in ["pear", "apple", "mango"]:
            self.db.set(key, 1)
        self.assertEqual(self.db.keys(), ["apple", "mango", "pear"])
        self.assertEqual(KeyValueStore().keys(), [])
