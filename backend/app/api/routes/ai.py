from fastapi import APIRouter, Depends, Request

from app.api.deps import get_gemini_service
from app.core.logging import request_id_ctx
from app.schemas.ai import (
    StructuredGenerationRequest,
    StructuredGenerationResponse,
    StructuredWellnessOutput,
    TextGenerationRequest,
    TextGenerationResponse,
)
from app.services.gemini_service import GeminiService

router = APIRouter(prefix="/api/ai", tags=["ai"])


def _request_id_from(request: Request) -> str:
    return getattr(request.state, "request_id", None) or request_id_ctx.get("-")


@router.post(
    "/generate",
    response_model=TextGenerationResponse,
    summary="Generate text via server-side Google Gemini",
)
async def generate_text(
    payload: TextGenerationRequest,
    request: Request,
    gemini_service: GeminiService = Depends(get_gemini_service),
) -> TextGenerationResponse:
    generated_text = await gemini_service.generate_text(
        prompt=payload.prompt,
        language=payload.language,
        system_instruction=payload.system_instruction,
        max_output_tokens=payload.max_output_tokens,
    )
    return TextGenerationResponse(
        text=generated_text,
        language=payload.language,
        request_id=_request_id_from(request),
    )


@router.post(
    "/structured",
    response_model=StructuredGenerationResponse,
    summary="Generate schema-validated structured JSON via Google Gemini",
)
async def generate_structured(
    payload: StructuredGenerationRequest,
    request: Request,
    gemini_service: GeminiService = Depends(get_gemini_service),
) -> StructuredGenerationResponse:
    validated_data = await gemini_service.generate_structured(
        prompt=payload.prompt,
        response_model=StructuredWellnessOutput,
        language=payload.language,
        system_instruction=payload.system_instruction,
        max_output_tokens=payload.max_output_tokens,
    )
    return StructuredGenerationResponse(
        schema_type=payload.schema_type,
        language=payload.language,
        data=validated_data,
        request_id=_request_id_from(request),
    )
