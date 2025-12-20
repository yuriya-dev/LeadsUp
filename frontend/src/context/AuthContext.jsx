import React, { createContext, useContext, useEffect, useState } from 'react';
import supabase from '../config/supabase';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (mounted) {
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);
        }
      } catch (err) {
        console.error('Session error:', err);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
        setUser(session?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    // Immediately update state after successful login to speed up redirect
    setSession(data.session);
    setUser(data.user);
    return data;
  };

  const register = async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, role: 'sales' } }
    });
    if (error) throw error;
    // Optional: Sync to users table
    if (data.user) {
        supabase.from('users').insert([{ 
            id: data.user.id, 
            email: email, 
            name: name, 
            role: 'sales' 
        }]).then(); 
    }
    return data;
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  // Fungsi Update Password
  const updatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({ 
      password: newPassword 
    });
    
    if (error) throw error;
    return data;
  };

  // Fungsi Re-Authenticate (Untuk verifikasi password lama)
  const verifyOldPassword = async (email, oldPassword) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: oldPassword,
    });
    if (error) return false;
    return true;
  };

  // Fungsi untuk memaksa refresh data user (metadata) dari server
  const refreshUser = async () => {
    const { data: { session }, error } = await supabase.auth.refreshSession();
    if (!error && session) {
        setSession(session);
        setUser(session.user);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      loading, 
      login, 
      register, 
      logout,
      updatePassword,
      verifyOldPassword,
      refreshUser
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};