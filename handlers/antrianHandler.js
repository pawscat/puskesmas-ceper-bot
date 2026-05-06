/**
 * HANDLERS/ANTRIANHANDLER.JS - Cek Status Antrian
 */

const { readDB } = require('../lib/database');
const { formatQueueStatus } = require('../lib/formatter');
const { getQueuePosition } = require('../lib/queue');
const { getToday } = require('../lib/utils');
const { getText } = require('../lib/language');

async function checkQueue(sock, from, userNumber, textLower) {
  try {
    // Cek apakah user menyebutkan nomor antrian spesifik
    const queueMatch = textLower.match(/([a-z])-?(\d{1,3})/i);

    if (queueMatch) {
      // Cari berdasarkan nomor antrian
      const prefix = queueMatch[1].toUpperCase();
      const num = String(parseInt(queueMatch[2])).padStart(3, '0');
      const queueNumber = `${prefix}-${num}`;
      
      const queueData = await getQueuePosition(queueNumber);
      if (queueData) {
        await sock.sendMessage(from, { text: formatQueueStatus(queueData) });
      } else {
        await sock.sendMessage(from, { text: `❌ Antrian *${queueNumber}* tidak ditemukan hari ini.` });
      }
      return;
    }

    // Cari berdasarkan nomor WA user
    const queues = await readDB('queues.json');
    const today = getToday();
    const userQueues = queues.filter(q => q.nomor_wa === userNumber && q.tanggal === today);

    if (userQueues.length === 0) {
      await sock.sendMessage(from, { 
        text: `📊 *CEK ANTRIAN*\n\nAnda belum memiliki antrian hari ini.\n\nKetik *3* atau *daftar* untuk melakukan pendaftaran online.\nAtau ketik nomor antrian, contoh: *antrian A-015*\n\n${getText('back_to_menu', userNumber)}` 
      });
      return;
    }

    let text = `📊 *STATUS ANTRIAN ANDA*\n\n`;
    for (const q of userQueues) {
      const pos = await getQueuePosition(q.nomor_antrian);
      if (pos) {
        text += formatQueueStatus(pos) + '\n\n';
      }
    }
    text += getText('back_to_menu', userNumber);
    await sock.sendMessage(from, { text });
  } catch (err) {
    console.error('[ANTRIAN] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { checkQueue };
