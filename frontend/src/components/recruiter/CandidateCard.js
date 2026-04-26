import React from 'react';
import './CandidateCard.css';

const CandidateCard = ({ candidate, onStatusUpdate }) => {
  const statusOptions = [
    'applied',
    'screening',
    'interview',
    'offer',
    'rejected',
  ];

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    onStatusUpdate(candidate.id, newStatus);
  };

  return (
    <div className="candidate-card">
      <div className="candidate-info">
        <h3>{candidate.user_name || candidate.user?.name || '候选人'}</h3>
        <p><strong>邮箱：</strong>{candidate.user?.email || candidate.user_name || '未提供'}</p>
        <p><strong>投递时间：</strong>{new Date(candidate.applied_at).toLocaleDateString()}</p>
        <p><strong>当前状态：</strong><span className={`status ${candidate.status}`}>{statusText(candidate.status)}</span></p>
      </div>
      <div className="candidate-actions">
        <div className="status-selector">
          <label>更新状态：</label>
          <select value={candidate.status} onChange={handleStatusChange}>
            {statusOptions.map(opt => (
              <option key={opt} value={opt}>
                {statusText(opt)}
              </option>
            ))}
          </select>
        </div>
        <button className="btn-secondary">查看简历</button>
        <button className="btn-secondary">联系候选人</button>
      </div>
    </div>
  );
};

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

export default CandidateCard;
