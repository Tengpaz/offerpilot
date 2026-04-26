from pydantic import BaseModel
from typing import List, Optional


class PreferenceBase(BaseModel):
    target_job_title: Optional[str] = ""
    target_skills_json: Optional[List[str]] = []


class PreferenceCreate(PreferenceBase):
    pass


class PreferenceUpdate(PreferenceBase):
    target_job_title: Optional[str] = None
    target_skills_json: Optional[List[str]] = None


class PreferenceResponse(PreferenceBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True
