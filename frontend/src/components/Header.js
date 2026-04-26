import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold">
          <Link to="/">OfferPilot</Link>
        </div>
        <nav>
          <ul className="flex space-x-6">
            {!user ? (
              <>
                <li><Link to="/login" className="hover:text-blue-200">登录</Link></li>
                <li><Link to="/register" className="hover:text-blue-200">注册</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/jobs" className="hover:text-blue-200">职位</Link></li>
                {user.role === 'job_seeker' && (
                  <>
                    <li><Link to="/resumes/upload" className="hover:text-blue-200">简历</Link></li>
                    <li><Link to="/applications" className="hover:text-blue-200">投递</Link></li>
                    <li><Link to="/preferences" className="hover:text-blue-200">偏好</Link></li>
                  </>
                )}
                {user.role === 'recruiter' && (
                  <>
                    <li><Link to="/jobs/post" className="hover:text-blue-200">发布职位</Link></li>
                    <li><Link to="/candidates" className="hover:text-blue-200">候选人</Link></li>
                  </>
                )}
                {user.role === 'admin' && (
                  <li><Link to="/admin" className="hover:text-blue-200">管理</Link></li>
                )}
                <li><Link to="/qa" className="hover:text-blue-200">问答</Link></li>
                <li>
                  <button onClick={handleLogout} className="hover:text-blue-200">
                    退出
                  </button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;