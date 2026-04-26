import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = {
  candidate: [
    { to: '/candidate', label: '仪表盘', end: true },
    { to: '/candidate/jobs', label: '职位列表' },
    { to: '/candidate/resume', label: '上传简历' },
    { to: '/candidate/applications', label: '投递记录' },
  ],
  recruiter: [
    { to: '/recruiter', label: '仪表盘', end: true },
    { to: '/recruiter/jobs', label: '职位管理' },
    { to: '/recruiter/candidates', label: '候选人' },
  ],
  admin: [
    { to: '/admin', label: '仪表盘', end: true },
    { to: '/admin/users', label: '用户管理' },
    { to: '/admin/jobs', label: '职位管理' },
    { to: '/admin/logs', label: '任务日志' },
  ],
};

function Sidebar({ role }) {
  const items = navItems[role] || [];

  return (
    <aside className="w-56 min-h-[calc(100vh-4rem)] bg-white border-r border-gray-200 p-4">
      <nav className="space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                'block px-3 py-2 rounded-md text-sm font-medium',
                isActive
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
              ].join(' ')
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
