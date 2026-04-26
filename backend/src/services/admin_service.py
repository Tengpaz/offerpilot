from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
import json
from ..models.user import User
from ..models.job import Job
from ..models.task_log import TaskLog
from pydantic import BaseModel
from datetime import datetime


class UserResponse(BaseModel):
    id: int
    email: str
    phone: Optional[str]
    role: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class JobResponse(BaseModel):
    id: int
    title: str
    company: str
    city: str
    salary_min: Optional[int]
    salary_max: Optional[int]
    experience_required: Optional[str]
    education_required: Optional[str]
    is_active: bool
    posted_by: int
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class TaskLogResponse(BaseModel):
    id: int
    task_type: str
    user_id: int
    input_data: Optional[dict]
    output_data: Optional[dict]
    status: str
    duration_ms: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True


def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[UserResponse]:
    """
    查询用户列表
    """
    users = db.query(User).order_by(User.id).offset(skip).limit(limit).all()
    return [UserResponse.from_orm(user) for user in users]


def get_jobs(db: Session, skip: int = 0, limit: int = 100) -> List[JobResponse]:
    """
    查询职位列表
    """
    jobs = db.query(Job).order_by(desc(Job.created_at)).offset(skip).limit(limit).all()
    return [JobResponse.from_orm(job) for job in jobs]


def get_task_logs(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    task_type: Optional[str] = None,
    status: Optional[str] = None,
) -> List[TaskLogResponse]:
    """
    查询任务日志列表，支持按任务类型和状态筛选
    """
    query = db.query(TaskLog).order_by(desc(TaskLog.created_at))
    if task_type:
        query = query.filter(TaskLog.task_type == task_type)
    if status:
        query = query.filter(TaskLog.status == status)
    logs = query.offset(skip).limit(limit).all()
    responses = []
    for log in logs:
        input_data = log.input_data
        output_data = log.output_data
        if isinstance(input_data, str):
            input_data = json.loads(input_data)
        if isinstance(output_data, str):
            output_data = json.loads(output_data)
        responses.append(
            TaskLogResponse(
                id=log.id,
                task_type=log.task_type,
                user_id=log.user_id,
                input_data=input_data,
                output_data=output_data,
                status=log.status,
                duration_ms=log.duration_ms,
                created_at=log.created_at,
            )
        )
    return responses
