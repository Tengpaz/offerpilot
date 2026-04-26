import json
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
import time

from ..db.database import get_db
from ..models.resume import Resume
from ..services.analysis_service import analyze_resume_mock
from ..services.task_logging import log_task
from ..utils.file_upload import save_upload_file, validate_file
from ..utils.resume_parser_mock import parse_resume_mock
from ..utils.security import get_current_user
from ..models.user import User

router = APIRouter()


UPLOAD_DIR = "uploads/resumes"


class ResumeUpdate(BaseModel):
    parsed_data: Dict[str, Any]


def _parsed_data(value):
    if value is None:
        return {}
    if isinstance(value, str):
        try:
            return json.loads(value)
        except json.JSONDecodeError:
            return {}
    return value


def _resume_response(resume: Resume) -> Dict[str, Any]:
    return {
        "id": resume.id,
        "user_id": resume.user_id,
        "file_name": resume.file_name,
        "file_path": resume.file_path,
        "parsed_data": _parsed_data(resume.parsed_data_json),
        "version": resume.version,
        "created_at": resume.created_at,
        "updated_at": resume.updated_at,
    }


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """上传并模拟解析当前用户的简历。"""
    validate_file(file)
    file_path, stored_name = save_upload_file(file, UPLOAD_DIR)
    parsed_data = parse_resume_mock(file_path)
    resume = Resume(
        user_id=current_user.id,
        file_path=file_path,
        file_name=file.filename or stored_name,
        parsed_data_json=parsed_data,
        version=1,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return _resume_response(resume)


@router.get("/", response_model=List[Dict[str, Any]])
def list_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resumes = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.created_at.desc(), Resume.id.desc())
        .all()
    )
    return [_resume_response(resume) for resume in resumes]


@router.get("/{resume_id}", response_model=Dict[str, Any])
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    return _resume_response(resume)


@router.put("/{resume_id}", response_model=Dict[str, Any])
def update_resume(
    resume_id: int,
    update_data: ResumeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    resume.parsed_data_json = update_data.parsed_data
    resume.version = (resume.version or 1) + 1
    db.commit()
    db.refresh(resume)
    return _resume_response(resume)


@router.post("/{resume_id}/analyze", response_model=Dict[str, Any])
async def analyze_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Analyze a resume and return scores and suggestions.
    """
    # Fetch resume
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")

    # Ensure parsed data exists
    if not resume.parsed_data_json:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Resume not parsed yet")

    # Start timer
    start_time = time.time()

    try:
        # Perform analysis
        analysis_result = analyze_resume_mock(_parsed_data(resume.parsed_data_json))
        status_str = "success"
    except Exception as e:
        analysis_result = {"error": str(e)}
        status_str = "error"
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Analysis failed")
    finally:
        # Calculate duration
        duration_ms = (time.time() - start_time) * 1000
        # Log task
        log_task(
            db=db,
            task_type="resume_analysis",
            user_id=current_user.id,
            input_data={"resume_id": resume_id},
            output_data=analysis_result,
            status=status_str,
            duration_ms=duration_ms,
        )

    if status_str == "error":
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Analysis failed")

    if isinstance(analysis_result.get("score"), dict):
        analysis_result = {
            **analysis_result,
            "score_details": analysis_result["score"],
            "score": analysis_result["score"].get("overall", 0),
        }
    return analysis_result
