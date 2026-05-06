/**
 * HANDLERS/DARURATHANDLER.JS - Layanan Darurat (Puskesmas Ceper / Klaten)
 */
const config = require('../setting');
const { getText } = require('../lib/language');

async function showEmergency(sock, from, userNumber) {
  try {
    const ec = config.EMERGENCY_CONTACT;
    let text = `\u{1F691} *LAYANAN DARURAT*\n`;
    text += `_Puskesmas Ceper - Kab. Klaten_\n\n`;

    text += `\u{1F4DE} *NOMOR DARURAT:*\n`;
    text += `\u2022 Puskesmas Ceper: ${ec.puskesmas}\n`;
    text += `\u2022 ${ec.psc_119}\n`;
    text += `\u2022 Ambulans Nasional: ${ec.ambulans}\n`;
    text += `\u2022 Polsek Ceper: ${ec.polsek_ceper}\n`;
    text += `\u2022 PMI Klaten: ${ec.pmi_klaten}\n`;
    text += `\u2022 Damkar Klaten: ${ec.damkar_klaten}\n`;
    text += `\u2022 Polisi: ${ec.polisi}\n\n`;

    text += `\u{1F3E5} *RUMAH SAKIT RUJUKAN TERDEKAT:*\n`;
    text += `\u2022 ${ec.rs_pku_delanggu}\n`;
    text += `\u2022 ${ec.rsup_klaten}\n`;
    text += `\u2022 ${ec.rsi_klaten}\n`;
    text += `\u2022 ${ec.rsjd_klaten}\n\n`;

    text += `\u{1FA7A} *PANDUAN PERTOLONGAN PERTAMA:*\n\n`;
    text += `\u{1F534} *Demam Tinggi (>38.5\u00B0C)*\n`;
    text += `\u2022 Kompres air hangat di dahi, ketiak, lipatan paha\n`;
    text += `\u2022 Minum paracetamol sesuai dosis\n`;
    text += `\u2022 Perbanyak minum air\n`;
    text += `\u2022 Ke faskes jika demam >3 hari atau >40\u00B0C\n\n`;

    text += `\u{1F534} *Sesak Napas*\n`;
    text += `\u2022 Dudukkan pasien, longgarkan pakaian\n`;
    text += `\u2022 Beri udara segar\n`;
    text += `\u2022 SEGERA ke IGD jika bibir membiru\n\n`;

    text += `\u{1F534} *Pingsan*\n`;
    text += `\u2022 Baringkan, angkat kaki lebih tinggi\n`;
    text += `\u2022 Longgarkan pakaian\n`;
    text += `\u2022 Jangan beri makan/minum saat tidak sadar\n\n`;

    text += `\u{1F534} *Perdarahan*\n`;
    text += `\u2022 Tekan luka dengan kain bersih\n`;
    text += `\u2022 Jangan cabut benda yang menancap\n`;
    text += `\u2022 SEGERA ke IGD jika perdarahan banyak\n\n`;

    text += `\u{1F534} *Kejang*\n`;
    text += `\u2022 Jauhkan benda keras dari pasien\n`;
    text += `\u2022 Miringkan kepala\n`;
    text += `\u2022 JANGAN masukkan apapun ke mulut\n\n`;

    text += `\u{1F534} *Nyeri Dada*\n`;
    text += `\u2022 Dudukkan/baringkan nyaman\n`;
    text += `\u2022 Longgarkan pakaian\n`;
    text += `\u2022 SEGERA ke IGD / hubungi ambulans\n`;

    text += getText('emergency_disclaimer', userNumber);
    text += `\n\n${getText('back_to_menu', userNumber)}`;

    await sock.sendMessage(from, { text });
  } catch (err) {
    console.error('[DARURAT] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

module.exports = { showEmergency };
