import { getUsers, getJobs, getTaskLogs } from './adminService';
import { admin } from './api';

// Mock the admin API module
jest.mock('./api', () => ({
  admin: {
    getUsers: jest.fn(),
    getJobs: jest.fn(),
    getTaskLogs: jest.fn(),
  },
}));

describe('adminService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUsers', () => {
    it('should call admin.getUsers and return data', async () => {
      const mockData = [{ id: 1, email: 'test@example.com' }];
      admin.getUsers.mockResolvedValue({ data: mockData });

      const result = await getUsers();

      expect(admin.getUsers).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ data: mockData });
    });

    it('should throw error when admin.getUsers fails', async () => {
      const error = new Error('Network error');
      admin.getUsers.mockRejectedValue(error);

      await expect(getUsers()).rejects.toThrow('Network error');
      expect(admin.getUsers).toHaveBeenCalledTimes(1);
    });
  });

  describe('getJobs', () => {
    it('should call admin.getJobs and return data', async () => {
      const mockData = [{ id: 1, title: 'Software Engineer' }];
      admin.getJobs.mockResolvedValue({ data: mockData });

      const result = await getJobs();

      expect(admin.getJobs).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ data: mockData });
    });

    it('should throw error when admin.getJobs fails', async () => {
      const error = new Error('Network error');
      admin.getJobs.mockRejectedValue(error);

      await expect(getJobs()).rejects.toThrow('Network error');
      expect(admin.getJobs).toHaveBeenCalledTimes(1);
    });
  });

  describe('getTaskLogs', () => {
    it('should call admin.getTaskLogs and return data', async () => {
      const mockData = [{ id: 1, task_type: 'resume_analysis' }];
      admin.getTaskLogs.mockResolvedValue({ data: mockData });

      const result = await getTaskLogs();

      expect(admin.getTaskLogs).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ data: mockData });
    });

    it('should throw error when admin.getTaskLogs fails', async () => {
      const error = new Error('Network error');
      admin.getTaskLogs.mockRejectedValue(error);

      await expect(getTaskLogs()).rejects.toThrow('Network error');
      expect(admin.getTaskLogs).toHaveBeenCalledTimes(1);
    });
  });
});
