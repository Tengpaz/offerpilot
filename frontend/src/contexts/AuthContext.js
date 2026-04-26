import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext({});

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

axios.defaults.baseURL = API_BASE_URL;

// 请求拦截器：添加JWT令牌
axios.interceptors.request.use(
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

// 响应拦截器：处理401未授权
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

function normalizeUser(user) {
  if (!user) return user;
  return {
    ...user,
    role: user.role === 'job_seeker' ? 'candidate' : user.role,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 检查本地存储中的用户信息
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      const normalizedUser = normalizeUser(JSON.parse(storedUser));
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      setUser(normalizedUser);
      // 验证令牌有效性
      axios.get('/auth/me')
        .then(() => {
          setLoading(false);
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);
    
    const response = await axios.post('/auth/login', formData);
    const { access_token, user } = response.data;
    const normalizedUser = normalizeUser(user);
    
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    
    return normalizedUser;
  };

  const register = async (...args) => {
    const payload = typeof args[0] === 'object'
      ? args[0]
      : { email: args[0], password: args[1], phone: args[2], role: args[3] };
    const response = await axios.post('/auth/register', {
      ...payload,
      role: payload.role || 'candidate',
    });
    const { access_token, user } = response.data;
    const normalizedUser = normalizeUser(user);
    
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    
    return normalizedUser;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
