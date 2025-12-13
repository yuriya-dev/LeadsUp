# Software Requirements Specification (SRS)

## Predictive Lead Scoring Portal for Banking 🏦

---

## 1. Pendahuluan

### 1.1 Tujuan

Dokumen ini bertujuan untuk mendefinisikan spesifikasi kebutuhan perangkat lunak untuk **Predictive Lead Scoring Portal**. Aplikasi ini dirancang untuk membantu bank meningkatkan konversi penjualan produk **deposito berjangka (term deposit)** dengan menggunakan **Machine Learning** untuk memprediksi probabilitas ketertarikan nasabah.

### 1.2 Lingkup Masalah

Tim sales perbankan sering menghabiskan waktu menghubungi nasabah yang tidak potensial (*cold calling*). Aplikasi ini memberikan solusi dengan:

* Mengimpor data nasabah secara massal melalui file **CSV**
* Melakukan penilaian otomatis (*scoring*) terhadap setiap nasabah menggunakan algoritma **Machine Learning**
* Mengelompokkan nasabah berdasarkan prioritas (**High, Medium, Low**)
* Mendistribusikan leads secara adil kepada **Sales Agent**
* Menyediakan alat komunikasi (**WhatsApp**) dan pelaporan **real-time**

### 1.3 Definisi, Akronim, dan Singkatan

| Istilah               | Deskripsi                                                |
| --------------------- | -------------------------------------------------------- |
| Leads                 | Calon nasabah potensial                                  |
| ML (Machine Learning) | Pembelajaran mesin untuk prediksi data                   |
| Sales Agent           | Pengguna yang bertugas menghubungi leads                 |
| Admin                 | Pengguna dengan hak akses penuh untuk manajemen sistem   |
| Super Admin           | Tingkatan tertinggi admin dengan hak hapus data sensitif |
| Cron Job              | Penjadwal tugas otomatis di server                       |

---

## 2. Deskripsi Umum

### 2.1 Perspektif Produk

Aplikasi ini merupakan sistem **web fullstack** yang terdiri dari:

* **Frontend**: React.js (Vite) + Tailwind CSS
* **Backend**: Node.js (Express)
* **Database**: Supabase (PostgreSQL)
* **ML Engine**: Python FastAPI + Scikit-learn
* **Caching**: Redis (Upstash)

### 2.2 Karakteristik Pengguna

| Peran       | Deskripsi            | Hak Akses Utama                                                               |
| ----------- | -------------------- | ----------------------------------------------------------------------------- |
| Sales Agent | Staf penjualan bank  | Melihat leads milik sendiri, update status, ajukan kredit, dashboard pribadi  |
| Admin       | Manajer / Supervisor | Manajemen user, distribusi leads, broadcast WA, approval kredit, analitik tim |
| Super Admin | IT / Head of Dept    | Hak Admin + hapus user/leads permanen                                         |

---

## 3. Kebutuhan Fungsional (Functional Requirements)

### 3.1 Manajemen Autentikasi & Akun

* **FR-01**: Sistem harus memungkinkan pengguna login menggunakan email dan password
* **FR-02**: Sistem harus membedakan hak akses berdasarkan role (Sales, Admin, Super Admin)
* **FR-03**: Admin dapat membuat, mengedit, dan menonaktifkan akun Sales Agent
* **FR-04**: Super Admin dapat menghapus akun user secara permanen

### 3.2 Manajemen Leads & Prediksi ML

* **FR-05**: Admin dapat mengimpor data leads massal melalui file CSV
* **FR-06**: Sistem otomatis menghitung `probabilitas_ml` (0–100%) dan prioritas (High/Medium/Low) saat data diimpor menggunakan ML API
* **FR-07**: Admin dapat mendistribusikan leads secara manual atau otomatis (*Round Robin*)
* **FR-08**: Sales Agent hanya dapat melihat leads yang ditugaskan kepadanya (*Row Level Security logic*)
* **FR-09**: Sales Agent dapat memperbarui status kontak dan ketertarikan nasabah

### 3.3 Komunikasi & Broadcast

* **FR-10**: Sales Agent dapat menghubungi nasabah via WhatsApp langsung dari aplikasi (*Click-to-Chat*)
* **FR-11**: Admin dapat membuat kampanye Broadcast WhatsApp massal berdasarkan filter prioritas

### 3.4 Pengajuan Kredit (Conversion)

* **FR-12**: Sales Agent dapat mengajukan formulir kredit untuk nasabah yang tertarik
* **FR-13**: Admin dapat menyetujui (*Approve*) atau menolak (*Reject*) pengajuan kredit
* **FR-14**: Sistem otomatis mencatat nilai kredit sebagai **Revenue** jika disetujui

### 3.5 Pelaporan & Analitik

* **FR-15**: Sistem menampilkan Dashboard KPI real-time (Total Leads, Conversion Rate, dll)
* **FR-16**: Admin dapat melihat grafik performa tim, tren bulanan, dan distribusi profesi nasabah
* **FR-17**: Pengguna dapat mengunduh laporan dalam format **PDF** dengan filter bulan/tahun

### 3.6 Audit & Log

* **FR-18**: Sistem mencatat setiap aktivitas penting ke dalam **Audit Log**
* **FR-19**: Audit Log hanya dapat dilihat dan difilter oleh Admin

---

## 4. Kebutuhan Non-Fungsional (Non-Functional Requirements)

### 4.1 Performa

* **NFR-01**: Respon API pengambilan leads < **200ms** menggunakan Redis Cache
* **NFR-02**: Proses prediksi ML untuk 1000 data CSV selesai < **30 detik** (asynchronous)

### 4.2 Keamanan

* **NFR-03**: Komunikasi data terenkripsi menggunakan HTTPS/TLS
* **NFR-04**: Password tidak disimpan dalam teks biasa (hash Supabase Auth)
* **NFR-05**: Token JWT divalidasi pada setiap request API yang dilindungi

### 4.3 Ketersediaan & Pemeliharaan

* **NFR-06**: Automated Cron Job untuk arsip data (90 hari inaktif) dan penyembunyian data lama (3 tahun)
* **NFR-07**: Backend mendukung Health Check untuk zero-downtime deployment

### 4.4 Antarmuka Pengguna (UI/UX)

* **NFR-08**: Aplikasi responsif (Desktop & Mobile)
* **NFR-09**: Aplikasi mendukung **Dark Mode**

---

## 5. Arsitektur Data & Model

### 5.1 Model Machine Learning

* **Algoritma**: Random Forest Classifier
* **Input Features**: Umur, Pekerjaan, Status Pernikahan, Pendidikan, Riwayat Kredit, Saldo, Indikator Ekonomi
* **Output**: Probabilitas (Float 0.0 – 1.0)

### 5.2 Skema Database (Ringkasan)

* `users`
* `leads`
* `credits`
* `audit_logs`
* `campaigns`
* `announcements`

---

## 6. Batasan (Constraints)

* Aplikasi bergantung pada layanan pihak ketiga (Supabase, Render, Vercel)
* Integrasi WhatsApp masih berupa simulasi backend service
* Redis Cache bersifat **volatile**, namun data utama aman di PostgreSQL

---

## 7. Lampiran

* **API Documentation**: `docs/API_REFERENCE.md`
* **Data Flow Diagram**: `docs/DATA_FLOW.md`
* **Installation Guide**: `README.md`
