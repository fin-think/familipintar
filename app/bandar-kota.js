/* bandar-kota.js - Keluarga besar: ahli myNasab dari akaun lain main dalam bandar yang sama.
 * Adik-beradik satu akaun kekal guna mle_bandar (bandar-bersama.js). Fail ini tambah saluran kedua:
 *   mle_kota/{uid}_{anak} = { kumpulan, bdr, owner_uid, anak_id, kel, nama, w, fs, t, x, z, ... }
 * Kumpulan = buatapa_kumpulan/{induk teratas}_keluarga, dikira oleh Cloud Function bahiKeluarga (sama dengan BAHI).
 * Automatik untuk semua ahli: jemputan dan Salam Paut myNasab ialah tapisannya.
 * Arahan, laporan dan upah tidak pernah dihantar ke saluran ini.
 */
import { ciptaBersama } from './bandar-bersama.js?v=35';
export const HAD = 8, SEGAR = 90000, SIMPAN = 12 * 36e5, SENDIRI = 36e5, AWAL = 'k~';
const PERIBADI = ['arah', 'balas', 'lapor', 'buat', 'taip'];
export const satuNama = t => String(t || '').trim().split(/\s+/)[0].slice(0, 14);
export const idKota = (uid, anak) => AWAL + uid + '_' + anak;
export const orangKota = i => String(i).startsWith(AWAL);
export const bacaIdKota = i => { const t = String(i).slice(AWAL.length), n = t.indexOf('_'); return orangKota(i) && n > 0 ? { uid: t.slice(0, n), anak: t.slice(n + 1) } : null; };

export async function cariKumpulan(uid, panggil, { kini = Date.now(), stor = globalThis.localStorage, paksa = false } = {}) {
  const K = 'mle_kump_' + uid; if (!paksa) try { const d = JSON.parse(stor.getItem(K)); if (d && d.id && kini - d.t < (d.bil > 1 ? SIMPAN : SENDIRI)) return d; } catch (e) { /* tiada simpanan */ }
  const r = await panggil(), d = { id: r.id, bil: r.bil, t: kini }; try { stor.setItem(K, JSON.stringify(d)); } catch (e) { /* penuh */ } return d;
}
// Senarai bandar yang ada orang: { 1: [dok, ...], 2: [...] }
export function kira(dok, saya, kini = Date.now()) {
  const b = {}; for (const d of dok) { if (!d || d.on !== 1 || Math.abs(kini - d.masa) > SEGAR || idKota(d.owner_uid, d.anak_id) === saya) continue; const n = Math.max(1, Math.min(99, Math.floor(+d.bdr) || 1)); (b[n] = b[n] || []).push(d); } return b;
}
export const pilihBandar = b => { let n = 1; while ((b[n] || []).length >= HAD) n++; return n; };
export async function bacaBandar(FP, g, saya) {
  const f = FP.fs, q = await f.getDocs(f.query(f.collection(FP.db, 'mle_kota'), f.where('kumpulan', '==', g), f.where('on', '==', 1))), a = []; q.forEach(d => a.push(d.data())); return kira(a, saya);
}
export function ciptaKota({ FP, uid, id, kumpulan, bdr, kel, ambil, ubah, jam }) {
  return ciptaBersama({
    FP, uid, id, ubah, jam, koleksi: 'mle_kota', syarat: [['kumpulan', '==', kumpulan], ['bdr', '==', bdr]], tambah: { kumpulan, bdr, kel: satuNama(kel) }, awasSendiri: true,
    ambil: () => { const d = ambil(); return { ...d, nama: satuNama(d.nama) || 'Pemain' }; },
    kunci: d => d.owner_uid && d.owner_uid !== uid ? idKota(d.owner_uid, d.anak_id) : ''
  });
}
// Kawan yang diluluskan parents kedua-dua pihak (mle-kawan.js). mle_rakan/{uid_anak}.boleh = akaun yang boleh baca dokumen ini
export function ciptaRakan({ FP, uid, id, rakan, ambil, ubah, jam }) {
  rakan = rakan.slice(0, 10);   // had dalam rules
  const sah = new Set(rakan.map(k => idKota(k.uid, k.anak)));
  return ciptaBersama({ FP, uid, id, ubah, jam, koleksi: 'mle_rakan', syarat: [['boleh', 'array-contains', uid]], tambah: { boleh: [...new Set(rakan.map(k => k.uid))] },
    ambil: () => { const d = ambil(); return { ...d, nama: satuNama(d.nama) || 'Pemain' }; },
    kunci: d => d.owner_uid && sah.has(idKota(d.owner_uid, d.anak_id)) ? idKota(d.owner_uid, d.anak_id) : '' });
}
// Satukan semua saluran supaya game guna satu objek sahaja
export function gabung(rumah) {
  let kota = null, rakan = null; const pilih = i => !orangKota(i) ? rumah : rakan && !(kota && kota.kawan(i)) ? rakan : kota, luar = () => [kota, rakan].filter(Boolean);
  return {
    set kota(k) { if (kota) kota.tamat(); kota = k; }, get kota() { return kota; }, get ralat() { return rumah.ralat; },
    set rakan(k) { if (rakan) rakan.tamat(); rakan = k; }, get rakan() { return rakan; },
    senarai: () => { const a = rumah.senarai().concat(kota ? kota.senarai() : []); return rakan ? a.concat(rakan.senarai().filter(k => !a.some(x => x.id === k.id))) : a; }, serumah: () => rumah.senarai(), semua: () => rumah.semua(), sepupu: () => kota ? kota.semua() : [],
    kawan: i => { const c = pilih(i); return c ? c.kawan(i) : null; },
    khas(o, ke) {   // ke = id kawan: hantar ke saluran dia sahaja
      if (ke) { const c = pilih(ke); if (c) c.khas(o); return; } rumah.khas(o); if (!luar().length) return; const p = Object.fromEntries(Object.entries(o).filter(([k]) => !PERIBADI.includes(k))); if (Object.keys(p).length) luar().forEach(c => c.khas(p));
    },
    tik() { rumah.tik(); luar().forEach(c => c.tik()); }, rehat() { rumah.rehat(); luar().forEach(c => c.rehat()); }, tamat() { rumah.tamat(); luar().forEach(c => c.tamat()); kota = rakan = null; }
  };
}
