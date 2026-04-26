from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from src.db.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(20), unique=True, index=True, nullable=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # 'job_seeker', 'recruiter', 'admin'
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    jobs = relationship("Job", back_populates="poster")
    resumes = relationship("Resume", back_populates="user")
    applications = relationship("Application", back_populates="applicant")
    task_logs = relationship("TaskLog", back_populates="user")
    preferences = relationship("UserPreference", back_populates="user")
    qa_sessions = relationship("QASession", back_populates="user")
