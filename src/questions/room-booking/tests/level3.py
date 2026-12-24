import unittest
from booking import BookingService


class Level3(unittest.TestCase):
    def setUp(self):
        self.svc = BookingService()
        self.svc.add_room("atlas", 6)

    def users(self):
        return [(b["user"], b["start"], b["end"]) for b in self.svc.list_bookings("atlas")]

    def test_01_recurring(self):
        """book_recurring books every occurrence and returns their ids"""
        ids = self.svc.book_recurring("atlas", "ana", 540, 600, 1440, 3)
        self.assertEqual(ids, ["b1", "b2", "b3"])
        self.assertEqual(self.users(), [("ana", 540, 600), ("ana", 1980, 2040), ("ana", 3420, 3480)])

    def test_02_recurring_all_or_nothing(self):
        """book_recurring books nothing if any occurrence conflicts"""
        self.svc.book("atlas", "ben", 2000, 2030)
        self.assertIsNone(self.svc.book_recurring("atlas", "ana", 540, 600, 1440, 3))
        self.assertEqual(self.users(), [("ben", 2000, 2030)], "no occurrence may be left behind")
        self.assertEqual(self.svc.book("atlas", "cy", 540, 600), "b2", "a failed series must not use up ids")

    def test_03_recurring_invalid(self):
        """book_recurring rejects bad arguments"""
        self.assertIsNone(self.svc.book_recurring("nowhere", "ana", 540, 600, 1440, 2), "unknown room")
        self.assertIsNone(self.svc.book_recurring("atlas", "ana", 540, 600, 1440, 0), "count must be at least 1")
        self.assertIsNone(self.svc.book_recurring("atlas", "ana", 540, 600, 0, 2), "interval must be at least 1")
        self.assertIsNone(self.svc.book_recurring("atlas", "ana", 540, 600, 30, 2), "occurrences overlap each other")
        self.assertEqual(self.users(), [])

    def test_04_join_waitlist(self):
        """join_waitlist only accepts requests for a busy slot"""
        self.svc.book("atlas", "ana", 540, 600)
        self.assertIs(self.svc.join_waitlist("atlas", "ben", 540, 600), True)
        self.assertIs(self.svc.join_waitlist("atlas", "cy", 570, 630), True)
        self.assertIs(self.svc.join_waitlist("atlas", "dee", 700, 760), False, "the slot is free, so just book it")
        self.assertIs(self.svc.join_waitlist("nowhere", "dee", 540, 600), False, "unknown room")
        self.assertIs(self.svc.join_waitlist("atlas", "dee", 600, 540), False, "bad time range")
        self.assertEqual(
            self.svc.get_waitlist("atlas"),
            [{"user": "ben", "start": 540, "end": 600}, {"user": "cy", "start": 570, "end": 630}],
        )
        self.assertEqual(self.svc.get_waitlist("nowhere"), [])

    def test_05_promotion(self):
        """cancel promotes the first waiting request that now fits"""
        bid = self.svc.book("atlas", "ana", 540, 600)
        self.svc.join_waitlist("atlas", "ben", 540, 600)
        self.svc.cancel(bid)
        self.assertEqual(self.users(), [("ben", 540, 600)])
        self.assertEqual(self.svc.get_waitlist("atlas"), [], "promoted requests leave the waitlist")

    def test_06_promotion_order(self):
        """promotion is first come, first served and skips requests that still conflict"""
        first = self.svc.book("atlas", "ana", 540, 600)
        self.svc.book("atlas", "zed", 600, 660)
        self.svc.join_waitlist("atlas", "ben", 590, 610)   # still blocked by zed after the cancel
        self.svc.join_waitlist("atlas", "cy", 540, 580)    # fits after the cancel
        self.svc.join_waitlist("atlas", "dee", 560, 600)   # conflicts with cy once cy is promoted
        self.svc.join_waitlist("atlas", "eve", 580, 600)   # fits next to cy
        self.svc.cancel(first)
        self.assertEqual(self.users(), [("cy", 540, 580), ("eve", 580, 600), ("zed", 600, 660)])
        self.assertEqual(
            self.svc.get_waitlist("atlas"),
            [{"user": "ben", "start": 590, "end": 610}, {"user": "dee", "start": 560, "end": 600}],
        )

    def test_07_promoted_gets_id(self):
        """a promoted request becomes a normal booking with the next id"""
        bid = self.svc.book("atlas", "ana", 540, 600)
        self.svc.join_waitlist("atlas", "ben", 540, 600)
        self.svc.cancel(bid)
        self.assertEqual(
            self.svc.get_booking("b2"),
            {"id": "b2", "room_id": "atlas", "user": "ben", "start": 540, "end": 600},
        )
