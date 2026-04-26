import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.src.db.database import Base
from backend.src.models.job import Job
from backend.src.models.resume import Resume
from backend.src.models.user import User
from backend.src.models.user_preference import UserPreference
from backend.src.services.matching_service import calculate_match_mock, match_job_resume
import json

# Setup in-memory SQLite database for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="module")
def db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    yield db
    db.close()
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def sample_user(db):
    user = User(
        email="test@example.com",
        phone="1234567890",
        password_hash="hashed",
        role="job_seeker"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@pytest.fixture
def sample_job(db, sample_user):
    job = Job(
        title="Senior Python Developer",
        description="We need a Python expert with FastAPI and AWS experience.",
        company="TechCorp",
        city="San Francisco",
        salary_min=120000,
        salary_max=180000,
        experience_required="5+ years",
        education_required="Bachelor's",
        is_active=True,
        posted_by=sample_user.id
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@pytest.fixture
def sample_resume(db, sample_user):
    resume = Resume(
        user_id=sample_user.id,
        file_path="/tmp/resume.pdf",
        file_name="resume.pdf",
        parsed_data_json=json.dumps({
            "skills": ["python", "fastapi", "sql"],
            "experience": ["Software Engineer at Startup"],
            "education": ["BS in Computer Science"]
        }),
        version=1
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume

@pytest.fixture
def sample_preference(db, sample_user):
    pref = UserPreference(
        user_id=sample_user.id,
        target_job_title="Python Developer",
        target_skills_json=["python", "aws"]
    )
    db.add(pref)
    db.commit()
    db.refresh(pref)
    return pref

def test_calculate_match_mock_basic(sample_job, sample_resume):
    result = calculate_match_mock(sample_job, sample_resume)
    assert "match_percentage" in result
    assert isinstance(result["match_percentage"], (int, float))
    assert 0 <= result["match_percentage"] <= 100
    assert "matched_points" in result
    assert "missing_points" in result
    assert "suggestions" in result
    assert isinstance(result["matched_points"], list)
    assert isinstance(result["missing_points"], list)
    assert isinstance(result["suggestions"], list)

def test_calculate_match_mock_with_preferences(sample_job, sample_resume, sample_preference):
    result = calculate_match_mock(sample_job, sample_resume, sample_preference)
    assert "match_percentage" in result
    # Preference should potentially increase match
    # (not strictly required, but typical)

def test_match_job_resume_success(db, sample_user, sample_job, sample_resume):
    result = match_job_resume(db, sample_job.id, sample_resume.id, sample_user.id)
    assert "match_percentage" in result
    # Check that a task log was created
    from backend.src.models.task_log import TaskLog
    log = db.query(TaskLog).filter(TaskLog.task_type == "job_resume_match").first()
    assert log is not None
    assert log.user_id == sample_user.id
    assert log.status == "success"

def test_match_job_resume_job_not_found(db, sample_user, sample_resume):
    with pytest.raises(ValueError, match=r"Job with id.*not found"):
        match_job_resume(db, 999, sample_resume.id, sample_user.id)

def test_match_job_resume_resume_not_found(db, sample_user, sample_job):
    with pytest.raises(ValueError, match=r"Resume with id.*not found for user"):
        match_job_resume(db, sample_job.id, 999, sample_user.id)

def test_match_job_resume_resume_belongs_to_other_user(db, sample_user, sample_job, sample_resume):
    # Create another user
    other_user = User(
        email="other@example.com",
        phone="0987654321",
        password_hash="hashed",
        role="job_seeker"
    )
    db.add(other_user)
    db.commit()
    # Try to match with resume belonging to sample_user
    with pytest.raises(ValueError, match=r"Resume with id.*not found for user"):
        match_job_resume(db, sample_job.id, sample_resume.id, other_user.id)