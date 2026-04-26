from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from datetime import datetime

from ..models.application import Application, ApplicationStatus
from ..models.job import Job
from ..models.resume import Resume
from ..models.user import User
from pydantic import BaseModel


class ApplicationCreate(BaseModel):
    job_id: int
    resume_id: int


class ApplicationUpdateStatus(BaseModel):
    status: str


class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    user_id: int
    resume_id: int
    status: ApplicationStatus
    applied_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ApplicationListResponse(BaseModel):
    id: int
    job_id: int
    job_title: str
    company: str
    city: str
    user_id: int
    user_name: str
    resume_id: int
    status: ApplicationStatus
    applied_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ApplicationService:
    def __init__(self, db: Session):
        self.db = db

    def create_application(self, data: ApplicationCreate, user_id: int) -> Application:
        """
        创建投递记录，进行业务校验：
        - 用户必须是求职者
        - 职位必须存在且活跃
        - 简历必须属于当前用户
        - 不能重复投递同一职位的同一份简历
        """
        # 检查职位
        job = self.db.query(Job).filter(Job.id == data.job_id, Job.is_active == True).first()
        if not job:
            raise LookupError("Job not found or not active")
        
        # 检查简历
        resume = self.db.query(Resume).filter(
            Resume.id == data.resume_id, Resume.user_id == user_id
        ).first()
        if not resume:
            raise ValueError("Resume not found or does not belong to the user")
        
        # 检查是否已投递
        existing = self.db.query(Application).filter(
            Application.job_id == data.job_id,
            Application.user_id == user_id,
            Application.resume_id == data.resume_id,
        ).first()
        if existing:
            raise ValueError("Already applied to this job with the same resume")
        
        # 创建投递记录
        application = Application(
            job_id=data.job_id,
            user_id=user_id,
            resume_id=data.resume_id,
            status=ApplicationStatus.APPLIED,
            applied_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        self.db.add(application)
        self.db.commit()
        self.db.refresh(application)
        return application

    def get_applications_for_job_seeker(
        self, user_id: int, status_filter: Optional[ApplicationStatus] = None
    ) -> List[ApplicationListResponse]:
        """
        获取求职者的投递记录列表
        """
        query = self.db.query(
            Application.id,
            Application.job_id,
            Job.title.label("job_title"),
            Job.company.label("company"),
            Job.city.label("city"),
            Application.user_id,
            User.email.label("user_name"),  # 使用邮箱作为名称
            Application.resume_id,
            Application.status,
            Application.applied_at,
            Application.updated_at,
        ).join(Job, Application.job_id == Job.id).join(User, Application.user_id == User.id).filter(
            Application.user_id == user_id
        )
        
        if status_filter:
            query = query.filter(Application.status == status_filter)
        
        applications = query.order_by(Application.applied_at.desc()).all()
        return [ApplicationListResponse.from_orm(app) for app in applications]

    def get_applications_for_recruiter(
        self, recruiter_id: int, job_id: Optional[int] = None, status_filter: Optional[ApplicationStatus] = None
    ) -> List[ApplicationListResponse]:
        """
        获取招聘方的候选人列表（投递了其发布的职位）
        """
        query = self.db.query(
            Application.id,
            Application.job_id,
            Job.title.label("job_title"),
            Job.company.label("company"),
            Job.city.label("city"),
            Application.user_id,
            User.email.label("user_name"),
            Application.resume_id,
            Application.status,
            Application.applied_at,
            Application.updated_at,
        ).join(Job, Application.job_id == Job.id).join(User, Application.user_id == User.id).filter(
            Job.posted_by == recruiter_id
        )
        
        if job_id:
            query = query.filter(Application.job_id == job_id)
        if status_filter:
            query = query.filter(Application.status == status_filter)
        
        applications = query.order_by(Application.applied_at.desc()).all()
        return [ApplicationListResponse.from_orm(app) for app in applications]

    def update_application_status(
        self, application_id: int, recruiter_id: int, new_status: ApplicationStatus | str
    ) -> Application:
        """
        更新投递状态，校验：
        - 投递记录必须存在
        - 职位必须由当前招聘方发布
        - 状态流转必须合法（使用状态机）
        """
        try:
            new_status = ApplicationStatus(new_status)
        except ValueError:
            raise ValueError(f"Invalid status: {new_status}")

        application = self.db.query(Application).filter(Application.id == application_id).first()
        if not application:
            raise ValueError("Application not found")
        
        # 检查职位是否属于当前招聘方
        job = self.db.query(Job).filter(Job.id == application.job_id, Job.posted_by == recruiter_id).first()
        if not job:
            raise PermissionError("You are not authorized to update this application")
        
        # 状态流转校验
        allowed_transitions = {
            ApplicationStatus.APPLIED: [ApplicationStatus.SCREENING, ApplicationStatus.INTERVIEW, ApplicationStatus.REJECTED],
            ApplicationStatus.SCREENING: [ApplicationStatus.INTERVIEW, ApplicationStatus.REJECTED],
            ApplicationStatus.INTERVIEW: [ApplicationStatus.OFFER, ApplicationStatus.REJECTED],
            ApplicationStatus.OFFER: [ApplicationStatus.REJECTED],
            ApplicationStatus.REJECTED: [],
        }
        
        current_status = application.status
        if new_status not in allowed_transitions.get(current_status, []):
            raise ValueError(f"Invalid status transition from {current_status} to {new_status}")
        
        # 更新状态
        application.status = new_status
        application.updated_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(application)
        return application
