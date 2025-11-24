import { createClient } from '@supabase/supabase-js';

// Mengambil konfigurasi dari file .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

// Validasi agar error lebih jelas jika lupa setting .env
if (!supabaseUrl || !supabaseKey) {
    console.error('Error: Supabase URL atau Key belum diset di file frontend/.env');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;