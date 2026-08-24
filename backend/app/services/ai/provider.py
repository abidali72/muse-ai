"""AI provider abstraction — optional models with local fallbacks."""

from typing import Optional
from PIL import Image


class AIProvider:
    """Base class for AI model providers. Each feature checks availability first."""

    def __init__(self):
        self._models = {}
        self._check_availability()

    def _check_availability(self):
        # Check for rembg
        try:
            from rembg import new_session
            self._models["rembg"] = True
        except ImportError:
            self._models["rembg"] = False

        # Check for super-resolution models
        try:
            import torch
            self._models["super_res"] = torch.cuda.is_available()
        except ImportError:
            self._models["super_res"] = False

        # Check for Tesseract
        try:
            import pytesseract
            self._models["ocr"] = True
        except ImportError:
            self._models["ocr"] = False

    def is_available(self, model: str) -> bool:
        return self._models.get(model, False)

    def list_available(self) -> dict:
        return self._models.copy()


ai_provider = AIProvider()
