# 📚 API Reference

### Base URL

- **Production**: `https://a25-cs075-predictive-lead-scoring-portal.onrender.com/api`
- **Development**: `http://localhost:5000/api`

---

## 🔐 Authentication

### POST `/api/auth/login`

Login dengan email dan password untuk mendapatkan **JWT token**.

**Request**
```json
{
  "email": "sales@bank.com",
  "password": "securepassword123"
}
```

**Response**
```json
{
  "user": {
    "id": "uuid-string",
    "aud": "authenticated",
    "role": "authenticated",
    "email": "sales@bank.com",
    "user_metadata": {
      "role": "sales",
      "full_name": "Sales Agent"
    }
  },
  "session": {
    "access_token": "eyJhbGciOiJ...",
    "token_type": "bearer",
    "expires_in": 3600,
    "refresh_token": "..."
  }
}
```

---

### POST `/api/auth/register`

Registrasi user baru (**Sales Agent**).

**Request**
```json
{
  "email": "newagent@bank.com",
  "password": "securepassword123",
  "name": "New Agent"
}
```

**Response**
```json
{
  "message": "User berhasil dibuat",
  "user": {
    "id": "uuid-string",
    "email": "newagent@bank.com",
    "user_metadata": {
      "full_name": "New Agent",
      "role": "sales"
    }
  }
}
```

---

## 📇 Leads Management

### GET `/api/leads`

Mengambil seluruh lead aktif.
- **Sales**: hanya lead miliknya
- **Admin**: semua lead

**Response**
```json
[
  {
    "id": "uuid-string",
    "nama": "Budi Santoso",
    "telepon": "08123456789",
    "pekerjaan": "entrepreneur",
    "prioritas": "high",
    "probabilitas_ml": 85,
    "status_kontak": "not-contacted",
    "sales_name": "Sales Agent 1"
  }
]
```

---

### GET `/api/leads/:id`

Mengambil detail satu lead.

**Response**
```json
{
  "id": "uuid-string",
  "nama": "Budi Santoso",
  "telepon": "08123456789",
  "pekerjaan": "entrepreneur",
  "prioritas": "high",
  "probabilitas_ml": 85,
  "status_kontak": "not-contacted",
  "domisili": "Jakarta",
  "saldo": 5000000
}
```

---

### POST `/api/leads/import`

Import leads secara massal (CSV) dengan **ML Scoring otomatis**.

**Request**
```json
{
  "leads": [
    {
      "nama": "Siti Aminah",
      "telepon": "08198765432",
      "umur": 30,
      "pekerjaan": "technician",
      "status_pernikahan": "single",
      "domisili": "Jakarta",
      "saldo": 5000000
    }
  ]
}
```

**Response**
```json
{
  "message": "Berhasil mengimport 1 leads dengan ML scoring.",
  "count": 1
}
```

---

### POST `/api/leads/assign` _(Admin Only)_

Assign lead ke sales tertentu.

**Request**
```json
{
  "leadIds": ["uuid-1", "uuid-2"],
  "salesId": "uuid-sales-agent"
}
```

---

### POST `/api/leads/auto-distribute` _(Admin Only)_

Distribusi otomatis lead *Unassigned* dengan **Round Robin**.

---

### PATCH `/api/leads/:id`

Update data lead.

---

### PATCH `/api/leads/:id/archive`

Arsipkan lead.

---

### GET `/api/leads/archived`

Ambil seluruh lead terarsip.

---

### DELETE `/api/leads/:id`

Hapus lead secara permanen.

---

## 💳 Credit Applications

### GET `/api/credits`

Riwayat pengajuan kredit.

---

### POST `/api/credits`

Ajukan kredit baru.

---

### PATCH `/api/credits/:id/status` _(Admin Only)_

Setujui atau tolak pengajuan kredit.

Status:
- `approved`
- `rejected`

---

## 👥 User Management _(Admin Only)_

- `GET /api/users`
- `POST /api/users`
- `PATCH /api/users/:id`
- `DELETE /api/users/:id`

---

## 📊 Analytics & Reports _(Admin Only)_

- `GET /api/admin/stats`
- `GET /api/admin/performance`
- `GET /api/admin/audit-logs`
- `DELETE /api/admin/audit-logs`

---

## 📢 Announcements & Broadcast

- `GET /api/announcements`
- `POST /api/admin/announcements`
- `PATCH /api/admin/announcements/:id`
- `DELETE /api/admin/announcements/:id`
- `POST /api/admin/broadcast`

---

## 🤖 Machine Learning API

**Base URL**: `ML_API_URL`

### POST `/predict`

Prediksi kemungkinan deposit nasabah.

---

### GET `/health`

Health check ML API.

---

### GET `/features`

Daftar fitur yang dibutuhkan model.

---

## ❌ Error Handling

**Format Standar**
```json
{
  "message": "Deskripsi error yang user-friendly"
}
```

**HTTP Status Code Umum**

- `200` – Success
- `201` – Created
- `400` – Bad Request
- `401` – Unauthorized
- `403` – Forbidden
- `404` – Not Found
- `500` – Internal Server Error

