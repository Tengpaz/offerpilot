import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';

const statusOptions = [
  { value: 'applied', label: '已投递' },
  { value: 'screening', label: '筛选中' },
  { value: 'interview', label: '面试中' },
  { value: 'offer', label: '已发 Offer' },
  { value: 'rejected', label: '未通过' },
];

const CandidateList = () => {
  const [candidates, setCandidates] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const location = useLocation();
  const jobId = new URLSearchParams(location.search).get('jobId');

  const fetchCandidates = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        ...(jobId ? { job_id: Number(jobId) } : {}),
        ...(statusFilter ? { status_filter: statusFilter } : {}),
      };
      const response = await api.applications.getApplications(params);
      setCandidates(response || []);
      setError('');
    } catch (err) {
      setError(err.message || '候选人加载失败，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }, [jobId, statusFilter]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const stats = useMemo(() => ({
    total: candidates.length,
    interview: candidates.filter((item) => item.status === 'interview').length,
    offer: candidates.filter((item) => item.status === 'offer').length,
  }), [candidates]);

  async function handleStatusUpdate(applicationId, newStatus) {
    setUpdatingId(applicationId);
    setError('');
    try {
      await api.applications.updateApplicationStatus(applicationId, newStatus);
      await fetchCandidates();
    } catch (err) {
      setError(err.message || '更新候选人状态失败。');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">
          候选人管理{jobId ? ` · 职位 #${jobId}` : ''}
        </h2>
        <p className="mt-2 text-gray-600">查看投递该招聘方职位的候选人，并推进招聘状态。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat label="当前候选人" value={stats.total} />
        <Stat label="面试中" value={stats.interview} />
        <Stat label="Offer" value={stats.offer} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm md:w-56"
        >
          <option value="">全部状态</option>
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={fetchCandidates}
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
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">候选人</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">投递职位</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">当前状态</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">投递时间</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {candidates.map((candidate) => (
              <tr key={candidate.id}>
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{candidate.user_name || `用户 #${candidate.user_id}`}</p>
                  <p className="mt-1 text-sm text-gray-500">简历 #{candidate.resume_id}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{candidate.job_title}</p>
                  <p className="mt-1 text-sm text-gray-500">{candidate.company} · {candidate.city}</p>
                </td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(candidate.status)}`}>
                    {statusText(candidate.status)}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{formatDate(candidate.applied_at)}</td>
                <td className="px-5 py-4">
                  <select
                    value={candidate.status}
                    disabled={updatingId === candidate.id}
                    onChange={(event) => handleStatusUpdate(candidate.id, event.target.value)}
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="p-5 text-sm text-gray-500">候选人加载中...</div>}
        {!loading && candidates.length === 0 && <div className="p-5 text-sm text-gray-500">暂无候选人投递。</div>}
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

export default CandidateList;
