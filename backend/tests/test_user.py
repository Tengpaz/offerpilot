import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from unittest.mock import patch

from src.main import app
from src.models.user import User
from src.models.preference import UserPreference
from src.utils.security import create_access_token


def test_get_preferences_success(client, db_session: Session):
    """测试成功获取用户偏好信息"""
    # 创建测试用户
    user = User(email="test@example.com", password_hash="hashed", role="job_seeker")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    
    # 创建偏好记录
    preference = UserPreference(user_id=user.id, target_job_title="Software Engineer", target_skills_json=["Python", "FastAPI"])
    db_session.add(preference)
    db_session.commit()
    
    # 生成token
    token = create_access_token(data={"sub": str(user.id)})
    
    # 调用API
    response = client.get(
        "/api/user/preferences",
        headers={"Authorization": f"Bearer {token}"}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["target_job_title"] == "Software Engineer"
    assert data["target_skills_json"] == ["Python", "FastAPI"]
    assert data["user_id"] == user.id


def test_get_preferences_create_default(client, db_session: Session):
    """测试获取不存在的偏好时创建默认记录"""
    # 创建测试用户
    user = User(email="test2@example.com", password_hash="hashed", role="job_seeker")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    
    # 生成token
    token = create_access_token(data={"sub": str(user.id)})
    
    # 调用API - 用户没有偏好记录
    response = client.get(
        "/api/user/preferences",
        headers={"Authorization": f"Bearer {token}"}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["target_job_title"] == ""
    assert data["target_skills_json"] == []
    assert data["user_id"] == user.id
    
    # 验证数据库中存在记录
    preference = db_session.query(UserPreference).filter(UserPreference.user_id == user.id).first()
    assert preference is not None


def test_update_preferences_success(client, db_session: Session):
    """测试成功更新用户偏好信息"""
    # 创建测试用户
    user = User(email="test3@example.com", password_hash="hashed", role="job_seeker")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    
    # 生成token
    token = create_access_token(data={"sub": str(user.id)})
    
    # 更新偏好
    update_data = {
        "target_job_title": "Data Scientist",
        "target_skills_json": ["Python", "SQL", "Machine Learning"]
    }
    
    response = client.put(
        "/api/user/preferences",
        headers={"Authorization": f"Bearer {token}"},
        json=update_data
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["target_job_title"] == "Data Scientist"
    assert data["target_skills_json"] == ["Python", "SQL", "Machine Learning"]
    
    # 验证数据库更新
    preference = db_session.query(UserPreference).filter(UserPreference.user_id == user.id).first()
    assert preference.target_job_title == "Data Scientist"
    assert preference.target_skills_json == ["Python", "SQL", "Machine Learning"]


def test_update_preferences_partial(client, db_session: Session):
    """测试部分更新用户偏好信息"""
    # 创建测试用户和初始偏好
    user = User(email="test4@example.com", password_hash="hashed", role="job_seeker")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    
    preference = UserPreference(user_id=user.id, target_job_title="DevOps Engineer", target_skills_json=["Docker", "Kubernetes"])
    db_session.add(preference)
    db_session.commit()
    
    # 生成token
    token = create_access_token(data={"sub": str(user.id)})
    
    # 只更新target_job_title
    update_data = {
        "target_job_title": "Site Reliability Engineer"
    }
    
    response = client.put(
        "/api/user/preferences",
        headers={"Authorization": f"Bearer {token}"},
        json=update_data
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["target_job_title"] == "Site Reliability Engineer"
    assert data["target_skills_json"] == ["Docker", "Kubernetes"]  # 保持不变


def test_update_preferences_unauthorized(client):
    """测试未授权访问更新偏好接口"""
    update_data = {
        "target_job_title": "Test",
        "target_skills_json": ["Test"]
    }
    
    response = client.put(
        "/api/user/preferences",
        json=update_data
    )
    
    assert response.status_code == 401


def test_get_preferences_unauthorized(client):
    """测试未授权访问获取偏好接口"""
    response = client.get("/api/user/preferences")
    
    assert response.status_code == 401
