/**
 * LIB/QUEUE.JS - Manajemen Nomor Antrian
 */

const config = require('../setting');
const { readDB, writeDB } = require('./database');
const { formatQueueNumber } = require('./formatter');

async function generateQueueNumber(poli) {
  const queues = await readDB('queues.json');
  const today = new Date().toISOString().split('T')[0];
  
  // Filter antrian hari ini untuk poli tertentu
  const todayQueues = queues.filter(q => q.tanggal === today && q.poli === poli);
  const nextNumber = todayQueues.length + config.QUEUE_START_NUMBER;
  
  return formatQueueNumber(poli, nextNumber);
}

async function getQueuePosition(queueNumber) {
  const queues = await readDB('queues.json');
  const today = new Date().toISOString().split('T')[0];
  const queue = queues.find(q => q.nomor_antrian === queueNumber && q.tanggal === today);
  
  if (!queue) return null;
  
  // Hitung antrian sebelum pasien ini yang masih menunggu
  const waiting = queues.filter(q => 
    q.tanggal === today && 
    q.poli === queue.poli && 
    q.status === 'Menunggu' &&
    q.nomor_antrian < queueNumber
  );
  
  return {
    ...queue,
    posisi: waiting.length,
    estimasi: waiting.length * config.ESTIMATED_SERVICE_TIME_MINUTES
  };
}

async function getTodayQueueCount(poli) {
  const queues = await readDB('queues.json');
  const today = new Date().toISOString().split('T')[0];
  if (poli) {
    return queues.filter(q => q.tanggal === today && q.poli === poli).length;
  }
  return queues.filter(q => q.tanggal === today).length;
}

async function getTodayRegistrationCount() {
  const regs = await readDB('registrations.json');
  const today = new Date().toISOString().split('T')[0];
  return regs.filter(r => r.tanggal_daftar && r.tanggal_daftar.startsWith(today)).length;
}

async function updateQueueStatus(queueNumber, newStatus) {
  const queues = await readDB('queues.json');
  const today = new Date().toISOString().split('T')[0];
  const idx = queues.findIndex(q => q.nomor_antrian === queueNumber && q.tanggal === today);
  
  if (idx === -1) return null;
  
  queues[idx].status = newStatus;
  queues[idx].updated_at = new Date().toISOString();
  await writeDB('queues.json', queues);
  
  return queues[idx];
}

async function resetTodayQueues() {
  const queues = await readDB('queues.json');
  const today = new Date().toISOString().split('T')[0];
  const remaining = queues.filter(q => q.tanggal !== today);
  await writeDB('queues.json', remaining);
  return true;
}

// Cek antrian yang mendekat threshold notifikasi
async function getApproachingQueues(poli) {
  const queues = await readDB('queues.json');
  const today = new Date().toISOString().split('T')[0];
  const waiting = queues.filter(q => q.tanggal === today && q.poli === poli && q.status === 'Menunggu');
  
  // Ambil antrian yang posisinya <= threshold
  return waiting.filter((_, idx) => idx < config.NOTIFICATION_QUEUE_THRESHOLD);
}

module.exports = {
  generateQueueNumber, getQueuePosition, getTodayQueueCount,
  getTodayRegistrationCount, updateQueueStatus, resetTodayQueues, getApproachingQueues
};
