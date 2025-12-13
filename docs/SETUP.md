# Local Development Setup Guide 🛠

Panduan ini menjelaskan langkah-langkah untuk menyiapkan **Bank Marketing Prediction App (Fullstack)** pada lingkungan **local development**.

---

## Prerequisites

Pastikan perangkat Anda telah memiliki:

* **Node.js** v18+
* **Python** v3.9+
* **Git**
* **Supabase Account** (Database & Authentication)
* **Redis** (Local instance atau Upstash Cloud)

### Redis per OS

* **Windows**: Memurai atau Docker
* **Mac/Linux**: `redis-server`

---

## Step 1: Database Setup (Supabase)

1. Buat project baru di **Supabase**.
2. Masuk ke **SQL Editor** dan jalankan script SQL untuk membuat tabel:

   * `public.users` (terhubung ke Auth)
   * `public.leads`
   * `public.credits`
   * `public.audit_logs`
   * `public.announcements`
   * `public.campaigns`
3. Masuk ke **Project Settings → API**, lalu salin:

   * **Project URL**
   * **anon public key**
   * **service_role secret** ⚠️ *Simpan dengan aman (digunakan Backend)*

---

## Step 2: Backend Setup

Masuk ke folder backend:

```bash
cd backend
npm install
```

Buat file `.env`:

```bash
cp .env.example .env
```

Konfigurasi `.env`:

```env
PORT=5000

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_role_key  # WAJIB Service Role (Admin Actions)
JWT_SECRET=your_supabase_jwt_secret          # Project Settings > API

# Redis Configuration
REDIS_URL=redis://127.0.0.1:6379

# ML Service URL
ML_API_URL=http://localhost:8000
```

Jalankan backend:

```bash
npm run dev
```

Backend akan berjalan di:

```
http://localhost:5000
```

---

## Step 3: Machine Learning Service Setup

Masuk ke folder ML:

```bash
cd ml
```

Buat virtual environment (opsional, disarankan):

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Jalankan ML API:

```bash
# Pastikan berada di folder yang berisi main.py
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

ML API akan berjalan di:

```
http://localhost:8000
```

---

## Step 4: Frontend Setup

Masuk ke folder frontend:

```bash
cd frontend
npm install
```

Buat file `.env`:

```bash
cp .env.example .env
```

Konfigurasi `.env`:

```env
# Backend Local
VITE_API_BASE_URL=http://localhost:5000/api

# Supabase Client (Auth)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_KEY=your_supabase_anon_key
```

Jalankan frontend:

```bash
npm run dev
```

Aplikasi akan berjalan di:

```
http://localhost:5173
```

---

## Step 5: Redis Setup (Caching)

Untuk mengaktifkan caching:

### Windows

Gunakan **Memurai (Developer Edition)** atau Docker:

```bash
docker run --name redis -p 6379:6379 -d redis
```

### Mac / Linux

```bash
brew install redis
# atau
sudo apt-get install redis-server
```

> **Catatan:** Backend tetap dapat berjalan tanpa Redis (*Safe Mode*), namun fitur caching akan nonaktif.

---

## Troubleshooting

### CORS Error di Frontend

* Pastikan `backend/server.js` mengizinkan:

  * `http://localhost:5173`
* Restart backend setelah perubahan.

### Supabase 401 / 403 Error

* Pastikan key yang digunakan benar:

  * **Frontend** → ANON KEY
  * **Backend** → SERVICE ROLE KEY

### Redis Connection Refused

* Pastikan Redis berjalan di port `6379`
* Periksa `REDIS_URL` di `.env` backend

### ML API 404

* Pastikan `ML_API_URL` **tanpa trailing slash**

  * Benar: `http://localhost:8000`
  * Salah: `http://localhost:8000/`

---

## Deployment Guide

### Frontend (Vercel)

* Root Directory: `frontend`
* Set Environment Variables (`VITE_*`)
* Pastikan `vercel.json` menangani rewrite ke `/index.html` (SPA)

### Backend (Render)

* Type: Web Service
* Root Directory: `backend`
* Environment Variables:

  * `SUPABASE_URL`
  * `SUPABASE_KEY` (Service Role)
  * `REDIS_URL`
  * `ML_API_URL`
* Start Command:

```bash
node server.js
```

### ML Service (Render)

* Type: Web Service
* Root Directory: `ml`
* Runtime: **Docker**
* Pastikan `Dockerfile` mengekspose port menggunakan `$PORT`
