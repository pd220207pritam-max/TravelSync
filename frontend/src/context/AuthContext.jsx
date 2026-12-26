import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('travelsync_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('travelsync_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('travelsync_token')));

  const persistSession = (newToken, newUser) => {
    localStorage.setItem('travelsync_token', newToken);
    localStorage.setItem('travelsync_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const clearSession = () => {
    localStorage.removeItem('travelsync_token');
    localStorage.removeItem('travelsync_user');
    setToken(null);
    setUser(null);
  };

  const fetchMe = useCallback(async () => {
    if (!localStorage.getItem('travelsync_token')) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('travelsync_user', JSON.stringify(data.user));
      }
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.success) {
      persistSession(data.token, data.user);
    }
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    if (data.success) {
      persistSession(data.token, data.user);
    }
    return data;
  };

  const logout = () => {
    clearSession();
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('travelsync_user', JSON.stringify(updatedUser));
  };

  const toggleFavouriteLocal = async (destinationId) => {
    const { data } = await api.post(`/favourites/${destinationId}`);
    if (data.success) {
      setUser((prev) => {
        if (!prev) return prev;
        const next = { ...prev, favourites: data.favourites };
        localStorage.setItem('travelsync_user', JSON.stringify(next));
        return next;
      });
    }
    return data;
  };

  const isFavourite = (destinationId) => {
    if (!user?.favourites) return false;
    return user.favourites.some((fav) =>
      typeof fav === 'object' ? String(fav._id) === String(destinationId) : String(fav) === String(destinationId)
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateUser,
        fetchMe,
        toggleFavourite: toggleFavouriteLocal,
        isFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
