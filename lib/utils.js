/**
 * LIB/UTILS.JS - Utility Functions
 */

const config = require('../setting');

const startTime = Date.now();

function generateId(prefix = 'ID') {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

function getToday() {
  return new Date().toISOString().split('T')[0];
}

function getTodayDay() {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[new Date().getDay()];
}

function isAdmin(number) {
  const cleaned = number.replace(/[^0-9]/g, '');
  const ownerClean = config.OWNER_NUMBER.replace(/[^0-9]/g, '');
  if (cleaned === ownerClean) return true;
  return config.ADMIN_NUMBERS.some(a => a.replace(/[^0-9]/g, '') === cleaned);
}

function isOwner(number) {
  const cleaned = number.replace(/[^0-9]/g, '');
  const ownerClean = config.OWNER_NUMBER.replace(/[^0-9]/g, '');
  return cleaned === ownerClean;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getUptime() {
  const ms = Date.now() - startTime;
  const seconds = Math.floor(ms / 1000) % 60;
  const minutes = Math.floor(ms / 60000) % 60;
  const hours = Math.floor(ms / 3600000) % 24;
  const days = Math.floor(ms / 86400000);
  let result = '';
  if (days > 0) result += `${days} hari `;
  if (hours > 0) result += `${hours} jam `;
  if (minutes > 0) result += `${minutes} menit `;
  result += `${seconds} detik`;
  return result;
}

function extractNumber(jid) {
  if (!jid) return '';
  return jid.replace(/@s\.whatsapp\.net|@g\.us/g, '');
}

function numberToJid(number) {
  const cleaned = number.replace(/[^0-9]/g, '');
  return `${cleaned}@s.whatsapp.net`;
}

function parsePipeArgs(text) {
  return text.split('|').map(s => s.trim());
}

module.exports = {
  generateId, getToday, getTodayDay, isAdmin, isOwner,
  delay, getUptime, extractNumber, numberToJid, parsePipeArgs
};
