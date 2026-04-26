import axios from '../utils/axiosConfig';

// 测试 axiosConfig 的基本功能
describe('axiosConfig', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should have correct baseURL', () => {
    expect(axios.defaults.baseURL).toBe('http://localhost:8000/api');
  });

  it('should add Authorization header if token exists', () => {
    localStorage.setItem('token', 'test-token');
    const request = axios.interceptors.request.handlers[0].fulfilled({ headers: {} });
    expect(request.headers.Authorization).toBe('Bearer test-token');
  });

  it('should not add Authorization header if token does not exist', () => {
    const request = axios.interceptors.request.handlers[0].fulfilled({ headers: {} });
    expect(request.headers.Authorization).toBeUndefined();
  });

  it('should transform response data', () => {
    const response = { data: { success: true } };
    const transformed = axios.interceptors.response.handlers[0].fulfilled(response);
    expect(transformed).toEqual({ success: true });
  });

  it('should handle 401 error and redirect', () => {
    const error = {
      response: { status: 401, data: { detail: 'Unauthorized' } },
    };
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const removeItemSpy = jest.spyOn(localStorage, 'removeItem');
    Object.defineProperty(window, 'location', {
      value: { href: '' },
      writable: true,
    });

    const promise = axios.interceptors.response.handlers[0].rejected(error);
    return promise.catch((err) => {
      expect(err.status).toBe(401);
      expect(err.message).toBe('未授权，请重新登录');
      expect(removeItemSpy).toHaveBeenCalledWith('token');
      expect(window.location.href).toBe('/login');
      consoleSpy.mockRestore();
    });
  });
});