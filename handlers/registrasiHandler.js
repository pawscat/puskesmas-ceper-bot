/**
 * HANDLERS/REGISTRASIHANDLER.JS - Pendaftaran Online (Multi-step)
 */

const config = require('../setting');
const { setSession, updateSession, clearSession } = require('../lib/session');
const { readDB, writeDB } = require('../lib/database');
const { validateNIK, isNIK, validateDate, validateFutureDate, validatePoli } = require('../lib/validator');
const { formatRegistration, maskNIK } = require('../lib/formatter');
const { generateQueueNumber, getTodayRegistrationCount } = require('../lib/queue');
const { generateId, getToday } = require('../lib/utils');
const { getText, replaceVars } = require('../lib/language');

async function startRegistration(sock, from, userNumber) {
  try {
    // Cek kuota harian
    const count = await getTodayRegistrationCount();
    if (count >= config.MAX_DAILY_REGISTRATION) {
      await sock.sendMessage(from, { 
        text: replaceVars(getText('reg_full', userNumber), { max: config.MAX_DAILY_REGISTRATION }) 
      });
      return;
    }

    setSession(userNumber, 'registration', 'ask_name', {});
    await sock.sendMessage(from, { text: getText('reg_ask_name', userNumber) });
  } catch (err) {
    console.error('[REGISTRASI] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

async function handleSession(sock, from, userNumber, text, session) {
  try {
    const { step, data } = session;

    switch (step) {
      case 'ask_name': {
        if (text.length < 3) {
          await sock.sendMessage(from, { text: '❌ Nama minimal 3 karakter. Silakan masukkan ulang:' });
          return;
        }
        updateSession(userNumber, 'ask_nik', { nama: text });
        await sock.sendMessage(from, { text: getText('reg_ask_nik', userNumber) });
        break;
      }

      case 'ask_nik': {
        // Validasi: jika terlihat seperti NIK (panjang angka), validasi 16 digit
        if (isNIK(text) || /^\d+$/.test(text.replace(/\s/g, ''))) {
          if (!validateNIK(text)) {
            await sock.sendMessage(from, { text: getText('reg_invalid_nik', userNumber) });
            return;
          }
        }
        // Jika bukan angka murni, anggap sebagai No RM
        updateSession(userNumber, 'ask_dob', { nik: text.replace(/\s/g, '') });
        await sock.sendMessage(from, { text: getText('reg_ask_dob', userNumber) });
        break;
      }

      case 'ask_dob': {
        if (!validateDate(text)) {
          await sock.sendMessage(from, { text: getText('reg_invalid_date', userNumber) });
          return;
        }
        updateSession(userNumber, 'ask_poli', { tgl_lahir: text });
        
        // Tampilkan daftar poli
        let poliList = config.AVAILABLE_POLI.map((p, i) => `${i + 1}. ${p}`).join('\n');
        await sock.sendMessage(from, { 
          text: replaceVars(getText('reg_ask_poli', userNumber), { poli_list: poliList }) 
        });
        break;
      }

      case 'ask_poli': {
        const poli = validatePoli(text);
        if (!poli) {
          let poliList = config.AVAILABLE_POLI.map((p, i) => `${i + 1}. ${p}`).join('\n');
          await sock.sendMessage(from, { text: `❌ Poli tidak valid. Pilih salah satu:\n${poliList}` });
          return;
        }
        updateSession(userNumber, 'ask_visit_date', { poli });
        await sock.sendMessage(from, { text: getText('reg_ask_date', userNumber) });
        break;
      }

      case 'ask_visit_date': {
        if (!validateFutureDate(text)) {
          await sock.sendMessage(from, { text: '❌ Tanggal tidak valid atau sudah lewat. Masukkan tanggal yang akan datang (DD-MM-YYYY):' });
          return;
        }
        updateSession(userNumber, 'confirm', { tgl_kunjungan: text });
        
        const d = session.data;
        const confirmText = replaceVars(getText('reg_confirm', userNumber), {
          nama: d.nama,
          nik: maskNIK(d.nik),
          tgl_lahir: d.tgl_lahir,
          poli: d.poli,
          tgl_kunjungan: text
        });
        await sock.sendMessage(from, { text: confirmText });
        break;
      }

      case 'confirm': {
        const answer = text.toLowerCase();
        if (answer === 'ya' || answer === 'y' || answer === 'yes') {
          // Proses pendaftaran
          const d = session.data;
          const queueNumber = await generateQueueNumber(d.poli);
          const regId = generateId('REG');

          // Simpan ke registrations.json
          const regs = await readDB('registrations.json');
          const regData = {
            id: regId,
            nomor_wa: userNumber,
            nama: d.nama,
            nik: d.nik,
            tgl_lahir: d.tgl_lahir,
            poli: d.poli,
            tgl_kunjungan: d.tgl_kunjungan,
            nomor_antrian: queueNumber,
            status: 'Menunggu',
            tanggal_daftar: new Date().toISOString()
          };
          regs.push(regData);
          await writeDB('registrations.json', regs);

          // Simpan ke queues.json
          const queues = await readDB('queues.json');
          queues.push({
            nomor_antrian: queueNumber,
            reg_id: regId,
            nomor_wa: userNumber,
            nama: d.nama,
            poli: d.poli,
            status: 'Menunggu',
            tanggal: getToday(),
            created_at: new Date().toISOString()
          });
          await writeDB('queues.json', queues);

          clearSession(userNumber);

          // Kirim bukti pendaftaran
          await sock.sendMessage(from, { text: formatRegistration({ ...d, antrian: queueNumber }) });
        } else if (answer === 'tidak' || answer === 'no' || answer === 'n') {
          clearSession(userNumber);
          await sock.sendMessage(from, { text: getText('cancel', userNumber) });
        } else {
          await sock.sendMessage(from, { text: 'Balas *ya* untuk konfirmasi atau *tidak* untuk membatalkan.' });
        }
        break;
      }

      default:
        clearSession(userNumber);
        await sock.sendMessage(from, { text: getText('error', userNumber) });
    }
  } catch (err) {
    console.error('[REGISTRASI] Session Error:', err.message);
    clearSession(userNumber);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { startRegistration, handleSession };
