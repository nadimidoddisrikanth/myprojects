import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { mockAuthService, DEFAULT_USER } from '../services/mockAuthService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string, remember?: boolean) => Promise<User>;
  register: (userData: { fullName: string; email: string; organization: string; role: string }) => Promise<User>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  loginAsDemo: () => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check initial user from localStorage
    const saved = mockAuthService.getCurrentUser();
    if (saved) {
      setUser(saved);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, pass: string, remember: boolean = true): Promise<User> => {
    setIsLoading(true);
    try {
      const loggedIn = await mockAuthService.login(email, pass, remember);
      setUser(loggedIn);
      return loggedIn;
    } finally {
      setIsLoading(false);
    }
  };

  const loginAsDemo = async (): Promise<User> => {
    setIsLoading(true);
    try {
      const loggedIn = await mockAuthService.login('demo@recallops.ai', 'demo123', true);
      setUser(loggedIn);
      return loggedIn;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: { fullName: string; email: string; organization: string; role: string }): Promise<User> => {
    setIsLoading(true);
    try {
      const newUser = await mockAuthService.register(userData);
      setUser(newUser);
      return newUser;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    mockAuthService.logout();
    setUser(null);
  };

  const updateProfile = (updates: Partial<User>) => {
    const updated = mockAuthService.updateProfile(updates);
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        loginAsDemo
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
