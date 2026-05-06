/**
 * HANDLERS/HASILHANDLER.JS - Hasil Pemeriksaan Lab (Multi-step)
 */

const { setSession, updateSession, clearSession } = require('../lib/session');
const { readDB } = require('../lib/database');
const { validateNIK, validateDate } = require('../lib/validator');
const { formatLabResult, maskNIK } = require('../lib/formatter');
const { getText } = require('../lib/language');

async function startLabCheck(sock, from, userNumber) {
  try {
    setSession(userNumber, 'lab_result', 'ask_nik', {});
    await sock.sendMessage(from, { text: getText('lab_ask_nik', userNumber) });
  } catch (err) {
    console.error('[HASIL] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

async function handleSession(sock, from, userNumber, text, session) {
  try {
    const { step, data } = session;

    switch (step) {
      case 'ask_nik': {
        updateSession(userNumber, 'ask_dob', { nik: text.replace(/\s/g, '') });
        await sock.sendMessage(from, { text: getText('lab_ask_dob', userNumber) });
        break;
      }

      case 'ask_dob': {
        if (!validateDate(text)) {
          await sock.sendMessage(from, { text: '❌ Format tanggal tidak valid. Gunakan DD-MM-YYYY:' });
          return;
        }

        const nik = data.nik;
        const dob = text;

        // Cari hasil di lab_results.json
        const results = await readDB('lab_results.json');
        const matched = results.filter(r => {
          const nikMatch = r.nik === nik || r.no_rm === nik;
          const dobMatch = r.tanggal_lahir === dob;
          return nikMatch && dobMatch;
        });

        clearSession(userNumber);

        if (matched.length === 0) {
          await sock.sendMessage(from, { text: getText('lab_not_found', userNumber) });
          return;
        }

        let text2 = `🧪 *HASIL PEMERIKSAAN*\n_NIK: ${maskNIK(nik)}_\n\n`;
        matched.forEach((r, i) => {
          text2 += `${i + 1}. ${formatLabResult(r)}\n\n`;
        });
        text2 += getText('back_to_menu', userNumber);
        await sock.sendMessage(from, { text: text2 });
        break;
      }

      default:
        clearSession(userNumber);
        await sock.sendMessage(from, { text: getText('error', userNumber) });
    }
  } catch (err) {
    console.error('[HASIL] Session Error:', err.message);
    clearSession(userNumber);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { startLabCheck, handleSession };
