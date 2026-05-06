/**
 * HANDLERS/INDEX.JS - Router Utama
 * Mendistribusikan pesan ke handler yang sesuai.
 */

const config = require('../setting');
const { getSession, clearSession } = require('../lib/session');
const { checkCooldown, setCooldown, checkMessageLength, trackMessage, isSpamming } = require('../lib/antispam');
const { isAdmin, extractNumber } = require('../lib/utils');
const { getText } = require('../lib/language');
const { readDB, writeDB } = require('../lib/database');

// Import handlers
const menuHandler = require('./menuHandler');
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
const adminHandler = require('./adminHandler');

// Keyword mapping untuk deteksi otomatis
const KEYWORDS = {
  menu: ['menu', '/menu', 'start', 'halo', 'hai', 'hello', 'hi', 'mulai'],
  layanan: ['layanan', 'informasi layanan', 'info layanan', 'poli', 'pelayanan'],
  dokter: ['jadwal', 'jadwal dokter', 'dokter', 'jadwal hari ini'],
  daftar: ['daftar', 'pendaftaran', 'pendaftaran online', 'registrasi'],
  antrian: ['antrian', 'cek antrian', 'status antrian', 'nomor antrian'],
  obat: ['obat', 'info obat', 'informasi obat', 'resep'],
  hasil: ['hasil', 'hasil pemeriksaan', 'cek lab', 'cek hasil', 'laboratorium'],
  darurat: ['darurat', 'emergency', 'gawat darurat', 'ambulans', 'igd'],
  faq: ['faq', 'tanya', 'tanya jawab', 'pertanyaan'],
  lokasi: ['lokasi', 'alamat', 'kontak', 'maps', 'telepon', 'email'],
  pengaduan: ['pengaduan', 'saran', 'keluhan', 'kritik', 'aduan', 'lapor'],
  bahasa: ['bahasa', 'ganti bahasa', 'bahasa indonesia', 'bahasa jawa'],
  batal: ['batal', 'cancel', 'keluar', 'exit']
};

async function handleMessage(sock, msg) {
  try {
    const from = msg.key.remoteJid;
    // Abaikan pesan dari grup dan status
    if (from.endsWith('@g.us') || from === 'status@broadcast') return;
    
    const userNumber = extractNumber(from);
    const rawText = msg.message?.conversation 
      || msg.message?.extendedTextMessage?.text 
      || '';
    const text = rawText.trim();
    
    if (!text) return;

    // Anti-spam check
    trackMessage(userNumber);
    if (isSpamming(userNumber)) return;

    // Panjang pesan check
    if (!checkMessageLength(text)) {
      await sock.sendMessage(from, { text: getText('msg_too_long', userNumber).replace('{max}', config.MAX_MESSAGE_LENGTH) });
      return;
    }

    // Cooldown check
    if (checkCooldown(userNumber)) {
      return; // Silent ignore saat cooldown
    }
    setCooldown(userNumber);

    // Auto read
    if (config.AUTO_READ_MESSAGE) {
      await sock.readMessages([msg.key]);
    }

    // Auto typing
    if (config.AUTO_TYPING) {
      await sock.sendPresenceUpdate('composing', from);
    }

    // Register user jika belum ada
    await registerUser(userNumber);

    const textLower = text.toLowerCase().trim();

    // === CEK BATAL (kapan saja) ===
    if (matchKeyword(textLower, KEYWORDS.batal)) {
      const session = getSession(userNumber);
      if (session) {
        clearSession(userNumber);
        await sock.sendMessage(from, { text: getText('cancel', userNumber) });
        return;
      }
    }

    // === CEK ACTIVE SESSION (multi-step flow) ===
    const session = getSession(userNumber);
    if (session) {
      switch (session.handler) {
        case 'registration':
          return await registrasiHandler.handleSession(sock, from, userNumber, text, session);
        case 'complaint':
          return await pengaduanHandler.handleSession(sock, from, userNumber, text, session);
        case 'lab_result':
          return await hasilHandler.handleSession(sock, from, userNumber, text, session);
        default:
          clearSession(userNumber);
      }
    }

    // === CEK COMMAND ADMIN (#prefix) ===
    if (text.startsWith(config.COMMAND_PREFIX)) {
      const commandText = text.substring(config.COMMAND_PREFIX.length).trim();
      const commandName = commandText.split(/\s/)[0].toLowerCase();
      
      // Cek apakah command admin-only
      if (config.ADMIN_ONLY_COMMANDS.includes(commandName)) {
        if (!isAdmin(userNumber)) {
          await sock.sendMessage(from, { text: getText('admin_only', userNumber) });
          return;
        }
      }
      
      return await adminHandler.handleCommand(sock, from, userNumber, commandName, commandText);
    }

    // === CEK BAHASA ===
    if (matchKeyword(textLower, KEYWORDS.bahasa)) {
      const { setUserLanguage, getText: gt } = require('../lib/language');
      if (textLower.includes('jawa')) {
        setUserLanguage(userNumber, 'jw');
        await sock.sendMessage(from, { text: gt('lang_changed', userNumber) });
      } else {
        setUserLanguage(userNumber, 'id');
        await sock.sendMessage(from, { text: gt('lang_changed', userNumber) });
      }
      return;
    }

    // === CEK MENU UTAMA ===
    if (matchKeyword(textLower, KEYWORDS.menu)) {
      return await menuHandler.showMenu(sock, from, userNumber);
    }

    // === CEK PILIHAN ANGKA MENU ===
    if (/^[0-9]$/.test(textLower) || /^10$/.test(textLower)) {
      return await menuHandler.handleChoice(sock, from, userNumber, textLower);
    }

    // === CEK KEYWORD FITUR ===
    if (matchKeyword(textLower, KEYWORDS.layanan)) {
      return await layananHandler.showServices(sock, from, userNumber);
    }
    if (matchKeyword(textLower, KEYWORDS.dokter)) {
      return await dokterHandler.showDoctors(sock, from, userNumber, textLower);
    }
    if (matchKeyword(textLower, KEYWORDS.daftar)) {
      return await registrasiHandler.startRegistration(sock, from, userNumber);
    }
    if (matchKeyword(textLower, KEYWORDS.antrian)) {
      return await antrianHandler.checkQueue(sock, from, userNumber, textLower);
    }
    if (textLower.startsWith('obat ') || textLower.startsWith('info obat ')) {
      return await obatHandler.searchMedicine(sock, from, userNumber, textLower);
    }
    if (matchKeyword(textLower, KEYWORDS.obat)) {
      return await obatHandler.showMedicineMenu(sock, from, userNumber);
    }
    if (matchKeyword(textLower, KEYWORDS.hasil)) {
      return await hasilHandler.startLabCheck(sock, from, userNumber);
    }
    if (matchKeyword(textLower, KEYWORDS.darurat)) {
      return await daruratHandler.showEmergency(sock, from, userNumber);
    }
    if (matchKeyword(textLower, KEYWORDS.faq)) {
      return await faqHandler.showFAQ(sock, from, userNumber);
    }
    if (matchKeyword(textLower, KEYWORDS.lokasi)) {
      return await lokasiHandler.showLocation(sock, from, userNumber);
    }
    if (matchKeyword(textLower, KEYWORDS.pengaduan)) {
      return await pengaduanHandler.startComplaint(sock, from, userNumber);
    }

    // === FALLBACK: FAQ AUTO-REPLY ===
    if (config.ENABLE_AI_FAQ_MODE) {
      return await faqHandler.autoReply(sock, from, userNumber, textLower);
    }

    // Jika tidak ada yang cocok
    await sock.sendMessage(from, { text: getText('invalid_choice', userNumber) });

  } catch (err) {
    console.error('[HANDLER] Error:', err.message);
    try {
      await sock.sendMessage(msg.key.remoteJid, { text: '❌ Terjadi kesalahan. Silakan coba lagi.' });
    } catch (e) { /* silent */ }
  }
}

function matchKeyword(text, keywords) {
  return keywords.some(kw => text === kw || text.includes(kw));
}

async function registerUser(userNumber) {
  try {
    const users = await readDB('users.json');
    const exists = users.find(u => u.number === userNumber);
    if (!exists) {
      users.push({
        number: userNumber,
        first_seen: new Date().toISOString(),
        last_seen: new Date().toISOString(),
        language: config.LANGUAGE_DEFAULT
      });
      await writeDB('users.json', users);
    } else {
      exists.last_seen = new Date().toISOString();
      await writeDB('users.json', users);
    }
  } catch (err) {
    console.error('[HANDLER] Error registering user:', err.message);
  }
}

module.exports = { handleMessage };
