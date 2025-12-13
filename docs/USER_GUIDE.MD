## 📖 Product Usage Guide (Panduan Penggunaan)

### 🧑‍💼 Peran: Sales Agent

#### 1. Memulai Hari (Dashboard)

- Login menggunakan email dan password.
- Cek **Papan Pengumuman** untuk info terbaru dari Admin.
- Lihat grafik performa pribadi Anda di **Dashboard**.

#### 2. Menindaklanjuti Prospek (Leads)

- Buka menu **Daftar Leads**.
- Gunakan filter **Prioritas: High** untuk fokus pada nasabah potensial.
- Klik tombol **WhatsApp (📞)** untuk menghubungi nasabah secara langsung.
- Klik tombol **Aksi** untuk memperbarui status menjadi **Contacted** atau **Follow Up**.

#### 3. Mengajukan Kredit

- Jika nasabah setuju, buka detail nasabah (ikon **Mata 👁️**).
- Klik **Form Kredit**.
- Isi data pengajuan (Jenis Kredit, Tenor, Nominal).
- Klik **Simpan**. Status lead otomatis berubah menjadi **Tertarik**.

#### 4. Memantau Status

- Buka menu **Riwayat Pengajuan**.
- Pantau apakah pengajuan Anda **Disetujui** atau **Ditolak** oleh Admin.

---

### 👮‍♂️ Peran: Administrator

#### 1. Manajemen Tim (User Management)

- Buka menu **Data Sales**.
- Tambah sales baru atau edit data sales yang ada.
- **Hapus Sales**: Hati-hati, menghapus sales akan melepas (*unassign*) semua leads mereka kembali ke kolam umum.

#### 2. Distribusi Leads

- **Import CSV**: Upload data nasabah baru via CSV. Sistem otomatis menghitung skor ML.
- **Distribusi Otomatis**: Klik tombol **Petir (⚡)** untuk membagi rata leads *Unassigned* ke semua sales aktif.
- **Manual Assign**: Pilih leads tertentu dan tugaskan ke sales spesifik.

#### 3. Broadcast WhatsApp

- Buka menu **WA Broadcast**.
- Isi **Judul** dan **Pesan Template** (gunakan `{nama}` untuk personalisasi).
- Pilih target (misal: *Semua High Priority*).
- Klik **Kirim**. Sistem akan mengirim pesan di latar belakang.

#### 4. Approval Kredit

- Buka menu **Pengajuan Kredit**.
- Review pengajuan masuk.
- Klik **Centang (✅)** untuk menyetujui (revenue tercatat otomatis).
- Klik **Silang (❌)** untuk menolak.

#### 5. Monitoring & Audit

- **Analytics**: Pantau grafik bulanan dan unduh laporan PDF.
- **Audit Log**: Cek aktivitas mencurigakan atau riwayat perubahan data sistem.

---

## 🤖 System Logic (Automation)

Sistem menjalankan pemeliharaan otomatis setiap hari:

- **Auto-Archive (01:00 AM)**  
  Leads aktif yang tidak di-update selama **2 tahun (730 hari)**  dipindahkan ke **Arsip**.

- **Auto-Hide (02:00 AM)**  
  Data di arsip yang berusia lebih dari **3 tahun (1095 hari)** disembunyikan dari tampilan (*soft delete*) demi performa, namun tetap tersimpan di database untuk kebutuhan audit.

- **Cache Invalidation**  
  Cache **Redis** otomatis dibersihkan setiap kali terjadi perubahan data (**CRUD**) untuk menjamin data selalu **real-time**.