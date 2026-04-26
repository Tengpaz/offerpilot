from sqlalchemy import Column, Integer, String, DateTime, JSON, Float, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from src.db.database import Base


class TaskLog(Base):
    __tablename__ = "task_logs"

    id = Column(Integer, primary_key=True, index=True)
    task_type = Column(String, nullable=False)  # e.g., 'resume_analysis', 'job_match'
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    input_data = Column(JSON, nullable=True)  # e.g., resume_id, job_id
    output_data = Column(JSON, nullable=True)  # e.g., analysis result
    status = Column(String, nullable=False)  # 'success', 'error'
    duration_ms = Column(Float, nullable=True)  # duration in milliseconds
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="task_logs")
