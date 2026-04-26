import pytest
from fastapi import status

class TestQA:
    """问答相关API的集成测试。"""

    def test_ask_question_success(self, client, auth_headers):
        """测试成功提问。"""
        headers, user_id = auth_headers
        question_data = {
            "question": "How to write a good resume?",
            "session_id": "test_session_123"  # 可选，用于多轮对话
        }
        response = client.post("/api/qa/ask", json=question_data, headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        # Mock问答引擎应返回答案
        assert "answer" in json_data
        assert isinstance(json_data["answer"], str)
        assert len(json_data["answer"]) > 0
        # 检查会话上下文是否被记录（如果提供了session_id）
        if "session_id" in question_data:
            assert "session_id" in json_data
            assert json_data["session_id"] == question_data["session_id"]
        # 检查任务日志是否创建
        from src.models.task_log import TaskLog
        from src.db.database import SessionLocal
        db = SessionLocal()
        try:
            task_log = db.query(TaskLog).filter(TaskLog.user_id == user_id).first()
            assert task_log is not None
            assert task_log.task_type == "qa"
            assert task_log.status == "success"
        finally:
            db.close()

    def test_ask_question_empty_question(self, client, auth_headers):
        """测试空问题失败。"""
        headers, _ = auth_headers
        question_data = {"question": ""}
        response = client.post("/api/qa/ask", json=question_data, headers=headers)
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "question" in response.json()["detail"].lower()

    def test_ask_question_unauthorized(self, client):
        """测试未授权用户提问失败。"""
        question_data = {"question": "Some question?"}
        response = client.post("/api/qa/ask", json=question_data)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_ask_question_with_context(self, client, auth_headers, db_session):
        """测试带上下文的多轮问答。"""
        headers, user_id = auth_headers
        from src.models.qa_session import QASession
        # 先创建一个会话记录
        session = QASession(
            user_id=user_id,
            session_id="multi_session_1",
            question="First question?",
            answer="First answer.",
            context_json='{"previous": "context"}'
        )
        db_session.add(session)
        db_session.commit()
        # 提出后续问题
        question_data = {
            "question": "What about the second question?",
            "session_id": "multi_session_1"
        }
        response = client.post("/api/qa/ask", json=question_data, headers=headers)
        assert response.status_code == status.HTTP_200_OK
        json_data = response.json()
        assert "answer" in json_data
        # Mock引擎可能会利用上下文
        # 检查新的会话记录是否创建
        new_session = db_session.query(QASession).filter(
            QASession.user_id == user_id,
            QASession.session_id == "multi_session_1"
        ).order_by(QASession.created_at.desc()).first()
        assert new_session is not None
        assert new_session.question == "What about the second question?"
