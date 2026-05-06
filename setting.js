/**
 * ============================================================
 * SETTING.JS - Konfigurasi Bot WhatsApp Puskesmas
 * ============================================================
 * Semua pengaturan bot terpusat di file ini.
 * Edit sesuai kebutuhan puskesmas Anda.
 * ============================================================
 */

module.exports = {

  // ===================== INFO BOT =====================
  BOT_NAME: 'Bot Puskesmas Ceper',
  BOT_VERSION: '1.0.0',

  // ===================== PAIRING & LOGIN =====================
  // true = pakai pairing code (rekomendasi), false = pakai QR code
  PAIRING_MODE: true,
  // Nama/prefix custom yang tampil di terminal saat pairing
  PAIRING_CODE_CUSTOM_PREFIX: 'BOTP-AKOY',
  // Display name untuk tampilan terminal
  PAIRING_CODE_DISPLAY_NAME: 'BOTP-AKOY',
  // Nomor WhatsApp bot (format: 6281234567890). Kosongkan '' jika ingin input via terminal
  BOT_PAIRING_NUMBER: '',
  // Folder penyimpanan session Baileys
  SESSION_FOLDER: './session',

  // ===================== ADMIN & OWNER =====================
  // Nomor owner utama (tidak bisa dihapus)
  OWNER_NUMBER: '6281234567890',
  // Nomor admin tambahan (bisa ditambah/hapus via command)
  ADMIN_NUMBERS: [
    '6281234567891',
    '6281234567892'
  ],

  // ===================== COMMAND =====================
  // Prefix untuk command admin
  COMMAND_PREFIX: '#',
  // Cooldown antar command per user (ms)
  COMMAND_COOLDOWN_MS: 3000,
  // Panjang pesan maksimum dari user
  MAX_MESSAGE_LENGTH: 1000,
  // Command yang hanya bisa diakses admin
  ADMIN_ONLY_COMMANDS: [
    'admin', 'stats', 'backup', 'broadcast',
    'listuser', 'addadmin', 'deladmin', 'listadmin',
    'adddokter', 'editdokter', 'hapusdokter', 'listdokter',
    'addlayanan', 'editlayanan', 'hapuslayanan', 'listlayanan',
    'addobat', 'editobat', 'hapusobat', 'listobat',
    'addhasil', 'edithasil', 'hapushasil', 'listhasil',
    'addfaq', 'editfaq', 'hapusfaq', 'listfaq',
    'panggil', 'layani', 'selesai', 'batal',
    'listantrian', 'resetantrian',
    'listpengaduan', 'detailpengaduan', 'responpengaduan', 'selesaipengaduan'
  ],

  // ===================== INFO PUSKESMAS =====================
  PUSKESMAS_NAME: 'Puskesmas Ceper',
  PUSKESMAS_ADDRESS: 'Jl. Ceper - Besole, Sendono, Ceper, Kabupaten Klaten, Jawa Tengah 57465',
  PUSKESMAS_PHONE: '(0272) 551502',
  PUSKESMAS_EMAIL: 'puskesmas.ceper@klaten.go.id',
  GOOGLE_MAPS_LINK: 'https://maps.google.com/maps?q=Puskesmas+Ceper+Klaten',
  JAM_OPERASIONAL: {
    'Senin - Kamis': '08:00 - 13:00 WIB',
    'Jumat': '08:00 - 10:00 WIB',
    'Sabtu': '08:00 - 13:00 WIB',
    'Minggu & Libur': 'TUTUP'
  },

  // ===================== DARURAT (Wilayah Klaten) =====================
  EMERGENCY_CONTACT: {
    puskesmas: '(0272) 551502',
    psc_119: 'PSC 119 Matur Dokter',
    ambulans: '118 / 119',
    polsek_ceper: '(0272) 554582',
    pmi_klaten: '(0272) 321306',
    damkar_klaten: '(0272) 324113 / WA: 0859-6000-0113',
    polisi: '110',
    rs_pku_delanggu: 'RS PKU Muhammadiyah Delanggu - (0272) 551051',
    rsup_klaten: 'RSUP Dr. Soeradji Tirtonegoro - (0272) 321020',
    rsi_klaten: 'RSI Klaten - (0272) 322252',
    rsjd_klaten: 'RSJD Dr. RM. Soedjarwadi - (0272) 321435'
  },

  // ===================== DATABASE =====================
  DATABASE_PATH: './database',
  BACKUP_DATABASE_INTERVAL_MINUTES: 60,

  // ===================== ANTRIAN =====================
  MAX_DAILY_REGISTRATION: 100,
  QUEUE_START_NUMBER: 1,
  // Estimasi waktu pelayanan per pasien (menit)
  ESTIMATED_SERVICE_TIME_MINUTES: 15,
  // Kirim notifikasi jika antrian tinggal segini
  NOTIFICATION_QUEUE_THRESHOLD: 3,

  // ===================== PESAN & BAHASA =====================
  LANGUAGE_DEFAULT: 'id',
  ENABLE_JAWA_LANGUAGE: true,
  ENABLE_AI_FAQ_MODE: true,

  // ===================== AUTO FITUR =====================
  AUTO_READ_MESSAGE: true,
  AUTO_TYPING: true,

  // ===================== BROADCAST =====================
  BROADCAST_DELAY_MS: 2000,
  BROADCAST_LIMIT_PER_DAY: 5,

  // ===================== SESSION =====================
  // Timeout session user (ms) - default 10 menit
  SESSION_TIMEOUT_MS: 10 * 60 * 1000,
  // Interval pembersihan session expired (ms) - default 5 menit
  SESSION_CLEANUP_INTERVAL_MS: 5 * 60 * 1000,

  // ===================== POLI / LAYANAN TERSEDIA =====================
  // Sesuai layanan UKP Puskesmas Ceper
  AVAILABLE_POLI: [
    'Umum',
    'Gigi',
    'KIA-KB',
    'Gizi',
    'Gawat Darurat',
    'Farmasi',
    'Laboratorium',
    'Fisioterapi',
    'Sanitasi'
  ],

  // ===================== HARI =====================
  DAYS: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],

  // ===================== TODO FITUR MENDATANG =====================
  // 1.  Reminder kontrol pasien
  // 2.  Reminder imunisasi
  // 3.  Reminder minum obat
  // 4.  Integrasi rekam medis internal
  // 5.  Integrasi BPJS
  // 6.  Export laporan ke Excel
  // 7.  Panel web admin
  // 8.  Role admin berbeda (owner, admin pendaftaran, admin farmasi, admin lab)
  // 9.  Template pesan otomatis
  // 10. Penjadwalan dokter berulang
  // 11. Penutupan pendaftaran otomatis jika kuota penuh
  // 12. Sistem libur nasional
  // 13. Survey kepuasan pasien
  // 14. Laporan statistik bulanan
  // 15. Arsip data lama
  // 16. Multi cabang puskesmas
  // 17. Integrasi Google Maps
  // 18. Kirim file PDF hasil pemeriksaan
  // 19. Notifikasi antrian mendekat
  // 20. Sistem login admin
};
