/* bandar-kota.js - Keluarga besar: ahli myNasab dari akaun lain main dalam bandar yang sama.
 * Adik-beradik satu akaun kekal guna mle_bandar (bandar-bersama.js). Fail ini tambah saluran kedua:
 *   mle_kota/{uid}_{anak} = { kumpulan, bdr, owner_uid, anak_id, kel, nama, w, fs, t, x, z, ... }
 * Kumpulan = buatapa_kumpulan/{induk teratas}_keluarga, dikira oleh Cloud Function bahiKeluarga (sama dengan BAHI).
 * Asalnya tutup. Ibu bapa benarkan setiap anak dalam myKids: mynasab_users/{uid}.mle_izin = { [anak]: true }.
 * Arahan, laporan dan upah tidak pernah dihantar ke saluran ini.
 */
import { ciptaBersama } from './bandar-bersama.js?v=26';
export const HAD = 8, SEGAR = 90000, SIMPAN = 12 * 36e5, AWAL = 'k~';
const PERIBADI = ['arah', 'balas', 'lapor', 'buat'];
export const satuNama = t => String(t || '').trim().split(/\s+/)[0].slice(0, 14);
export const idKota = (uid, anak) => AWAL + uid + '_' + anak;
export const orangKota = i => String(i).startsWith(AWAL);
// Ayah/Ibu dah masuk dengan kata laluan, jadi cukup ada seorang anak yang dibenarkan
export const dibenarkan = (izin, anak) => { const z = izin && typeof izin === 'object' ? izin : {}; return anak.startsWith('induk_') ? Object.entries(z).some(([k, v]) => v === true && !k.startsWith('diri_')) : z[anak] === true; };

export async function cariKumpulan(uid, panggil, { kini = Date.now(), stor = globalThis.localStorage, paksa = false } = {}) {
  const K = 'mle_kump_' + uid; if (!paksa) try { const d = JSON.parse(stor.getItem(K)); if (d && d.id && d.bil > 1 && kini - d.t < SIMPAN) return d; } catch (e) { /* tiada simpanan */ }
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
// Satukan dua saluran supaya game guna satu objek sahaja
export function gabung(rumah) {
  let kota = null; const pilih = i => orangKota(i) ? kota : rumah;
  return {
    set kota(k) { if (kota) kota.tamat(); kota = k; }, get kota() { return kota; }, get ralat() { return rumah.ralat; },
    senarai: () => rumah.senarai().concat(kota ? kota.senarai() : []), serumah: () => rumah.senarai(), semua: () => rumah.semua(),
    kawan: i => { const c = pilih(i); return c ? c.kawan(i) : null; },
    khas(o, ke) {   // ke = id kawan: hantar ke saluran dia sahaja
      if (ke) { const c = pilih(ke); if (c) c.khas(o); return; } rumah.khas(o); if (!kota) return; const p = Object.fromEntries(Object.entries(o).filter(([k]) => !PERIBADI.includes(k))); if (Object.keys(p).length) kota.khas(p);
    },
    tik() { rumah.tik(); if (kota) kota.tik(); }, rehat() { rumah.rehat(); if (kota) kota.rehat(); }, tamat() { rumah.tamat(); if (kota) kota.tamat(); kota = null; }
  };
}
