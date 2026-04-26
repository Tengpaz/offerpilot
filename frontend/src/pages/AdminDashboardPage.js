import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, getTaskLogs, getUsers } from '../services/adminService';

const AdminDashboardPage = () => {
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        const [userData, jobData, logData] = await Promise.all([
          getUsers(),
          getJobs(),
          getTaskLogs(),
        ]);
        if (!mounted) return;
        setUsers(userData || []);
        setJobs(jobData || []);
        setLogs(logData || []);
      } catch (err) {
        if (mounted) setError(err.message || '管理面板数据加载失败。');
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
    { label: '用户总数', value: users.length, to: '/admin/users' },
    { label: '职位总数', value: jobs.length, to: '/admin/jobs' },
    { label: '上线职位', value: jobs.filter((job) => job.is_active).length, to: '/admin/jobs' },
    { label: '任务日志', value: logs.length, to: '/admin/logs' },
  ], [jobs, logs, users]);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">管理面板</h2>
        <p className="mt-2 text-gray-600">查看平台用户、职位和后台任务的整体运行情况。</p>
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
        <Panel title="最新职位" to="/admin/jobs">
          {(jobs || []).slice(0, 5).map((job) => (
            <div key={job.id} className="border-b border-gray-100 py-3 first:pt-0 last:border-b-0 last:pb-0">
              <p className="font-medium text-gray-900">{job.title}</p>
              <p className="mt-1 text-sm text-gray-500">{job.company} · {job.city} · {job.is_active ? '上线中' : '已下线'}</p>
            </div>
          ))}
          {!loading && jobs.length === 0 && <p className="text-sm text-gray-500">暂无职位。</p>}
        </Panel>

        <Panel title="最近任务" to="/admin/logs">
          {(logs || []).slice(0, 5).map((log) => (
            <div key={log.id} className="border-b border-gray-100 py-3 first:pt-0 last:border-b-0 last:pb-0">
              <p className="font-medium text-gray-900">{log.task_type}</p>
              <p className="mt-1 text-sm text-gray-500">用户 #{log.user_id} · {statusText(log.status)} · {formatDate(log.created_at)}</p>
            </div>
          ))}
          {!loading && logs.length === 0 && <p className="text-sm text-gray-500">暂无任务日志。</p>}
        </Panel>
      </div>
    </section>
  );
};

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
    success: '成功',
    failed: '失败',
    error: '错误',
    pending: '等待中',
  };
  return map[status] || status;
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}

export default AdminDashboardPage;
