/**
 * HANDLERS/MENUHANDLER.JS - Menu Utama Pasien
 */

const config = require('../setting');
const { getText } = require('../lib/language');
const layananHandler = require('./layananHandler');
const dokterHandler = require('./dokterHandler');
const registrasiHandler = require('./registrasiHandler');
const antrianHandler = require('./antrianHandler');
const obatHandler = require('./obatHandler');
const hasilHandler = require('./hasilHandler');
const daruratHandler = require('./daruratHandler');
const faqHandler = require('./faqHandler');
const lokasiHandler = require('./lokasiHandler');
const pengaduanHandler = require('./pengaduanHandler');

async function showMenu(sock, from, userNumber) {
  const header = getText('menu_header', userNumber);
  const items = getText('menu_items', userNumber);
  await sock.sendMessage(from, { text: `${header}\n${items}` });
}

async function handleChoice(sock, from, userNumber, choice) {
  switch (choice) {
    case '1':
      return await layananHandler.showServices(sock, from, userNumber);
    case '2':
      return await dokterHandler.showDoctors(sock, from, userNumber, '');
    case '3':
      return await registrasiHandler.startRegistration(sock, from, userNumber);
    case '4':
      return await obatHandler.showMedicineMenu(sock, from, userNumber);
    case '5':
      return await antrianHandler.checkQueue(sock, from, userNumber, '');
    case '6':
      return await hasilHandler.startLabCheck(sock, from, userNumber);
    case '7':
      return await daruratHandler.showEmergency(sock, from, userNumber);
    case '8':
      return await faqHandler.showFAQ(sock, from, userNumber);
    case '9':
      return await lokasiHandler.showLocation(sock, from, userNumber);
    case '10':
      return await pengaduanHandler.startComplaint(sock, from, userNumber);
    case '0':
      const adminMsg = `👨‍💼 *HUBUNGI ADMIN*\n\nAnda bisa menghubungi admin puskesmas di nomor berikut:\n📱 wa.me/${config.OWNER_NUMBER}\n\nAtau ketik pesan Anda dan admin akan membalas segera.`;
      await sock.sendMessage(from, { text: adminMsg });
      return;
    default:
      await sock.sendMessage(from, { text: getText('invalid_choice', userNumber) });
  }
}

module.exports = { showMenu, handleChoice };
