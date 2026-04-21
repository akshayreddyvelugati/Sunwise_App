import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// To store auth state app-wide
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user data on app start
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      // Check AsyncStorage for user data
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setUserName(userData.name || 'User');
      }
    } catch (error) {
      console.error('Error checking user session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const manualLogin = async (userData) => {
    try {
      // Create a simple user object with just the necessary fields
      const userObject = {
        id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
      };
      
      setUser(userObject);
      setUserName(userObject.name);
      await AsyncStorage.setItem('user', JSON.stringify(userObject));
      console.log('Manual login successful, userName set to:', userObject.name);
      return true;
    } catch (error) {
      console.error('Error during manual login:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      setUserName(null);
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userName,
        isLoading,
        manualLogin,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}; 