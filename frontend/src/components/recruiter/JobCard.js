import React from 'react';

const JobCard = ({ job, onEdit, onDelete, onToggleActive, onViewCandidates }) => {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
          <p className="mt-1 text-sm text-gray-600">{job.company} · {job.city}</p>
        </div>
        <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${job.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
          {job.is_active ? '上线中' : '已下线'}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-sm text-gray-700">
        <span className="rounded-full bg-gray-100 px-3 py-1">{salaryText(job)}</span>
        <span className="rounded-full bg-gray-100 px-3 py-1">{job.experience_required || '不限经验'}</span>
        <span className="rounded-full bg-gray-100 px-3 py-1">{job.education_required || '不限学历'}</span>
      </div>

      <p className="mt-4 max-h-20 overflow-hidden text-sm leading-6 text-gray-700">{job.description}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <button className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={onEdit}>
          编辑
        </button>
        <button className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={onToggleActive}>
          {job.is_active ? '下线' : '上线'}
        </button>
        <button className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={onViewCandidates}>
          查看候选人
        </button>
        <button className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50" onClick={onDelete}>
          删除
        </button>
      </div>
    </article>
  );
};

function salaryText(job) {
  if (!job.salary_min && !job.salary_max) return '薪资面议';
  return `${job.salary_min || 0} - ${job.salary_max || 0}`;
}

export default JobCard;
