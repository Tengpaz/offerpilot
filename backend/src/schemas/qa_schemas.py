from pydantic import BaseModel
from typing import Optional

class QARequest(BaseModel):
    question: str
    session_id: Optional[str] = None

class QAResponse(BaseModel):
    answer: str
    session_id: str

class QASession(BaseModel):
    id: int
    user_id: int
    session_id: str
    question: str
    answer: str
    context_json: Optional[str] = None
    created_at: str

    class Config:
        orm_mode = True
