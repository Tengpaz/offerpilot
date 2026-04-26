import json
from typing import Dict, Optional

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

def generate_mock_answer(question: str, previous_context: Optional[Dict] = None) -> tuple[str, Dict]:
    """
    Generate a mock answer based on keywords in the question.
    Returns (answer, updated_context).
    """
    question_lower = question.lower()
    answer = MOCK_KNOWLEDGE_BASE["default"]
    matched_keyword = "default"
    
    for keyword, response in MOCK_KNOWLEDGE_BASE.items():
        if keyword in question_lower:
            answer = response
            matched_keyword = keyword
            break
    
    # Simple context tracking: store the last keyword and previous question
    context = {}
    if previous_context:
        context.update(previous_context)
    context.update({"last_keyword": matched_keyword, "previous_question": question})
    
    return answer, context

def get_context_from_json(context_json: Optional[str]) -> Dict:
    """Parse context JSON string to dictionary."""
    if not context_json:
        return {}
    try:
        return json.loads(context_json)
    except json.JSONDecodeError:
        return {}
