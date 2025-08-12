import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: string, pass: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch {
        return null;
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);
  
  const login = async (username: string, pass: string) => {
    // Mock authentication with hardcoded credentials for different roles
    if (username === 'admin' && pass === 'password') {
      const adminUser: User = { id: 'admin-01', name: 'Admin User', role: 'admin' };
      setUser(adminUser);
      navigate('/dashboard');
    } else if (username === 'student' && pass === 'password') {
      const studentUser: User = { id: 'student-01', name: 'Alex Student', role: 'student', campusId: 'campus-main' };
      setUser(studentUser);
      navigate('/student/dashboard'); // Navigate to student dashboard
    }
    else {
      throw new Error('Invalid username or password');
    }
  };

  const logout = () => {
    setUser(null);
    navigate('/login');
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};