class BookingService:
    """In-memory meeting room booking service (reference solution)."""

    def __init__(self):
        self._rooms = {}       # room_id -> capacity
        self._bookings = {}    # booking_id -> booking dict
        self._waitlists = {}   # room_id -> list of waiting requests, oldest first
        self._next_id = 1

    # ---- Level 1 -----------------------------------------------------------

    def add_room(self, room_id, capacity):
        if room_id in self._rooms or capacity <= 0:
            return False
        self._rooms[room_id] = capacity
        self._waitlists[room_id] = []
        return True

    def book(self, room_id, user, start, end):
        if not self.is_available(room_id, start, end):
            return None
        return self._create(room_id, user, start, end)

    def cancel(self, booking_id):
        booking = self._bookings.pop(booking_id, None)
        if booking is None:
            return False
        self._promote(booking["room_id"])
        return True

    def get_booking(self, booking_id):
        booking = self._bookings.get(booking_id)
        return dict(booking) if booking else None

    def _create(self, room_id, user, start, end):
        booking_id = f"b{self._next_id}"
        self._next_id += 1
        self._bookings[booking_id] = {
            "id": booking_id,
            "room_id": room_id,
            "user": user,
            "start": start,
            "end": end,
        }
        return booking_id

    # ---- Level 2 -----------------------------------------------------------

    def _room_bookings(self, room_id):
        mine = [b for b in self._bookings.values() if b["room_id"] == room_id]
        return sorted(mine, key=lambda b: b["start"])

    def is_available(self, room_id, start, end):
        if room_id not in self._rooms or start >= end:
            return False
        return all(end <= b["start"] or start >= b["end"] for b in self._room_bookings(room_id))

    def list_bookings(self, room_id):
        return [dict(b) for b in self._room_bookings(room_id)]

    def free_slots(self, room_id, day_start, day_end):
        if room_id not in self._rooms or day_start >= day_end:
            return []
        slots = []
        cursor = day_start
        for b in self._room_bookings(room_id):
            if b["end"] <= cursor:
                continue
            if b["start"] >= day_end:
                break
            if b["start"] > cursor:
                slots.append((cursor, b["start"]))
            cursor = max(cursor, b["end"])
        if cursor < day_end:
            slots.append((cursor, day_end))
        return slots

    # ---- Level 3 -----------------------------------------------------------

    def book_recurring(self, room_id, user, start, end, interval, count):
        if count < 1 or interval < 1:
            return None
        if count > 1 and interval < end - start:
            return None  # occurrences would overlap each other
        occurrences = [(start + i * interval, end + i * interval) for i in range(count)]
        if not all(self.is_available(room_id, s, e) for s, e in occurrences):
            return None
        return [self._create(room_id, user, s, e) for s, e in occurrences]

    def join_waitlist(self, room_id, user, start, end):
        if room_id not in self._rooms or start >= end:
            return False
        if self.is_available(room_id, start, end):
            return False
        self._waitlists[room_id].append({"user": user, "start": start, "end": end})
        return True

    def get_waitlist(self, room_id):
        return [dict(w) for w in self._waitlists.get(room_id, [])]

    def _promote(self, room_id):
        still_waiting = []
        for w in self._waitlists[room_id]:
            if self.is_available(room_id, w["start"], w["end"]):
                self._create(room_id, w["user"], w["start"], w["end"])
            else:
                still_waiting.append(w)
        self._waitlists[room_id] = still_waiting

    # ---- Level 4 -----------------------------------------------------------

    def find_rooms(self, min_capacity, start, end):
        matches = [
            (capacity, room_id)
            for room_id, capacity in self._rooms.items()
            if capacity >= min_capacity and self.is_available(room_id, start, end)
        ]
        return [room_id for _, room_id in sorted(matches)]

    def book_best(self, user, min_capacity, start, end):
        rooms = self.find_rooms(min_capacity, start, end)
        if not rooms:
            return None
        return self.book(rooms[0], user, start, end)

    def usage_report(self, start, end):
        if start >= end:
            return []
        rows = []
        for room_id in self._rooms:
            minutes = sum(
                max(0, min(b["end"], end) - max(b["start"], start))
                for b in self._room_bookings(room_id)
            )
            rows.append({
                "room_id": room_id,
                "booked_minutes": minutes,
                "utilization": round(minutes / (end - start), 2),
            })
        rows.sort(key=lambda r: (-r["booked_minutes"], r["room_id"]))
        return rows

    def top_users(self, n):
        totals = {}
        for b in self._bookings.values():
            totals[b["user"]] = totals.get(b["user"], 0) + b["end"] - b["start"]
        ranked = sorted(totals.items(), key=lambda item: (-item[1], item[0]))
        return ranked[:n]
