import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [authToken, setAuthToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const config = { headers: { 'Authorization': `Bearer ${token}` } };
        const res = await axios.get('http://localhost:5000/api/users/me', config);
        setUser(res.data);
      } catch (error) {
        logout();
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUser();
  }, [authToken]);

  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:5000/api/users/login', { email, password });
      const { token } = response.data;
      localStorage.setItem('token', token);
      setAuthToken(token);
      return true;
    } catch (error) {
      console.error('Login failed:', error.response ? error.response.data : error.message);
      return false;
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await axios.post('http://localhost:5000/api/users/register', { name, email, password });
      const { token } = response.data;
      localStorage.setItem('token', token);
      setAuthToken(token);
      return true;
    } catch (error) {
      console.error('Registration failed:', error.response ? error.response.data : error.message);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    // --- THIS IS THE FIX ---
    sessionStorage.removeItem('hasSeenWelcomeModal'); // Clear the session flag on logout
    // --- END OF FIX ---
    setAuthToken(null);
    setUser(null);
  };
  
  const refreshUser = async () => {
    setLoading(true);
    await loadUser();
  };

  const value = { authToken, user, loading, register, login, logout, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};