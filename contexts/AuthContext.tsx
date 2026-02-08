'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContextType, AuthState, SignupData, User } from '@/types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    // Check for stored auth data on mount
    const checkAuthState = () => {
      try {
        const storedUser = localStorage.getItem('cosmic_watch_user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setAuthState({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } else {
          setAuthState(prev => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        console.error('Error checking auth state:', error);
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    };

    checkAuthState();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock user data - in real app, this would come from your API
      const user: User = {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        email: email,
        avatar: '/api/placeholder/40/40',
        createdAt: new Date(),
      };

      // Store user data
      localStorage.setItem('cosmic_watch_user', JSON.stringify(user));
      localStorage.setItem('cosmic_watch_token', 'mock_jwt_token');

      setAuthState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw new Error('Login failed');
    }
  };

  const signup = async (data: SignupData): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock user creation - in real app, this would come from your API
      const user: User = {
        id: Date.now().toString(),
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        avatar: '/api/placeholder/40/40',
        createdAt: new Date(),
      };

      // Store user data
      localStorage.setItem('cosmic_watch_user', JSON.stringify(user));
      localStorage.setItem('cosmic_watch_token', 'mock_jwt_token');

      setAuthState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw new Error('Signup failed');
    }
  };

  const logout = (): void => {
    localStorage.removeItem('cosmic_watch_user');
    localStorage.removeItem('cosmic_watch_token');
    
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };

  const updateProfile = async (data: Partial<User>): Promise<void> => {
    if (!authState.user) return;

    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const updatedUser = { ...authState.user, ...data };
      
      localStorage.setItem('cosmic_watch_user', JSON.stringify(updatedUser));

      setAuthState(prev => ({
        ...prev,
        user: updatedUser,
        isLoading: false,
      }));
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw new Error('Profile update failed');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        signup,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}