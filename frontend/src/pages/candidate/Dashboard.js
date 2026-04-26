import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

function CandidateDashboard() {
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        const [jobData, resumeData, applicationData] = await Promise.all([
          api.jobs.getJobs({ limit: 6 }),
          api.resumes.getResumes(),
          api.applications.getApplications(),
        ]);
        if (!mounted) return;
        setJobs(jobData.jobs || jobData || []);
        setResumes(resumeData || []);
        setApplications(applicationData || []);
      } catch (err) {
        if (mounted) setError(err.message || '仪表盘数据加载失败');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const active = applications.filter((item) => !['rejected', 'offer'].includes(item.status)).length;
    return [
      { label: '开放职位', value: jobs.length, to: '/candidate/jobs' },
      { label: '我的简历', value: resumes.length, to: '/candidate/resume' },
      { label: '进行中投递', value: active, to: '/candidate/applications' },
    ];
  }, [applications, jobs, resumes]);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">求职者仪表盘</h2>
        <p className="mt-2 text-gray-600">集中查看职位机会、简历状态和投递进展。</p>
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="rounded-lg border border-gray-200 bg-white p-5 hover:border-gray-300">
            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-gray-900">{loading ? '-' : stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">最新职位</h3>
            <Link to="/candidate/jobs" className="text-sm font-medium text-blue-600 hover:text-blue-700">查看全部</Link>
          </div>
          <div className="space-y-3">
            {(jobs || []).slice(0, 5).map((job) => (
              <div key={job.id} className="border-b border-gray-100 pb-3 last:border-b-0 last:pb-0">
                <p className="font-medium text-gray-900">{job.title}</p>
                <p className="mt-1 text-sm text-gray-600">{job.company} · {job.city}</p>
              </div>
            ))}
            {!loading && jobs.length === 0 && <p className="text-sm text-gray-500">暂无开放职位。</p>}
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">最近投递</h3>
            <Link to="/candidate/applications" className="text-sm font-medium text-blue-600 hover:text-blue-700">查看记录</Link>
          </div>
          <div className="space-y-3">
            {(applications || []).slice(0, 5).map((item) => (
              <div key={item.id} className="border-b border-gray-100 pb-3 last:border-b-0 last:pb-0">
                <p className="font-medium text-gray-900">{item.job_title}</p>
                <p className="mt-1 text-sm text-gray-600">{item.company || '未知公司'} · {statusText(item.status)}</p>
              </div>
            ))}
            {!loading && applications.length === 0 && <p className="text-sm text-gray-500">还没有投递记录。</p>}
          </div>
        </div>
      </div>
    </section>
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

export default CandidateDashboard;
