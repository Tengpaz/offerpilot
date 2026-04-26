import pytest
from unittest.mock import Mock
from backend.src.services.analysis_service import analyze_resume_mock


def test_analyze_resume_mock_completeness():
    """Test completeness score calculation."""
    # Test with all sections present
    parsed_data_full = {"education": ["MIT"], "experience": ["Google"], "skills": ["Python"]}
    result = analyze_resume_mock(parsed_data_full)
    assert result["score"]["completeness"] == 100.0

    # Test with missing sections
    parsed_data_partial = {"education": ["MIT"], "skills": ["Python"]}
    result = analyze_resume_mock(parsed_data_partial)
    assert result["score"]["completeness"] == round(2 / 3 * 100, 1)

    # Test with empty data
    parsed_data_empty = {}
    result = analyze_resume_mock(parsed_data_empty)
    assert result["score"]["completeness"] == 0.0


def test_analyze_resume_mock_scores_range():
    """Test that scores are within expected range."""
    parsed_data = {"education": ["MIT"], "experience": ["Google"], "skills": ["Python"]}
    result = analyze_resume_mock(parsed_data)
    scores = result["score"]
    assert 0 <= scores["overall"] <= 100
    assert 0 <= scores["completeness"] <= 100
    assert 0 <= scores["expression"] <= 100
    assert 0 <= scores["keyword_coverage"] <= 100


def test_analyze_resume_mock_suggestions():
    """Test that suggestions are generated."""
    parsed_data = {"education": ["MIT"]}  # incomplete to trigger suggestion
    result = analyze_resume_mock(parsed_data)
    assert isinstance(result["suggestions"], list)
    assert len(result["suggestions"]) > 0
    for suggestion in result["suggestions"]:
        assert isinstance(suggestion, str)


def test_analyze_resume_mock_structure():
    """Test the structure of the returned analysis result."""
    parsed_data = {"education": ["MIT"], "experience": ["Google"], "skills": ["Python"]}
    result = analyze_resume_mock(parsed_data)
    assert "score" in result
    assert "suggestions" in result
    assert "recommended_keywords" in result
    assert "analyzed_at" in result
    assert isinstance(result["score"], dict)
    assert isinstance(result["suggestions"], list)
    assert isinstance(result["recommended_keywords"], list)
    assert isinstance(result["analyzed_at"], str)
