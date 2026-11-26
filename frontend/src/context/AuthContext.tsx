import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Character } from '../types';
import { authApi, adminApi } from '../services/rpgServices';
import { getToken, setToken, clearToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  character: Character | null;
  streak: { current_streak: number; longest_streak: number } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username_or_email: string, password: string) => Promise<void>;
  adminLogin: (email_or_username: string, password: string) => Promise<User>;
  register: (username: string, email: string, password: string, character_name?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setCharacter: React.Dispatch<React.SetStateAction<Character | null>>;
  setStreak: React.Dispatch<React.SetStateAction<{ current_streak: number; longest_streak: number } | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setTokenState] = useState<string | null>(getToken());
  const [user, setUser] = useState<User | null>(null);
  const [character, setCharacter] = useState<Character | null>(null);
  const [streak, setStreak] = useState<{ current_streak: number; longest_streak: number } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const activeToken = getToken();
    if (!activeToken) {
      setUser(null);
      setCharacter(null);
      setStreak(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await authApi.getMe();
      setUser(data.user);
      setCharacter(data.character);
      setStreak(data.streak);
    } catch {
      clearToken();
      setTokenState(null);
      setUser(null);
      setCharacter(null);
      setStreak(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  const login = async (username_or_email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await authApi.login({ username_or_email, password });
      setToken(data.access_token);
      setTokenState(data.access_token);
      setUser(data.user);
      await refreshUser();
    } finally {
      setIsLoading(false);
    }
  };

  const adminLogin = async (email_or_username: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await adminApi.login({ email_or_username, password });
      setToken(data.access_token);
      setTokenState(data.access_token);
      setUser(data.user);
      await refreshUser();
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string, character_name?: string) => {
    setIsLoading(true);
    try {
      const data = await authApi.register({ username, email, password, character_name });
      setToken(data.access_token);
      setTokenState(data.access_token);
      setUser(data.user);
      await refreshUser();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    clearToken();
    setTokenState(null);
    setUser(null);
    setCharacter(null);
    setStreak(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        character,
        streak,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        adminLogin,
        register,
        logout,
        refreshUser,
        setCharacter,
        setStreak,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
