/**
 * HANDLERS/LOKASIHANDLER.JS - Lokasi & Kontak Puskesmas
 */

const config = require('../setting');
const { getText } = require('../lib/language');

async function showLocation(sock, from, userNumber) {
  try {
    let text = `📍 *LOKASI & KONTAK*\n\n`;
    text += `🏥 *${config.PUSKESMAS_NAME}*\n\n`;
    text += `📫 Alamat:\n${config.PUSKESMAS_ADDRESS}\n\n`;
    text += `🗺️ Google Maps:\n${config.GOOGLE_MAPS_LINK}\n\n`;
    text += `📞 Telepon: ${config.PUSKESMAS_PHONE}\n`;
    text += `📱 WhatsApp: wa.me/${config.OWNER_NUMBER}\n`;
    text += `📧 Email: ${config.PUSKESMAS_EMAIL}\n\n`;
    text += `🕒 *Jam Operasional:*\n`;
    for (const [hari, jam] of Object.entries(config.JAM_OPERASIONAL)) {
      text += `• ${hari}: ${jam}\n`;
    }
    text += `\n${getText('back_to_menu', userNumber)}`;

    await sock.sendMessage(from, { text });
  } catch (err) {
    console.error('[LOKASI] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { showLocation };
