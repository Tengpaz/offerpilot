from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from ..db.database import get_db
from ..models.user import User
from ..models.job import Job
from ..models.resume import Resume
from ..models.application import Application, ApplicationStatus as ApplicationStatusModel
from ..routes.auth import get_current_user
from ..services.application_service import (
    ApplicationService,
    ApplicationCreate,
    ApplicationUpdateStatus,
    ApplicationResponse,
    ApplicationListResponse,
    ApplicationStatus,
)

router = APIRouter()


@router.post("/", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_application(
    application_data: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    创建投递记录（仅限求职者角色）
    """
    if current_user.role not in {"candidate", "job_seeker"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only candidates can create applications",
        )
    service = ApplicationService(db)
    try:
        application = service.create_application(application_data, current_user.id)
        return application
    except LookupError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


@router.get("/", response_model=List[ApplicationListResponse])
def list_applications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    job_id: Optional[int] = None,
    status_filter: Optional[ApplicationStatus] = None,
):
    """
    获取投递记录列表
    - 求职者：获取自己的所有投递
    - 招聘方：获取自己发布职位的候选人列表（可筛选职位和状态）
    """
    service = ApplicationService(db)
    if current_user.role in {"candidate", "job_seeker"}:
        applications = service.get_applications_for_job_seeker(current_user.id, status_filter)
    elif current_user.role == "recruiter":
        applications = service.get_applications_for_recruiter(current_user.id, job_id, status_filter)
    else:
        # 管理员或其他角色暂不支持此端点，可返回空或错误
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This endpoint is not available for your role",
        )
    return applications


@router.put("/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    status_update: ApplicationUpdateStatus,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    更新投递状态（仅限招聘方角色）
    """
    try:
        status_value = ApplicationStatusModel(status_update.status)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status")

    if current_user.role != "recruiter":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only recruiters can update application status",
        )
    service = ApplicationService(db)
    try:
        application = service.update_application_status(
            application_id, current_user.id, status_value
        )
        return application
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )
