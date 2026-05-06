# 🏥 Bot WhatsApp Puskesmas Ceper

Bot WhatsApp untuk layanan informasi dan administrasi **Puskesmas Ceper**, Kecamatan Ceper, Kabupaten Klaten, Jawa Tengah. Dibangun dengan **Node.js** dan **Baileys**.

> ⚠️ **Disclaimer:** Bot ini menggunakan Baileys (library tidak resmi). Ada risiko akun WhatsApp di-ban. Gunakan nomor khusus bot.

---

## 📋 Daftar Isi

- [Fitur](#-fitur)
- [Info Puskesmas Ceper](#-info-puskesmas-ceper)
- [Struktur Folder](#-struktur-folder)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Menjalankan Bot](#-menjalankan-bot)
- [Menu Pasien](#-menu-pasien)
- [Command Admin](#-command-admin)
- [Database JSON](#-database-json)
- [Keamanan](#-keamanan)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Fitur

### Fitur Pasien
| No | Fitur | Deskripsi |
|----|-------|-----------|
| 1 | 📋 Informasi Layanan | 12 layanan UKP Puskesmas Ceper |
| 2 | 🕒 Jadwal Dokter | Jadwal hari ini, filter per poli |
| 3 | 📝 Pendaftaran Online | Multi-step dengan validasi NIK, nomor antrian otomatis |
| 4 | 💊 Informasi Obat | Cari obat, kegunaan, cara minum, efek samping |
| 5 | 📊 Cek Antrian | Posisi antrian, estimasi waktu, notifikasi panggilan |
| 6 | 🧪 Hasil Pemeriksaan | Verifikasi NIK + tanggal lahir |
| 7 | 🚑 Layanan Darurat | Nomor darurat Klaten, RS rujukan, pertolongan pertama |
| 8 | ❓ FAQ | 8 FAQ spesifik Puskesmas Ceper + auto-reply keyword |
| 9 | 📍 Lokasi & Kontak | Alamat, maps, telepon, email |
| 10 | 💬 Pengaduan & Saran | Kritik/saran/keluhan dengan rating |

### Fitur Admin
- 📊 Statistik bot & 💾 Backup database
- 📢 Broadcast ke semua user
- CRUD: Dokter, Layanan, Obat, Hasil Lab, FAQ
- Manajemen antrian (panggil, layani, selesai, reset)
- Kelola pengaduan (respon, selesai)
- Kelola admin (tambah/hapus)

### Fitur Sistem
- 🔐 Login via **Pairing Code** (bukan QR)
- 🔄 Auto-reconnect & 🛡️ Anti-spam
- 🌐 Multi bahasa (Indonesia & Jawa)
- 📁 Session persistent

---

## 🏥 Info Puskesmas Ceper

| Field | Data |
|-------|------|
| **Nama** | Puskesmas Ceper |
| **Alamat** | Jl. Ceper - Besole, Sendono, Ceper, Kab. Klaten, Jawa Tengah 57465 |
| **Telepon** | (0272) 551502 |
| **Email** | puskesmas.ceper@klaten.go.id |
| **Google Maps** | [Buka Maps](https://maps.google.com/maps?q=Puskesmas+Ceper+Klaten) |

### Jam Operasional
| Hari | Jam |
|------|-----|
| Senin - Kamis | 08:00 - 13:00 WIB |
| Jumat | 08:00 - 10:00 WIB |
| Sabtu | 08:00 - 13:00 WIB |
| Minggu & Libur | TUTUP |

### Layanan (12 Unit)
1. Pemeriksaan Umum (Poli Umum)
2. Kesehatan Gigi dan Mulut (Poli Gigi)
3. KIA - KB (Kesehatan Ibu dan Anak)
4. Pelayanan Gizi
5. Gawat Darurat
6. Kefarmasian (Farmasi/Apotek)
7. Laboratorium
8. Fisioterapi
9. Sanitasi
10. Tindakan Medis Dasar
11. Surat Keterangan Sehat
12. Rujukan BPJS

### Kontak Darurat Wilayah Klaten
| Layanan | Nomor |
|---------|-------|
| Puskesmas Ceper | (0272) 551502 |
| PSC 119 Matur Dokter | 119 |
| Polsek Ceper | (0272) 554582 |
| PMI Klaten | (0272) 321306 |
| Damkar Klaten | (0272) 324113 / WA: 0859-6000-0113 |

### RS Rujukan Terdekat
| Rumah Sakit | Telepon |
|-------------|---------|
| RS PKU Muhammadiyah Delanggu | (0272) 551051 |
| RSUP Dr. Soeradji Tirtonegoro | (0272) 321020 |
| RSI Klaten | (0272) 322252 |
| RSJD Dr. RM. Soedjarwadi | (0272) 321435 |

### Wilayah Kerja (18 Desa)
Ceper, Cetan, Dlimas, Jambu Kidul, Jambu Kulon, Jombor, Kajen, Klepu, Kujon, Kuncen, Kurung, Meger, Mlese, Ngawonggo, Pasungan, Pokak, Srebegan, Tegalrejo

---

## 📁 Struktur Folder

```
bot-puskesmas/
├── bot.js              # Entry point utama
├── setting.js          # Semua konfigurasi
├── package.json        # Dependencies
├── README.md           # Dokumentasi
├── database/           # File JSON (auto-created)
├── lib/                # Library helper (8 file)
│   ├── database.js     # CRUD JSON + caching
│   ├── session.js      # Session multi-step
│   ├── language.js     # Multi bahasa
│   ├── validator.js    # Validasi input
│   ├── formatter.js    # Format pesan
│   ├── queue.js        # Manajemen antrian
│   ├── antispam.js     # Anti-spam
│   └── utils.js        # Utility
├── handlers/           # Handler pesan (13 file)
│   ├── index.js        # Router utama
│   ├── menuHandler.js  # Menu utama
│   ├── layananHandler.js
│   ├── dokterHandler.js
│   ├── registrasiHandler.js  # Multi-step
│   ├── antrianHandler.js
│   ├── obatHandler.js
│   ├── hasilHandler.js       # Multi-step
│   ├── daruratHandler.js
│   ├── faqHandler.js
│   ├── lokasiHandler.js
│   ├── pengaduanHandler.js   # Multi-step
│   └── adminHandler.js
├── session/            # Session Baileys (auto)
└── backup/             # Backup database
```

---

## 📥 Instalasi

**Prasyarat:** Node.js v17+, Nomor WhatsApp khusus bot

```bash
# 1. Clone project
git clone https://github.com/pawscat/puskesmas-ceper-bot

# 1. Masuk ke folder project
cd puskesmas-ceper-bot

# 2. Install dependencies
npm install

# 3. Edit setting.js (ganti OWNER_NUMBER dll)

# 4. Jalankan
node bot.js
```

---

## ⚙️ Konfigurasi

Semua pengaturan di **`setting.js`**. Yang **WAJIB** diubah:

```javascript
OWNER_NUMBER: '6281234567890',       // Ganti nomor owner
ADMIN_NUMBERS: ['6281234567891'],    // Ganti nomor admin
BOT_PAIRING_NUMBER: '',              // Isi nomor bot atau kosongkan (input terminal)
```

### Pengaturan Lainnya

| Setting | Default | Keterangan |
|---------|---------|------------|
| `PAIRING_MODE` | `true` | true=pairing code, false=QR |
| `COMMAND_PREFIX` | `#` | Prefix command admin |
| `COMMAND_COOLDOWN_MS` | `3000` | Cooldown antar pesan |
| `MAX_DAILY_REGISTRATION` | `100` | Maks pendaftaran/hari |
| `SESSION_TIMEOUT_MS` | `600000` | Timeout session (10 menit) |
| `BROADCAST_DELAY_MS` | `2000` | Delay antar broadcast |
| `BROADCAST_LIMIT_PER_DAY` | `5` | Maks broadcast/hari |
| `ENABLE_JAWA_LANGUAGE` | `true` | Bahasa Jawa |

---

## 🚀 Menjalankan Bot

### Pertama Kali
```bash
node bot.js
```
```
╔══════════════════════════════════════════╗
║  Bot Puskesmas Ceper v1.0.0
║  Puskesmas Ceper
║  Powered by Baileys
╚══════════════════════════════════════════╝

Masukkan nomor WhatsApp bot: 628xxxxxxxxxx

================================
  Kode Pairing: XXXX-XXXX
================================
Buka WhatsApp > Perangkat Tertaut > Tautkan dengan nomor telepon
```

### Reset Login
Hapus folder `session/` lalu `node bot.js`

---

## 📱 Menu Pasien

Kirim **menu**, **start**, **halo**, atau **hai** untuk membuka menu.

| Aksi | Ketik |
|------|-------|
| Info layanan | `1` atau `layanan` |
| Jadwal dokter | `2` atau `jadwal` |
| Jadwal hari ini | `jadwal hari ini` |
| Daftar online | `3` atau `daftar` |
| Cari obat | `obat paracetamol` |
| Cek antrian | `5` atau `antrian A-001` |
| Cek hasil lab | `6` atau `cek hasil` |
| Ganti bahasa | `bahasa jawa` / `bahasa indonesia` |
| Batalkan proses | `batal` |

### Alur Pendaftaran
```
daftar → nama → NIK → tgl lahir → pilih poli → tgl kunjungan → konfirmasi → ✅ nomor antrian
```

### Alur Pengaduan
```
pengaduan → nama → jenis (kritik/saran/keluhan) → isi pesan → rating 1-5 → ✅ ID laporan
```

---

## 🔧 Command Admin

Semua diawali `#`. Hanya untuk nomor di `OWNER_NUMBER` & `ADMIN_NUMBERS`.

### Umum
| Command | Deskripsi |
|---------|-----------|
| `#admin` | Menu admin |
| `#stats` | Statistik bot |
| `#backup` | Backup database |
| `#broadcast [pesan]` | Kirim ke semua user |
| `#listuser` | Daftar user |
| `#addadmin [nomor]` | Tambah admin |
| `#deladmin [nomor]` | Hapus admin |

### CRUD (format: field dipisah `|`)
```
#adddokter nama|poli|hari1,hari2|jam_mulai|jam_selesai
#addlayanan nama|deskripsi|persyaratan|jam
#addobat nama|kegunaan|cara_minum|efek_samping|peringatan
#addhasil nik|nama|tgl_lahir|jenis|status|ringkasan|file_pdf
#addfaq pertanyaan|jawaban
```
Semua punya: `#edit...`, `#hapus...`, `#list...`

### Antrian
| Command | Deskripsi |
|---------|-----------|
| `#panggil A-001` | Panggil (otomatis notifikasi pasien) |
| `#layani A-001` | Tandai dilayani |
| `#selesai A-001` | Tandai selesai |
| `#listantrian` | Daftar hari ini |
| `#resetantrian` | Reset semua |

### Pengaduan
| Command | Format |
|---------|--------|
| `#listpengaduan` | Daftar semua |
| `#detailpengaduan ID` | Detail |
| `#responpengaduan ID\|balasan` | Balas (otomatis kirim ke pelapor) |
| `#selesaipengaduan ID` | Tandai selesai |

---

## 💾 Database JSON

13 file JSON di folder `database/`, otomatis dibuat saat pertama jalan:

| File | Default |
|------|---------|
| `doctors.json` | 3 placeholder (admin update via #adddokter) |
| `services.json` | 12 layanan Puskesmas Ceper |
| `medicines.json` | 3 obat (Paracetamol, Amoxicillin, Oralit) |
| `faq.json` | 8 FAQ spesifik Puskesmas Ceper |
| Lainnya | `users`, `patients`, `queues`, `registrations`, `lab_results`, `complaints`, `schedules`, `admin_logs`, `settings_runtime` |

---

## 🔐 Keamanan

| Aspek | Implementasi |
|-------|-------------|
| Akses admin | Nomor di setting.js saja |
| Owner protection | Tidak bisa dihapus dari admin |
| NIK masking | `3201********1234` |
| Verifikasi hasil lab | NIK + tanggal lahir |
| Anti-spam | Cooldown 3 detik + max 20 pesan/menit |
| Validasi input | NIK 16 digit, format tanggal |
| Admin logging | Semua aktivitas dicatat |
| Session timeout | 10 menit |

---

## 🔧 Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Bot tidak connect | Cek internet, nomor WA aktif |
| Pairing gagal | Format nomor: `6281234567890` (tanpa +) |
| Minta pairing ulang | Hapus folder `session/` |
| Error saat start | `npm install` ulang |
| Pesan tidak dibalas | Cek cooldown, bukan pesan grup |
| Database rusak | Hapus file JSON, bot buat ulang |

---

## 📝 Catatan Penting

1. **Data dokter** belum tersedia publik — admin perlu input via `#adddokter`
2. **Jam operasional** bisa berubah — admin update via setting.js
3. **Puskesmas Jambukulon** juga ada di Kec. Ceper — bot ini khusus Puskesmas Ceper (Jl. Ceper-Besole)
4. Sebelum produksi, riset: UU PDP, SOP puskesmas, kebijakan WhatsApp

---

*Dibuat dengan ❤️ untuk pelayanan kesehatan masyarakat Kecamatan Ceper, Klaten*
