from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
import uuid
import json

from ..db.database import get_db
from ..models.user import User
from ..models.qa_session import QASession
from ..routes.auth import get_current_user
from ..schemas.qa_schemas import QARequest, QAResponse, QASession as QASessionSchema

router = APIRouter(prefix="/api/qa", tags=["qa"])

# Mock knowledge base: a simple dictionary mapping keywords to answers
MOCK_KNOWLEDGE_BASE = {
    "resume": "A resume should be concise, typically one page, and highlight relevant skills and experiences.",
    "interview": "Common interview questions include 'Tell me about yourself' and 'What are your strengths?'. Prepare specific examples.",
    "salary": "Research market rates for your role and location. Be prepared to negotiate based on your experience.",
    "cover letter": "A cover letter should complement your resume, explaining why you're interested in the specific company and role.",
    "skills": "List both technical and soft skills. Use keywords from the job description.",
    "experience": "Use the STAR method (Situation, Task, Action, Result) to describe your past experiences.",
    "education": "Include your degree, institution, graduation year, and any relevant coursework or honors.",
    "default": "I'm here to help with job search questions. You can ask about resumes, interviews, salary, cover letters, skills, experience, or education."
}

@router.post("/ask", response_model=QAResponse)
def ask_question(
    request: QARequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Ask a question about job search.
    Supports multi-turn conversation via session_id.
    """
    # Get or create session
    session_id = request.session_id
    if not session_id:
        session_id = str(uuid.uuid4())
    
    # Retrieve previous context if session exists
    previous_context = {}
    if request.session_id:
        prev_session = db.query(QASession).filter(
            QASession.session_id == request.session_id,
            QASession.user_id == current_user.id
        ).order_by(QASession.created_at.desc()).first()
        if prev_session and prev_session.context_json:
            try:
                previous_context = json.loads(prev_session.context_json)
            except json.JSONDecodeError:
                previous_context = {}
    
    # Mock answer generation based on keywords
    question_lower = request.question.lower()
    answer = MOCK_KNOWLEDGE_BASE["default"]
    matched_keyword = "default"
    
    for keyword, response in MOCK_KNOWLEDGE_BASE.items():
        if keyword in question_lower:
            answer = response
            matched_keyword = keyword
            break
    
    # Simple context tracking: store the last keyword
    context = {"last_keyword": matched_keyword, "previous_question": request.question}
    context.update(previous_context)  # Merge with previous context
    
    # Save to database
    qa_session = QASession(
        user_id=current_user.id,
        session_id=session_id,
        question=request.question,
        answer=answer,
        context_json=json.dumps(context)
    )
    db.add(qa_session)
    db.commit()
    db.refresh(qa_session)
    
    return QAResponse(
        answer=answer,
        session_id=session_id
    )
