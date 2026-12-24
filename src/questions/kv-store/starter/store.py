class KeyValueStore:
    """A small in-memory key-value database.

    Keys are strings. Values are strings or integers.
    """

    def __init__(self):
        # TODO: set up whatever state you need.
        pass

    def set(self, key, value):
        """Store value under key, replacing any existing value."""
        raise NotImplementedError

    def get(self, key):
        """Return the value for key, or None if it is not set."""
        raise NotImplementedError

    def delete(self, key):
        """Remove key. Return True if it existed, False otherwise."""
        raise NotImplementedError

    def count(self):
        """Return how many keys are stored."""
        raise NotImplementedError

    def keys(self):
        """Return all keys in alphabetical order."""
        raise NotImplementedError
