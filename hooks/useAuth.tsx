
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import useLocalStorage from './useLocalStorage';
import type { User } from '../types';
import { LOCAL_STORAGE_USERS_KEY, LOCAL_STORAGE_CURRENT_USER_KEY, ADMIN_USERNAME, ADMIN_PASSWORD } from '../constants';

interface AuthContextType {
  currentUser: User | null;
  users: Record<string, string>;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  addUser: (username: string, password: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useLocalStorage<Record<string, string>>(LOCAL_STORAGE_USERS_KEY, { [ADMIN_USERNAME]: ADMIN_PASSWORD });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUserJson = localStorage.getItem(LOCAL_STORAGE_CURRENT_USER_KEY);
      if (storedUserJson) {
        const storedUser = JSON.parse(storedUserJson);
        setCurrentUser(storedUser);
      }
    } catch (e) {
      console.error("Failed to parse current user from localStorage", e);
      localStorage.removeItem(LOCAL_STORAGE_CURRENT_USER_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    if (users[username] && users[username] === password) {
      const user: User = { username };
      setCurrentUser(user);
      localStorage.setItem(LOCAL_STORAGE_CURRENT_USER_KEY, JSON.stringify(user));
      return true;
    }
    return false;
  }, [users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem(LOCAL_STORAGE_CURRENT_USER_KEY);
  }, []);

  const addUser = useCallback(async (username: string, password: string): Promise<boolean> => {
    if (users[username]) {
      return false; // User already exists
    }
    setUsers(prevUsers => ({ ...prevUsers, [username]: password }));
    return true;
  }, [users, setUsers]);

  const value = { currentUser, users, loading, login, logout, addUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
