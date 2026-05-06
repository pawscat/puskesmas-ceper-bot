/**
 * LIB/SESSION.JS - Manajemen Session/State Chat User
 * Menyimpan state percakapan bertahap (pendaftaran, pengaduan, dll).
 */

const config = require('../setting');
const sessions = {};

function getSession(userNumber) {
  const session = sessions[userNumber];
  if (!session) return null;
  if (Date.now() - session.lastActivity > config.SESSION_TIMEOUT_MS) {
    clearSession(userNumber);
    return null;
  }
  session.lastActivity = Date.now();
  return session;
}

function setSession(userNumber, handler, step, data = {}) {
  sessions[userNumber] = {
    handler, step, data,
    lastActivity: Date.now(),
    createdAt: sessions[userNumber]?.createdAt || Date.now()
  };
}

function updateSession(userNumber, step, additionalData = {}) {
  const session = sessions[userNumber];
  if (!session) return;
  session.step = step;
  session.data = { ...session.data, ...additionalData };
  session.lastActivity = Date.now();
}

function clearSession(userNumber) {
  delete sessions[userNumber];
}

function cleanExpiredSessions() {
  const now = Date.now();
  let cleaned = 0;
  for (const [number, session] of Object.entries(sessions)) {
    if (now - session.lastActivity > config.SESSION_TIMEOUT_MS) {
      delete sessions[number];
      cleaned++;
    }
  }
  if (cleaned > 0) console.log(`[SESSION] Cleaned ${cleaned} expired sessions`);
}

function getActiveSessionCount() {
  return Object.keys(sessions).length;
}

setInterval(cleanExpiredSessions, config.SESSION_CLEANUP_INTERVAL_MS);

module.exports = { getSession, setSession, updateSession, clearSession, cleanExpiredSessions, getActiveSessionCount };
