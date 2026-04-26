import os
import uuid
from fastapi import UploadFile, HTTPException
from typing import Tuple
import shutil

ALLOWED_EXTENSIONS = {"pdf", "docx"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


def validate_file(file: UploadFile) -> None:
    """
    验证上传的文件类型和大小。
    """
    # 检查文件扩展名
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type not allowed. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}",
        )
    
    # 检查文件大小
    file.file.seek(0, os.SEEK_END)
    size = file.file.tell()
    file.file.seek(0)  # 重置文件指针
    if size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds the limit of {MAX_FILE_SIZE // (1024*1024)}MB",
        )


def save_upload_file(file: UploadFile, upload_dir: str) -> Tuple[str, str]:
    """
    将上传的文件保存到指定目录，返回保存的文件路径和生成的文件名。
    """
    # 确保上传目录存在
    os.makedirs(upload_dir, exist_ok=True)
    
    # 生成唯一文件名
    ext = file.filename.split(".")[-1] if "." in file.filename else ""
    unique_filename = f"{uuid.uuid4().hex}.{ext}"
    file_path = os.path.join(upload_dir, unique_filename)
    
    # 保存文件
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return file_path, unique_filename