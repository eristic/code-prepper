class BookingService:
    """In-memory meeting room booking service.

    Times are integers (think: minutes since midnight). A booking covers the
    half-open interval [start, end): it includes `start` and excludes `end`.
    """

    def __init__(self):
        # TODO: set up whatever state you need.
        pass

    def add_room(self, room_id, capacity):
        """Register a room. Return True on success, False otherwise."""
        raise NotImplementedError

    def book(self, room_id, user, start, end):
        """Create a booking. Return its id ("b1", "b2", ...) or None."""
        raise NotImplementedError

    def cancel(self, booking_id):
        """Cancel a booking. Return True if it existed, False otherwise."""
        raise NotImplementedError

    def get_booking(self, booking_id):
        """Return the booking as a dict, or None if it does not exist."""
        raise NotImplementedError
