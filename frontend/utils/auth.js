import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const updateUser = useCallback((updatedUserData) => {
    setUserState(updatedUserData);
    authService.setUser(updatedUserData);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authService.getProfile();
      const freshUser = res?.data || res;
      if (freshUser && freshUser.id) {
        updateUser(freshUser);
        return freshUser;
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    }
    return null;
  }, [updateUser]);

  useEffect(() => {
    const initAuth = async () => {
      const u = authService.getUser();
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      if ((!u || !token) && router.pathname !== '/login') {
        setUserState(null);
        await router.push('/login');
      } else if (u && token) {
        setUserState(u);
        if (router.pathname === '/' || router.pathname === '/login') {
          await router.push('/dashboard');
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [router.pathname]);

  if (loading) return null; // Avoid hydration flash

  return (
    <AuthContext.Provider value={{ 
      user, 
      setUser: updateUser, 
      updateUser, 
      refreshUser, 
      logout: authService.logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
