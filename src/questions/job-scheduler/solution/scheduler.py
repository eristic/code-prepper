import heapq


class Scheduler:
    """Plans jobs for a build system (reference solution)."""

    def __init__(self):
        self._jobs = {}   # job_id -> {"id", "duration", "priority", "status"}
        self._deps = {}   # job_id -> set of job ids it depends on

    # ---- Level 1 -----------------------------------------------------------

    def add_job(self, job_id, duration, priority=0):
        if job_id in self._jobs or duration <= 0:
            return False
        self._jobs[job_id] = {"id": job_id, "duration": duration, "priority": priority, "status": "pending"}
        self._deps[job_id] = set()
        return True

    def get_job(self, job_id):
        job = self._jobs.get(job_id)
        return dict(job) if job else None

    def complete(self, job_id):
        job = self._jobs.get(job_id)
        if job is None or job["status"] == "done":
            return False
        if not self._is_ready(job_id):
            return False
        job["status"] = "done"
        return True

    def pending(self):
        return sorted(j for j, job in self._jobs.items() if job["status"] == "pending")

    # ---- Level 2 -----------------------------------------------------------

    def _is_done(self, job_id):
        return self._jobs[job_id]["status"] == "done"

    def _is_ready(self, job_id):
        return all(self._is_done(dep) for dep in self._deps[job_id])

    def _depends_on(self, job_id, target):
        """True if job_id depends on target, directly or through other jobs."""
        stack, seen = [job_id], set()
        while stack:
            current = stack.pop()
            if current == target:
                return True
            if current in seen:
                continue
            seen.add(current)
            stack.extend(self._deps[current])
        return False

    def add_dependency(self, job_id, depends_on):
        if job_id not in self._jobs or depends_on not in self._jobs:
            return False
        if job_id == depends_on or depends_on in self._deps[job_id]:
            return False
        if self._depends_on(depends_on, job_id):
            return False  # would close a cycle
        self._deps[job_id].add(depends_on)
        return True

    def dependencies(self, job_id):
        return sorted(self._deps.get(job_id, ()))

    def ready(self):
        ids = [j for j in self.pending() if self._is_ready(j)]
        return sorted(ids, key=lambda j: (-self._jobs[j]["priority"], j))

    # ---- Level 3 -----------------------------------------------------------

    def next_job(self):
        ready = self.ready()
        return ready[0] if ready else None

    def run_all(self):
        order = []
        while True:
            job_id = self.next_job()
            if job_id is None:
                return order
            self.complete(job_id)
            order.append(job_id)

    def blocked_by(self, job_id):
        if job_id not in self._jobs:
            return []
        found, stack = set(), list(self._deps[job_id])
        while stack:
            current = stack.pop()
            if current in found:
                continue
            found.add(current)
            stack.extend(self._deps[current])
        return sorted(j for j in found if not self._is_done(j))

    # ---- Level 4 -----------------------------------------------------------

    def schedule(self, workers):
        if workers < 1:
            return None
        done = {j for j in self._jobs if self._is_done(j)}
        waiting = set(self.pending())
        running = []   # heap of (finish_time, job_id)
        start_times = {}
        now = 0
        while waiting or running:
            startable = sorted(
                (j for j in waiting if self._deps[j] <= done),
                key=lambda j: (-self._jobs[j]["priority"], j),
            )
            for job_id in startable[: workers - len(running)]:
                waiting.remove(job_id)
                start_times[job_id] = now
                heapq.heappush(running, (now + self._jobs[job_id]["duration"], job_id))
            # Jump to the next moment a job finishes, and finish everything due then.
            now, job_id = heapq.heappop(running)
            done.add(job_id)
            while running and running[0][0] == now:
                done.add(heapq.heappop(running)[1])
        return {"makespan": now, "start_times": start_times}

    def critical_path(self):
        longest = {}

        def finish(job_id):
            if self._is_done(job_id):
                return 0
            if job_id not in longest:
                before = max((finish(dep) for dep in self._deps[job_id]), default=0)
                longest[job_id] = before + self._jobs[job_id]["duration"]
            return longest[job_id]

        return max((finish(j) for j in self._jobs), default=0)
