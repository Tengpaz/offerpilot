import React, { useEffect, useMemo, useState } from 'react';
import { getUsers } from '../../services/adminService';

const roleOptions = [
  { value: '', label: '全部角色' },
  { value: 'candidate', label: '求职者' },
  { value: 'job_seeker', label: '求职者' },
  { value: 'recruiter', label: '招聘方' },
  { value: 'admin', label: '管理员' },
];

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    return users.filter((user) => {
      const matchesText = !text
        || user.email?.toLowerCase().includes(text)
        || user.phone?.toLowerCase().includes(text);
      const matchesRole = !role || user.role === role;
      return matchesText && matchesRole;
    });
  }, [keyword, role, users]);

  async function fetchUsers() {
    setLoading(true);
    setError('');
    try {
      const data = await getUsers();
      setUsers(data || []);
    } catch (err) {
      setError(err.message || '用户列表加载失败，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">用户管理</h2>
        <p className="mt-2 text-gray-600">查看平台用户、角色和账号创建时间。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Stat label="用户总数" value={users.length} />
        <Stat label="求职者" value={users.filter((user) => ['candidate', 'job_seeker'].includes(user.role)).length} />
        <Stat label="招聘方" value={users.filter((user) => user.role === 'recruiter').length} />
        <Stat label="管理员" value={users.filter((user) => user.role === 'admin').length} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 md:flex-row">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm md:max-w-sm"
            placeholder="搜索邮箱或手机号"
          />
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm md:w-40"
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={fetchUsers}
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
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">用户</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">角色</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">创建时间</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-gray-500">更新时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{user.email}</p>
                  <p className="mt-1 text-sm text-gray-500">{user.phone || '未填写手机号'} · #{user.id}</p>
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                    {roleText(user.role)}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{formatDate(user.created_at)}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{formatDate(user.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="p-5 text-sm text-gray-500">用户加载中...</div>}
        {!loading && filteredUsers.length === 0 && <div className="p-5 text-sm text-gray-500">暂无匹配用户。</div>}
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

function roleText(role) {
  const map = {
    candidate: '求职者',
    job_seeker: '求职者',
    recruiter: '招聘方',
    admin: '管理员',
  };
  return map[role] || role;
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}

export default UserList;
