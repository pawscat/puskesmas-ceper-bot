/**
 * LIB/VALIDATOR.JS - Validasi Input User
 */

const config = require('../setting');

function validateNIK(nik) {
  const cleaned = nik.replace(/\s/g, '');
  return /^\d{16}$/.test(cleaned);
}

function isNIK(input) {
  return /^\d{16}$/.test(input.replace(/\s/g, ''));
}

function validateDate(dateStr) {
  // Format: DD-MM-YYYY
  const regex = /^(\d{2})-(\d{2})-(\d{4})$/;
  const match = dateStr.match(regex);
  if (!match) return false;
  const [, day, month, year] = match;
  const d = parseInt(day), m = parseInt(month), y = parseInt(year);
  if (m < 1 || m > 12) return false;
  if (d < 1 || d > 31) return false;
  if (y < 1900 || y > new Date().getFullYear()) return false;
  const date = new Date(y, m - 1, d);
  return date.getDate() === d && date.getMonth() === m - 1;
}

function validateFutureDate(dateStr) {
  if (!validateDate(dateStr)) return false;
  const [day, month, year] = dateStr.split('-').map(Number);
  const inputDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return inputDate >= today;
}

function validateRating(rating) {
  const num = parseInt(rating);
  return !isNaN(num) && num >= 1 && num <= 5;
}

function validatePhone(phone) {
  const cleaned = phone.replace(/[^0-9]/g, '');
  return cleaned.length >= 10 && cleaned.length <= 15;
}

function sanitizeInput(text) {
  if (!text || typeof text !== 'string') return '';
  return text.trim().substring(0, config.MAX_MESSAGE_LENGTH);
}

function validatePoli(poliInput) {
  const input = poliInput.toLowerCase().trim();
  // Cek angka
  const num = parseInt(input);
  if (!isNaN(num) && num >= 1 && num <= config.AVAILABLE_POLI.length) {
    return config.AVAILABLE_POLI[num - 1];
  }
  // Cek nama poli
  const found = config.AVAILABLE_POLI.find(p => p.toLowerCase() === input);
  return found || null;
}

module.exports = { validateNIK, isNIK, validateDate, validateFutureDate, validateRating, validatePhone, sanitizeInput, validatePoli };
