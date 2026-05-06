/**
 * HANDLERS/PENGADUANHANDLER.JS - Pengaduan & Saran (Multi-step)
 */

const config = require('../setting');
const { setSession, updateSession, clearSession } = require('../lib/session');
const { readDB, writeDB } = require('../lib/database');
const { validateRating } = require('../lib/validator');
const { formatComplaint, formatDateTime } = require('../lib/formatter');
const { generateId, numberToJid } = require('../lib/utils');
const { getText } = require('../lib/language');

const COMPLAINT_TYPES = ['Kritik', 'Saran', 'Keluhan'];

async function startComplaint(sock, from, userNumber) {
  try {
    setSession(userNumber, 'complaint', 'ask_name', {});
    await sock.sendMessage(from, { text: getText('complaint_ask_name', userNumber) });
  } catch (err) {
    console.error('[PENGADUAN] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

async function handleSession(sock, from, userNumber, text, session) {
  try {
    const { step, data } = session;

    switch (step) {
      case 'ask_name': {
        if (text.length < 2) {
          await sock.sendMessage(from, { text: '❌ Nama minimal 2 karakter:' });
          return;
        }
        updateSession(userNumber, 'ask_type', { nama: text });
        await sock.sendMessage(from, { text: getText('complaint_ask_type', userNumber) });
        break;
      }

      case 'ask_type': {
        let jenis;
        const num = parseInt(text);
        if (num >= 1 && num <= 3) {
          jenis = COMPLAINT_TYPES[num - 1];
        } else {
          const found = COMPLAINT_TYPES.find(t => t.toLowerCase() === text.toLowerCase());
          if (found) jenis = found;
        }

        if (!jenis) {
          await sock.sendMessage(from, { text: '❌ Pilihan tidak valid. Balas 1, 2, atau 3.' });
          return;
        }
        updateSession(userNumber, 'ask_message', { jenis });
        await sock.sendMessage(from, { text: getText('complaint_ask_msg', userNumber) });
        break;
      }

      case 'ask_message': {
        if (text.length < 10) {
          await sock.sendMessage(from, { text: '❌ Pesan minimal 10 karakter:' });
          return;
        }
        updateSession(userNumber, 'ask_rating', { pesan: text });
        await sock.sendMessage(from, { text: getText('complaint_ask_rating', userNumber) });
        break;
      }

      case 'ask_rating': {
        if (!validateRating(text)) {
          await sock.sendMessage(from, { text: '❌ Rating harus angka 1-5:' });
          return;
        }

        const rating = parseInt(text);
        const complaintId = generateId('ADU');
        const now = new Date();

        const complaintData = {
          id: complaintId,
          nama: data.nama,
          nomor_wa: userNumber,
          jenis: data.jenis,
          pesan: data.pesan,
          rating,
          status: 'Baru',
          respon: null,
          waktu: now.toISOString()
        };

        // Simpan ke database
        const complaints = await readDB('complaints.json');
        complaints.push(complaintData);
        await writeDB('complaints.json', complaints);

        clearSession(userNumber);

        // Kirim konfirmasi ke user
        const successText = getText('complaint_success', userNumber)
          .replace('{id}', complaintId);
        await sock.sendMessage(from, { text: successText });

        // Kirim notifikasi ke admin
        try {
          const adminJid = numberToJid(config.OWNER_NUMBER);
          await sock.sendMessage(adminJid, { text: formatComplaint(complaintData) });
        } catch (e) {
          console.error('[PENGADUAN] Gagal kirim notifikasi admin:', e.message);
        }
        break;
      }

      default:
        clearSession(userNumber);
        await sock.sendMessage(from, { text: getText('error', userNumber) });
    }
  } catch (err) {
    console.error('[PENGADUAN] Session Error:', err.message);
    clearSession(userNumber);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { startComplaint, handleSession };
