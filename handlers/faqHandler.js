/**
 * HANDLERS/FAQHANDLER.JS - FAQ & Auto-Reply Berbasis Keyword
 */

const { readDB } = require('../lib/database');
const { getText } = require('../lib/language');

async function showFAQ(sock, from, userNumber) {
  try {
    const faqs = await readDB('faq.json');
    if (!faqs.length) {
      await sock.sendMessage(from, { text: '❓ Belum ada FAQ tersedia.' });
      return;
    }

    let text = `❓ *FAQ / TANYA JAWAB*\n\n`;
    faqs.forEach((f, i) => {
      text += `*${i + 1}. ${f.pertanyaan}*\n${f.jawaban}\n\n`;
    });
    text += `_Anda juga bisa langsung mengetik pertanyaan Anda._\n`;
    text += getText('back_to_menu', userNumber);
    await sock.sendMessage(from, { text });
  } catch (err) {
    console.error('[FAQ] Error:', err.message);
    await sock.sendMessage(from, { text: getText('error', userNumber) });
  }
}

async function autoReply(sock, from, userNumber, textLower) {
  try {
    const faqs = await readDB('faq.json');
    if (!faqs.length) {
      await sock.sendMessage(from, { text: getText('faq_not_found', userNumber) });
      return;
    }

    // Cari FAQ yang paling relevan berdasarkan keyword
    let bestMatch = null;
    let bestScore = 0;

    for (const faq of faqs) {
      let score = 0;
      const keywords = faq.keywords || [];
      
      // Cek keyword
      for (const kw of keywords) {
        if (textLower.includes(kw.toLowerCase())) {
          score += 3; // Bobot tinggi untuk keyword match
        }
      }

      // Cek kata-kata dari pertanyaan
      const words = faq.pertanyaan.toLowerCase().split(/\s+/);
      for (const word of words) {
        if (word.length > 3 && textLower.includes(word)) {
          score += 1;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = faq;
      }
    }

    // Minimal score 2 untuk dianggap cocok
    if (bestMatch && bestScore >= 2) {
      let text = `❓ *${bestMatch.pertanyaan}*\n\n${bestMatch.jawaban}`;
      text += `\n\n${getText('back_to_menu', userNumber)}`;
      await sock.sendMessage(from, { text });
    } else {
      await sock.sendMessage(from, { text: getText('faq_not_found', userNumber) });
    }
  } catch (err) {
    console.error('[FAQ] AutoReply Error:', err.message);
    await sock.sendMessage(from, { text: getText('faq_not_found', userNumber) });
  }
}

module.exports = { showFAQ, autoReply };
