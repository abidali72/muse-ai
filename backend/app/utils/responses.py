"""Shared response helpers — every endpoint returns the same envelope."""

from typing import Any, Optional

from fastapi.responses import JSONResponse


def success(data: Any = None) -> dict:
    return {"success": True, "data": data, "error": None}


def error(code: str, message: str, status_code: int = 400) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "data": None,
            "error": {"code": code, "message": message},
        },
    )


class ApiError(Exception):
    """Raise inside services; converted to a standard error envelope."""

    def __init__(self, code: str, message: str, status_code: int = 400,
                 detail: Optional[dict] = None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.detail = detail
        super().__init__(message)
