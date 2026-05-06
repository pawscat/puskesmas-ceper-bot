/**
 * HANDLERS/ADMINHANDLER.JS - Semua Command Admin
 */
const config = require('../setting');
const { readDB, writeDB, backupDB } = require('../lib/database');
const { isAdmin, isOwner, generateId, getToday, delay, getUptime, numberToJid, parsePipeArgs, extractNumber } = require('../lib/utils');
const { formatDoctorSchedule, formatComplaint, formatDateTime, maskNIK } = require('../lib/formatter');
const { updateQueueStatus, resetTodayQueues, getTodayQueueCount, getTodayRegistrationCount } = require('../lib/queue');
const { getText } = require('../lib/language');

async function logAdmin(adminNumber, action, detail) {
  try {
    const logs = await readDB('admin_logs.json');
    logs.push({ admin: adminNumber, action, detail, waktu: new Date().toISOString() });
    if (logs.length > 1000) logs.splice(0, logs.length - 1000);
    await writeDB('admin_logs.json', logs);
  } catch (e) { console.error('[ADMIN LOG]', e.message); }
}

async function handleCommand(sock, from, userNumber, cmd, fullText) {
  try {
    const args = fullText.substring(cmd.length).trim();

    switch (cmd) {
      case 'admin': return await showAdminMenu(sock, from);
      case 'stats': return await showStats(sock, from, userNumber);
      case 'backup': return await doBackup(sock, from, userNumber);
      case 'broadcast': return await doBroadcast(sock, from, userNumber, args);
      case 'listuser': return await listUsers(sock, from);
      case 'addadmin': return await addAdmin(sock, from, userNumber, args);
      case 'deladmin': return await delAdmin(sock, from, userNumber, args);
      case 'listadmin': return await listAdmins(sock, from);
      // Dokter
      case 'adddokter': return await addDokter(sock, from, userNumber, args);
      case 'editdokter': return await editDokter(sock, from, userNumber, args);
      case 'hapusdokter': return await hapusDokter(sock, from, userNumber, args);
      case 'listdokter': return await listDokter(sock, from);
      // Layanan
      case 'addlayanan': return await addLayanan(sock, from, userNumber, args);
      case 'editlayanan': return await editLayanan(sock, from, userNumber, args);
      case 'hapuslayanan': return await hapusLayanan(sock, from, userNumber, args);
      case 'listlayanan': return await listLayanan(sock, from);
      // Obat
      case 'addobat': return await addObat(sock, from, userNumber, args);
      case 'editobat': return await editObat(sock, from, userNumber, args);
      case 'hapusobat': return await hapusObat(sock, from, userNumber, args);
      case 'listobat': return await listObat(sock, from);
      // Hasil Lab
      case 'addhasil': return await addHasil(sock, from, userNumber, args);
      case 'edithasil': return await editHasil(sock, from, userNumber, args);
      case 'hapushasil': return await hapusHasil(sock, from, userNumber, args);
      case 'listhasil': return await listHasil(sock, from);
      // FAQ
      case 'addfaq': return await addFaq(sock, from, userNumber, args);
      case 'editfaq': return await editFaq(sock, from, userNumber, args);
      case 'hapusfaq': return await hapusFaq(sock, from, userNumber, args);
      case 'listfaq': return await listFaq(sock, from);
      // Antrian
      case 'panggil': return await updateAntrian(sock, from, userNumber, args, 'Dipanggil');
      case 'layani': return await updateAntrian(sock, from, userNumber, args, 'Dilayani');
      case 'selesai': return await updateAntrian(sock, from, userNumber, args, 'Selesai');
      case 'batal': return await updateAntrian(sock, from, userNumber, args, 'Batal');
      case 'listantrian': return await listAntrian(sock, from);
      case 'resetantrian': return await resetAntrian(sock, from, userNumber);
      // Pengaduan
      case 'listpengaduan': return await listPengaduan(sock, from);
      case 'detailpengaduan': return await detailPengaduan(sock, from, args);
      case 'responpengaduan': return await responPengaduan(sock, from, userNumber, args);
      case 'selesaipengaduan': return await selesaiPengaduan(sock, from, userNumber, args);
      default:
        await sock.sendMessage(from, { text: '❌ Command tidak dikenal. Ketik #admin untuk melihat daftar command.' });
    }
  } catch (err) {
    console.error('[ADMIN]', err.message);
    await sock.sendMessage(from, { text: '❌ Error: ' + err.message });
  }
}

async function showAdminMenu(sock, from) {
  await sock.sendMessage(from, { text: `👨‍💼 *MENU ADMIN PUSKESMAS*\n
1. Kelola Jadwal Dokter
2. Kelola Layanan
3. Kelola Antrian
4. Kelola Obat
5. Kelola Hasil Pemeriksaan
6. Kelola FAQ
7. Kelola Pengaduan
8. Statistik Bot
9. Backup Database
10. Broadcast Pesan\n
*Command:*
#stats - Statistik bot
#backup - Backup database
#broadcast [pesan] - Kirim ke semua user
#listuser - Daftar user
#addadmin [nomor] - Tambah admin
#deladmin [nomor] - Hapus admin
#listadmin - Daftar admin\n
*Dokter:* #adddokter, #editdokter, #hapusdokter, #listdokter
*Layanan:* #addlayanan, #editlayanan, #hapuslayanan, #listlayanan
*Obat:* #addobat, #editobat, #hapusobat, #listobat
*Hasil:* #addhasil, #edithasil, #hapushasil, #listhasil
*FAQ:* #addfaq, #editfaq, #hapusfaq, #listfaq
*Antrian:* #panggil, #layani, #selesai, #batal, #listantrian, #resetantrian
*Pengaduan:* #listpengaduan, #detailpengaduan, #responpengaduan, #selesaipengaduan` });
}

// ==================== STATS ====================
async function showStats(sock, from, userNumber) {
  const users = await readDB('users.json');
  const regs = await readDB('registrations.json');
  const complaints = await readDB('complaints.json');
  const doctors = await readDB('doctors.json');
  const services = await readDB('services.json');
  const faqs = await readDB('faq.json');
  const today = getToday();
  const todayRegs = regs.filter(r => r.tanggal_daftar && r.tanggal_daftar.startsWith(today));
  const todayQueues = await getTodayQueueCount();
  const doneComplaints = complaints.filter(c => c.status === 'Selesai');

  await sock.sendMessage(from, { text: `📊 *STATISTIK BOT*\n
👥 Total User: ${users.length}
📝 Pendaftaran Hari Ini: ${todayRegs.length}
📊 Antrian Hari Ini: ${todayQueues}
📩 Total Pengaduan: ${complaints.length}
✅ Pengaduan Selesai: ${doneComplaints.length}
📋 Total Layanan: ${services.length}
🩺 Total Dokter: ${doctors.length}
❓ Total FAQ: ${faqs.length}
⏱️ Uptime: ${getUptime()}` });
  await logAdmin(userNumber, 'stats', 'Melihat statistik');
}

// ==================== BACKUP ====================
async function doBackup(sock, from, userNumber) {
  const result = await backupDB();
  if (result) {
    await sock.sendMessage(from, { text: `✅ Backup berhasil!\nFolder: ${result}` });
  } else {
    await sock.sendMessage(from, { text: '❌ Backup gagal.' });
  }
  await logAdmin(userNumber, 'backup', result || 'failed');
}

// ==================== BROADCAST ====================
async function doBroadcast(sock, from, userNumber, message) {
  if (!message) { await sock.sendMessage(from, { text: 'Format: #broadcast [pesan]' }); return; }
  const runtime = await readDB('settings_runtime.json');
  const today = getToday();
  if (runtime.broadcast_last_date === today && runtime.broadcast_count_today >= config.BROADCAST_LIMIT_PER_DAY) {
    await sock.sendMessage(from, { text: `❌ Limit broadcast hari ini sudah tercapai (${config.BROADCAST_LIMIT_PER_DAY}x).` }); return;
  }
  const users = await readDB('users.json');
  await sock.sendMessage(from, { text: `📢 Mengirim broadcast ke ${users.length} user...` });
  let sent = 0, failed = 0;
  for (const u of users) {
    try {
      await sock.sendMessage(numberToJid(u.number), { text: `📢 *BROADCAST ${config.PUSKESMAS_NAME}*\n\n${message}` });
      sent++;
      await delay(config.BROADCAST_DELAY_MS);
    } catch (e) { failed++; }
  }
  runtime.broadcast_count_today = (runtime.broadcast_last_date === today) ? runtime.broadcast_count_today + 1 : 1;
  runtime.broadcast_last_date = today;
  await writeDB('settings_runtime.json', runtime);
  await sock.sendMessage(from, { text: `✅ Broadcast selesai!\nTerkirim: ${sent}\nGagal: ${failed}` });
  await logAdmin(userNumber, 'broadcast', `${sent} sent, ${failed} failed`);
}

// ==================== USER & ADMIN MGMT ====================
async function listUsers(sock, from) {
  const users = await readDB('users.json');
  if (!users.length) { await sock.sendMessage(from, { text: 'Belum ada user.' }); return; }
  let t = `👥 *DAFTAR USER* (${users.length})\n\n`;
  users.slice(-20).forEach((u, i) => { t += `${i + 1}. ${u.number} (${u.last_seen?.split('T')[0] || '-'})\n`; });
  if (users.length > 20) t += `\n_...dan ${users.length - 20} user lainnya_`;
  await sock.sendMessage(from, { text: t });
}

async function addAdmin(sock, from, userNumber, number) {
  if (!number) { await sock.sendMessage(from, { text: 'Format: #addadmin [nomor]' }); return; }
  const clean = number.replace(/[^0-9]/g, '');
  if (config.ADMIN_NUMBERS.includes(clean)) { await sock.sendMessage(from, { text: '⚠️ Nomor sudah menjadi admin.' }); return; }
  config.ADMIN_NUMBERS.push(clean);
  await sock.sendMessage(from, { text: `✅ Admin ditambahkan: ${clean}` });
  await logAdmin(userNumber, 'addadmin', clean);
}

async function delAdmin(sock, from, userNumber, number) {
  if (!number) { await sock.sendMessage(from, { text: 'Format: #deladmin [nomor]' }); return; }
  const clean = number.replace(/[^0-9]/g, '');
  if (clean === config.OWNER_NUMBER.replace(/[^0-9]/g, '')) { await sock.sendMessage(from, { text: '🚫 Owner tidak bisa dihapus.' }); return; }
  const idx = config.ADMIN_NUMBERS.findIndex(a => a.replace(/[^0-9]/g, '') === clean);
  if (idx === -1) { await sock.sendMessage(from, { text: '❌ Nomor bukan admin.' }); return; }
  config.ADMIN_NUMBERS.splice(idx, 1);
  await sock.sendMessage(from, { text: `✅ Admin dihapus: ${clean}` });
  await logAdmin(userNumber, 'deladmin', clean);
}

async function listAdmins(sock, from) {
  let t = `👨‍💼 *DAFTAR ADMIN*\n\n👑 Owner: ${config.OWNER_NUMBER}\n`;
  config.ADMIN_NUMBERS.forEach((a, i) => { t += `${i + 1}. ${a}\n`; });
  await sock.sendMessage(from, { text: t });
}

// ==================== CRUD HELPERS ====================
async function crudAdd(sock, from, userNumber, args, dbFile, fields, prefix) {
  if (!args) { await sock.sendMessage(from, { text: `Format: ${fields.join('|')}` }); return; }
  const parts = parsePipeArgs(args);
  if (parts.length < fields.length) { await sock.sendMessage(from, { text: `❌ Data kurang. Format: ${fields.join('|')}` }); return; }
  const data = await readDB(dbFile);
  const item = { id: generateId(prefix) };
  fields.forEach((f, i) => { item[f] = parts[i]; });
  data.push(item);
  await writeDB(dbFile, data);
  await sock.sendMessage(from, { text: `✅ Berhasil ditambahkan! ID: ${item.id}` });
  await logAdmin(userNumber, `add_${prefix}`, item.id);
}

async function crudEdit(sock, from, userNumber, args, dbFile, fields, prefix) {
  if (!args) { await sock.sendMessage(from, { text: `Format: id|${fields.join('|')}` }); return; }
  const parts = parsePipeArgs(args);
  const id = parts[0];
  const data = await readDB(dbFile);
  const idx = data.findIndex(d => d.id === id);
  if (idx === -1) { await sock.sendMessage(from, { text: `❌ ID ${id} tidak ditemukan.` }); return; }
  fields.forEach((f, i) => { if (parts[i + 1]) data[idx][f] = parts[i + 1]; });
  await writeDB(dbFile, data);
  await sock.sendMessage(from, { text: `✅ ${id} berhasil diupdate.` });
  await logAdmin(userNumber, `edit_${prefix}`, id);
}

async function crudDelete(sock, from, userNumber, args, dbFile, prefix) {
  if (!args) { await sock.sendMessage(from, { text: 'Format: #hapus [id]' }); return; }
  const data = await readDB(dbFile);
  const idx = data.findIndex(d => d.id === args.trim());
  if (idx === -1) { await sock.sendMessage(from, { text: `❌ ID ${args} tidak ditemukan.` }); return; }
  data.splice(idx, 1);
  await writeDB(dbFile, data);
  await sock.sendMessage(from, { text: `✅ ${args} berhasil dihapus.` });
  await logAdmin(userNumber, `del_${prefix}`, args);
}

async function crudList(sock, from, dbFile, title, formatter) {
  const data = await readDB(dbFile);
  if (!data.length) { await sock.sendMessage(from, { text: `📋 Belum ada data ${title}.` }); return; }
  let t = `📋 *${title.toUpperCase()}* (${data.length})\n\n`;
  data.forEach((d, i) => { t += `${i + 1}. ${formatter(d)}\n\n`; });
  await sock.sendMessage(from, { text: t });
}

// ==================== DOKTER CRUD ====================
async function addDokter(sock, from, un, args) {
  if (!args) { await sock.sendMessage(from, { text: 'Format: #adddokter nama|poli|hari(pisah koma)|jam_mulai|jam_selesai' }); return; }
  const p = parsePipeArgs(args);
  if (p.length < 5) { await sock.sendMessage(from, { text: '❌ Data kurang.' }); return; }
  const data = await readDB('doctors.json');
  const doc = { id: generateId('DOK'), nama: p[0], poli: p[1], hari: p[2].split(',').map(s => s.trim()), jam_mulai: p[3], jam_selesai: p[4], status: 'tersedia' };
  data.push(doc);
  await writeDB('doctors.json', data);
  await sock.sendMessage(from, { text: `✅ Dokter ditambahkan! ID: ${doc.id}` });
  await logAdmin(un, 'adddokter', doc.id);
}
async function editDokter(s, f, u, a) { await crudEdit(s, f, u, a, 'doctors.json', ['nama','poli','hari','jam_mulai','jam_selesai'], 'DOK'); }
async function hapusDokter(s, f, u, a) { await crudDelete(s, f, u, a, 'doctors.json', 'DOK'); }
async function listDokter(s, f) { await crudList(s, f, 'doctors.json', 'Daftar Dokter', d => `[${d.id}] ${d.nama} - ${d.poli}`); }

// ==================== LAYANAN CRUD ====================
async function addLayanan(s, f, u, a) { await crudAdd(s, f, u, a, 'services.json', ['nama','deskripsi','persyaratan','jam'], 'LYN'); }
async function editLayanan(s, f, u, a) { await crudEdit(s, f, u, a, 'services.json', ['nama','deskripsi','persyaratan','jam'], 'LYN'); }
async function hapusLayanan(s, f, u, a) { await crudDelete(s, f, u, a, 'services.json', 'LYN'); }
async function listLayanan(s, f) { await crudList(s, f, 'services.json', 'Daftar Layanan', d => `[${d.id}] ${d.nama}`); }

// ==================== OBAT CRUD ====================
async function addObat(s, f, u, a) { await crudAdd(s, f, u, a, 'medicines.json', ['nama','kegunaan','cara_minum','efek_samping','peringatan'], 'OBT'); }
async function editObat(s, f, u, a) { await crudEdit(s, f, u, a, 'medicines.json', ['nama','kegunaan','cara_minum','efek_samping','peringatan'], 'OBT'); }
async function hapusObat(s, f, u, a) { await crudDelete(s, f, u, a, 'medicines.json', 'OBT'); }
async function listObat(s, f) { await crudList(s, f, 'medicines.json', 'Daftar Obat', d => `[${d.id}] ${d.nama}`); }

// ==================== HASIL LAB CRUD ====================
async function addHasil(sock, from, un, args) {
  if (!args) { await sock.sendMessage(from, { text: 'Format: #addhasil nik|nama|tgl_lahir|jenis|status|ringkasan|file_pdf' }); return; }
  const p = parsePipeArgs(args);
  if (p.length < 5) { await sock.sendMessage(from, { text: '❌ Data kurang.' }); return; }
  const data = await readDB('lab_results.json');
  const item = { id: generateId('LAB'), nik: p[0], nama: p[1], tanggal_lahir: p[2], jenis_pemeriksaan: p[3], status: p[4], ringkasan: p[5] || '', file_pdf: p[6] || '', tanggal_pemeriksaan: getToday() };
  data.push(item);
  await writeDB('lab_results.json', data);
  await sock.sendMessage(from, { text: `✅ Hasil lab ditambahkan! ID: ${item.id}` });
  await logAdmin(un, 'addhasil', item.id);
}
async function editHasil(s, f, u, a) { await crudEdit(s, f, u, a, 'lab_results.json', ['status','ringkasan','file_pdf'], 'LAB'); }
async function hapusHasil(s, f, u, a) { await crudDelete(s, f, u, a, 'lab_results.json', 'LAB'); }
async function listHasil(s, f) { await crudList(s, f, 'lab_results.json', 'Hasil Lab', d => `[${d.id}] ${d.nama} - ${d.jenis_pemeriksaan} (${d.status})`); }

// ==================== FAQ CRUD ====================
async function addFaq(sock, from, un, args) {
  if (!args) { await sock.sendMessage(from, { text: 'Format: #addfaq pertanyaan|jawaban' }); return; }
  const p = parsePipeArgs(args);
  if (p.length < 2) { await sock.sendMessage(from, { text: '❌ Format: pertanyaan|jawaban' }); return; }
  const data = await readDB('faq.json');
  const keywords = p[0].toLowerCase().split(/\s+/).filter(w => w.length > 3);
  data.push({ id: generateId('FAQ'), pertanyaan: p[0], jawaban: p[1], keywords });
  await writeDB('faq.json', data);
  await sock.sendMessage(from, { text: '✅ FAQ ditambahkan!' });
  await logAdmin(un, 'addfaq', p[0]);
}
async function editFaq(s, f, u, a) { await crudEdit(s, f, u, a, 'faq.json', ['pertanyaan','jawaban'], 'FAQ'); }
async function hapusFaq(s, f, u, a) { await crudDelete(s, f, u, a, 'faq.json', 'FAQ'); }
async function listFaq(s, f) { await crudList(s, f, 'faq.json', 'FAQ', d => `[${d.id}] ${d.pertanyaan}`); }

// ==================== ANTRIAN ====================
async function updateAntrian(sock, from, userNumber, queueNum, newStatus) {
  if (!queueNum) { await sock.sendMessage(from, { text: `Format: #${newStatus.toLowerCase()} [nomor antrian]` }); return; }
  const result = await updateQueueStatus(queueNum.trim().toUpperCase(), newStatus);
  if (!result) { await sock.sendMessage(from, { text: `❌ Antrian ${queueNum} tidak ditemukan hari ini.` }); return; }
  await sock.sendMessage(from, { text: `✅ Antrian ${result.nomor_antrian} status: *${newStatus}*` });
  // Notifikasi ke pasien saat dipanggil
  if (newStatus === 'Dipanggil' && result.nomor_wa) {
    try {
      const patientJid = numberToJid(result.nomor_wa);
      await sock.sendMessage(patientJid, { text: `📢 *PERHATIAN!*\n\nNomor antrian *${result.nomor_antrian}* sedang dipanggil!\nPoli: ${result.poli}\n\nSilakan segera menuju ruang pelayanan.` });
    } catch (e) { console.error('[ANTRIAN] Notif gagal:', e.message); }
  }
  await logAdmin(userNumber, `antrian_${newStatus}`, result.nomor_antrian);
}

async function listAntrian(sock, from) {
  const queues = await readDB('queues.json');
  const today = getToday();
  const todayQ = queues.filter(q => q.tanggal === today);
  if (!todayQ.length) { await sock.sendMessage(from, { text: '📊 Belum ada antrian hari ini.' }); return; }
  let t = `📊 *ANTRIAN HARI INI* (${todayQ.length})\n\n`;
  todayQ.forEach(q => { t += `${q.nomor_antrian} - ${q.nama} [${q.poli}] → ${q.status}\n`; });
  await sock.sendMessage(from, { text: t });
}

async function resetAntrian(sock, from, un) {
  await resetTodayQueues();
  await sock.sendMessage(from, { text: '✅ Antrian hari ini telah direset.' });
  await logAdmin(un, 'resetantrian', getToday());
}

// ==================== PENGADUAN ====================
async function listPengaduan(sock, from) {
  const data = await readDB('complaints.json');
  if (!data.length) { await sock.sendMessage(from, { text: '📩 Belum ada pengaduan.' }); return; }
  let t = `📩 *DAFTAR PENGADUAN* (${data.length})\n\n`;
  data.slice(-15).forEach(c => { t += `[${c.id}] ${c.nama} - ${c.jenis} (${c.status})\n`; });
  await sock.sendMessage(from, { text: t });
}

async function detailPengaduan(sock, from, id) {
  if (!id) { await sock.sendMessage(from, { text: 'Format: #detailpengaduan [id]' }); return; }
  const data = await readDB('complaints.json');
  const found = data.find(c => c.id === id.trim());
  if (!found) { await sock.sendMessage(from, { text: '❌ Pengaduan tidak ditemukan.' }); return; }
  await sock.sendMessage(from, { text: formatComplaint(found) });
}

async function responPengaduan(sock, from, un, args) {
  if (!args) { await sock.sendMessage(from, { text: 'Format: #responpengaduan id|pesan balasan' }); return; }
  const p = parsePipeArgs(args);
  if (p.length < 2) { await sock.sendMessage(from, { text: '❌ Format: id|pesan' }); return; }
  const data = await readDB('complaints.json');
  const idx = data.findIndex(c => c.id === p[0]);
  if (idx === -1) { await sock.sendMessage(from, { text: '❌ Tidak ditemukan.' }); return; }
  data[idx].respon = p[1];
  data[idx].status = 'Direspon';
  await writeDB('complaints.json', data);
  await sock.sendMessage(from, { text: `✅ Respon dikirim ke pelapor.` });
  // Kirim balasan ke pelapor
  try {
    await sock.sendMessage(numberToJid(data[idx].nomor_wa), { text: `📩 *BALASAN PENGADUAN*\n\nID: ${data[idx].id}\nBalasan: ${p[1]}\n\nTerima kasih atas masukan Anda.` });
  } catch (e) { console.error('[PENGADUAN] Notif gagal:', e.message); }
  await logAdmin(un, 'responpengaduan', p[0]);
}

async function selesaiPengaduan(sock, from, un, id) {
  if (!id) { await sock.sendMessage(from, { text: 'Format: #selesaipengaduan [id]' }); return; }
  const data = await readDB('complaints.json');
  const idx = data.findIndex(c => c.id === id.trim());
  if (idx === -1) { await sock.sendMessage(from, { text: '❌ Tidak ditemukan.' }); return; }
  data[idx].status = 'Selesai';
  await writeDB('complaints.json', data);
  await sock.sendMessage(from, { text: `✅ Pengaduan ${id} ditandai selesai.` });
  await logAdmin(un, 'selesaipengaduan', id);
}

module.exports = { handleCommand };
