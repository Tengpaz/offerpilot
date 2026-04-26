import pytest
from fastapi import status

class TestJobs:
    """职位相关API的集成测试。"""

    def test_create_job_success(self, client, auth_headers):
        """测试招聘方成功创建职位。"""
        headers, user_id = auth_headers
        # 注意：需要确保用户角色是招聘方，但这里简化测试，假设auth_headers创建的是招聘方用户
        # 在实际中，可能需要单独创建招聘方用户fixture
        job_data = {
            "title": "Software Engineer",
            "description": "Develop awesome software.",
            "company": "Tech Corp",
            "city": "San Francisco",
            "salary_min": 80000,
            "salary_max": 120000,
            "experience_required": "3-5 years",
            "education_required": "Bachelor's",
            "is_active": True
        }
        response = client.post("/api/jobs", json=job_data, headers=headers)
        assert response.status_code == status.HTTP_201_CREATED
        json_data = response.json()
        assert json_data["title"] == job_data["title"]
        assert json_data["posted_by"] == user_id
        assert "id" in json_data

    def test_create_job_unauthorized(self, client):
        """测试未授权用户创建职位失败。"""
        job_data = {
            "title": "Software Engineer",
            "description": "Develop awesome software.",
            "company": "Tech Corp",
            "city": "San Francisco",
            "salary_min": 80000,
            "salary_max": 120000,
            "experience_required": "3-5 years",
            "education_required": "Bachelor's",
            "is_active": True
        }
        response = client.post("/api/jobs", json=job_data)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_get_jobs_list(self, client, db_session):
        """测试获取职位列表。"""
        from src.models.job import Job
        from src.models.user import User
        # 创建一些测试职位
        user = User(email="employer@example.com", phone="+12345678906", password_hash="hash", role="employer")
        db_session.add(user)
        db_session.commit()
        job1 = Job(
            title="Job A",
            description="Desc A",
            company="Company A",
            city="City A",
            salary_min=50000,
            salary_max=70000,
            experience_required="1-3 years",
            education_required="Bachelor's",
            is_active=True,
            posted_by=user.id
        )
        job2 = Job(
            title="Job B",
            description="Desc B",
            company="Company B",
            city="City B",
            salary_min=60000,
            salary_max=80000,
            experience_required="3-5 years",
            education_required="Master's",
            is_active=True,
            posted_by=user.id
        )
        db_session.add_all([job1, job2])
        db_session.commit()
        response = client.get("/api/jobs")
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert isinstance(json_data, list)
        assert len(json_data) >= 2
        # 检查返回的数据结构
        for job in json_data:
            assert "id" in job
            assert "title" in job
            assert "company" in job
            assert "city" in job

    def test_get_job_detail(self, client, db_session):
        """测试获取职位详情。"""
        from src.models.job import Job
        from src.models.user import User
        user = User(email="employer2@example.com", phone="+12345678907", password_hash="hash", role="employer")
        db_session.add(user)
        db_session.commit()
        job = Job(
            title="Detailed Job",
            description="Detailed description.",
            company="Detail Corp",
            city="Detail City",
            salary_min=90000,
            salary_max=110000,
            experience_required="5+ years",
            education_required="PhD",
            is_active=True,
            posted_by=user.id
        )
        db_session.add(job)
        db_session.commit()
        response = client.get(f"/api/jobs/{job.id}")
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert json_data["id"] == job.id
        assert json_data["title"] == job.title
        assert json_data["description"] == job.description

    def test_update_job_success(self, client, auth_headers, db_session):
        """测试招聘方成功更新职位。"""
        headers, user_id = auth_headers
        from src.models.job import Job
        # 创建一个职位
        job = Job(
            title="Old Title",
            description="Old description.",
            company="Old Company",
            city="Old City",
            salary_min=50000,
            salary_max=70000,
            experience_required="1-3 years",
            education_required="Bachelor's",
            is_active=True,
            posted_by=user_id
        )
        db_session.add(job)
        db_session.commit()
        update_data = {
            "title": "Updated Title",
            "description": "Updated description.",
            "company": "Updated Company",
            "city": "Updated City",
            "salary_min": 60000,
            "salary_max": 80000,
            "experience_required": "3-5 years",
            "education_required": "Master's",
            "is_active": False
        }
        response = client.put(f"/api/jobs/{job.id}", json=update_data, headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert json_data["title"] == update_data["title"]
        assert json_data["is_active"] == update_data["is_active"]

    def test_delete_job_success(self, client, auth_headers, db_session):
        """测试招聘方成功删除职位。"""
        headers, user_id = auth_headers
        from src.models.job import Job
        job = Job(
            title="Job to Delete",
            description="Will be deleted.",
            company="Delete Corp",
            city="Delete City",
            salary_min=40000,
            salary_max=60000,
            experience_required="0-1 years",
            education_required="High School",
            is_active=True,
            posted_by=user_id
        )
        db_session.add(job)
        db_session.commit()
        job_id = job.id
        response = client.delete(f"/api/jobs/{job_id}", headers=headers)
        assert response.status_code == status.HTTP_204_NO_CONTENT
        # 验证职位已被删除
        deleted_job = db_session.get(Job, job_id)
        assert deleted_job is None
