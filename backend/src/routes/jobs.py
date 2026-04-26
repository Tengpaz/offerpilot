from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from src.db.database import get_db
from src.models import Job, User
from src.routes.auth import get_current_user

router = APIRouter()


class JobCreate(BaseModel):
    title: str
    description: str
    company: str
    city: str
    salary_min: int
    salary_max: int
    experience_required: str
    education_required: str
    is_active: bool = True


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    company: Optional[str] = None
    city: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    experience_required: Optional[str] = None
    education_required: Optional[str] = None
    is_active: Optional[bool] = None


@router.get("/")
def get_jobs(
    skip: int = 0,
    limit: int = 20,
    search: Optional[str] = None,
    city: Optional[str] = None,
    min_salary: Optional[int] = None,
    max_salary: Optional[int] = None,
    experience: Optional[str] = None,
    education: Optional[str] = None,
    posted_by: Optional[str] = None,
    include_inactive: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """获取职位列表，支持搜索、筛选和分页"""
    query = db.query(Job)

    if posted_by == "me":
        query = query.filter(Job.posted_by == current_user.id)
    if not include_inactive:
        query = query.filter(Job.is_active == True)
    
    if search:
        query = query.filter(
            Job.title.contains(search) | Job.description.contains(search) | Job.company.contains(search)
        )
    if city:
        query = query.filter(Job.city == city)
    if min_salary is not None:
        query = query.filter(Job.salary_min >= min_salary)
    if max_salary is not None:
        query = query.filter(Job.salary_max <= max_salary)
    if experience:
        query = query.filter(Job.experience_required == experience)
    if education:
        query = query.filter(Job.education_required == education)
    
    total = query.count()
    jobs = query.offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "jobs": jobs,
    }


@router.get("/{job_id}")
def get_job(job_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """获取职位详情"""
    job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_job(
    job_data: JobCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """创建新职位（仅招聘方）"""
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Only recruiters can create jobs")
    
    job = Job(
        title=job_data.title,
        description=job_data.description,
        company=job_data.company,
        city=job_data.city,
        salary_min=job_data.salary_min,
        salary_max=job_data.salary_max,
        experience_required=job_data.experience_required,
        education_required=job_data.education_required,
        is_active=job_data.is_active,
        posted_by=current_user.id,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.put("/{job_id}")
def update_job(
    job_id: int,
    job_data: JobUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """更新职位信息（仅招聘方）"""
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Only recruiters can update jobs")
    
    job = db.query(Job).filter(Job.id == job_id, Job.posted_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or not authorized")
    
    for field, value in job_data.dict(exclude_unset=True).items():
        setattr(job, field, value)
    
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """下线职位（仅招聘方）"""
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Only recruiters can delete jobs")
    
    job = db.query(Job).filter(Job.id == job_id, Job.posted_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or not authorized")
    
    job.is_active = False
    db.commit()
    return {"message": "Job deactivated successfully"}
