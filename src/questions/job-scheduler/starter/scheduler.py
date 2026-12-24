class Scheduler:
    """Plans jobs for a build system. Everything is kept in memory."""

    def __init__(self):
        # TODO: set up whatever state you need.
        pass

    def add_job(self, job_id, duration, priority=0):
        """Register a job. Return True on success, False otherwise."""
        raise NotImplementedError

    def get_job(self, job_id):
        """Return the job as a dict, or None if it does not exist."""
        raise NotImplementedError

    def complete(self, job_id):
        """Mark a pending job as done. Return True if its status changed."""
        raise NotImplementedError

    def pending(self):
        """Return the ids of all pending jobs in alphabetical order."""
        raise NotImplementedError
