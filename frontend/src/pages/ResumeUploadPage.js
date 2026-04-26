import React, { useEffect, useState } from 'react';
import api from '../services/api';

const ResumeUploadPage = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadResumes();
  }, []);

  async function loadResumes() {
    try {
      const data = await api.resumes.getResumes();
      setResumes(data || []);
    } catch (err) {
      setError(err.message || '简历加载失败');
    }
  }

  async function uploadResume(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    if (!selectedFile) {
      setError('请选择 PDF 或 DOCX 简历文件');
      return;
    }
    const formData = new FormData();
    formData.append('file', selectedFile);
    setUploading(true);
    try {
      const uploaded = await api.resumes.uploadResume(formData);
      setResumes([uploaded, ...resumes]);
      setSelectedFile(null);
      setMessage('简历上传并解析完成');
    } catch (err) {
      setError(err.message || '上传失败');
    } finally {
      setUploading(false);
    }
  }

  async function analyzeResume(id) {
    setAnalyzingId(id);
    setAnalysis(null);
    setError('');
    try {
      const result = await api.resumes.analyzeResume(id);
      setAnalysis(result);
    } catch (err) {
      setError(err.message || '简历分析失败');
    } finally {
      setAnalyzingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">上传简历</h2>
        <p className="mt-2 text-gray-600">上传 PDF 或 DOCX 简历，系统会生成结构化解析结果。</p>
      </div>

      <form onSubmit={uploadResume} className="rounded-lg border border-gray-200 bg-white p-5">
        <label className="block text-sm font-medium text-gray-700" htmlFor="resume-file">简历文件</label>
        <div className="mt-2 flex flex-col gap-3 md:flex-row">
          <input
            id="resume-file"
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={uploading}
            className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
          >
            {uploading ? '上传中...' : '上传并解析'}
          </button>
        </div>
      </form>

      {message && <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {analysis && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-5">
          <h3 className="text-lg font-semibold text-blue-950">简历分析</h3>
          <p className="mt-2 text-sm text-blue-900">评分：{analysis.score ?? '-'}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-blue-900">
            {(analysis.suggestions || []).map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h3 className="text-lg font-semibold text-gray-900">我的简历</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {resumes.map((resume) => (
            <div key={resume.id} className="p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-medium text-gray-900">{resume.file_name}</p>
                  <p className="mt-1 text-sm text-gray-500">版本 v{resume.version} · {formatDate(resume.created_at)}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(resume.parsed_data?.skills || []).slice(0, 8).map((skill) => (
                      <span key={skill} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">{skill}</span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => analyzeResume(resume.id)}
                  disabled={analyzingId === resume.id}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:text-gray-400"
                >
                  {analyzingId === resume.id ? '分析中...' : '智能分析'}
                </button>
              </div>
            </div>
          ))}
          {resumes.length === 0 && <div className="p-5 text-sm text-gray-500">暂无简历，请上传第一份简历。</div>}
        </div>
      </div>
    </div>
  );
};

function formatDate(value) {
  if (!value) return '刚刚';
  return new Date(value).toLocaleString();
}

export default ResumeUploadPage;
