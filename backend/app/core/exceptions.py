import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.logging import request_id_ctx

logger = logging.getLogger("nutricare.errors")


class ErrorResponse(BaseModel):
    """Safe, standardized public API error envelope (never exposes internals or stack traces)."""

    code: str
    message: str
    retryable: bool = False
    request_id: str = "-"


class AppError(Exception):
    """Base application exception ready for domain & future external AI provider errors."""

    def __init__(
        self,
        *,
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        code: str = "INTERNAL_ERROR",
        message: str = "An unexpected error occurred.",
        retryable: bool = False,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message
        self.retryable = retryable


class ConfigurationError(AppError):
    """Raised when required server configuration is missing or invalid."""

    def __init__(self, message: str = "Service configuration is incomplete.") -> None:
        super().__init__(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            code="CONFIGURATION_ERROR",
            message=message,
            retryable=False,
        )


class ExternalServiceError(AppError):
    """Base exception prepared for upstream provider timeouts, rate limits, or availability failures."""

    def __init__(
        self,
        *,
        status_code: int = status.HTTP_503_SERVICE_UNAVAILABLE,
        code: str = "UPSTREAM_UNAVAILABLE",
        message: str = "Upstream service is temporarily unavailable.",
        retryable: bool = True,
    ) -> None:
        super().__init__(
            status_code=status_code,
            code=code,
            message=message,
            retryable=retryable,
        )


def _resolve_request_id(request: Request) -> str:
    state_req_id = getattr(request.state, "request_id", None)
    return state_req_id or request_id_ctx.get("-")


def _error_json_response(
    *,
    request: Request,
    status_code: int,
    code: str,
    message: str,
    retryable: bool = False,
) -> JSONResponse:
    req_id = _resolve_request_id(request)
    payload = ErrorResponse(
        code=code,
        message=message,
        retryable=retryable,
        request_id=req_id,
    )
    response = JSONResponse(status_code=status_code, content=payload.model_dump())
    if req_id and req_id != "-":
        response.headers["X-Request-ID"] = req_id
    return response


def register_exception_handlers(app: FastAPI) -> None:
    """Attach safe, consistent JSON exception handlers across the FastAPI app."""

    @app.exception_handler(AppError)
    async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
        logger.warning(
            "Handled AppError path=%s status=%s code=%s",
            request.url.path,
            exc.status_code,
            exc.code,
        )
        return _error_json_response(
            request=request,
            status_code=exc.status_code,
            code=exc.code,
            message=exc.message,
            retryable=exc.retryable,
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        request: Request,
        _exc: RequestValidationError,
    ) -> JSONResponse:
        logger.info("Validation failed path=%s", request.url.path)
        return _error_json_response(
            request=request,
            status_code=422,
            code="VALIDATION_ERROR",
            message="The request payload or parameters are invalid.",
            retryable=False,
        )

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_exception(
        request: Request,
        exc: StarletteHTTPException,
    ) -> JSONResponse:
        return _error_json_response(
            request=request,
            status_code=exc.status_code,
            code=f"HTTP_{exc.status_code}",
            message=exc.detail if isinstance(exc.detail, str) else "Request failed.",
            retryable=exc.status_code in (429, 502, 503, 504),
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        # Log class name server-side without ever returning stack traces or internals to clients.
        logger.error(
            "Unhandled server exception path=%s type=%s",
            request.url.path,
            type(exc).__name__,
        )
        return _error_json_response(
            request=request,
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            code="INTERNAL_SERVER_ERROR",
            message="An unexpected internal error occurred.",
            retryable=False,
        )
