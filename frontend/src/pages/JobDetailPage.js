import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

const JobDetailPage = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadDetail() {
      try {
        const [jobData, resumeData] = await Promise.all([
          api.jobs.getJob(id),
          api.resumes.getResumes(),
        ]);
        if (!mounted) return;
        setJob(jobData);
        setResumes(resumeData || []);
        if (resumeData?.[0]) setSelectedResumeId(String(resumeData[0].id));
      } catch (err) {
        if (mounted) setError(err.message || '职位详情加载失败。');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (id) loadDetail();
    return () => {
      mounted = false;
    };
  }, [id]);

  async function handleApply() {
    setMessage('');
    setError('');
    if (!selectedResumeId) {
      setError('请先选择一份简历。');
      return;
    }
    setSubmitting(true);
    try {
      await api.applications.createApplication({ job_id: Number(id), resume_id: Number(selectedResumeId) });
      setMessage('投递成功。');
    } catch (err) {
      setError(err.message || '投递失败。');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-500">职位详情加载中...</div>;

  if (!job) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="text-gray-600">未找到职位。</p>
        <Link to="/candidate/jobs" className="mt-4 inline-block text-sm font-medium text-blue-600">返回职位列表</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">{job.title}</h2>
        <p className="mt-2 text-gray-600">{job.company} · {job.city}</p>
      </div>

      {message && <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <article className="rounded-lg border border-gray-200 bg-white p-5 lg:col-span-2">
          <div className="mb-5 flex flex-wrap gap-2 text-xs text-gray-600">
            <span className="rounded-full bg-gray-100 px-3 py-1">{salaryText(job)}</span>
            <span className="rounded-full bg-gray-100 px-3 py-1">{job.experience_required || '不限经验'}</span>
            <span className="rounded-full bg-gray-100 px-3 py-1">{job.education_required || '不限学历'}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">职位描述</h3>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-700">{job.description}</p>
        </article>

        <aside className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="text-lg font-semibold text-gray-900">投递职位</h3>
          <select
            value={selectedResumeId}
            onChange={(event) => setSelectedResumeId(event.target.value)}
            className="mt-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">选择简历</option>
            {resumes.map((resume) => (
              <option key={resume.id} value={resume.id}>{resume.file_name}（v{resume.version}）</option>
            ))}
          </select>
          <button
            type="button"
            disabled={submitting}
            onClick={handleApply}
            className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
          >
            {submitting ? '投递中...' : '立即投递'}
          </button>
          <Link to="/candidate/resume" className="mt-3 block text-center text-sm font-medium text-blue-600 hover:text-blue-700">
            上传新简历
          </Link>
        </aside>
      </div>
    </div>
  );
};

function salaryText(job) {
  if (!job.salary_min && !job.salary_max) return '薪资面议';
  return `${job.salary_min || 0} - ${job.salary_max || 0}`;
}

export default JobDetailPage;
