import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        const [jobData, candidateData] = await Promise.all([
          api.jobs.getJobs({ posted_by: 'me', include_inactive: true, limit: 100 }),
          api.applications.getApplications(),
        ]);
        if (!mounted) return;
        setJobs(jobData.jobs || jobData || []);
        setCandidates(candidateData || []);
      } catch (err) {
        if (mounted) setError(err.message || '招聘方仪表盘数据加载失败。');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => [
    { label: '我的职位', value: jobs.length, to: '/recruiter/jobs' },
    { label: '上线职位', value: jobs.filter((job) => job.is_active).length, to: '/recruiter/jobs' },
    { label: '候选人', value: candidates.length, to: '/recruiter/candidates' },
    { label: '面试中', value: candidates.filter((item) => item.status === 'interview').length, to: '/recruiter/candidates' },
  ], [candidates, jobs]);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">招聘方仪表盘</h2>
        <p className="mt-2 text-gray-600">集中查看职位发布、候选人投递和招聘推进状态。</p>
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="rounded-lg border border-gray-200 bg-white p-5 hover:border-gray-300">
            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-gray-900">{loading ? '-' : stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="最近职位" to="/recruiter/jobs">
          {(jobs || []).slice(0, 5).map((job) => (
            <div key={job.id} className="border-b border-gray-100 py-3 first:pt-0 last:border-b-0 last:pb-0">
              <p className="font-medium text-gray-900">{job.title}</p>
              <p className="mt-1 text-sm text-gray-500">{job.company} · {job.city} · {job.is_active ? '上线中' : '已下线'}</p>
            </div>
          ))}
          {!loading && jobs.length === 0 && <p className="text-sm text-gray-500">暂无职位，请先创建招聘职位。</p>}
        </Panel>

        <Panel title="最新候选人" to="/recruiter/candidates">
          {(candidates || []).slice(0, 5).map((item) => (
            <div key={item.id} className="border-b border-gray-100 py-3 first:pt-0 last:border-b-0 last:pb-0">
              <p className="font-medium text-gray-900">{item.user_name || `用户 #${item.user_id}`}</p>
              <p className="mt-1 text-sm text-gray-500">{item.job_title} · {statusText(item.status)}</p>
            </div>
          ))}
          {!loading && candidates.length === 0 && <p className="text-sm text-gray-500">暂无候选人投递。</p>}
        </Panel>
      </div>
    </section>
  );
}

function Panel({ title, to, children }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <Link to={to} className="text-sm font-medium text-blue-600 hover:text-blue-700">查看全部</Link>
      </div>
      {children}
    </div>
  );
}

function statusText(status) {
  const map = {
    applied: '已投递',
    screening: '筛选中',
    interview: '面试中',
    offer: '已发 Offer',
    rejected: '未通过',
  };
  return map[status] || status;
}

export default RecruiterDashboard;
