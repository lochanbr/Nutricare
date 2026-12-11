import logging
import re
from contextvars import ContextVar

request_id_ctx: ContextVar[str] = ContextVar("request_id", default="-")

_SENSITIVE_PATTERNS = [
    # Google API keys & common bearer / query secrets
    re.compile(r"(AIza[0-9A-Za-z\-_]{12,})"),
    re.compile(r"(?i)(bearer\s+)[A-Za-z0-9\-._~+/]+=*"),
    re.compile(r"(?i)(api[_-]?key\s*[=:]\s*)[^\s,;\"']+"),
]


def redact_sensitive_text(message: str) -> str:
    """Redact accidental secret-like tokens from log lines."""
    masked = message
    for idx, pattern in enumerate(_SENSITIVE_PATTERNS):
        if idx == 0:
            masked = pattern.sub("[REDACTED_API_KEY]", masked)
        else:
            masked = pattern.sub(r"\1[REDACTED]", masked)
    return masked


class RequestContextFilter(logging.Filter):
    """Inject active request_id cleanly without exposing headers or payload fields."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = request_id_ctx.get("-")
        if isinstance(record.msg, str):
            record.msg = redact_sensitive_text(record.msg)
        return True


def configure_logging(level: str = "INFO") -> logging.Logger:
    """Configure NutriCare structured standard logging cleanly and idempotently."""
    numeric_level = getattr(logging, level.upper(), logging.INFO)
    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | req=%(request_id)s | %(name)s | %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S%z",
    )

    root_logger = logging.getLogger()
    root_logger.setLevel(numeric_level)

    # Avoid duplicating handlers if create_app() is invoked multiple times during tests.
    existing = [h for h in root_logger.handlers if getattr(h, "_nutricare_handler", False)]
    if not existing:
        handler = logging.StreamHandler()
        handler._nutricare_handler = True  # type: ignore[attr-defined]
        handler.setLevel(numeric_level)
        handler.setFormatter(formatter)
        handler.addFilter(RequestContextFilter())
        root_logger.addHandler(handler)
    else:
        for handler in existing:
            handler.setLevel(numeric_level)
            handler.setFormatter(formatter)

    logger = logging.getLogger("nutricare")
    logger.setLevel(numeric_level)
    return logger
