import api from '../services/api';

// Mock axios 模块
jest.mock('../utils/axiosConfig', () => ({
  post: jest.fn(),
  get: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));

import axios from '../utils/axiosConfig';

describe('API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('auth', () => {
    it('register should call axios.post with correct endpoint and data', () => {
      const data = { email: 'test@example.com', password: 'password' };
      api.auth.register(data);
      expect(axios.post).toHaveBeenCalledWith('/auth/register', data);
    });

    it('login should call axios.post with correct endpoint and data', () => {
      const data = { email: 'test@example.com', password: 'password' };
      api.auth.login(data);
      expect(axios.post).toHaveBeenCalledWith('/auth/login', data);
    });

    it('getMe should call axios.get with correct endpoint', () => {
      api.auth.getMe();
      expect(axios.get).toHaveBeenCalledWith('/auth/me');
    });
  });

  describe('jobs', () => {
    it('getJobs should call axios.get with params', () => {
      const params = { city: '上海', page: 1 };
      api.jobs.getJobs(params);
      expect(axios.get).toHaveBeenCalledWith('/jobs', { params });
    });

    it('getJob should call axios.get with id', () => {
      api.jobs.getJob(123);
      expect(axios.get).toHaveBeenCalledWith('/jobs/123');
    });

    it('createJob should call axios.post with data', () => {
      const data = { title: '前端工程师' };
      api.jobs.createJob(data);
      expect(axios.post).toHaveBeenCalledWith('/jobs', data);
    });

    it('updateJob should call axios.put with id and data', () => {
      const data = { title: '高级前端工程师' };
      api.jobs.updateJob(123, data);
      expect(axios.put).toHaveBeenCalledWith('/jobs/123', data);
    });

    it('deleteJob should call axios.delete with id', () => {
      api.jobs.deleteJob(123);
      expect(axios.delete).toHaveBeenCalledWith('/jobs/123');
    });
  });

  describe('resumes', () => {
    it('uploadResume should call axios.post with formData and headers', () => {
      const formData = new FormData();
      formData.append('file', new File([''], 'resume.pdf'));
      api.resumes.uploadResume(formData);
      expect(axios.post).toHaveBeenCalledWith('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    });

    it('getResume should call axios.get with id', () => {
      api.resumes.getResume(456);
      expect(axios.get).toHaveBeenCalledWith('/resumes/456');
    });

    it('updateResume should call axios.put with id and data', () => {
      const data = { parsed_data_json: { skills: ['JavaScript'] } };
      api.resumes.updateResume(456, data);
      expect(axios.put).toHaveBeenCalledWith('/resumes/456', data);
    });

    it('analyzeResume should call axios.post with id', () => {
      api.resumes.analyzeResume(456);
      expect(axios.post).toHaveBeenCalledWith('/resumes/456/analyze');
    });
  });

  describe('applications', () => {
    it('createApplication should call axios.post with data', () => {
      const data = { job_id: 123, resume_id: 456 };
      api.applications.createApplication(data);
      expect(axios.post).toHaveBeenCalledWith('/applications', data);
    });

    it('getApplications should call axios.get with params', () => {
      const params = { user_id: 1 };
      api.applications.getApplications(params);
      expect(axios.get).toHaveBeenCalledWith('/applications', { params });
    });

    it('updateApplicationStatus should call axios.put with id and status', () => {
      api.applications.updateApplicationStatus(789, 'interview');
      expect(axios.put).toHaveBeenCalledWith('/applications/789/status', { status: 'interview' });
    });
  });

  describe('user', () => {
    it('getPreferences should call axios.get', () => {
      api.user.getPreferences();
      expect(axios.get).toHaveBeenCalledWith('/user/preferences');
    });

    it('updatePreferences should call axios.put with data', () => {
      const data = { target_job_title: '前端开发' };
      api.user.updatePreferences(data);
      expect(axios.put).toHaveBeenCalledWith('/user/preferences', data);
    });
  });

  describe('admin', () => {
    it('getUsers should call axios.get with params', () => {
      const params = { page: 1 };
      api.admin.getUsers(params);
      expect(axios.get).toHaveBeenCalledWith('/admin/users', { params });
    });

    it('getJobs should call axios.get with params', () => {
      const params = { is_active: true };
      api.admin.getJobs(params);
      expect(axios.get).toHaveBeenCalledWith('/admin/jobs', { params });
    });

    it('getTaskLogs should call axios.get with params', () => {
      const params = { task_type: 'resume_analysis' };
      api.admin.getTaskLogs(params);
      expect(axios.get).toHaveBeenCalledWith('/admin/task-logs', { params });
    });
  });

  describe('qa', () => {
    it('ask should call axios.post with data', () => {
      const data = { question: '如何写简历？', session_id: 'abc' };
      api.qa.ask(data);
      expect(axios.post).toHaveBeenCalledWith('/qa/ask', data);
    });
  });
});