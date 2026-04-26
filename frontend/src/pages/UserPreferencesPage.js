import React, { useEffect, useState } from 'react';
import api from '../services/api';

const UserPreferencesPage = () => {
  const [formData, setFormData] = useState({
    target_job_title: '',
    target_skills_json: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadPreferences() {
      try {
        const data = await api.user.getPreferences();
        setFormData({
          target_job_title: data.target_job_title || '',
          target_skills_json: Array.isArray(data.target_skills_json)
            ? data.target_skills_json.join(', ')
            : '',
        });
      } catch (err) {
        setError(err.message || '偏好信息加载失败。');
      } finally {
        setLoading(false);
      }
    }
    loadPreferences();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api.user.updatePreferences({
        target_job_title: formData.target_job_title,
        target_skills_json: formData.target_skills_json
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      });
      setMessage('偏好信息已保存。');
    } catch (err) {
      setError(err.message || '保存偏好失败。');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-500">偏好信息加载中...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">用户偏好</h2>
        <p className="mt-2 text-gray-600">设置目标职位和技能关键词，用于职位推荐与匹配。</p>
      </div>

      {message && <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="rounded-lg border border-gray-200 bg-white p-5">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="target_job_title">目标职位</label>
            <input
              id="target_job_title"
              value={formData.target_job_title}
              onChange={(event) => setFormData({ ...formData, target_job_title: event.target.value })}
              className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="例如：前端工程师、数据分析师"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="target_skills_json">目标技能</label>
            <textarea
              id="target_skills_json"
              value={formData.target_skills_json}
              onChange={(event) => setFormData({ ...formData, target_skills_json: event.target.value })}
              className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              rows={4}
              placeholder="用逗号分隔，例如：React, FastAPI, SQL"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-5 rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
        >
          {saving ? '保存中...' : '保存偏好'}
        </button>
      </form>
    </div>
  );
};

export default UserPreferencesPage;
