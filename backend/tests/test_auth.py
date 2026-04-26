import pytest
from fastapi import status

class TestAuth:
    """认证相关API的集成测试。"""

    def test_register_success(self, client):
        """测试成功注册。"""
        data = {
            "email": "newuser@example.com",
            "phone": "+12345678901",
            "password": "securepassword123",
            "role": "job_seeker"
        }
        response = client.post("/api/auth/register", json=data)
        assert response.status_code == status.HTTP_201_CREATED
        json_data = response.json()
        assert "id" in json_data
        assert json_data["email"] == data["email"]
        assert json_data["role"] == data["role"]
        assert "password_hash" not in json_data

    def test_register_duplicate_email(self, client, db_session):
        """测试重复邮箱注册失败。"""
        from src.models.user import User
        from src.utils.security import get_password_hash
        # 先创建一个用户
        user = User(
            email="duplicate@example.com",
            phone="+12345678902",
            password_hash=get_password_hash("password123"),
            role="job_seeker"
        )
        db_session.add(user)
        db_session.commit()
        # 尝试用相同邮箱注册
        data = {
            "email": "duplicate@example.com",
            "phone": "+12345678903",
            "password": "anotherpassword",
            "role": "job_seeker"
        }
        response = client.post("/api/auth/register", json=data)
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "email already registered" in response.json()["detail"].lower()

    def test_login_success(self, client, db_session):
        """测试成功登录。"""
        from src.models.user import User
        from src.utils.security import get_password_hash
        # 创建用户
        hashed_password = get_password_hash("mypassword")
        user = User(
            email="login@example.com",
            phone="+12345678904",
            password_hash=hashed_password,
            role="job_seeker"
        )
        db_session.add(user)
        db_session.commit()
        # 登录
        login_data = {
            "email": "login@example.com",
            "password": "mypassword"
        }
        response = client.post("/api/auth/login", json=login_data)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert "access_token" in json_data
        assert json_data["token_type"] == "bearer"

    def test_login_invalid_credentials(self, client, db_session):
        """测试无效凭证登录失败。"""
        from src.models.user import User
        from src.utils.security import get_password_hash
        # 创建用户
        user = User(
            email="user@example.com",
            phone="+12345678905",
            password_hash=get_password_hash("correctpassword"),
            role="job_seeker"
        )
        db_session.add(user)
        db_session.commit()
        # 使用错误密码登录
        login_data = {
            "email": "user@example.com",
            "password": "wrongpassword"
        }
        response = client.post("/api/auth/login", json=login_data)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
        assert "incorrect email or password" in response.json()["detail"].lower()

    def test_get_me_success(self, client, auth_headers):
        """测试获取当前用户信息。"""
        headers, user_id = auth_headers
        response = client.get("/api/auth/me", headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert json_data["id"] == user_id
        assert "email" in json_data
        assert "role" in json_data
        assert "password_hash" not in json_data

    def test_get_me_unauthorized(self, client):
        """测试未授权访问获取当前用户信息。"""
        response = client.get("/api/auth/me")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
