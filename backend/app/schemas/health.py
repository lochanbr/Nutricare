from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Sanitized public liveness payload for GET /api/health (zero secrets or internals)."""

    status: str
    name: str
    version: str
    environment: str
