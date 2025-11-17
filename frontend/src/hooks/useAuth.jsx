// src/hooks/useAuth.jsx (Versi Mock/Dummy)
import React, { useState, createContext, useContext } from 'react';

// 1. Buat Context
const AuthContext = createContext();

// 2. Buat Provider
export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null); // Data user dummy

  // Fungsi dummy untuk login
  const login = (email) => {
    setUser({ email: email, name: 'Sales User' });
    setIsAuthenticated(true);
  };

  // Fungsi dummy untuk logout
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    isAuthenticated,
    user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 3. Buat Hook kustom
export const useAuth = () => {
  return useContext(AuthContext);
};