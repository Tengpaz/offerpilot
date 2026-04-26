from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from ..db.database import get_db
from ..models.user import User
from ..models.job import Job
from ..models.task_log import TaskLog
from ..services.admin_service import (
    get_users,
    get_jobs,
    get_task_logs,
    UserResponse,
    JobResponse,
    TaskLogResponse,
)
from ..utils.security import get_current_user

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=List[UserResponse])
async def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    获取用户列表（仅管理员）
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    users = get_users(db, skip=skip, limit=limit)
    return users


@router.get("/jobs", response_model=List[JobResponse])
async def list_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    获取职位列表（仅管理员）
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    jobs = get_jobs(db, skip=skip, limit=limit)
    return jobs


@router.get("/task-logs", response_model=List[TaskLogResponse])
async def list_task_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    task_type: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    获取任务日志列表（仅管理员）
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    logs = get_task_logs(db, skip=skip, limit=limit, task_type=task_type, status=status)
    return logs
