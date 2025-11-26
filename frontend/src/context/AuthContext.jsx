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
        if (mounted) setLoading(false);
      }
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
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
    return data;
  };

  const register = async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, role: 'sales' } }
    });
    if (error) throw error;
    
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

  // [UPDATE] Logout yang Aman (Robust Logout)
  const logout = async () => {
    try {
      // 1. Coba logout server
      await supabase.auth.signOut();
    } catch (error) {
      console.warn("Logout server error (diabaikan):", error.message);
    } finally {
      // 2. SELALU bersihkan state lokal, meskipun server error (403/401)
      
      // Hapus item local storage manual jika ada sisa
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Bersihkan cache supabase di local storage (biasanya 'sb-<id>-auth-token')
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('sb-')) {
            localStorage.removeItem(key);
        }
      });

      // Reset state React
      setSession(null);
      setUser(null);
      
      // Redirect paksa ke login
      window.location.href = '/login';
    }
  };

  const updatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({ 
      password: newPassword 
    });
    if (error) throw error;
    return data;
  };

  const verifyOldPassword = async (email, oldPassword) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: oldPassword,
    });
    if (error) return false;
    return true;
  };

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