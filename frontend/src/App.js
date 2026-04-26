import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CandidateDashboard from './pages/candidate/Dashboard';
import RecruiterDashboard from './pages/recruiter/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import JobsPage from './pages/candidate/JobsPage';
import ResumeUploadPage from './pages/candidate/ResumeUploadPage';
import ApplicationsPage from './pages/candidate/ApplicationsPage';
import JobManagementPage from './pages/recruiter/JobManagementPage';
import CandidatesPage from './pages/recruiter/CandidatesPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import TaskLogsPage from './pages/admin/TaskLogsPage';
import AdminJobList from './pages/admin/JobList';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* 求职者路由 */}
          <Route path="/candidate" element={<Layout role="candidate" />}>
            <Route index element={<CandidateDashboard />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="resume" element={<ResumeUploadPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
          </Route>
          
          {/* 招聘方路由 */}
          <Route path="/recruiter" element={<Layout role="recruiter" />}>
            <Route index element={<RecruiterDashboard />} />
            <Route path="jobs" element={<JobManagementPage />} />
            <Route path="candidates" element={<CandidatesPage />} />
          </Route>
          
          {/* 管理员路由 */}
          <Route path="/admin" element={<Layout role="admin" />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="jobs" element={<AdminJobList />} />
            <Route path="logs" element={<TaskLogsPage />} />
          </Route>
          
          {/* 默认重定向到登录页 */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
