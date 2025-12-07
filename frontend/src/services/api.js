import axios from 'axios';
import supabase from '../config/supabase';

// Ganti URL ini sesuai dengan URL server backend Anda
const API_BASE_URL = 'https://a25-cs075-predictive-lead-scoring-portal.onrender.com/api';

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
      console.warn("Token tidak valid atau kadaluarsa.");
      
      // Logout via Supabase akan memicu AuthContext untuk update state user jadi null,
      // yang kemudian akan memicu App.jsx untuk redirect ke /login.
      await supabase.auth.signOut();
    }
    return Promise.reject(error);
  }
);

export default api;