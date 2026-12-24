import unittest
from booking import BookingService


class Level1(unittest.TestCase):
    def setUp(self):
        self.svc = BookingService()

    def test_01_add_room(self):
        """add_room registers a new room"""
        self.assertIs(self.svc.add_room("atlas", 6), True, "add_room('atlas', 6) should return True")

    def test_02_add_room_rejects(self):
        """add_room rejects duplicates and non-positive capacity"""
        self.svc.add_room("atlas", 6)
        self.assertIs(self.svc.add_room("atlas", 10), False, "adding the same room_id twice should return False")
        self.assertIs(self.svc.add_room("tiny", 0), False, "capacity 0 should return False")
        self.assertIs(self.svc.add_room("neg", -3), False, "negative capacity should return False")

    def test_03_book_returns_ids(self):
        """book returns sequential ids b1, b2, ..."""
        self.svc.add_room("atlas", 6)
        self.svc.add_room("borealis", 4)
        self.assertEqual(self.svc.book("atlas", "ana", 540, 600), "b1")
        self.assertEqual(self.svc.book("borealis", "ben", 540, 600), "b2")
        self.assertEqual(self.svc.book("atlas", "cy", 700, 730), "b3")

    def test_04_book_invalid(self):
        """book returns None for unknown rooms and bad time ranges"""
        self.svc.add_room("atlas", 6)
        self.assertIsNone(self.svc.book("nowhere", "ana", 540, 600), "unknown room should return None")
        self.assertIsNone(self.svc.book("atlas", "ana", 600, 600), "start == end should return None")
        self.assertIsNone(self.svc.book("atlas", "ana", 700, 600), "start > end should return None")
        self.assertEqual(self.svc.book("atlas", "ana", 540, 600), "b1", "failed bookings must not use up an id")

    def test_05_get_booking(self):
        """get_booking returns the booking as a dict"""
        self.svc.add_room("atlas", 6)
        bid = self.svc.book("atlas", "ana", 540, 600)
        self.assertEqual(
            self.svc.get_booking(bid),
            {"id": "b1", "room_id": "atlas", "user": "ana", "start": 540, "end": 600},
        )
        self.assertIsNone(self.svc.get_booking("b99"), "unknown id should return None")

    def test_06_cancel(self):
        """cancel removes a booking exactly once"""
        self.svc.add_room("atlas", 6)
        bid = self.svc.book("atlas", "ana", 540, 600)
        self.assertIs(self.svc.cancel(bid), True)
        self.assertIsNone(self.svc.get_booking(bid), "a cancelled booking should no longer be returned")
        self.assertIs(self.svc.cancel(bid), False, "cancelling twice should return False")
        self.assertIs(self.svc.cancel("b99"), False, "unknown id should return False")

    def test_07_ids_not_reused(self):
        """ids are never reused after a cancel"""
        self.svc.add_room("atlas", 6)
        first = self.svc.book("atlas", "ana", 540, 600)
        self.svc.cancel(first)
        self.assertEqual(self.svc.book("atlas", "ben", 540, 600), "b2")
