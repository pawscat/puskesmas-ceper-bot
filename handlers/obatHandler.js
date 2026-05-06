/**
 * HANDLERS/OBATHANDLER.JS - Informasi Obat
 */

const { readDB } = require('../lib/database');
const { formatMedicine } = require('../lib/formatter');
const { getText } = require('../lib/language');

async function showMedicineMenu(sock, from, userNumber) {
  try {
    const medicines = await readDB('medicines.json');
    let text = `💊 *INFORMASI OBAT*\n\nDaftar obat tersedia:\n\n`;
    medicines.forEach((m, i) => { text += `${i + 1}. ${m.nama}\n`; });
    text += `\nKetik *obat [nama obat]* untuk melihat detail.\nContoh: obat paracetamol\n\n`;
    text += getText('back_to_menu', userNumber);
    text += `\n\n⚠️ _Informasi obat bersifat umum dan TIDAK menggantikan konsultasi dokter/apoteker._`;
    await sock.sendMessage(from, { text });
  } catch (err) {
    console.error('[OBAT] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

async function searchMedicine(sock, from, userNumber, textLower) {
  try {
    // Ekstrak nama obat dari pesan
    let searchTerm = textLower.replace(/^(info\s+)?obat\s+/i, '').trim();
    if (!searchTerm) {
      return await showMedicineMenu(sock, from, userNumber);
    }

    const medicines = await readDB('medicines.json');
    const found = medicines.find(m => 
      m.nama.toLowerCase().includes(searchTerm) || 
      searchTerm.includes(m.nama.toLowerCase())
    );

    if (found) {
      const text = formatMedicine(found) + getText('medicine_disclaimer', userNumber);
      await sock.sendMessage(from, { text });
    } else {
      await sock.sendMessage(from, { text: getText('medicine_not_found', userNumber) });
    }
  } catch (err) {
    console.error('[OBAT] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { showMedicineMenu, searchMedicine };
