import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import JobForm from '../../components/recruiter/JobForm';
import JobCard from '../../components/recruiter/JobCard';

const JobManage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await api.jobs.getJobs({ posted_by: 'me', include_inactive: true, limit: 100 });
      setJobs(response.jobs || response || []);
      setError('');
    } catch (err) {
      setError(err.message || '职位加载失败，请稍后重试。');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (jobData) => {
    try {
      await api.jobs.createJob(normalizeJobPayload(jobData));
      setShowForm(false);
      fetchJobs();
    } catch (err) {
      setError(err.message || '创建职位失败，请检查填写内容。');
      console.error(err);
    }
  };

  const handleUpdateJob = async (jobId, jobData) => {
    try {
      await api.jobs.updateJob(jobId, normalizeJobPayload(jobData));
      setEditingJob(null);
      fetchJobs();
    } catch (err) {
      setError(err.message || '更新职位失败，请检查填写内容。');
      console.error(err);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('确认下线这个职位吗？')) return;
    try {
      await api.jobs.deleteJob(jobId);
      fetchJobs();
    } catch (err) {
      setError(err.message || '下线职位失败。');
      console.error(err);
    }
  };

  const handleToggleActive = async (jobId, isActive) => {
    try {
      await api.jobs.updateJob(jobId, { is_active: !isActive });
      fetchJobs();
    } catch (err) {
      setError(err.message || '更新职位状态失败。');
      console.error(err);
    }
  };

  const handleViewCandidates = (jobId) => {
    navigate(`/recruiter/candidates?jobId=${jobId}`);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">职位管理</h2>
          <p className="mt-2 text-gray-600">创建、维护和上下线招聘职位，并快速查看对应候选人。</p>
        </div>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          onClick={() => setShowForm(true)}
        >
          新建职位
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat label="我的职位" value={loading ? '-' : jobs.length} />
        <Stat label="上线职位" value={loading ? '-' : jobs.filter((job) => job.is_active).length} />
        <Stat label="已下线" value={loading ? '-' : jobs.filter((job) => !job.is_active).length} />
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {showForm && (
        <JobForm
          onSubmit={handleCreateJob}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingJob && (
        <JobForm
          initialData={editingJob}
          onSubmit={(data) => handleUpdateJob(editingJob.id, data)}
          onCancel={() => setEditingJob(null)}
        />
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">职位加载中...</div>
        ) : jobs.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">暂无职位，请创建第一个招聘职位。</div>
        ) : (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onEdit={() => setEditingJob(job)}
              onDelete={() => handleDeleteJob(job.id)}
              onToggleActive={() => handleToggleActive(job.id, job.is_active)}
              onViewCandidates={() => handleViewCandidates(job.id)}
            />
          ))
        )}
      </div>
    </section>
  );
};

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-3 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function normalizeJobPayload(jobData) {
  return {
    ...jobData,
    salary_min: Number(jobData.salary_min) || 0,
    salary_max: Number(jobData.salary_max) || 0,
    experience_required: jobData.experience_required || '不限',
    education_required: jobData.education_required || '不限',
  };
}

export default JobManage;
