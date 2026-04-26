import pytest
from fastapi import status
import io

class TestResumes:
    """简历相关API的集成测试。"""

    def test_upload_resume_success(self, client, auth_headers):
        """测试成功上传简历。"""
        headers, user_id = auth_headers
        # 模拟一个PDF文件
        file_content = b"%PDF-1.4 fake pdf content"
        files = {"file": ("resume.pdf", io.BytesIO(file_content), "application/pdf")}
        response = client.post("/api/resumes/upload", files=files, headers=headers)
        assert response.status_code == status.HTTP_201_CREATED
        json_data = response.json()
        assert "id" in json_data
        assert json_data["user_id"] == user_id
        assert json_data["file_name"] == "resume.pdf"
        # 检查解析后的数据（Mock解析器应返回一些字段）
        assert "parsed_data" in json_data
        parsed = json_data["parsed_data"]
        assert isinstance(parsed, dict)
        # Mock解析器可能返回空字典或预定义字段

    def test_upload_resume_invalid_file_type(self, client, auth_headers):
        """测试上传无效文件类型失败。"""
        headers, _ = auth_headers
        file_content = b"Not a PDF or DOCX"
        files = {"file": ("resume.txt", io.BytesIO(file_content), "text/plain")}
        response = client.post("/api/resumes/upload", files=files, headers=headers)
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "file type" in response.json()["detail"].lower()

    def test_get_resume_detail(self, client, auth_headers, db_session):
        """测试获取简历详情。"""
        headers, user_id = auth_headers
        from src.models.resume import Resume
        # 创建一个简历记录
        resume = Resume(
            user_id=user_id,
            file_path="/uploads/fake.pdf",
            file_name="fake.pdf",
            parsed_data_json='{"skills": ["Python", "FastAPI"]}',
            version=1
        )
        db_session.add(resume)
        db_session.commit()
        response = client.get(f"/api/resumes/{resume.id}", headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert json_data["id"] == resume.id
        assert json_data["file_name"] == "fake.pdf"
        assert "parsed_data" in json_data
        parsed = json_data["parsed_data"]
        assert "skills" in parsed
        assert "Python" in parsed["skills"]

    def test_update_resume_success(self, client, auth_headers, db_session):
        """测试成功更新简历解析数据。"""
        headers, user_id = auth_headers
        from src.models.resume import Resume
        resume = Resume(
            user_id=user_id,
            file_path="/uploads/update.pdf",
            file_name="update.pdf",
            parsed_data_json='{"old": "data"}',
            version=1
        )
        db_session.add(resume)
        db_session.commit()
        update_data = {
            "parsed_data": {
                "skills": ["Python", "JavaScript"],
                "education": [{"degree": "BS", "school": "University"}]
            }
        }
        response = client.put(f"/api/resumes/{resume.id}", json=update_data, headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert json_data["parsed_data"]["skills"] == ["Python", "JavaScript"]
        assert json_data["version"] == 2  # 版本应递增

    def test_analyze_resume_success(self, client, auth_headers, db_session):
        """测试成功触发简历分析。"""
        headers, user_id = auth_headers
        from src.models.resume import Resume
        resume = Resume(
            user_id=user_id,
            file_path="/uploads/analyze.pdf",
            file_name="analyze.pdf",
            parsed_data_json='{"skills": ["Python"]}',
            version=1
        )
        db_session.add(resume)
        db_session.commit()
        response = client.post(f"/api/resumes/{resume.id}/analyze", headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        # Mock分析器应返回评分和建议
        assert "score" in json_data
        assert isinstance(json_data["score"], (int, float))
        assert "suggestions" in json_data
        assert isinstance(json_data["suggestions"], list)
        # 检查任务日志是否创建
        from src.models.task_log import TaskLog
        task_log = db_session.query(TaskLog).filter(TaskLog.user_id == user_id).first()
        assert task_log is not None
        assert task_log.task_type == "resume_analysis"
        assert task_log.status == "success"

    def test_analyze_resume_not_found(self, client, auth_headers):
        """测试分析不存在的简历失败。"""
        headers, _ = auth_headers
        response = client.post("/api/resumes/999/analyze", headers=headers)
        assert response.status_code == status.HTTP_404_NOT_FOUND
