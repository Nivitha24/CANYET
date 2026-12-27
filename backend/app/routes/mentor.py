import httpx

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal

from app.services.sarvam import ask_reading_mentor

router = APIRouter(
    prefix="/api/mentor",
    tags=["AI Mentor"]
)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class MentorRequest(BaseModel):
    book_title: str
    chapter_title: str
    passage: str = Field(max_length=12000)
    question: str = Field(min_length=1, max_length=2000)
    history: list[ChatMessage] = Field(default_factory=list)


@router.post("/chat")
async def mentor_chat(request: MentorRequest):
    try:
        result = await ask_reading_mentor(
            book_title=request.book_title,
            chapter_title=request.chapter_title,
            passage=request.passage,
            question=request.question,
            history=[
                item.model_dump()
                for item in request.history
            ]
        )

        return {
            "success": True,
            **result
        }

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=error.response.status_code,
            detail=error.response.text[:1000]
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Mentor request failed: {str(error)}"
        )
