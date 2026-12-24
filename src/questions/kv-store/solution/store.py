class KeyValueStore:
    """A small in-memory key-value database (reference solution)."""

    def __init__(self):
        self._data = {}
        self._transactions = []   # copies of _data, one per open transaction
        self._snapshots = {}      # snapshot id -> copy of _data
        self._next_snapshot = 1

    # ---- Level 1 -----------------------------------------------------------

    def set(self, key, value):
        self._data[key] = value

    def get(self, key):
        return self._data.get(key)

    def delete(self, key):
        if key not in self._data:
            return False
        del self._data[key]
        return True

    def count(self):
        return len(self._data)

    def keys(self):
        return sorted(self._data)

    # ---- Level 2 -----------------------------------------------------------

    def scan(self, prefix):
        return [(key, self._data[key]) for key in sorted(self._data) if key.startswith(prefix)]

    def incr(self, key, amount=1):
        current = self._data.get(key, 0)
        if not isinstance(current, int):
            return None
        self._data[key] = current + amount
        return self._data[key]

    def count_value(self, value):
        return sum(1 for v in self._data.values() if v == value)

    # ---- Level 3 -----------------------------------------------------------

    def begin(self):
        self._transactions.append(dict(self._data))

    def rollback(self):
        if not self._transactions:
            return False
        self._data = self._transactions.pop()
        return True

    def commit(self):
        if not self._transactions:
            return False
        self._transactions.clear()
        return True

    def depth(self):
        return len(self._transactions)

    # ---- Level 4 -----------------------------------------------------------

    def snapshot(self):
        snapshot_id = f"s{self._next_snapshot}"
        self._next_snapshot += 1
        self._snapshots[snapshot_id] = dict(self._data)
        return snapshot_id

    def restore(self, snapshot_id):
        if snapshot_id not in self._snapshots:
            return False
        self._data = dict(self._snapshots[snapshot_id])
        return True

    def diff(self, snapshot_id):
        if snapshot_id not in self._snapshots:
            return None
        old = self._snapshots[snapshot_id]
        new = self._data
        return {
            "added": sorted(k for k in new if k not in old),
            "removed": sorted(k for k in old if k not in new),
            "changed": sorted(k for k in new if k in old and old[k] != new[k]),
        }
