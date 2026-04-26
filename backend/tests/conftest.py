import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from src.main import app
from src.db import database
from src.db.database import Base, get_db

# 使用内存SQLite数据库进行测试
SQLALCHEMY_DATABASE_URL = "sqlite://"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
database.SessionLocal = TestingSessionLocal

@pytest.fixture(scope="function")
def db_session():
    """创建数据库会话，并在测试后回滚。"""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.rollback()
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db_session):
    """创建测试客户端，并覆盖依赖项。"""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture
def auth_headers(client, db_session):
    """创建已认证用户的请求头。"""
    from src.models.user import User
    from src.utils.security import get_password_hash
    # 创建测试用户
    hashed_password = get_password_hash("testpassword123")
    user = User(
        email="test@example.com",
        phone="+1234567890",
        password_hash=hashed_password,
        role="job_seeker"
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    # 登录获取token
    login_data = {
        "email": "test@example.com",
        "password": "testpassword123"
    }
    response = client.post("/api/auth/login", json=login_data)
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    return headers, user.id
