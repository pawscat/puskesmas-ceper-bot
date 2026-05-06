/**
 * HANDLERS/LAYANANHANDLER.JS - Informasi Layanan Puskesmas
 */

const { readDB } = require('../lib/database');
const { formatService } = require('../lib/formatter');
const { getText } = require('../lib/language');

async function showServices(sock, from, userNumber) {
  try {
    const services = await readDB('services.json');
    if (!services.length) {
      await sock.sendMessage(from, { text: '📋 Belum ada data layanan tersedia.' });
      return;
    }

    let text = `📋 *INFORMASI LAYANAN PUSKESMAS*\n\n`;
    services.forEach((s, i) => {
      text += `${i + 1}. ${formatService(s)}\n\n`;
    });
    text += `_Ketik nama layanan untuk info lebih detail._\n`;
    text += getText('back_to_menu', userNumber);

    await sock.sendMessage(from, { text });
  } catch (err) {
    console.error('[LAYANAN] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { showServices };
