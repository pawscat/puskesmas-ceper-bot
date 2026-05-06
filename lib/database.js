/**
 * LIB/DATABASE.JS - Operasi CRUD Database JSON
 * Mengelola baca/tulis file JSON dengan caching. Auto-create jika belum ada.
 */
const fs = require('fs');
const path = require('path');
const config = require('../setting');

const cache = {};
const CACHE_TTL = 30000;

const DEFAULT_STRUCTURES = {
  'users.json': [],
  'patients.json': [],
  'doctors.json': [
    // Data dokter belum tersedia secara publik.
    // Admin bisa tambah via: #adddokter nama|poli|hari|jam_mulai|jam_selesai
    { id: 'DOK001', nama: 'Dokter Umum 1', poli: 'Umum', hari: ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'], jam_mulai: '08:00', jam_selesai: '13:00', status: 'tersedia' },
    { id: 'DOK002', nama: 'Dokter Gigi 1', poli: 'Gigi', hari: ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'], jam_mulai: '08:00', jam_selesai: '13:00', status: 'tersedia' },
    { id: 'DOK003', nama: 'Bidan 1', poli: 'KIA-KB', hari: ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'], jam_mulai: '08:00', jam_selesai: '13:00', status: 'tersedia' }
  ],
  'schedules.json': [],
  'queues.json': [],
  'registrations.json': [],
  'medicines.json': [
    { id: 'OBT001', nama: 'Paracetamol', kegunaan: 'Meredakan demam dan nyeri ringan hingga sedang (sakit kepala, sakit gigi, nyeri otot)', cara_minum: 'Dewasa: 1-2 tablet (500mg) setiap 4-6 jam. Maksimal 8 tablet per hari. Diminum sesudah makan.', efek_samping: 'Jarang terjadi jika dosis tepat. Kemungkinan: mual, ruam kulit, reaksi alergi.', peringatan: 'Jangan melebihi dosis yang dianjurkan. Hindari alkohol. Hati-hati pada gangguan hati.' },
    { id: 'OBT002', nama: 'Amoxicillin', kegunaan: 'Antibiotik untuk mengobati infeksi bakteri pada saluran pernapasan, saluran kemih, kulit, dan telinga', cara_minum: 'Dewasa: 500mg setiap 8 jam atau sesuai resep dokter. Habiskan seluruh antibiotik.', efek_samping: 'Mual, diare, ruam kulit, reaksi alergi. Hubungi dokter jika terjadi reaksi berat.', peringatan: 'HARUS dengan resep dokter. Jangan digunakan jika alergi penisilin. Habiskan seluruh dosis.' },
    { id: 'OBT003', nama: 'Oralit (ORS)', kegunaan: 'Mengganti cairan dan elektrolit tubuh yang hilang akibat diare dan muntah', cara_minum: 'Larutkan 1 bungkus dalam 200ml air matang. Minum sedikit-sedikit setelah setiap BAB cair.', efek_samping: 'Sangat jarang. Kemungkinan mual jika diminum terlalu cepat.', peringatan: 'Gunakan air matang. Buang larutan yang sudah lebih dari 24 jam. Segera ke faskes jika diare tidak membaik.' }
  ],
  'lab_results.json': [],
  'complaints.json': [],
  'faq.json': [
    { id: 'FAQ001', pertanyaan: 'Bagaimana cara mendaftar berobat di Puskesmas Ceper?', jawaban: 'Anda bisa mendaftar melalui bot ini (menu Pendaftaran Online) atau datang langsung ke loket pendaftaran Puskesmas Ceper, Jl. Ceper - Besole, Sendono.\n\nSyarat:\n- KTP asli\n- Kartu BPJS Kesehatan (jika ada)\n- Kartu Berobat / Rekam Medis (jika sudah punya)\n- Buku KIA (untuk ibu hamil/anak)', keywords: ['daftar', 'mendaftar', 'berobat', 'registrasi', 'pendaftaran', 'syarat'] },
    { id: 'FAQ002', pertanyaan: 'Jam berapa Puskesmas Ceper buka?', jawaban: 'Jam operasional Puskesmas Ceper:\n- Senin - Kamis: 08:00 - 13:00 WIB\n- Jumat: 08:00 - 10:00 WIB\n- Sabtu: 08:00 - 13:00 WIB\n- Minggu & Hari Libur: TUTUP\n\nAlamat: Jl. Ceper - Besole, Sendono, Kab. Klaten\nTelepon: (0272) 551502', keywords: ['jam', 'buka', 'operasional', 'tutup', 'jadwal buka', 'jam buka'] },
    { id: 'FAQ003', pertanyaan: 'Bagaimana cara daftar BPJS?', jawaban: 'Untuk mendaftar BPJS Kesehatan:\n1. Siapkan KTP, KK, dan pas foto\n2. Datang ke kantor BPJS Kesehatan Klaten atau daftar online di aplikasi Mobile JKN\n3. Pilih Puskesmas Ceper sebagai faskes tingkat 1\n4. Bayar iuran pertama\n5. Kartu BPJS bisa digunakan setelah 14 hari\n\nPastikan faskes terdaftar Anda adalah Puskesmas Ceper agar bisa berobat gratis di sini.', keywords: ['bpjs', 'jkn', 'asuransi', 'jaminan kesehatan', 'daftar bpjs'] },
    { id: 'FAQ004', pertanyaan: 'Apa saja syarat berobat dengan BPJS di Puskesmas Ceper?', jawaban: 'Syarat berobat menggunakan BPJS:\n1. Kartu BPJS aktif (fisik atau digital via Mobile JKN)\n2. KTP / KK asli\n3. Puskesmas Ceper harus terdaftar sebagai FKTP Anda\n4. Iuran BPJS tidak menunggak\n5. Buku KIA (untuk ibu hamil/anak)\n\nAlur: Pendaftaran > Verifikasi P-Care > Pemeriksaan > Obat gratis > Rujukan (jika perlu)', keywords: ['syarat', 'bpjs', 'berobat', 'kartu', 'gratis', 'persyaratan'] },
    { id: 'FAQ005', pertanyaan: 'Apa saja layanan di Puskesmas Ceper?', jawaban: 'Layanan Puskesmas Ceper:\n1. Pemeriksaan Umum (Poli Umum)\n2. Kesehatan Gigi dan Mulut\n3. KIA - KB\n4. Pelayanan Gizi\n5. Gawat Darurat\n6. Farmasi/Apotek\n7. Laboratorium\n8. Fisioterapi\n9. Sanitasi\n10. Tindakan Medis Dasar\n11. Surat Keterangan Sehat\n12. Rujukan BPJS ke RS', keywords: ['layanan', 'poli', 'fasilitas', 'apa saja', 'pelayanan'] },
    { id: 'FAQ006', pertanyaan: 'Bagaimana cara mengecek antrian?', jawaban: 'Cek status antrian melalui bot ini dengan mengetik "cek antrian" atau pilih menu nomor 5. Masukkan nomor antrian Anda untuk melihat posisi dan estimasi waktu pelayanan.', keywords: ['antrian', 'cek antrian', 'nomor antrian', 'status antrian', 'giliran'] },
    { id: 'FAQ007', pertanyaan: 'Bagaimana cara mendapat rujukan ke rumah sakit?', jawaban: 'Alur rujukan BPJS dari Puskesmas Ceper:\n1. Berobat ke poli sesuai keluhan\n2. Dokter memeriksa dan menilai perlu rujukan spesialis\n3. Dokter membuat surat rujukan via P-Care\n4. Anda bisa ke RS rujukan: RS PKU Delanggu, RSUP Soeradji Tirtonegoro, RSI Klaten, atau RSJD Soedjarwadi\n\nDalam kondisi DARURAT, bisa langsung ke IGD RS tanpa rujukan.', keywords: ['rujukan', 'rumah sakit', 'rs', 'spesialis', 'rawat inap'] },
    { id: 'FAQ008', pertanyaan: 'Dimana alamat Puskesmas Ceper?', jawaban: 'Puskesmas Ceper\nAlamat: Jl. Ceper - Besole, Sendono, Ceper, Kabupaten Klaten, Jawa Tengah 57465\nTelepon: (0272) 551502\nEmail: puskesmas.ceper@klaten.go.id\n\nWilayah kerja meliputi 18 desa di Kecamatan Ceper.', keywords: ['alamat', 'lokasi', 'dimana', 'telepon', 'kontak', 'maps'] }
  ],
  'services.json': [
    { id: 'LYN001', nama: 'Pemeriksaan Umum (Poli Umum)', deskripsi: 'Pelayanan kesehatan umum meliputi pemeriksaan, diagnosis, dan pengobatan penyakit umum untuk pasien dewasa.', persyaratan: 'KTP, Kartu BPJS (jika ada), Kartu Berobat/RM', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN002', nama: 'Kesehatan Gigi dan Mulut (Poli Gigi)', deskripsi: 'Pelayanan kesehatan gigi dan mulut meliputi pemeriksaan, penambalan, pencabutan gigi, dan pembersihan karang gigi.', persyaratan: 'KTP, Kartu BPJS (jika ada), Kartu Berobat/RM', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN003', nama: 'KIA - KB (Kesehatan Ibu dan Anak)', deskripsi: 'Pelayanan kesehatan ibu hamil (ANC), ibu menyusui, anak balita, imunisasi, tumbuh kembang anak, dan keluarga berencana (KB).', persyaratan: 'KTP, Kartu BPJS, Buku KIA', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN004', nama: 'Pelayanan Gizi', deskripsi: 'Konsultasi gizi, penanganan masalah gizi pada balita, ibu hamil, dan lansia. Pemantauan status gizi masyarakat.', persyaratan: 'KTP, Kartu BPJS (jika ada), Buku KIA (untuk balita)', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN005', nama: 'Gawat Darurat', deskripsi: 'Pelayanan penanganan kasus gawat darurat dan tindakan medis dasar (jahit luka, lepas jahitan, ganti balutan, pemeriksaan tensi).', persyaratan: 'Identitas diri (KTP/KK), tidak perlu BPJS untuk kondisi darurat', jam: 'Sesuai jam operasional puskesmas' },
    { id: 'LYN006', nama: 'Kefarmasian (Farmasi/Apotek)', deskripsi: 'Pelayanan penyediaan dan penyerahan obat sesuai resep dokter, serta konsultasi penggunaan obat.', persyaratan: 'Resep dokter dari poli', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN007', nama: 'Laboratorium', deskripsi: 'Pemeriksaan laboratorium sederhana meliputi tes golongan darah, asam urat, kolesterol, gula darah, dan pemeriksaan lainnya.', persyaratan: 'Surat pengantar/rujukan dokter, KTP, Kartu BPJS (jika ada)', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN008', nama: 'Fisioterapi', deskripsi: 'Pelayanan rehabilitasi fisik untuk pemulihan fungsi gerak tubuh akibat cedera, stroke, atau kondisi medis lainnya.', persyaratan: 'Surat rujukan dokter, KTP, Kartu BPJS (jika ada)', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN009', nama: 'Sanitasi', deskripsi: 'Pelayanan kesehatan lingkungan meliputi inspeksi sanitasi, pengawasan air bersih, dan penyuluhan kesehatan lingkungan.', persyaratan: 'KTP', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN010', nama: 'Tindakan Medis Dasar', deskripsi: 'Pelayanan tindakan medis sederhana: jahit luka, lepas jahitan, ganti balutan/perban, pemeriksaan tekanan darah.', persyaratan: 'KTP, Kartu BPJS (jika ada)', jam: 'Sesuai jam operasional puskesmas' },
    { id: 'LYN011', nama: 'Surat Keterangan Sehat', deskripsi: 'Pembuatan surat keterangan sehat untuk keperluan kerja, sekolah, SIM, atau keperluan lainnya.', persyaratan: 'KTP, Pas foto (jika diperlukan)', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' },
    { id: 'LYN012', nama: 'Rujukan BPJS', deskripsi: 'Pembuatan surat rujukan ke Fasilitas Kesehatan Rujukan Tingkat Lanjutan (FKRTL/Rumah Sakit) bagi pasien BPJS yang memerlukan penanganan spesialis.', persyaratan: 'KTP, Kartu BPJS aktif, hasil pemeriksaan dari dokter puskesmas', jam: 'Senin-Kamis 08:00-13:00, Jumat 08:00-10:00, Sabtu 08:00-13:00' }
  ],
  'admin_logs.json': [],
  'settings_runtime.json': { broadcast_count_today: 0, broadcast_last_date: '', queue_reset_date: '' }
};

function getDBPath(filename) {
  return path.join(config.DATABASE_PATH, filename);
}

async function initDatabase() {
  try {
    if (!fs.existsSync(config.DATABASE_PATH)) fs.mkdirSync(config.DATABASE_PATH, { recursive: true });
    if (!fs.existsSync('./backup')) fs.mkdirSync('./backup', { recursive: true });
    for (const [filename, defaultData] of Object.entries(DEFAULT_STRUCTURES)) {
      const filePath = getDBPath(filename);
      if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
        console.log(`[DB] Created: ${filename}`);
      }
    }
    console.log('[DB] Database initialized successfully');
  } catch (err) { console.error('[DB] Error initializing database:', err.message); }
}

async function readDB(filename) {
  try {
    if (cache[filename] && Date.now() - cache[filename].timestamp < CACHE_TTL) return cache[filename].data;
    const filePath = getDBPath(filename);
    if (!fs.existsSync(filePath)) {
      const defaultData = DEFAULT_STRUCTURES[filename] || [];
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
      return defaultData;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);
    cache[filename] = { data, timestamp: Date.now() };
    return data;
  } catch (err) {
    console.error(`[DB] Error reading ${filename}:`, err.message);
    return DEFAULT_STRUCTURES[filename] || [];
  }
}

async function writeDB(filename, data) {
  try {
    const filePath = getDBPath(filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    cache[filename] = { data, timestamp: Date.now() };
    return true;
  } catch (err) { console.error(`[DB] Error writing ${filename}:`, err.message); return false; }
}

function invalidateCache(filename) { delete cache[filename]; }
function clearCache() { Object.keys(cache).forEach(key => delete cache[key]); }

async function backupDB() {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join('./backup', `backup-${timestamp}`);
    fs.mkdirSync(backupDir, { recursive: true });
    for (const filename of Object.keys(DEFAULT_STRUCTURES)) {
      const src = getDBPath(filename);
      const dest = path.join(backupDir, filename);
      if (fs.existsSync(src)) fs.copyFileSync(src, dest);
    }
    console.log(`[DB] Backup created: ${backupDir}`);
    return backupDir;
  } catch (err) { console.error('[DB] Error creating backup:', err.message); return null; }
}

module.exports = { initDatabase, readDB, writeDB, invalidateCache, clearCache, backupDB };
