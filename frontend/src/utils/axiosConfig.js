import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 10000,
});

// 请求拦截器：自动添加 JWT token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理错误
axiosInstance.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response) {
      // 服务器返回了错误状态码
      const { status, data } = error.response;
      let message = '请求失败';
      if (data && data.detail) {
        message = data.detail;
      } else if (data && data.message) {
        message = data.message;
      } else if (status === 401) {
        message = '未授权，请重新登录';
        localStorage.removeItem('token');
        window.location.href = '/login';
      } else if (status === 403) {
        message = '权限不足';
      } else if (status === 404) {
        message = '资源不存在';
      } else if (status >= 500) {
        message = '服务器内部错误';
      }
      console.error(`API Error ${status}:`, message);
      return Promise.reject({ status, message });
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('Network Error:', error.request);
      return Promise.reject({ status: null, message: '网络错误，请检查连接' });
    } else {
      // 请求配置出错
      console.error('Request Error:', error.message);
      return Promise.reject({ status: null, message: error.message });
    }
  }
);

export default axiosInstance;