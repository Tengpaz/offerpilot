import React from 'react';
import { useAuth } from '../contexts/AuthContext';

function Navbar({ user }) {
  const { logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="h-16 px-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">OfferPilot</h1>
          <p className="text-sm text-gray-500">智能求职与招聘管理平台</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-2 rounded-md bg-gray-900 text-white text-sm hover:bg-gray-700"
          >
            退出登录
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
