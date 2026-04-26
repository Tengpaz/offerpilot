import { api } from './api';
import { adminService } from './adminService';

// 测试 api 模块
describe('api', () => {
  // 模拟 axios
  let mockAxios;
  beforeEach(() => {
    mockAxios = jest.requireMock('axios');
    jest.mock('axios');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('register should call axios.post with correct data', async () => {
    const mockData = { email: 'test@example.com', password: 'password123' };
    const mockResponse = { data: { id: 1, email: 'test@example.com' } };
    mockAxios.post.mockResolvedValue(mockResponse);

    const result = await api.register(mockData);
    expect(mockAxios.post).toHaveBeenCalledWith(
      'http://localhost:8000/api/auth/register',
      mockData
    );
    expect(result).toEqual(mockResponse.data);
  });

  test('login should call axios.post with correct data', async () => {
    const mockData = { email: 'test@example.com', password: 'password123' };
    const mockResponse = { data: { access_token: 'token123' } };
    mockAxios.post.mockResolvedValue(mockResponse);

    const result = await api.login(mockData);
    expect(mockAxios.post).toHaveBeenCalledWith(
      'http://localhost:8000/api/auth/login',
      mockData
    );
    expect(result).toEqual(mockResponse.data);
  });

  test('getCurrentUser should call axios.get with token', async () => {
    const mockToken = 'token123';
    const mockResponse = { data: { id: 1, email: 'test@example.com' } };
    mockAxios.get.mockResolvedValue(mockResponse);
    // 模拟 getToken 返回 mockToken
    jest.spyOn(api, 'getToken').mockReturnValue(mockToken);

    const result = await api.getCurrentUser();
    expect(mockAxios.get).toHaveBeenCalledWith(
      'http://localhost:8000/api/auth/me',
      { headers: { Authorization: `Bearer ${mockToken}` } }
    );
    expect(result).toEqual(mockResponse.data);
  });

  test('getJobs should call axios.get with params', async () => {
    const mockParams = { city: 'Shanghai', page: 1 };
    const mockResponse = { data: [{ id: 1, title: 'Job 1' }] };
    mockAxios.get.mockResolvedValue(mockResponse);

    const result = await api.getJobs(mockParams);
    expect(mockAxios.get).toHaveBeenCalledWith(
      'http://localhost:8000/api/jobs',
      { params: mockParams }
    );
    expect(result).toEqual(mockResponse.data);
  });

  test('uploadResume should call axios.post with formData and token', async () => {
    const mockFormData = new FormData();
    mockFormData.append('file', new File(['content'], 'resume.pdf'));
    const mockToken = 'token123';
    const mockResponse = { data: { id: 1, file_name: 'resume.pdf' } };
    mockAxios.post.mockResolvedValue(mockResponse);
    jest.spyOn(api, 'getToken').mockReturnValue(mockToken);

    const result = await api.uploadResume(mockFormData);
    expect(mockAxios.post).toHaveBeenCalledWith(
      'http://localhost:8000/api/resumes/upload',
      mockFormData,
      {
        headers: {
          Authorization: `Bearer ${mockToken}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    expect(result).toEqual(mockResponse.data);
  });
});

// 测试 adminService 模块
describe('adminService', () => {
  let mockAxios;
  beforeEach(() => {
    mockAxios = jest.requireMock('axios');
    jest.mock('axios');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('getUsers should call axios.get with token and params', async () => {
    const mockToken = 'token123';
    const mockParams = { role: 'job_seeker', page: 1 };
    const mockResponse = { data: [{ id: 1, email: 'user@example.com' }] };
    mockAxios.get.mockResolvedValue(mockResponse);
    jest.spyOn(adminService, 'getToken').mockReturnValue(mockToken);

    const result = await adminService.getUsers(mockParams);
    expect(mockAxios.get).toHaveBeenCalledWith(
      'http://localhost:8000/api/admin/users',
      {
        headers: { Authorization: `Bearer ${mockToken}` },
        params: mockParams
      }
    );
    expect(result).toEqual(mockResponse.data);
  });

  test('getJobs should call axios.get with token and params', async () => {
    const mockToken = 'token123';
    const mockParams = { is_active: true, page: 1 };
    const mockResponse = { data: [{ id: 1, title: 'Admin Job' }] };
    mockAxios.get.mockResolvedValue(mockResponse);
    jest.spyOn(adminService, 'getToken').mockReturnValue(mockToken);

    const result = await adminService.getJobs(mockParams);
    expect(mockAxios.get).toHaveBeenCalledWith(
      'http://localhost:8000/api/admin/jobs',
      {
        headers: { Authorization: `Bearer ${mockToken}` },
        params: mockParams
      }
    );
    expect(result).toEqual(mockResponse.data);
  });

  test('getTaskLogs should call axios.get with token and params', async () => {
    const mockToken = 'token123';
    const mockParams = { task_type: 'resume_analysis', page: 1 };
    const mockResponse = { data: [{ id: 1, task_type: 'resume_analysis' }] };
    mockAxios.get.mockResolvedValue(mockResponse);
    jest.spyOn(adminService, 'getToken').mockReturnValue(mockToken);

    const result = await adminService.getTaskLogs(mockParams);
    expect(mockAxios.get).toHaveBeenCalledWith(
      'http://localhost:8000/api/admin/task-logs',
      {
        headers: { Authorization: `Bearer ${mockToken}` },
        params: mockParams
      }
    );
    expect(result).toEqual(mockResponse.data);
  });
});
