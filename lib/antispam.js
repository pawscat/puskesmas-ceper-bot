/**
 * LIB/ANTISPAM.JS - Anti-spam & Cooldown per User
 */

const config = require('../setting');

const cooldowns = {};
const messageCount = {};

function checkCooldown(userNumber) {
  const last = cooldowns[userNumber];
  if (!last) return false;
  return (Date.now() - last) < config.COMMAND_COOLDOWN_MS;
}

function setCooldown(userNumber) {
  cooldowns[userNumber] = Date.now();
}

function checkMessageLength(text) {
  return text && text.length <= config.MAX_MESSAGE_LENGTH;
}

// Track pesan per menit untuk deteksi spam
function trackMessage(userNumber) {
  const now = Date.now();
  if (!messageCount[userNumber]) {
    messageCount[userNumber] = [];
  }
  messageCount[userNumber].push(now);
  // Simpan hanya 1 menit terakhir
  messageCount[userNumber] = messageCount[userNumber].filter(t => now - t < 60000);
}

function isSpamming(userNumber, maxPerMinute = 20) {
  if (!messageCount[userNumber]) return false;
  return messageCount[userNumber].length > maxPerMinute;
}

// Bersihkan data cooldown lama setiap 5 menit
setInterval(() => {
  const now = Date.now();
  for (const key of Object.keys(cooldowns)) {
    if (now - cooldowns[key] > 60000) delete cooldowns[key];
  }
  for (const key of Object.keys(messageCount)) {
    if (!messageCount[key].length) delete messageCount[key];
  }
}, 300000);

module.exports = { checkCooldown, setCooldown, checkMessageLength, trackMessage, isSpamming };
