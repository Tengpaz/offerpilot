from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
from ..models.job import Job
from ..models.resume import Resume
from ..models.preference import UserPreference
from ..models.task_log import TaskLog
from ..services.task_logging import log_task
import json
import time

def calculate_match_mock(job: Job, resume: Resume, preferences: Optional[UserPreference] = None) -> Dict[str, Any]:
    """
    Mock implementation of job-resume matching.
    Returns a dictionary with match percentage, matched points, missing points, and suggestions.
    """
    # Extract job requirements
    job_reqs = {
        "title": job.title,
        "description": job.description,
        "experience_required": job.experience_required,
        "education_required": job.education_required,
        "skills": extract_keywords(job.description)  # Mock skill extraction
    }
    
    # Extract resume data
    resume_data = resume.parsed_data_json or {}
    if isinstance(resume_data, str):
        try:
            resume_data = json.loads(resume_data)
        except json.JSONDecodeError:
            resume_data = {}
    resume_skills = resume_data.get("skills", [])
    resume_experience = resume_data.get("experience", [])
    resume_education = resume_data.get("education", [])
    
    # Mock matching logic
    matched_points = []
    missing_points = []
    
    # Skill matching
    job_skills = job_reqs["skills"]
    matched_skills = [skill for skill in job_skills if skill in resume_skills]
    missing_skills = [skill for skill in job_skills if skill not in resume_skills]
    
    if matched_skills:
        matched_points.append(f"Skills matched: {', '.join(matched_skills[:3])}")
    if missing_skills:
        missing_points.append(f"Missing skills: {', '.join(missing_skills[:3])}")
    
    # Experience matching (simplified)
    if job_reqs["experience_required"]:
        if resume_experience:
            matched_points.append("Has relevant experience")
        else:
            missing_points.append("Lacks required experience")
    
    # Education matching (simplified)
    if job_reqs["education_required"]:
        if resume_education:
            matched_points.append("Meets education requirements")
        else:
            missing_points.append("Does not meet education requirements")
    
    # Consider user preferences if available
    preference_bonus = 0
    if preferences:
        target_title = preferences.target_job_title
        target_skills = preferences.target_skills_json or []
        if target_title and target_title.lower() in job.title.lower():
            preference_bonus = 10
            matched_points.append("Matches your target job title")
        if target_skills:
            common_skills = set(target_skills) & set(job_skills)
            if common_skills:
                preference_bonus += 5
                matched_points.append(f"Includes your target skills: {', '.join(list(common_skills)[:2])}")
    
    # Calculate match percentage (mock)
    base_score = len(matched_points) * 15
    penalty = len(missing_points) * 10
    match_percentage = min(max(base_score - penalty + preference_bonus, 0), 100)
    
    # Generate suggestions
    suggestions = []
    if missing_skills:
        suggestions.append(f"Consider adding skills: {', '.join(missing_skills[:2])} to your resume.")
    if not resume_experience and job_reqs["experience_required"]:
        suggestions.append("Highlight any relevant projects or internships to compensate for lack of formal experience.")
    if match_percentage < 70:
        suggestions.append("This role may not be the best fit based on your current profile. Consider roles with closer alignment.")
    
    return {
        "match_percentage": match_percentage,
        "matched_points": matched_points,
        "missing_points": missing_points,
        "suggestions": suggestions,
        "job_title": job.title,
        "resume_id": resume.id
    }

def extract_keywords(text: str) -> List[str]:
    """Mock keyword extraction from job description."""
    # Simple mock: return some common tech skills if found
    common_skills = ["python", "java", "javascript", "sql", "aws", "docker", "react", "node.js", "fastapi", "flask"]
    text_lower = text.lower()
    found = [skill for skill in common_skills if skill in text_lower]
    return found if found else ["communication", "teamwork", "problem-solving"]

def match_job_resume(
    db: Session,
    job_id: int,
    resume_id: int,
    user_id: int
) -> Dict[str, Any]:
    """
    Main service function to match a job with a resume.
    Fetches job, resume, and user preferences, calculates match, and logs the task.
    """
    start_time = time.time()
    
    # Fetch data
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise ValueError(f"Job with id {job_id} not found")
    
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user_id).first()
    if not resume:
        raise ValueError(f"Resume with id {resume_id} not found for user {user_id}")
    
    preferences = db.query(UserPreference).filter(UserPreference.user_id == user_id).first()
    
    # Calculate match
    result = calculate_match_mock(job, resume, preferences)
    
    # Log task
    duration_ms = int((time.time() - start_time) * 1000)
    log_task(
        db=db,
        task_type="job_resume_match",
        user_id=user_id,
        input_data=json.dumps({"job_id": job_id, "resume_id": resume_id}),
        output_data=json.dumps(result),
        status="success",
        duration_ms=duration_ms
    )
    
    return result
