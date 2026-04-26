import { api, adminService } from './index';

// 测试 index.js 导出
describe('index.js exports', () => {
  test('should export api object', () => {
    expect(api).toBeDefined();
    expect(typeof api.register).toBe('function');
    expect(typeof api.login).toBe('function');
    expect(typeof api.getJobs).toBe('function');
  });

  test('should export adminService object', () => {
    expect(adminService).toBeDefined();
    expect(typeof adminService.getUsers).toBe('function');
    expect(typeof adminService.getJobs).toBe('function');
    expect(typeof adminService.getTaskLogs).toBe('function');
  });
});
