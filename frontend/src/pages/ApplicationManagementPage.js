import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const ApplicationManagementPage = () => {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadApplications(statusFilter);
  }, [statusFilter]);

  async function loadApplications(status) {
    setLoading(true);
    setError('');
    try {
      const params = status ? { status_filter: status } : undefined;
      const data = await api.applications.getApplications(params);
      setApplications(data || []);
    } catch (err) {
      setError(err.message || '投递记录加载失败');
    } finally {
      setLoading(false);
    }
  }

  const totals = useMemo(() => ({
    all: applications.length,
    active: applications.filter((item) => ['applied', 'screening', 'interview'].includes(item.status)).length,
    offer: applications.filter((item) => item.status === 'offer').length,
  }), [applications]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">投递记录</h2>
        <p className="mt-2 text-gray-600">跟踪每一份投递的处理状态和更新时间。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat label="当前筛选" value={totals.all} />
        <Stat label="进行中" value={totals.active} />
        <Stat label="Offer" value={totals.offer} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm md:w-56"
        >
          <option value="">全部状态</option>
          <option value="applied">已投递</option>
          <option value="screening">筛选中</option>
          <option value="interview">面试中</option>
          <option value="offer">已发 Offer</option>
          <option value="rejected">未通过</option>
        </select>
        <button
          type="button"
          onClick={() => loadApplications(statusFilter)}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          刷新
        </button>
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">职位</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">状态</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">投递时间</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">更新时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {applications.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{item.job_title}</p>
                  <p className="mt-1 text-sm text-gray-500">{item.company || '未知公司'} · {item.city || '未知城市'}</p>
                </td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(item.status)}`}>
                    {statusText(item.status)}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{formatDate(item.applied_at)}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{formatDate(item.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="p-5 text-sm text-gray-500">投递记录加载中...</div>}
        {!loading && applications.length === 0 && <div className="p-5 text-sm text-gray-500">暂无投递记录。</div>}
      </div>
    </div>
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

function statusClass(status) {
  const map = {
    applied: 'bg-blue-50 text-blue-700',
    screening: 'bg-amber-50 text-amber-700',
    interview: 'bg-purple-50 text-purple-700',
    offer: 'bg-green-50 text-green-700',
    rejected: 'bg-red-50 text-red-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}

export default ApplicationManagementPage;
