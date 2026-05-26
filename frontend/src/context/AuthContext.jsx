import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

let API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
if (API_URL) {
  API_URL = API_URL.replace(/\/$/, ''); // Remove trailing slash if exists
  if (!API_URL.endsWith('/api')) {
    API_URL += '/api';
  }
}

// Create configured axios instance
export const api = axios.create({
  baseURL: API_URL,
});

// Request interceptor to add bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const AuthProvider = ({ children }) => {
  const [shop, setShop] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/profile');
          setShop(res.data.data.shop);
        } catch (err) {
          console.error('Failed to load profile', err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchProfile();
  }, [token]);

  const signup = async (shopName, logoUrl, whatsappNumber, email, password) => {
    try {
      const res = await api.post('/auth/signup', {
        shopName,
        logoUrl,
        whatsappNumber,
        email,
        password,
      });
      const { token: userToken, data } = res.data;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setShop(data.shop);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed',
      };
    }
  };

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: userToken, data } = res.data;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setShop(data.shop);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed',
      };
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      const res = await api.post('/auth/google', { credential });
      const { token: userToken, data } = res.data;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setShop(data.shop);
      return { success: true, isIncomplete: data.isIncomplete };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Google login failed',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setShop(null);
  };

  const refreshShop = async () => {
    if (token) {
      try {
        const res = await api.get('/auth/profile');
        setShop(res.data.data.shop);
      } catch (err) {
        console.error('Failed to refresh profile', err);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ shop, token, loading, signup, login, logout, refreshShop, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
