// RUN DI TERMINAL:
// node generate-supabase-leads.js > seed_leads.sql

// =============================================
// AUTO SQL GENERATOR UNTUK SUPABASE (POSTGRES)
// NAMA INDONESIA TIDAK DIGENERATE, DIAMBIL DARI LIST
// =============================================

const names = [
  "Budi Santoso", "Siti Aminah", "Andi Pratama", "Dewi Lestari", "Rizky Maulana",
  "Nabila Rahma", "Yoga Saputra", "Putri Maharani", "Dimas Fadillah",
  "Ayu Lestari", "Fikri Ramadhan", "Marina Sari", "Galih Prakoso",
  "Selvi Anggraini", "Bagas Hidayat", "Kanaya Putri", "Citra Kirana",
  "Eko Purnomo", "Fajar Nugraha", "Tiara Laksmi", "Rendra Novaldi",
  "Hadi Prasetyo", "Meutia Hanifah", "Riko Permana", "Silvia Oktaviani",
  // Tambah nama lain sesukamu di sini...
];

// jumlah data (ganti sesuai kebutuhan)
const TOTAL = 200; // bisa 100, 200, 500, 1000

const pekerjaanList = [
  "CEO","Manajer Pemasaran","Software Engineer","Freelancer","Dokter",
  "Guru","Desainer Grafis","Mahasiswa","Pengusaha","HR Manager",
  "Content Creator","Petani","Sopir","Akuntan"
];

const industriList = [
  "Teknologi","Retail","Kesehatan","Kreatif","Keuangan","Pendidikan",
  "Food & Beverage","Transportasi","Pemerintahan","Pertanian","Media"
];

const kotaList = [
  "Jakarta Selatan","Jakarta Barat","Bandung","Surabaya","Medan","Makassar",
  "Yogyakarta","Depok","Bekasi","Tangerang","Semarang","Bali"
];

const statusKontakList = ["not-contacted", "contacted", "follow-up"];
const prioritasList = ["low", "medium", "high"];
const genderList = ["Laki-laki", "Perempuan"];
const pernikahanList = ["Menikah", "Belum Menikah", "Duda", "Janda"];

// Helper random
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomNum = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function generate() {
  const rows = [];

  for (let i = 0; i < TOTAL; i++) {
    const nama = pick(names);
    const telepon = "08" + randomNum(1000000000, 9999999999);
    const pekerjaan = pick(pekerjaanList);
    const sektor = pick(industriList);
    const domisili = pick(kotaList);
    const umur = randomNum(20, 60);
    const gender = pick(genderList);
    const statusPernikahan = pick(pernikahanList);
    const statusKontak = pick(statusKontakList);
    const prioritas = pick(prioritasList);
    const probabilitas = randomNum(10, 95);
    const saldo = randomNum(1000000, 250000000);

    const isArchived = Math.random() < 0.3;

    const archivedAt = isArchived
      ? `NOW() - INTERVAL '${randomNum(1, 30)} days'`
      : "NULL";

    const createdAt = `NOW() - INTERVAL '${randomNum(1, 15)} days'`;

    rows.push(
      `('${nama}', '${telepon}', '${pekerjaan}', '${sektor}', '${domisili}', ${umur}, '${gender}', '${statusPernikahan}', '${statusKontak}', '${prioritas}', ${probabilitas}, ${saldo}, ${isArchived}, ${archivedAt}, ${createdAt})`
    );
  }

  return `
INSERT INTO leads (
  nama, telepon, pekerjaan, sektor_industri, domisili, umur, jenis_kelamin,
  status_pernikahan, status_kontak, prioritas, probabilitas_ml, saldo,
  is_archived, archived_at, created_at
) VALUES
${rows.join(",\n")};
  `;
}

console.log(generate());
