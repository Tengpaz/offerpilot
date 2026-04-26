import pytest
from fastapi import status

class TestAdmin:
    """管理端API的集成测试。"""

    def test_get_users_list_admin_success(self, client, db_session):
        """测试管理员成功获取用户列表。"""
        from src.models.user import User
        from src.utils.security import get_password_hash
        # 创建一个管理员用户
        admin = User(
            email="admin@example.com",
            phone="+12345678912",
            password_hash=get_password_hash("adminpass"),
            role="admin"
        )
        db_session.add(admin)
        db_session.commit()
        # 登录获取token
        login_data = {"email": "admin@example.com", "password": "adminpass"}
        response = client.post("/api/auth/login", json=login_data)
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        response = client.get("/api/admin/users", headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert isinstance(json_data, list)
        # 至少包含管理员用户
        assert any(user["email"] == "admin@example.com" for user in json_data)
        for user in json_data:
            assert "id" in user
            assert "email" in user
            assert "role" in user
            assert "password_hash" not in user

    def test_get_users_list_non_admin_fails(self, client, auth_headers):
        """测试非管理员用户获取用户列表失败。"""
        headers, _ = auth_headers  # 默认是求职者用户
        response = client.get("/api/admin/users", headers=headers)
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_get_jobs_list_admin_success(self, client, db_session):
        """测试管理员成功获取职位列表。"""
        from src.models.user import User
        from src.utils.security import get_password_hash
        from src.models.job import Job
        # 创建管理员用户和一些职位
        admin = User(
            email="admin2@example.com",
            phone="+12345678913",
            password_hash=get_password_hash("adminpass2"),
            role="admin"
        )
        db_session.add(admin)
        db_session.commit()
        employer = User(email="employer5@example.com", phone="+12345678914", password_hash="hash", role="employer")
        db_session.add(employer)
        db_session.commit()
        job = Job(
            title="Admin View Job",
            description="For admin view.",
            company="Admin Corp",
            city="Admin City",
            salary_min=90000,
            salary_max=110000,
            experience_required="5+ years",
            education_required="PhD",
            is_active=True,
            posted_by=employer.id
        )
        db_session.add(job)
        db_session.commit()
        # 登录管理员
        login_data = {"email": "admin2@example.com", "password": "adminpass2"}
        response = client.post("/api/auth/login", json=login_data)
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        response = client.get("/api/admin/jobs", headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert isinstance(json_data, list)
        assert any(j["title"] == "Admin View Job" for j in json_data)

    def test_get_task_logs_admin_success(self, client, db_session):
        """测试管理员成功获取任务日志列表。"""
        from src.models.user import User
        from src.utils.security import get_password_hash
        from src.models.task_log import TaskLog
        # 创建管理员用户和一些任务日志
        admin = User(
            email="admin3@example.com",
            phone="+12345678915",
            password_hash=get_password_hash("adminpass3"),
            role="admin"
        )
        db_session.add(admin)
        db_session.commit()
        user = User(email="user@example.com", phone="+12345678916", password_hash="hash", role="job_seeker")
        db_session.add(user)
        db_session.commit()
        task_log = TaskLog(
            task_type="resume_analysis",
            user_id=user.id,
            input_data='{"resume_id": 1}',
            output_data='{"score": 85}',
            status="success",
            duration_ms=1200
        )
        db_session.add(task_log)
        db_session.commit()
        # 登录管理员
        login_data = {"email": "admin3@example.com", "password": "adminpass3"}
        response = client.post("/api/auth/login", json=login_data)
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        response = client.get("/api/admin/task-logs", headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert isinstance(json_data, list)
        assert any(log["task_type"] == "resume_analysis" for log in json_data)
        for log in json_data:
            assert "id" in log
            assert "task_type" in log
            assert "status" in log
            assert "created_at" in log
