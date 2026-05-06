/**
 * HANDLERS/DOKTERHANDLER.JS - Jadwal Dokter
 */

const { readDB } = require('../lib/database');
const { formatDoctorSchedule } = require('../lib/formatter');
const { getTodayDay } = require('../lib/utils');
const { getText } = require('../lib/language');

async function showDoctors(sock, from, userNumber, textLower) {
  try {
    const doctors = await readDB('doctors.json');
    if (!doctors.length) {
      await sock.sendMessage(from, { text: '🕒 Belum ada data jadwal dokter.' });
      return;
    }

    const today = getTodayDay();
    let filtered = doctors;
    let title = 'JADWAL DOKTER';

    // Filter berdasarkan keyword
    if (textLower.includes('hari ini')) {
      filtered = doctors.filter(d => d.hari.includes(today));
      title = `JADWAL DOKTER HARI INI (${today})`;
    } else if (textLower.includes('poli umum')) {
      filtered = doctors.filter(d => d.poli.toLowerCase() === 'umum');
      title = 'JADWAL DOKTER - POLI UMUM';
    } else if (textLower.includes('poli gigi')) {
      filtered = doctors.filter(d => d.poli.toLowerCase() === 'gigi');
      title = 'JADWAL DOKTER - POLI GIGI';
    } else if (textLower.includes('poli kia') || textLower.includes('kia')) {
      filtered = doctors.filter(d => d.poli.toLowerCase() === 'kia');
      title = 'JADWAL DOKTER - POLI KIA';
    } else {
      // Cek apakah ada nama poli spesifik
      const poliMatch = textLower.match(/poli\s+(\w+)/);
      if (poliMatch) {
        const poliName = poliMatch[1];
        filtered = doctors.filter(d => d.poli.toLowerCase().includes(poliName));
        title = `JADWAL DOKTER - POLI ${poliName.toUpperCase()}`;
      }
    }

    if (!filtered.length) {
      await sock.sendMessage(from, { text: `❌ Tidak ada dokter yang tersedia untuk filter tersebut.\n\n_Ketik *jadwal* untuk melihat semua jadwal._` });
      return;
    }

    let text = `🕒 *${title}*\n\n`;
    filtered.forEach(d => { text += formatDoctorSchedule(d) + '\n\n'; });
    text += `_Contoh: ketik "jadwal hari ini" atau "jadwal poli gigi"_\n`;
    text += getText('back_to_menu', userNumber);

    await sock.sendMessage(from, { text });
  } catch (err) {
    console.error('[DOKTER] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { showDoctors };
