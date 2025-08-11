import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state on app start
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setLoading(true);
      
      // Check if user is logged in and token is valid
      if (authService.isAuthenticated() && !authService.isTokenExpired()) {
        // Get fresh user data from server
        const userData = await authService.getCurrentUser();
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        // Clear invalid session
        authService.clearStorage();
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth initialization failed:', error);
      // If server is unreachable but we have valid token locally, use cached data
      if (authService.isAuthenticated() && !authService.isTokenExpired()) {
        setUser(authService.getUser());
        setIsAuthenticated(true);
      } else {
        authService.clearStorage();
        setUser(null);
        setIsAuthenticated(false);
      }
    } finally {
      setLoading(false);
    }
  };

  // Login function
  const login = async (credentials) => {
    try {
      const authData = await authService.login(credentials);
      setUser(authData.user);
      setIsAuthenticated(true);
      return authData;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      const authData = await authService.register(userData);
      setUser(authData.user);
      setIsAuthenticated(true);
      return authData;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  // Update user data (after profile changes, etc.)
  const updateUser = async () => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Failed to update user data:', error);
      throw error;
    }
  };

  // Get subscription limits
  const getSubscriptionLimits = async () => {
    try {
      return await authService.getSubscriptionLimits();
    } catch (error) {
      console.error('Failed to get subscription limits:', error);
      throw error;
    }
  };

  // Check if user has specific subscription plan
  const hasSubscriptionPlan = (planName) => {
    return user?.subscriptionPlan === planName;
  };

  // Check if user is on free plan
  const isFreePlan = () => {
    return user?.subscriptionPlan === 'Free';
  };

  // Check if user is on paid plan
  const isPaidPlan = () => {
    return user?.subscriptionPlan === 'Basic' || user?.subscriptionPlan === 'Pro';
  };

  const value = {
    // State
    user,
    loading,
    isAuthenticated,
    
    // Actions
    login,
    register,
    logout,
    updateUser,
    getSubscriptionLimits,
    
    // Utilities
    hasSubscriptionPlan,
    isFreePlan,
    isPaidPlan,
    
    // Auth service direct access (for special cases)
    authService
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};