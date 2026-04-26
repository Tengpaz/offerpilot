from typing import Any, Dict, Optional

from pydantic import BaseModel


class ResumeCreate(BaseModel):
    user_id: int
    file_path: str
    file_name: str
    parsed_data_json: Optional[Dict[str, Any]] = None
    version: int = 1


class ResumeUpdate(BaseModel):
    parsed_data_json: Optional[Dict[str, Any]] = None

