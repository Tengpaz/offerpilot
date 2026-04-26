from typing import Dict, Any, List
from datetime import datetime
import time


def analyze_resume_mock(parsed_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Mock resume analysis service.
    Returns a score and suggestions based on simple rules.
    """
    # Mock scoring logic
    completeness_score = _calculate_completeness(parsed_data)
    expression_score = _calculate_expression_quality(parsed_data)
    keyword_score = _calculate_keyword_coverage(parsed_data)
    overall_score = round((completeness_score + expression_score + keyword_score) / 3, 1)

    # Mock suggestions
    suggestions = []
    if completeness_score < 70:
        suggestions.append("建议补充更多项目经历或工作经历细节。")
    if expression_score < 60:
        suggestions.append("部分表述可以更精炼，避免口语化。")
    if keyword_score < 80:
        suggestions.append("建议增加与目标岗位相关的技术关键词。")
    if not suggestions:
        suggestions.append("简历整体质量不错，继续保持！")

    # Mock recommended keywords
    recommended_keywords = ["Python", "团队合作", "问题解决", "沟通能力"]

    return {
        "score": {
            "overall": overall_score,
            "completeness": completeness_score,
            "expression": expression_score,
            "keyword_coverage": keyword_score,
        },
        "suggestions": suggestions,
        "recommended_keywords": recommended_keywords,
        "analyzed_at": datetime.utcnow().isoformat(),
    }


def _calculate_completeness(parsed_data: Dict[str, Any]) -> float:
    # Mock completeness calculation
    sections = ["education", "experience", "skills"]
    present = sum(1 for section in sections if parsed_data.get(section))
    return round(present / len(sections) * 100, 1)


def _calculate_expression_quality(parsed_data: Dict[str, Any]) -> float:
    # Mock expression quality score
    return 75.0  # fixed mock value


def _calculate_keyword_coverage(parsed_data: Dict[str, Any]) -> float:
    # Mock keyword coverage score
    return 85.0  # fixed mock value
