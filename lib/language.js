/**
 * LIB/LANGUAGE.JS - Dukungan Multi Bahasa (Indonesia & Jawa)
 * Sistem siap dikembangkan untuk bahasa lain.
 */

const config = require('../setting');

// Penyimpanan preferensi bahasa user
const userLanguages = {};

const texts = {
  id: {
    greeting: `Halo! Selamat datang di ${config.PUSKESMAS_NAME} 🏥\nKetik *menu* untuk melihat layanan yang tersedia.`,
    menu_header: `🏥 *MENU UTAMA ${config.PUSKESMAS_NAME.toUpperCase()}*`,
    menu_items: `
1. 📋 Informasi Layanan
2. 🕒 Jadwal Dokter
3. 📝 Pendaftaran Online
4. 💊 Informasi Obat & Resep
5. 📊 Cek Status Antrian
6. 🧪 Hasil Pemeriksaan
7. 🚑 Layanan Darurat
8. ❓ FAQ / Tanya Jawab
9. 📍 Lokasi & Kontak
10. 💬 Pengaduan & Saran
0. 👨‍💼 Hubungi Admin

_Balas angka menu untuk memilih layanan._`,
    invalid_choice: '❌ Pilihan tidak valid. Ketik *menu* untuk melihat daftar layanan.',
    session_expired: '⏰ Sesi Anda telah berakhir. Ketik *menu* untuk memulai kembali.',
    admin_only: '🚫 Maaf, command ini hanya bisa digunakan oleh admin.',
    cooldown: '⏳ Mohon tunggu beberapa saat sebelum mengirim pesan lagi.',
    msg_too_long: '⚠️ Pesan terlalu panjang. Maksimal {max} karakter.',
    error: '❌ Terjadi kesalahan. Silakan coba lagi atau hubungi admin.',
    cancel: '✅ Dibatalkan. Ketik *menu* untuk kembali ke menu utama.',
    cancel_hint: '_Ketik *batal* kapan saja untuk membatalkan._',
    back_to_menu: '_Ketik *menu* untuk kembali ke menu utama._',
    reg_ask_name: '📝 *PENDAFTARAN ONLINE*\n\nSilakan masukkan *nama lengkap* Anda:\n\n_Ketik *batal* untuk membatalkan._',
    reg_ask_nik: 'Masukkan *NIK (16 digit)* atau *Nomor Rekam Medis* Anda:',
    reg_ask_dob: 'Masukkan *tanggal lahir* Anda (format: DD-MM-YYYY):\nContoh: 15-08-1990',
    reg_ask_poli: 'Pilih *poli tujuan*:\n{poli_list}\n\n_Balas dengan angka atau nama poli._',
    reg_ask_date: 'Masukkan *tanggal kunjungan* (format: DD-MM-YYYY):\nContoh: 12-05-2026',
    reg_confirm: '📋 *KONFIRMASI PENDAFTARAN*\n\nNama: {nama}\nNIK/RM: {nik}\nTanggal Lahir: {tgl_lahir}\nPoli: {poli}\nTanggal Kunjungan: {tgl_kunjungan}\n\nApakah data sudah benar? (ya/tidak)',
    reg_success: '✅ *PENDAFTARAN BERHASIL*\n\nNama: {nama}\nPoli: {poli}\nTanggal Kunjungan: {tgl_kunjungan}\nNomor Antrian: *{antrian}*\nStatus: Menunggu\n\n_Silakan datang 15 menit sebelum jadwal pelayanan._',
    reg_full: '⚠️ Maaf, kuota pendaftaran hari ini sudah penuh ({max} pasien). Silakan coba lagi besok.',
    reg_invalid_nik: '❌ NIK harus 16 digit angka. Silakan masukkan ulang:',
    reg_invalid_date: '❌ Format tanggal tidak valid. Gunakan format DD-MM-YYYY:',
    complaint_ask_name: '💬 *PENGADUAN & SARAN*\n\nSilakan masukkan *nama* Anda:\n\n_Ketik *batal* untuk membatalkan._',
    complaint_ask_type: 'Pilih jenis laporan:\n1. Kritik\n2. Saran\n3. Keluhan\n\n_Balas dengan angka._',
    complaint_ask_msg: 'Silakan tulis *isi pesan* pengaduan/saran Anda:',
    complaint_ask_rating: 'Berikan *rating pelayanan* (1-5):\n⭐ 1 = Sangat Buruk\n⭐⭐ 2 = Buruk\n⭐⭐⭐ 3 = Cukup\n⭐⭐⭐⭐ 4 = Baik\n⭐⭐⭐⭐⭐ 5 = Sangat Baik',
    complaint_success: '✅ *Pengaduan berhasil dikirim!*\n\nID Laporan: {id}\nTerima kasih atas masukan Anda. Tim kami akan segera menindaklanjuti.',
    lab_ask_nik: '🧪 *CEK HASIL PEMERIKSAAN*\n\nMasukkan *NIK (16 digit)* atau *Nomor Rekam Medis*:\n\n_Ketik *batal* untuk membatalkan._',
    lab_ask_dob: 'Untuk verifikasi, masukkan *tanggal lahir* (DD-MM-YYYY):',
    lab_not_found: '❌ Data tidak ditemukan atau verifikasi gagal. Pastikan NIK/RM dan tanggal lahir sesuai.',
    faq_not_found: '🤔 Maaf, saya belum menemukan jawaban yang sesuai.\nSilakan hubungi admin puskesmas untuk bantuan lebih lanjut.\n\nKetik *0* atau *hubungi admin* untuk menghubungi admin.',
    medicine_not_found: '❌ Maaf, informasi obat tersebut belum tersedia.\nSilakan konsultasikan langsung kepada petugas farmasi atau tenaga kesehatan.',
    medicine_disclaimer: '\n\n⚠️ _Informasi ini hanya bersifat umum dan TIDAK menggantikan konsultasi dokter/apoteker. Selalu ikuti petunjuk dokter Anda._',
    emergency_disclaimer: '\n\n🚨 *PENTING:* Jika kondisi gawat darurat, segera hubungi layanan darurat atau datang langsung ke fasilitas kesehatan terdekat. *Jangan menunggu balasan bot.*',
    queue_called: '📢 *PERHATIAN!*\n\nNomor antrian *{antrian}* sedang dipanggil!\nPoli: {poli}\n\nSilakan segera menuju ruang pelayanan.',
    queue_approaching: '⏰ *PERINGATAN ANTRIAN*\n\nNomor antrian Anda *{antrian}* akan segera dipanggil.\nSisa antrian sebelum Anda: *{sisa}* pasien.\n\nMohon bersiap-siap.',
    lang_changed: '✅ Bahasa berhasil diubah ke *Bahasa Indonesia*.'
  },
  jw: {
    greeting: `Sugeng rawuh ing ${config.PUSKESMAS_NAME} 🏥\nKetik *menu* kanggo deleng layanan sing kasedhiya.`,
    menu_header: `🏥 *MENU UTAMA ${config.PUSKESMAS_NAME.toUpperCase()}*`,
    menu_items: `
1. 📋 Informasi Layanan
2. 🕒 Jadwal Dokter
3. 📝 Pendaftaran Online
4. 💊 Informasi Obat
5. 📊 Cek Antrian
6. 🧪 Hasil Pemeriksaan
7. 🚑 Layanan Darurat
8. ❓ FAQ / Pitakon
9. 📍 Lokasi & Kontak
10. 💬 Pengaduan & Saran
0. 👨‍💼 Hubungi Admin

_Wangsulana nomer menu kanggo milih layanan._`,
    invalid_choice: '❌ Pilihan ora valid. Ketik *menu* kanggo deleng layanan.',
    session_expired: '⏰ Sesi panjenengan wis rampung. Ketik *menu* kanggo miwiti maneh.',
    admin_only: '🚫 Nyuwun pangapunten, command iki mung kanggo admin.',
    cooldown: '⏳ Mangga ditunggu sedhela saderengipun ngirim pesen malih.',
    error: '❌ Wonten kesalahan. Mangga coba malih.',
    cancel: '✅ Dibatalake. Ketik *menu* kanggo bali.',
    cancel_hint: '_Ketik *batal* kanggo mbatalake._',
    back_to_menu: '_Ketik *menu* kanggo bali._',
    lang_changed: '✅ Basa diganti dadi *Basa Jawa*.'
  }
};

function getUserLang(userNumber) {
  return userLanguages[userNumber] || config.LANGUAGE_DEFAULT;
}

function setUserLanguage(userNumber, lang) {
  userLanguages[userNumber] = lang;
}

function getText(key, userNumber) {
  const lang = getUserLang(userNumber);
  // Fallback ke bahasa Indonesia jika teks Jawa belum ada
  return texts[lang]?.[key] || texts['id']?.[key] || '';
}

function replaceVars(text, vars = {}) {
  let result = text;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return result;
}

module.exports = { getUserLang, setUserLanguage, getText, replaceVars, texts };
