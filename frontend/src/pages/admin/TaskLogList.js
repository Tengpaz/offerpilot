import React, { useEffect, useMemo, useState } from 'react';
import { getTaskLogs } from '../../services/adminService';

const TaskLogList = () => {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState('');
  const [taskType, setTaskType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => logs.filter((log) => {
    const matchesStatus = !status || log.status === status;
    const matchesType = !taskType || log.task_type === taskType;
    return matchesStatus && matchesType;
  }), [logs, status, taskType]);

  const taskTypes = useMemo(() => Array.from(new Set(logs.map((log) => log.task_type).filter(Boolean))), [logs]);

  async function fetchLogs() {
    setLoading(true);
    setError('');
    try {
      const data = await getTaskLogs();
      setLogs(data || []);
    } catch (err) {
      setError(err.message || '任务日志加载失败，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">任务日志</h2>
        <p className="mt-2 text-gray-600">查看简历分析、匹配等后台任务执行情况。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat label="日志总数" value={logs.length} />
        <Stat label="成功" value={logs.filter((log) => log.status === 'success').length} />
        <Stat label="失败" value={logs.filter((log) => ['failed', 'error'].includes(log.status)).length} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 md:flex-row">
          <select
            value={taskType}
            onChange={(event) => setTaskType(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm md:w-56"
          >
            <option value="">全部任务类型</option>
            {taskTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm md:w-40"
          >
            <option value="">全部状态</option>
            <option value="success">成功</option>
            <option value="failed">失败</option>
            <option value="error">错误</option>
            <option value="pending">等待中</option>
          </select>
        </div>
        <button
          type="button"
          onClick={fetchLogs}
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
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">任务</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">用户</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">状态</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">耗时</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">创建时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLogs.map((log) => (
              <tr key={log.id}>
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{log.task_type}</p>
                  <p className="mt-1 text-sm text-gray-500">#{log.id}</p>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">#{log.user_id}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(log.status)}`}>
                    {statusText(log.status)}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{log.duration_ms ?? 0} ms</td>
                <td className="px-5 py-4 text-sm text-gray-600">{formatDate(log.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="p-5 text-sm text-gray-500">日志加载中...</div>}
        {!loading && filteredLogs.length === 0 && <div className="p-5 text-sm text-gray-500">暂无匹配日志。</div>}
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
    success: '成功',
    failed: '失败',
    error: '错误',
    pending: '等待中',
  };
  return map[status] || status;
}

function statusClass(status) {
  if (status === 'success') return 'bg-green-50 text-green-700';
  if (['failed', 'error'].includes(status)) return 'bg-red-50 text-red-700';
  if (status === 'pending') return 'bg-amber-50 text-amber-700';
  return 'bg-gray-100 text-gray-700';
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}

export default TaskLogList;
