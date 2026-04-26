import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import './ResumeDetail.css';

const ResumeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetchResume();
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await api.get(`/api/resumes/${id}`);
      setResume(response.data);
    } catch (err) {
      setError('Failed to load resume details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const response = await api.post(`/api/resumes/${id}/analyze`);
      setAnalysisResult(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to analyze resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div className="resume-detail-loading">Loading resume...</div>;
  if (error) return <div className="resume-detail-error">{error}</div>;
  if (!resume) return <div className="resume-detail-not-found">Resume not found.</div>;

  const parsedData = resume.parsed_data_json || {};

  return (
    <div className="resume-detail-container">
      <h1>{resume.file_name}</h1>
      <p><strong>Version:</strong> {resume.version}</p>
      <p><strong>Uploaded:</strong> {new Date(resume.created_at).toLocaleString()}</p>

      <div className="resume-actions">
        <button onClick={handleAnalyze} disabled={analyzing} className="btn-analyze">
          {analyzing ? 'Analyzing...' : 'Analyze Resume'}
        </button>
        <button onClick={() => navigate(`/jobseeker/resumes/${id}/edit`)} className="btn-edit">
          Edit Resume
        </button>
      </div>

      {analysisResult && (
        <div className="analysis-result">
          <h2>Resume Analysis</h2>
          <p><strong>Overall Score:</strong> {analysisResult.overall_score}/100</p>
          <div>
            <strong>Dimension Scores:</strong>
            <ul>
              {analysisResult.dimension_scores.map((dim, idx) => (
                <li key={idx}>
                  {dim.dimension}: {dim.score}/100
                </li>
              ))}
            </ul>
          </div>
          <div>
            <strong>Optimization Suggestions:</strong>
            <ul>
              {analysisResult.suggestions.map((suggestion, idx) => (
                <li key={idx}>{suggestion}</li>
              ))}
            </ul>
          </div>
          <div>
            <strong>Recommended Keywords:</strong>
            <ul>
              {analysisResult.keywords.map((keyword, idx) => (
                <li key={idx}>{keyword}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="parsed-data">
        <h2>Parsed Resume Data</h2>
        {parsedData.education && parsedData.education.length > 0 && (
          <div>
            <h3>Education</h3>
            <ul>
              {parsedData.education.map((edu, idx) => (
                <li key={idx}>
                  {edu.degree} at {edu.school} ({edu.start_date} - {edu.end_date})
                </li>
              ))}
            </ul>
          </div>
        )}
        {parsedData.experience && parsedData.experience.length > 0 && (
          <div>
            <h3>Work Experience</h3>
            <ul>
              {parsedData.experience.map((exp, idx) => (
                <li key={idx}>
                  {exp.title} at {exp.company} ({exp.start_date} - {exp.end_date})
                </li>
              ))}
            </ul>
          </div>
        )}
        {parsedData.skills && parsedData.skills.length > 0 && (
          <div>
            <h3>Skills</h3>
            <ul>
              {parsedData.skills.map((skill, idx) => (
                <li key={idx}>{skill}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeDetail;