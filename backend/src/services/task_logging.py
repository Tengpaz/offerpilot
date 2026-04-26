from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from ..models.task_log import TaskLog


def log_task(
    db: Session,
    task_type: str,
    user_id: int,
    status: str,
    input_data: Optional[Dict[str, Any]] = None,
    output_data: Optional[Dict[str, Any]] = None,
    duration_ms: Optional[float] = None,
) -> TaskLog:
    """
    Create a task log entry.
    """
    task_log = TaskLog(
        task_type=task_type,
        user_id=user_id,
        input_data=input_data,
        output_data=output_data,
        status=status,
        duration_ms=duration_ms,
        created_at=datetime.utcnow(),
    )
    db.add(task_log)
    db.commit()
    db.refresh(task_log)
    return task_log
