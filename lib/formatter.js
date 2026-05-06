/**
 * LIB/FORMATTER.JS - Format Pesan & Data
 */

const config = require('../setting');

function maskNIK(nik) {
  if (!nik || nik.length < 8) return nik;
  return nik.substring(0, 4) + '********' + nik.substring(nik.length - 4);
}

function formatDate(dateStr) {
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  if (dateStr.includes('-') && dateStr.split('-')[0].length <= 2) {
    const [day, month, year] = dateStr.split('-');
    return `${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`;
  }
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function formatDateTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatQueueNumber(poli, number) {
  const prefix = poli.charAt(0).toUpperCase();
  return `${prefix}-${String(number).padStart(3, '0')}`;
}

function formatRegistration(data) {
  return `✅ *PENDAFTARAN BERHASIL*

Nama: ${data.nama}
NIK/RM: ${maskNIK(data.nik)}
Poli: ${data.poli}
Tanggal Kunjungan: ${formatDate(data.tgl_kunjungan)}
Nomor Antrian: *${data.antrian}*
Status: Menunggu

_Silakan datang 15 menit sebelum jadwal pelayanan._
_Bawa KTP dan kartu BPJS (jika ada)._`;
}

function formatDoctorSchedule(doctor) {
  const statusIcon = doctor.status === 'tersedia' ? '🟢' : '🔴';
  return `${statusIcon} *${doctor.nama}*
   Poli: ${doctor.poli}
   Hari: ${Array.isArray(doctor.hari) ? doctor.hari.join(', ') : doctor.hari}
   Jam: ${doctor.jam_mulai} - ${doctor.jam_selesai}
   Status: ${doctor.status === 'tersedia' ? 'Tersedia' : 'Tidak Tersedia'}`;
}

function formatService(service) {
  return `📋 *${service.nama}*
${service.deskripsi}
📎 Persyaratan: ${service.persyaratan}
🕒 Jam: ${service.jam}`;
}

function formatMedicine(med) {
  return `💊 *${med.nama}*

📌 Kegunaan: ${med.kegunaan}
💧 Cara Minum: ${med.cara_minum}
⚠️ Efek Samping: ${med.efek_samping}
🚫 Peringatan: ${med.peringatan}`;
}

function formatComplaint(complaint) {
  return `📩 *PENGADUAN BARU*

ID: ${complaint.id}
Nama: ${complaint.nama}
Nomor WA: ${complaint.nomor_wa}
Jenis: ${complaint.jenis}
Rating: ${'⭐'.repeat(complaint.rating)}
Isi: ${complaint.pesan}
Waktu: ${formatDateTime(complaint.waktu)}`;
}

function formatLabResult(result) {
  let text = `🧪 *HASIL PEMERIKSAAN*

Nama: ${result.nama}
Jenis Pemeriksaan: ${result.jenis_pemeriksaan}
Tanggal Pemeriksaan: ${formatDate(result.tanggal_pemeriksaan)}
Status: ${result.status}`;
  if (result.ringkasan) text += `\nRingkasan: ${result.ringkasan}`;
  if (result.file_pdf) text += `\nFile: ${result.file_pdf}`;
  return text;
}

function formatQueueStatus(queue) {
  const statusIcons = {
    'Menunggu': '⏳', 'Dipanggil': '📢',
    'Dilayani': '🏥', 'Selesai': '✅', 'Batal': '❌'
  };
  return `📊 *STATUS ANTRIAN*

Nomor Antrian: *${queue.nomor_antrian}*
Nama: ${queue.nama}
Poli: ${queue.poli}
Status: ${statusIcons[queue.status] || '❓'} ${queue.status}
${queue.posisi !== undefined ? `Antrian Sebelum Anda: ${queue.posisi} pasien` : ''}
${queue.estimasi ? `Estimasi Waktu: ~${queue.estimasi} menit` : ''}`;
}

module.exports = {
  maskNIK, formatDate, formatDateTime, formatQueueNumber,
  formatRegistration, formatDoctorSchedule, formatService,
  formatMedicine, formatComplaint, formatLabResult, formatQueueStatus
};
