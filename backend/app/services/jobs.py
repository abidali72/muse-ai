"""Job engine — async processing with progress tracking and a bounded worker pool."""

import threading
import time
import uuid
from concurrent.futures import Future, ThreadPoolExecutor
from typing import Any, Callable, Optional

from app.config import get_settings


class Job:
    def __init__(self, job_id: str, kind: str) -> None:
        self.id = job_id
        self.kind = kind
        self.status = "queued"  # queued|processing|completed|failed|cancelled
        self.progress = 0
        self.message = "Queued"
        self.result: Optional[dict] = None
        self.error: Optional[dict] = None
        self.created_at = time.time()
        self._cancel = threading.Event()

    def request_cancel(self) -> bool:
        if self.status in ("queued", "processing"):
            self._cancel.set()
            return True
        return False

    @property
    def cancelled(self) -> bool:
        return self._cancel.is_set()

    def to_dict(self) -> dict:
        return {
            "job_id": self.id,
            "kind": self.kind,
            "status": self.status,
            "progress": self.progress,
            "message": self.message,
            "result": self.result,
            "error": self.error,
            "created_at": self.created_at,
        }


class JobEngine:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._jobs: dict[str, Job] = {}
        self._lock = threading.Lock()
        self._pool = ThreadPoolExecutor(
            max_workers=self.settings.MAX_CONCURRENT_JOBS,
            thread_name_prefix="pixelforge-worker",
        )

    # ── Public API ───────────────────────────────────
    def submit(self, kind: str, fn: Callable[[Job], dict]) -> str:
        job_id = f"job_{uuid.uuid4().hex[:10]}"
        job = Job(job_id, kind)
        with self._lock:
            self._jobs[job_id] = job
            # opportunistic pruning of old finished jobs (keep last 500)
            finished = [j for j in self._jobs.values()
                        if j.status in ("completed", "failed", "cancelled")]
            if len(finished) > 500:
                for j in sorted(finished, key=lambda x: x.created_at)[:100]:
                    self._jobs.pop(j.id, None)

        future = self._pool.submit(self._run, job, fn)
        future.add_done_callback(lambda _: self._gc(job))
        return job_id

    def get(self, job_id: str) -> Optional[Job]:
        return self._jobs.get(job_id)

    def cancel(self, job_id: str) -> bool:
        job = self.get(job_id)
        return job.request_cancel() if job else False

    # ── Internals ────────────────────────────────────
    def _run(self, job: Job, fn: Callable[[Job], dict]) -> None:
        if job.cancelled:
            job.status = "cancelled"
            job.message = "Cancelled before start"
            return
        job.status = "processing"
        job.message = "Processing"
        try:
            result = fn(job)  # service reports progress via helpers below
            if job.cancelled:
                job.status = "cancelled"
                job.message = "Cancelled"
                return
            job.result = result
            job.progress = 100
            job.status = "completed"
            job.message = "Completed"
        except Exception as exc:  # noqa: BLE001 — surfaced to the client safely
            job.status = "failed"
            job.error = {"code": "PROCESSING_FAILED", "message": str(exc)}
            job.message = "Failed"

    def _gc(self, job: Job) -> None:
        """Drop very old completed jobs from memory after retention window."""
        cutoff = time.time() - self.settings.FILE_RETENTION_MINUTES * 60 * 2
        with self._lock:
            for jid in list(self._jobs):
                j = self._jobs[jid]
                if j.status in ("completed", "failed", "cancelled") and j.created_at < cutoff:
                    self._jobs.pop(jid, None)


# Progress helper used by long-running services
def report(job: Optional[Job], progress: int, message: str) -> None:
    if job is None:
        return
    job.progress = max(0, min(99, progress))
    job.message = message


job_engine = JobEngine()
