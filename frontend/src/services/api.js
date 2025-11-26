import axios from 'axios';
import supabase from '../config/supabase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor Request: Ambil token terbaru dari Supabase
api.interceptors.request.use(
  async (config) => {
    // Mengambil session terbaru (termasuk refresh token jika perlu)
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.access_token) {
      config.headers['Authorization'] = `Bearer ${session.access_token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor Response: Handle 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn("Sesi habis atau token tidak valid. Melakukan pembersihan sesi...");
      
      try {
        await supabase.auth.signOut();
      } catch (signOutError) {
        console.debug("Logout server dilewati (token invalid):", signOutError.message);
      } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // supaya setting theme/dark mode tidak hilang.
        Object.keys(localStorage).forEach((key) => {
            if (key.startsWith('sb-')) {
                localStorage.removeItem(key);
            }
        });

        // 3. Redirect ke login jika belum di sana
        if (window.location.pathname !== '/login') {
            window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;