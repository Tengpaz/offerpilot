import axios from '../utils/axiosConfig';

export const auth = {
  register: (data) => axios.post('/auth/register', data),
  login: (data) => axios.post('/auth/login', data),
  getMe: () => axios.get('/auth/me'),
  logout: () => {
    localStorage.removeItem('token');
  },
};

export const jobs = {
  getJobs: (params) => axios.get('/jobs', { params }),
  getJob: (id) => axios.get(`/jobs/${id}`),
  createJob: (data) => axios.post('/jobs', data),
  updateJob: (id, data) => axios.put(`/jobs/${id}`, data),
  deleteJob: (id) => axios.delete(`/jobs/${id}`),
};

export const resumes = {
  uploadResume: (formData) => axios.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getResumes: () => axios.get('/resumes'),
  getResume: (id) => axios.get(`/resumes/${id}`),
  updateResume: (id, data) => axios.put(`/resumes/${id}`, data),
  analyzeResume: (id) => axios.post(`/resumes/${id}/analyze`),
};

export const applications = {
  createApplication: (data) => axios.post('/applications', data),
  getApplications: (params) => axios.get('/applications', { params }),
  updateApplicationStatus: (id, status) => axios.put(`/applications/${id}/status`, { status }),
};

export const user = {
  getPreferences: () => axios.get('/user/preferences'),
  updatePreferences: (data) => axios.put('/user/preferences', data),
};

export const admin = {
  getUsers: (params) => axios.get('/admin/users', { params }),
  getJobs: (params) => axios.get('/admin/jobs', { params }),
  getTaskLogs: (params) => axios.get('/admin/task-logs', { params }),
};

export const qa = {
  ask: (data) => axios.post('/qa/ask', data),
};

const api = {
  auth,
  jobs,
  resumes,
  applications,
  user,
  admin,
  qa,
};

export default api;
