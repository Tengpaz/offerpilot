from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import Optional

from ..models.preference import UserPreference
from ..schemas.preference import PreferenceCreate, PreferenceUpdate


def get_or_create_user_preference(db: Session, user_id: int) -> UserPreference:
    """
    获取用户的偏好记录，如果不存在则创建默认记录。
    """
    preference = db.query(UserPreference).filter(UserPreference.user_id == user_id).first()
    if not preference:
        # 创建默认偏好
        default_preference = PreferenceCreate(
            target_job_title="",
            target_skills_json=[]
        )
        preference = UserPreference(
            user_id=user_id,
            target_job_title=default_preference.target_job_title,
            target_skills_json=default_preference.target_skills_json
        )
        db.add(preference)
        try:
            db.commit()
            db.refresh(preference)
        except IntegrityError:
            db.rollback()
            # 如果并发创建失败，重新查询
            preference = db.query(UserPreference).filter(UserPreference.user_id == user_id).first()
    return preference


def update_user_preference(db: Session, user_id: int, preference_update: PreferenceUpdate) -> UserPreference:
    """
    更新用户的偏好信息。
    """
    preference = get_or_create_user_preference(db, user_id)
    
    # 更新字段
    if preference_update.target_job_title is not None:
        preference.target_job_title = preference_update.target_job_title
    if preference_update.target_skills_json is not None:
        preference.target_skills_json = preference_update.target_skills_json
    
    try:
        db.commit()
        db.refresh(preference)
    except Exception as e:
        db.rollback()
        raise e
    
    return preference
