from typing import Any, Optional
from pydantic import BaseModel


class ApiResponse(BaseModel):
    success: bool
    data: Any = None
    error: Optional[dict] = None


class ImageInfo(BaseModel):
    file_id: str
    filename: str
    width: int
    height: int
    format: str
    mode: str
    size_bytes: int
    has_alpha: bool = False


class ProcessingResult(BaseModel):
    file_id: str
    output_url: str
    info: dict = {}
