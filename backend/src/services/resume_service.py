from sqlalchemy.orm import Session
from fastapi import HTTPException, UploadFile
import os
import json

from ..models.resume import Resume
from ..utils.file_upload import validate_file, save_upload_file
from ..utils.resume_parser_mock import parse_resume_mock
from ..schemas.resume import ResumeCreate

UPLOAD_DIR = "uploads/resumes"


def upload_resume(db: Session, user_id: int, file: UploadFile) -> Resume:
    """
    处理简历上传：验证、保存、解析、创建数据库记录。
    """
    # 验证文件
    validate_file(file)
    
    # 保存文件
    file_path, filename = save_upload_file(file, UPLOAD_DIR)
    
    # Mock解析简历
    parsed_data = parse_resume_mock(file_path)
    
    # 创建简历记录
    resume_data = ResumeCreate(
        user_id=user_id,
        file_path=file_path,
        file_name=filename,
        parsed_data_json=json.dumps(parsed_data, ensure_ascii=False),
        version=1
    )
    
    db_resume = Resume(**resume_data.dict())
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)
    
    return db_resume


def get_resume_by_id(db: Session, resume_id: int) -> Resume:
    """
    根据ID获取简历。
    """
    return db.query(Resume).filter(Resume.id == resume_id).first()


def update_resume_data(db: Session, resume_id: int, resume_update) -> Resume:
    """
    更新简历的解析数据。
    """
    resume = get_resume_by_id(db, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # 更新字段
    for key, value in resume_update.dict(exclude_unset=True).items():
        setattr(resume, key, value)
    
    db.commit()
    db.refresh(resume)
    return resume


def delete_resume(db: Session, resume_id: int) -> None:
    """
    删除简历记录和对应的文件。
    """
    resume = get_resume_by_id(db, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # 删除文件
    if os.path.exists(resume.file_path):
        os.remove(resume.file_path)
    
    # 删除数据库记录
    db.delete(resume)
    db.commit()