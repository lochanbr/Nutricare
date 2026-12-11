from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

SupportedLanguage = Literal["en", "kn", "hi", "ta", "te", "ml"]
StructuredSchemaType = Literal["wellness_summary"]


class TextGenerationRequest(BaseModel):
    """Strictly bounded request payload for general server-side Gemini text generation."""

    model_config = ConfigDict(extra="forbid")

    prompt: str = Field(..., min_length=1, max_length=2000)
    language: SupportedLanguage = "en"
    system_instruction: str | None = Field(default=None, max_length=500)
    max_output_tokens: int = Field(default=512, ge=64, le=1024)

    @field_validator("prompt")
    @classmethod
    def _validate_prompt(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Prompt must not be empty or whitespace only.")
        return cleaned

    @field_validator("system_instruction")
    @classmethod
    def _validate_system_instruction(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class TextGenerationResponse(BaseModel):
    """Sanitized response payload returned by POST /api/ai/generate."""

    text: str
    language: SupportedLanguage
    request_id: str


class StructuredGenerationRequest(BaseModel):
    """Strictly bounded request payload for schema-constrained Gemini JSON output."""

    model_config = ConfigDict(extra="forbid")

    prompt: str = Field(..., min_length=1, max_length=2000)
    language: SupportedLanguage = "en"
    system_instruction: str | None = Field(default=None, max_length=500)
    schema_type: StructuredSchemaType = "wellness_summary"
    max_output_tokens: int = Field(default=512, ge=64, le=1024)

    @field_validator("prompt")
    @classmethod
    def _validate_prompt(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Prompt must not be empty or whitespace only.")
        return cleaned

    @field_validator("system_instruction")
    @classmethod
    def _validate_system_instruction(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class StructuredWellnessOutput(BaseModel):
    """Server-enforced schema used both to constrain Gemini output and validate returned JSON."""

    model_config = ConfigDict(extra="forbid")

    title: str = Field(..., min_length=1, max_length=120)
    summary: str = Field(..., min_length=1, max_length=600)
    key_points: list[str] = Field(..., min_length=1, max_length=5)
    disclaimer: str = Field(..., min_length=1, max_length=240)


class StructuredGenerationResponse(BaseModel):
    """Validated structured response returned by POST /api/ai/structured."""

    schema_type: StructuredSchemaType
    language: SupportedLanguage
    data: StructuredWellnessOutput
    request_id: str
