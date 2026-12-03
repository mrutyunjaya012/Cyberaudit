import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import {
  installAuthInterceptors,
  refreshAccessToken,
  setAccessToken
} from './authClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const removeInterceptors = installAuthInterceptors(() => setUser(null));
    let active = true;

    refreshAccessToken()
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        setAccessToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      removeInterceptors();
    };
  }, []);

  const login = async (credentials) => {
    const { data } = await axios.post('/api/auth/login', credentials);
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const register = async (account) => {
    const { data } = await axios.post('/api/auth/register', account);
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const logout = async () => {
    try {
      await axios.post('/api/auth/logout');
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
