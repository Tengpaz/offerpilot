from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any

from ..db.database import get_db
from ..models.user import User
from ..models.preference import UserPreference
from ..schemas.preference import PreferenceCreate, PreferenceUpdate, PreferenceResponse
from ..routes.auth import get_current_user
from ..services.user_service import get_or_create_user_preference, update_user_preference
from ..utils.security import get_password_hash

router = APIRouter(prefix="/api/user", tags=["user"])


@router.get("/preferences", response_model=PreferenceResponse)
def get_preferences(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    获取当前登录用户的偏好信息。
    """
    preference = get_or_create_user_preference(db, current_user.id)
    return preference


@router.put("/preferences", response_model=PreferenceResponse)
def update_preferences(
    preference_update: PreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    更新当前登录用户的偏好信息。
    """
    updated_preference = update_user_preference(db, current_user.id, preference_update)
    return updated_preference
