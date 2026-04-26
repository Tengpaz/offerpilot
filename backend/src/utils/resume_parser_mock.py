import json
from typing import Dict, Any
import random


def parse_resume_mock(file_path: str) -> Dict[str, Any]:
    """
    模拟解析简历文件（PDF/DOCX），返回结构化数据。
    在MVP阶段，我们返回固定的Mock数据。
    """
    # 模拟解析逻辑
    # 这里可以根据文件扩展名进行不同的Mock，但为了简单，我们返回统一格式
    mock_data = {
        "education": [
            {
                "school": "清华大学",
                "degree": "本科",
                "major": "计算机科学与技术",
                "start_date": "2018-09",
                "end_date": "2022-06",
                "gpa": "3.8/4.0"
            },
            {
                "school": "斯坦福大学",
                "degree": "硕士",
                "major": "人工智能",
                "start_date": "2022-09",
                "end_date": "2024-06",
                "gpa": "3.9/4.0"
            }
        ],
        "skills": ["Python", "FastAPI", "React", "Docker", "机器学习", "SQL"],
        "work_experience": [
            {
                "company": "字节跳动",
                "position": "后端开发工程师",
                "start_date": "2023-07",
                "end_date": "2024-06",
                "description": "负责OfferPilot后端开发，使用FastAPI和SQLAlchemy。"
            }
        ],
        "projects": [
            {
                "name": "智能简历分析系统",
                "description": "使用机器学习算法对简历进行自动评分和优化建议。",
                "technologies": ["Python", "Scikit-learn", "FastAPI"]
            }
        ],
        "name": "张三",
        "email": "zhangsan@example.com",
        "phone": "13800138000"
    }
    
    # 为了增加真实性，可以随机调整一些字段
    # 例如随机技能数量
    skills_count = random.randint(4, 8)
    all_skills = ["Python", "Java", "JavaScript", "React", "Vue", "Docker", "Kubernetes", "AWS", "机器学习", "深度学习", "SQL", "NoSQL", "FastAPI", "Flask", "Django", "Git", "CI/CD"]
    mock_data["skills"] = random.sample(all_skills, skills_count)
    
    return mock_data