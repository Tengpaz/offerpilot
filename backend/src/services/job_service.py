from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List, Optional
from ..models.job import Job
from ..schemas.job import JobCreate, JobUpdate


def create_job(db: Session, job: JobCreate, posted_by_id: int) -> Job:
    """
    Create a new job in the database.
    """
    db_job = Job(
        title=job.title,
        description=job.description,
        company=job.company,
        city=job.city,
        salary_min=job.salary_min,
        salary_max=job.salary_max,
        experience_required=job.experience_required,
        education_required=job.education_required,
        is_active=True,
        posted_by=posted_by_id,
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job


def get_jobs(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    city: Optional[str] = None,
    salary_min: Optional[int] = None,
    salary_max: Optional[int] = None,
    experience_required: Optional[str] = None,
    education_required: Optional[str] = None,
    is_active: Optional[bool] = True,
) -> List[Job]:
    """
    Retrieve jobs with optional filtering and pagination.
    """
    query = db.query(Job)
    
    # Apply filters
    if search:
        search_filter = or_(
            Job.title.ilike(f"%{search}%"),
            Job.description.ilike(f"%{search}%"),
            Job.company.ilike(f"%{search}%"),
        )
        query = query.filter(search_filter)
    if city:
        query = query.filter(Job.city == city)
    if salary_min is not None:
        query = query.filter(Job.salary_min >= salary_min)
    if salary_max is not None:
        query = query.filter(Job.salary_max <= salary_max)
    if experience_required:
        query = query.filter(Job.experience_required == experience_required)
    if education_required:
        query = query.filter(Job.education_required == education_required)
    if is_active is not None:
        query = query.filter(Job.is_active == is_active)
    
    # Apply pagination
    jobs = query.offset(skip).limit(limit).all()
    return jobs


def get_job_by_id(db: Session, job_id: int) -> Optional[Job]:
    """
    Get a single job by its ID.
    """
    return db.query(Job).filter(Job.id == job_id).first()


def update_job(db: Session, job_id: int, job_update: JobUpdate) -> Job:
    """
    Update an existing job.
    """
    db_job = get_job_by_id(db, job_id)
    if not db_job:
        return None
    
    update_data = job_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_job, field, value)
    
    db.commit()
    db.refresh(db_job)
    return db_job


def delete_job(db: Session, job_id: int) -> None:
    """
    Soft delete a job by setting is_active to False.
    """
    db_job = get_job_by_id(db, job_id)
    if db_job:
        db_job.is_active = False
        db.commit()
