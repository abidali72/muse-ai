"""Dependency injection — shared providers."""

from app.config import get_settings
from app.storage.local_storage import storage
from app.services.jobs import job_engine
