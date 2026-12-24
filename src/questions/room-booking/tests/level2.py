import unittest
from booking import BookingService


def slots(value):
    return [tuple(s) for s in value]


class Level2(unittest.TestCase):
    def setUp(self):
        self.svc = BookingService()
        self.svc.add_room("atlas", 6)
        self.svc.add_room("borealis", 4)

    def test_01_overlap_rejected(self):
        """book rejects a time range that overlaps an existing booking"""
        self.svc.book("atlas", "ana", 540, 600)
        self.assertIsNone(self.svc.book("atlas", "ben", 570, 630), "overlap at the end of an existing booking")
        self.assertIsNone(self.svc.book("atlas", "ben", 500, 541), "overlap at the start of an existing booking")
        self.assertIsNone(self.svc.book("atlas", "ben", 550, 560), "range inside an existing booking")
        self.assertIsNone(self.svc.book("atlas", "ben", 500, 700), "range that surrounds an existing booking")

    def test_02_touching_allowed(self):
        """back-to-back bookings and other rooms are allowed"""
        self.svc.book("atlas", "ana", 540, 600)
        self.assertEqual(self.svc.book("atlas", "ben", 600, 660), "b2", "[600, 660) does not overlap [540, 600)")
        self.assertEqual(self.svc.book("atlas", "cy", 480, 540), "b3", "[480, 540) does not overlap [540, 600)")
        self.assertEqual(self.svc.book("borealis", "dee", 540, 600), "b4", "other rooms are independent")

    def test_03_cancel_frees_slot(self):
        """cancelling a booking frees its time range"""
        bid = self.svc.book("atlas", "ana", 540, 600)
        self.svc.cancel(bid)
        self.assertIsNotNone(self.svc.book("atlas", "ben", 550, 590))

    def test_04_is_available(self):
        """is_available reports whether a range is free"""
        self.svc.book("atlas", "ana", 540, 600)
        self.assertIs(self.svc.is_available("atlas", 600, 660), True)
        self.assertIs(self.svc.is_available("atlas", 590, 660), False)
        self.assertIs(self.svc.is_available("borealis", 540, 600), True)
        self.assertIs(self.svc.is_available("nowhere", 540, 600), False, "unknown room should be False")
        self.assertIs(self.svc.is_available("atlas", 700, 700), False, "empty range should be False")

    def test_05_list_bookings(self):
        """list_bookings returns a room's bookings sorted by start"""
        self.svc.book("atlas", "ana", 700, 760)
        self.svc.book("borealis", "zed", 100, 200)
        self.svc.book("atlas", "ben", 540, 600)
        cancelled = self.svc.book("atlas", "cy", 600, 660)
        self.svc.cancel(cancelled)
        self.assertEqual(
            self.svc.list_bookings("atlas"),
            [
                {"id": "b3", "room_id": "atlas", "user": "ben", "start": 540, "end": 600},
                {"id": "b1", "room_id": "atlas", "user": "ana", "start": 700, "end": 760},
            ],
        )
        self.assertEqual(self.svc.list_bookings("nowhere"), [], "unknown room should give []")

    def test_06_free_slots(self):
        """free_slots returns the gaps inside a window"""
        self.svc.book("atlas", "ana", 540, 600)
        self.svc.book("atlas", "ben", 600, 630)
        self.svc.book("atlas", "cy", 700, 760)
        self.assertEqual(slots(self.svc.free_slots("atlas", 480, 1020)), [(480, 540), (630, 700), (760, 1020)])
        self.assertEqual(slots(self.svc.free_slots("borealis", 480, 1020)), [(480, 1020)], "an empty room is one big slot")

    def test_07_free_slots_edges(self):
        """free_slots clips bookings that cross the window edges"""
        self.svc.book("atlas", "ana", 400, 500)
        self.svc.book("atlas", "ben", 900, 1100)
        self.assertEqual(slots(self.svc.free_slots("atlas", 480, 1020)), [(500, 900)])
        self.assertEqual(slots(self.svc.free_slots("atlas", 420, 480)), [], "fully booked window has no slots")
        self.assertEqual(slots(self.svc.free_slots("nowhere", 480, 1020)), [], "unknown room should give []")
