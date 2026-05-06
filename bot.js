/**
 * ============================================================
 * BOT.JS - Bot WhatsApp Puskesmas (Entry Point)
 * ============================================================
 * Menggunakan Baileys dengan Pairing Code Login.
 * ============================================================
 */

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const readline = require('readline');
const fs = require('fs');
const config = require('./setting');
const { initDatabase } = require('./lib/database');
const { handleMessage } = require('./handlers/index');

// Waktu mulai bot
const startTime = Date.now();
let sock = null;

// Banner startup
function showBanner() {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log(`║  ${config.BOT_NAME} v${config.BOT_VERSION}`);
  console.log(`║  ${config.PUSKESMAS_NAME}`);
  console.log('║  Powered by Baileys');
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
}

// Minta nomor WA via terminal
function askPhoneNumber() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    rl.question('Masukkan nomor WhatsApp bot, contoh 6281234567890: ', (answer) => {
      rl.close();
      resolve(answer.replace(/[^0-9]/g, ''));
    });
  });
}

async function startBot() {
  try {
    // Inisialisasi database
    await initDatabase();

    // Buat folder session jika belum ada
    if (!fs.existsSync(config.SESSION_FOLDER)) {
      fs.mkdirSync(config.SESSION_FOLDER, { recursive: true });
    }

    // Load auth state
    const { state, saveCreds } = await useMultiFileAuthState(config.SESSION_FOLDER);

    // Buat socket
    sock = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: !config.PAIRING_MODE,
      browser: [config.PAIRING_CODE_DISPLAY_NAME, 'Chrome', '1.0.0']
    });

    // === PAIRING CODE LOGIN ===
    if (config.PAIRING_MODE && !sock.authState.creds.registered) {
      let phoneNumber = config.BOT_PAIRING_NUMBER;

      if (!phoneNumber) {
        phoneNumber = await askPhoneNumber();
      } else {
        phoneNumber = phoneNumber.replace(/[^0-9]/g, '');
      }

      if (!phoneNumber) {
        console.log('❌ Nomor tidak valid. Keluar.');
        process.exit(1);
      }

      // Tunggu sebentar sebelum request pairing code
      await new Promise(r => setTimeout(r, 3000));

      try {
        const code = await sock.requestPairingCode(phoneNumber);
        console.log('');
        console.log('================================');
        console.log('  LOGIN WHATSAPP BOT');
        console.log(`  Nama Pairing: ${config.PAIRING_CODE_DISPLAY_NAME}`);
        console.log(`  Nomor Bot: ${phoneNumber}`);
        console.log(`  Kode Pairing: ${code}`);
        console.log('================================');
        console.log('');
        console.log('Buka WhatsApp > Perangkat Tertaut > Tautkan Perangkat');
        console.log('Pilih "Tautkan dengan nomor telepon" lalu masukkan kode di atas.');
        console.log('');
      } catch (err) {
        console.error('❌ Gagal mendapatkan pairing code:', err.message);
        console.log('Pastikan nomor WhatsApp sudah benar dan aktif.');
        process.exit(1);
      }
    }

    // Save credentials saat update
    sock.ev.on('creds.update', saveCreds);

    // Handle connection updates
    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

        console.log(`[BOT] Koneksi terputus. Status: ${statusCode}`);

        if (shouldReconnect) {
          console.log('[BOT] Mencoba reconnect...');
          await new Promise(r => setTimeout(r, 3000));
          startBot();
        } else {
          console.log('[BOT] Session logout. Hapus folder session dan jalankan ulang bot.');
          // Hapus session yang rusak
          try {
            fs.rmSync(config.SESSION_FOLDER, { recursive: true, force: true });
            console.log('[BOT] Folder session dihapus. Jalankan ulang: node bot.js');
          } catch (e) { /* silent */ }
        }
      } else if (connection === 'open') {
        console.log('');
        console.log('✅ Bot terhubung ke WhatsApp!');
        console.log(`📱 Bot: ${config.BOT_NAME}`);
        console.log(`🏥 ${config.PUSKESMAS_NAME}`);
        console.log(`👑 Owner: ${config.OWNER_NUMBER}`);
        console.log(`⏰ ${new Date().toLocaleString('id-ID')}`);
        console.log('');
        console.log('Bot siap menerima pesan...');
        console.log('Tekan Ctrl+C untuk menghentikan bot.');
        console.log('');
      }
    });

    // Handle incoming messages
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;

      for (const msg of messages) {
        // Abaikan pesan dari bot sendiri
        if (msg.key.fromMe) continue;
        // Abaikan pesan kosong
        if (!msg.message) continue;

        try {
          await handleMessage(sock, msg);
        } catch (err) {
          console.error('[BOT] Error handling message:', err.message);
        }
      }
    });

  } catch (err) {
    console.error('[BOT] Fatal error:', err.message);
    console.log('[BOT] Mencoba restart dalam 5 detik...');
    await new Promise(r => setTimeout(r, 5000));
    startBot();
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[BOT] Shutting down...');
  process.exit(0);
});

process.on('uncaughtException', (err) => {
  console.error('[BOT] Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (err) => {
  console.error('[BOT] Unhandled Rejection:', err);
});

// Start!
showBanner();
startBot();
