import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const JobListPage = () => {
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState({ search: '', city: '', experience: '', education: '' });
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  const appliedJobIds = useMemo(() => new Set(applications.map((item) => item.job_id)), [applications]);
  const cities = useMemo(() => Array.from(new Set(jobs.map((job) => job.city).filter(Boolean))), [jobs]);

  async function loadInitialData() {
    setLoading(true);
    setError('');
    try {
      const [jobData, resumeData, applicationData] = await Promise.all([
        api.jobs.getJobs({ limit: 100 }),
        api.resumes.getResumes(),
        api.applications.getApplications(),
      ]);
      const nextJobs = jobData.jobs || jobData || [];
      const nextResumes = resumeData || [];
      setJobs(nextJobs);
      setResumes(nextResumes);
      setApplications(applicationData || []);
      if (nextResumes[0]) setSelectedResumeId(String(nextResumes[0].id));
    } catch (err) {
      setError(err.message || '职位加载失败');
    } finally {
      setLoading(false);
    }
  }

  async function searchJobs(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      const data = await api.jobs.getJobs({ ...params, limit: 100 });
      setJobs(data.jobs || data || []);
    } catch (err) {
      setError(err.message || '搜索失败');
    } finally {
      setLoading(false);
    }
  }

  async function applyJob(jobId) {
    setMessage('');
    setError('');
    if (!selectedResumeId) {
      setError('请先上传或选择一份简历');
      return;
    }
    setSubmittingId(jobId);
    try {
      await api.applications.createApplication({ job_id: jobId, resume_id: Number(selectedResumeId) });
      const latest = await api.applications.getApplications();
      setApplications(latest || []);
      setMessage('投递成功，记录已更新');
    } catch (err) {
      setError(err.message || '投递失败');
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">职位列表</h2>
        <p className="mt-2 text-gray-600">筛选开放职位，选择简历后一键投递。</p>
      </div>

      <form onSubmit={searchJobs} className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <input
            className="rounded-md border border-gray-300 px-3 py-2 text-sm md:col-span-2"
            placeholder="搜索职位、公司或描述"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
          >
            <option value="">全部城市</option>
            {cities.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
          <input
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="经验要求"
            value={filters.experience}
            onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
          />
          <button className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800" type="submit">
            搜索
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center">
          <select
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm md:max-w-md"
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
          >
            <option value="">选择投递简历</option>
            {resumes.map((resume) => (
              <option key={resume.id} value={resume.id}>{resume.file_name}（v{resume.version}）</option>
            ))}
          </select>
          <span className="text-sm text-gray-500">未上传简历时，请先到“上传简历”页面补充。</span>
        </div>
      </form>

      {message && <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="space-y-4">
        {loading && <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-500">职位加载中...</div>}
        {!loading && jobs.map((job) => (
          <article key={job.id} className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{job.company} · {job.city}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                  <span className="rounded-full bg-gray-100 px-3 py-1">{salaryText(job)}</span>
                  <span className="rounded-full bg-gray-100 px-3 py-1">{job.experience_required}</span>
                  <span className="rounded-full bg-gray-100 px-3 py-1">{job.education_required}</span>
                </div>
                <p className="mt-4 max-h-20 overflow-hidden text-sm leading-6 text-gray-700">{job.description}</p>
              </div>
              <button
                type="button"
                disabled={appliedJobIds.has(job.id) || submittingId === job.id}
                onClick={() => applyJob(job.id)}
                className="shrink-0 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {appliedJobIds.has(job.id) ? '已投递' : submittingId === job.id ? '投递中...' : '投递职位'}
              </button>
            </div>
          </article>
        ))}
        {!loading && jobs.length === 0 && <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-500">没有找到匹配的职位。</div>}
      </div>
    </div>
  );
};

function salaryText(job) {
  if (!job.salary_min && !job.salary_max) return '薪资面议';
  return `${job.salary_min || 0} - ${job.salary_max || 0}`;
}

export default JobListPage;
