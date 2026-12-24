import unittest
from booking import BookingService


class Level4(unittest.TestCase):
    def setUp(self):
        self.svc = BookingService()
        self.svc.add_room("atlas", 6)
        self.svc.add_room("borealis", 4)
        self.svc.add_room("cosmos", 12)
        self.svc.add_room("delta", 4)

    def test_01_find_rooms(self):
        """find_rooms returns free rooms that are big enough, smallest first"""
        self.assertEqual(self.svc.find_rooms(4, 540, 600), ["borealis", "delta", "atlas", "cosmos"])
        self.assertEqual(self.svc.find_rooms(5, 540, 600), ["atlas", "cosmos"])
        self.assertEqual(self.svc.find_rooms(20, 540, 600), [])

    def test_02_find_rooms_availability(self):
        """find_rooms skips rooms that are busy in the range"""
        self.svc.book("borealis", "ana", 500, 560)
        self.svc.book("atlas", "ben", 600, 700)
        self.assertEqual(self.svc.find_rooms(4, 540, 600), ["delta", "atlas", "cosmos"])
        self.assertEqual(self.svc.find_rooms(1, 600, 540), [], "bad time range should give []")

    def test_03_book_best(self):
        """book_best books the smallest room that fits"""
        bid = self.svc.book_best("ana", 5, 540, 600)
        self.assertEqual(self.svc.get_booking(bid)["room_id"], "atlas")
        bid = self.svc.book_best("ben", 5, 540, 600)
        self.assertEqual(self.svc.get_booking(bid)["room_id"], "cosmos", "atlas is taken, so the next fit is cosmos")
        self.assertIsNone(self.svc.book_best("cy", 5, 540, 600), "nothing left that fits")

    def test_04_usage_report(self):
        """usage_report totals booked minutes per room inside the window"""
        self.svc.book("atlas", "ana", 540, 600)
        self.svc.book("atlas", "ben", 660, 720)
        self.svc.book("cosmos", "cy", 480, 780)
        self.assertEqual(
            self.svc.usage_report(480, 1080),
            [
                {"room_id": "cosmos", "booked_minutes": 300, "utilization": 0.5},
                {"room_id": "atlas", "booked_minutes": 120, "utilization": 0.2},
                {"room_id": "borealis", "booked_minutes": 0, "utilization": 0.0},
                {"room_id": "delta", "booked_minutes": 0, "utilization": 0.0},
            ],
        )

    def test_05_usage_report_clipping(self):
        """usage_report only counts the part of a booking inside the window"""
        self.svc.book("atlas", "ana", 400, 500)    # 20 minutes inside
        self.svc.book("atlas", "ben", 750, 900)    # 30 minutes inside
        self.svc.book("atlas", "cy", 1000, 1100)   # outside
        report = {row["room_id"]: row for row in self.svc.usage_report(480, 780)}
        self.assertEqual(report["atlas"]["booked_minutes"], 50)
        self.assertEqual(report["atlas"]["utilization"], 0.17, "50 / 300 rounded to 2 places")
        self.assertEqual(self.svc.usage_report(780, 480), [], "bad window should give []")

    def test_06_top_users(self):
        """top_users ranks users by total booked time"""
        self.svc.book("atlas", "ana", 540, 600)
        self.svc.book("cosmos", "ana", 540, 570)
        self.svc.book("borealis", "ben", 540, 660)
        self.svc.book("delta", "cy", 540, 630)
        self.svc.book("delta", "abe", 700, 790)
        ranked = [tuple(r) for r in self.svc.top_users(3)]
        self.assertEqual(ranked, [("ben", 120), ("abe", 90), ("ana", 90)], "ties are broken by user name")
        self.assertEqual(len(self.svc.top_users(10)), 4)

    def test_07_top_users_ignores_cancelled(self):
        """cancelled bookings do not count in reports"""
        bid = self.svc.book("atlas", "ana", 540, 600)
        self.svc.book("atlas", "ben", 600, 630)
        self.svc.cancel(bid)
        self.assertEqual([tuple(r) for r in self.svc.top_users(5)], [("ben", 30)])
        self.assertEqual(self.svc.usage_report(540, 640)[0]["booked_minutes"], 30)
