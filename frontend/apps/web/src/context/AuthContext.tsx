import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { UserProfile } from '@relay/shared-types';

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  loginWithGoogleRedirect: () => Promise<void>;
  exchangeGoogleCode: (code: string, redirectUri?: string) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const checkAuth = async () => {
    const token = localStorage.getItem('relay_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const u = await api.auth.getMe();
      setUser(u);
      const p = await api.profile.get();
      setProfile(p);
    } catch (e) {
      localStorage.removeItem('relay_token');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const loginWithGoogleRedirect = async () => {
    const redirectUri = `${window.location.origin}/auth/callback`;
    const data = await api.auth.getGoogleOAuthUrl(redirectUri);
    window.location.href = data.url;
  };

  const exchangeGoogleCode = async (code: string, redirectUri?: string) => {
    setLoading(true);
    try {
      const rUri = redirectUri || `${window.location.origin}/auth/callback`;
      const res = await api.auth.exchangeGoogleCode(code, rUri);
      setUser(res.user);
      const p = await api.profile.get();
      setProfile(p);
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (credential: string) => {
    setLoading(true);
    try {
      const res = await api.auth.googleLogin(credential);
      setUser(res.user);
      const p = await api.profile.get();
      setProfile(p);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await api.auth.login(email, password);
      setUser(res.user);
      const p = await api.profile.get();
      setProfile(p);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, fullName?: string) => {
    setLoading(true);
    try {
      const res = await api.auth.register(email, password, fullName);
      setUser(res.user);
      const p = await api.profile.get();
      setProfile(p);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    try {
      const p = await api.profile.get();
      setProfile(p);
    } catch (e) {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        loginWithGoogleRedirect,
        exchangeGoogleCode,
        googleLogin,
        login,
        register,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
