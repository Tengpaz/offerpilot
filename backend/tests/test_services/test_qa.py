import pytest
from unittest.mock import Mock, patch
from sqlalchemy.orm import Session

from backend.src.services.qa_service import generate_mock_answer, get_context_from_json, MOCK_KNOWLEDGE_BASE

def test_generate_mock_answer_with_keyword():
    """Test answer generation when keyword is present."""
    question = "How should I prepare my resume?"
    answer, context = generate_mock_answer(question)
    assert "resume" in question.lower()
    assert answer == MOCK_KNOWLEDGE_BASE["resume"]
    assert context["last_keyword"] == "resume"
    assert context["previous_question"] == question

def test_generate_mock_answer_without_keyword():
    """Test answer generation when no keyword matches."""
    question = "What is the weather today?"
    answer, context = generate_mock_answer(question)
    assert answer == MOCK_KNOWLEDGE_BASE["default"]
    assert context["last_keyword"] == "default"

def test_generate_mock_answer_with_previous_context():
    """Test that previous context is merged."""
    question = "Tell me about interviews."
    previous_context = {"last_keyword": "resume", "some_key": "value"}
    answer, context = generate_mock_answer(question, previous_context)
    assert answer == MOCK_KNOWLEDGE_BASE["interview"]
    assert context["last_keyword"] == "interview"
    assert context["some_key"] == "value"  # Preserved from previous context

def test_get_context_from_json_valid():
    """Test parsing valid JSON context."""
    json_str = '{"last_keyword": "salary", "count": 1}'
    result = get_context_from_json(json_str)
    assert result == {"last_keyword": "salary", "count": 1}

def test_get_context_from_json_invalid():
    """Test parsing invalid JSON returns empty dict."""
    json_str = '{invalid json}'
    result = get_context_from_json(json_str)
    assert result == {}

def test_get_context_from_json_none():
    """Test parsing None returns empty dict."""
    result = get_context_from_json(None)
    assert result == {}
