/* bandar-keluarga.js - Ayah dan Ibu main sekali: arahan kepada anak, laporan siap, terima kasih. Tiada UI, tiada 3D.
 * Semua dihantar melalui dokumen mle_bandar pemain sendiri (rules sedia ada):
 *   ibu bapa tulis  arah: [{ id, ke, j, upah }]  dan  balas: [{ id, ke, j }]
 *   anak tulis      lapor: [id]                  dan  buat: id (sedang dibuat)
 * Senarai penuh disimpan dalam simpanan masing-masing, jadi arahan tetap tunggu walaupun salah seorang tak main.
 */
export const INDUK = { ayah: { id: 'induk_ayah', nama: 'Ayah', jantina: 'L', i: 1 }, ibu: { id: 'induk_ibu', nama: 'Ibu', jantina: 'P', i: 0 } };   // i = kedudukan bot dalam rumah
export const indukId = id => Object.keys(INDUK).find(k => INDUK[k].id === id) || '';
export const ARAHAN = {
  teh: { nama: 'Buat air teh', ikon: '🍵', suruh: 'Tolong buatkan air teh, ya.' },
  urut: { nama: 'Urut bahu', ikon: '💆', suruh: 'Boleh tolong urut bahu?' },
  pinggan: { nama: 'Basuh pinggan', ikon: '🍽️', suruh: 'Tolong basuh pinggan, ya.' },
  sapu: { nama: 'Sapu rumah', ikon: '🧹', suruh: 'Tolong sapu habuk di rumah.' },
  siram: { nama: 'Siram pokok', ikon: '🪴', suruh: 'Tolong siram pokok depan rumah.' },
  barang: { nama: 'Beli barang', ikon: '🛒', suruh: 'Tolong beli barang di Pasar Mini.' },
  mandi: { nama: 'Pergi mandi', ikon: '🚿', suruh: 'Pergi mandi dulu, bagi segar.' },
  solat: { nama: 'Solat', ikon: '🕌', suruh: 'Jangan lupa solat, ya.' }
};
export const UPAH = [0, 5, 10, 20], HAD = { tunggu: 3, upahSehari: 40, hari: 7 };
const cari = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null, senarai = x => Array.isArray(x) ? x : [];
// ---- ibu bapa ----
export function hantar(s, ke, j, upah, kini = Date.now()) {
  if (!cari(ARAHAN, j) || !ke) return 'Arahan tidak sah.'; const a = s.arah = senarai(s.arah).filter(x => x.st !== 'siap' || kini - x.masa < 3 * 864e5), t = a.filter(x => x.ke === ke && x.st === 'tunggu');
  if (t.some(x => x.j === j)) return 'Arahan ini dah dihantar. Tunggu dia siapkan.'; if (t.length >= HAD.tunggu) return `Dah ada ${HAD.tunggu} arahan menunggu. Tunggu dia siapkan dulu.`;
  a.push({ id: kini.toString(36) + Math.random().toString(36).slice(2, 6), ke, j, upah: UPAH.includes(+upah) ? +upah : 0, masa: kini, st: 'tunggu' }); return '';
}
export const batal = (s, id) => { s.arah = senarai(s.arah).filter(x => x.id !== id || x.st !== 'tunggu'); };
export function semakLapor(s, anak) {   // anak = dokumen anak-anak; pulangkan arahan yang baru siap
  const baru = []; for (const x of senarai(s.arah)) if (x.st === 'tunggu' && anak.some(d => d.id === x.ke && senarai(d.lapor).includes(x.id))) { x.st = 'lapor'; baru.push(x); } return baru;
}
export const tungguBalas = s => senarai(s.arah).filter(x => x.st === 'lapor');
export function balas(s, id, j) { const x = senarai(s.arah).find(q => q.id === id && q.st === 'lapor'); if (!x) return false; x.st = 'siap'; s.balas = senarai(s.balas).concat({ id, ke: x.ke, j: j === 'peluk' ? 'peluk' : 'kasih' }).slice(-10); return true; }
export const siaran = (s, kini = Date.now()) => ({ arah: senarai(s.arah).filter(x => x.st === 'tunggu' && kini - x.masa < HAD.hari * 864e5).map(({ id, ke, j, upah }) => ({ id, ke, j, upah })), balas: senarai(s.balas) });
// ---- anak ----
export function arahanSaya(s, induk, saya) {   // induk = dokumen ibu bapa, termasuk yang tak main sekarang
  const siap = senarai(s.arahSiap), a = []; for (const d of induk) if (indukId(d.id)) for (const x of senarai(d.arah)) if (x && x.ke === saya && cari(ARAHAN, x.j) && typeof x.id === 'string' && !siap.includes(x.id)) a.push({ id: x.id, j: x.j, upah: UPAH.includes(x.upah) ? x.upah : 0, dari: d.id, nama: String(d.nama || INDUK[indukId(d.id)].nama).slice(0, 14) }); return a;
}
export function siapkan(s, a) {   // pulangkan upah selepas had sehari
  if (senarai(s.arahSiap).includes(a.id)) return 0; s.arahSiap = senarai(s.arahSiap).concat(a.id).slice(-60); s.lapor = senarai(s.lapor).concat(a.id).slice(-12);
  const u = s.upahHari && s.upahHari.hari === s.hari ? s.upahHari : { hari: s.hari, jum: 0 }, beri = Math.max(0, Math.min(a.upah, HAD.upahSehari - u.jum)); u.jum += beri; s.upahHari = u; return beri;
}
export function balasanBaru(s, induk, saya) {
  const lihat = senarai(s.balasLihat), a = []; for (const d of induk) if (indukId(d.id)) for (const x of senarai(d.balas)) if (x && x.ke === saya && typeof x.id === 'string' && !lihat.includes(x.id)) a.push({ id: x.id, j: x.j, dari: d.id, nama: String(d.nama || INDUK[indukId(d.id)].nama).slice(0, 14) });
  if (a.length) s.balasLihat = lihat.concat(a.map(x => x.id)).slice(-60); return a;
}
