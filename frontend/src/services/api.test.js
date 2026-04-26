import axios from '../utils/axiosConfig';
import api, { auth, jobs, resumes, applications, user, admin, qa } from './api';

// Mock axios module
jest.mock('../utils/axiosConfig', () => ({
  post: jest.fn(),
  get: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));

describe('api', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('auth', () => {
    it('should call axios.post for register', () => {
      const data = { email: 'test@example.com', password: 'password' };
      auth.register(data);
      expect(axios.post).toHaveBeenCalledWith('/auth/register', data);
    });

    it('should call axios.post for login', () => {
      const data = { email: 'test@example.com', password: 'password' };
      auth.login(data);
      expect(axios.post).toHaveBeenCalledWith('/auth/login', data);
    });

    it('should call axios.get for getMe', () => {
      auth.getMe();
      expect(axios.get).toHaveBeenCalledWith('/auth/me');
    });

    it('should remove token from localStorage on logout', () => {
      // Mock localStorage
      const removeItemMock = jest.fn();
      Object.defineProperty(window, 'localStorage', {
        value: { removeItem: removeItemMock },
        writable: true,
      });

      auth.logout();
      expect(removeItemMock).toHaveBeenCalledWith('token');
    });
  });

  describe('jobs', () => {
    it('should call axios.get for getJobs with params', () => {
      const params = { city: 'Shanghai' };
      jobs.getJobs(params);
      expect(axios.get).toHaveBeenCalledWith('/jobs', { params });
    });

    it('should call axios.get for getJob with id', () => {
      jobs.getJob(123);
      expect(axios.get).toHaveBeenCalledWith('/jobs/123');
    });

    it('should call axios.post for createJob', () => {
      const data = { title: 'Software Engineer' };
      jobs.createJob(data);
      expect(axios.post).toHaveBeenCalledWith('/jobs', data);
    });

    it('should call axios.put for updateJob', () => {
      const data = { title: 'Updated Title' };
      jobs.updateJob(123, data);
      expect(axios.put).toHaveBeenCalledWith('/jobs/123', data);
    });

    it('should call axios.delete for deleteJob', () => {
      jobs.deleteJob(123);
      expect(axios.delete).toHaveBeenCalledWith('/jobs/123');
    });
  });

  describe('resumes', () => {
    it('should call axios.post for uploadResume with multipart headers', () => {
      const formData = new FormData();
      resumes.uploadResume(formData);
      expect(axios.post).toHaveBeenCalledWith('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    });

    it('should call axios.get for getResumes', () => {
      resumes.getResumes();
      expect(axios.get).toHaveBeenCalledWith('/resumes');
    });

    it('should call axios.get for getResume with id', () => {
      resumes.getResume(456);
      expect(axios.get).toHaveBeenCalledWith('/resumes/456');
    });

    it('should call axios.put for updateResume', () => {
      const data = { parsed_data: { skills: ['Python'] } };
      resumes.updateResume(456, data);
      expect(axios.put).toHaveBeenCalledWith('/resumes/456', data);
    });

    it('should call axios.post for analyzeResume', () => {
      resumes.analyzeResume(456);
      expect(axios.post).toHaveBeenCalledWith('/resumes/456/analyze');
    });
  });

  describe('applications', () => {
    it('should call axios.post for createApplication', () => {
      const data = { job_id: 123, resume_id: 456 };
      applications.createApplication(data);
      expect(axios.post).toHaveBeenCalledWith('/applications', data);
    });

    it('should call axios.get for getApplications with params', () => {
      const params = { status: 'pending' };
      applications.getApplications(params);
      expect(axios.get).toHaveBeenCalledWith('/applications', { params });
    });

    it('should call axios.put for updateApplicationStatus', () => {
      applications.updateApplicationStatus(789, 'interview');
      expect(axios.put).toHaveBeenCalledWith('/applications/789/status', { status: 'interview' });
    });
  });

  describe('user', () => {
    it('should call axios.get for getPreferences', () => {
      user.getPreferences();
      expect(axios.get).toHaveBeenCalledWith('/user/preferences');
    });

    it('should call axios.put for updatePreferences', () => {
      const data = { target_positions: ['Software Engineer'] };
      user.updatePreferences(data);
      expect(axios.put).toHaveBeenCalledWith('/user/preferences', data);
    });
  });

  describe('admin', () => {
    it('should call axios.get for getUsers with params', () => {
      const params = { role: 'jobseeker' };
      admin.getUsers(params);
      expect(axios.get).toHaveBeenCalledWith('/admin/users', { params });
    });

    it('should call axios.get for getJobs with params', () => {
      const params = { is_active: true };
      admin.getJobs(params);
      expect(axios.get).toHaveBeenCalledWith('/admin/jobs', { params });
    });

    it('should call axios.get for getTaskLogs with params', () => {
      const params = { task_type: 'resume_analysis' };
      admin.getTaskLogs(params);
      expect(axios.get).toHaveBeenCalledWith('/admin/task-logs', { params });
    });
  });

  describe('qa', () => {
    it('should call axios.post for ask', () => {
      const data = { question: 'How to write a good resume?' };
      qa.ask(data);
      expect(axios.post).toHaveBeenCalledWith('/qa/ask', data);
    });
  });

  describe('default export', () => {
    it('should export the same object as named exports', () => {
      expect(api.auth).toBe(auth);
      expect(api.jobs).toBe(jobs);
      expect(api.resumes).toBe(resumes);
      expect(api.applications).toBe(applications);
      expect(api.user).toBe(user);
      expect(api.admin).toBe(admin);
      expect(api.qa).toBe(qa);
    });
  });
});
