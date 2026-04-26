import React, { useEffect, useMemo, useState } from 'react';
import { getJobs } from '../../services/adminService';

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '上线中' },
  { value: 'inactive', label: '已下线' },
];

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesText = !text
        || job.title?.toLowerCase().includes(text)
        || job.company?.toLowerCase().includes(text)
        || job.city?.toLowerCase().includes(text);
      const matchesStatus = !status
        || (status === 'active' && job.is_active)
        || (status === 'inactive' && !job.is_active);
      return matchesText && matchesStatus;
    });
  }, [jobs, keyword, status]);

  async function fetchJobs() {
    setLoading(true);
    setError('');
    try {
      const data = await getJobs();
      setJobs(data || []);
    } catch (err) {
      setError(err.message || '职位列表加载失败，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">职位管理</h2>
        <p className="mt-2 text-gray-600">查看平台内所有招聘职位、发布者和上线状态。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat label="职位总数" value={jobs.length} />
        <Stat label="上线中" value={jobs.filter((job) => job.is_active).length} />
        <Stat label="已下线" value={jobs.filter((job) => !job.is_active).length} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 md:flex-row">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm md:max-w-sm"
            placeholder="搜索职位、公司或城市"
          />
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm md:w-40"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={fetchJobs}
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
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">薪资</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">要求</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">发布者</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">状态</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">创建时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredJobs.map((job) => (
              <tr key={job.id}>
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{job.title}</p>
                  <p className="mt-1 text-sm text-gray-500">{job.company} · {job.city}</p>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{salaryText(job)}</td>
                <td className="px-5 py-4 text-sm text-gray-600">
                  <p>{job.experience_required || '不限经验'}</p>
                  <p className="mt-1 text-gray-500">{job.education_required || '不限学历'}</p>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">#{job.posted_by}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${job.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {job.is_active ? '上线中' : '已下线'}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{formatDate(job.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="p-5 text-sm text-gray-500">职位加载中...</div>}
        {!loading && filteredJobs.length === 0 && <div className="p-5 text-sm text-gray-500">暂无匹配职位。</div>}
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

function salaryText(job) {
  if (!job.salary_min && !job.salary_max) return '薪资面议';
  return `${job.salary_min || 0} - ${job.salary_max || 0}`;
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}

export default JobList;
