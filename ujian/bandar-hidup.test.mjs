// node ujian/bandar-hidup.test.mjs - satu kehidupan penuh: kerja, kahwin, anak sampai 17 tahun, generasi baru
import assert from 'node:assert/strict';
import * as E from '../app/bandar-ekonomi.js?v=10';
import * as F from '../app/bandar-fasa.js?v=10';
import * as H from '../app/bandar-hidup.js';
import { BANK } from '../app/bandar-soalan.js';
let seed = 5; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const k in F.KURSUS) { const K = H.KERJAYA[k]; assert(K, k); assert(K.nama, k); for (const x of K.soal) assert(BANK[x] || ['mt', 'bm', 'sj'].includes(x), x); }
function hidup(kursus, tahap, tepat, rumah, majlis) {
  const s = F.mulaHidup({}, 12); s.spm = Object.fromEntries(Object.keys(F.SUBJEK).map(k => [k, 90]));
  if (kursus) { F.masukUni(s, { laluan: tahap, kursus, uni: 'awam', biaya: 'pembiayaan', tinggal: 'asrama' }); s.uni.titik = 15; s.uni.periksa = 4; while (s.fasa === 'uni') { s.uni.titik = 15; s.uni.periksa = 4; E.lalu(s, 1); s.kenyang = 80; s.sihat = 90; E.tidur(s, true, r); F.lompat(s); } } else F.terusKerja(s);
  const mula = E.nilaiBersih(s), k = H.kerjayaKu(s) || 'kerja'; assert.equal(H.kerjaDi(s, E.KERJA[k].tempat || k), k); E.mulaKerja(s, k); let malam = 0, ev = 0, kahwinHari = 0, zak = 0;
  const hari = () => {
    if (E.makanPercuma(s, E.tempatTidur(s))) E.makan(s, 'nasi'); s.jam = Math.max(s.jam, 8); if (!E.halangKerja(s)) E.tamatSyif(s, Math.round(5 * tepat)); if (E.perluMakan(s)) E.makan(s, 'nasi'); s.jam = Math.max(s.jam, 13); if (E.perluMakan(s)) E.makan(s, 'nasi'); if (!E.halangKerja(s)) E.tamatSyif(s, Math.round(5 * tepat)); s.jam = Math.max(s.jam, 19); if (E.makanPercuma(s, E.tempatTidur(s))) E.makan(s, 'nasi');
    if (s.anak) { if (!s.anak.main) H.mainAnak(s); if (!s.anak.ajar) H.ajarAnak(s, 3); if (malam % 2 && s.tunai > 300) H.tabung(s, 100); } if (s.zakat && !H.bayarZakat(s)) zak++;
    if (s.fasa === 'kerja' && !H.halangKahwin(s) && s.tunai > H.KAHWIN.majlis[majlis].kos + 200) { assert.equal(H.kahwin(s, majlis, { nama: 'A' }), ''); kahwinHari = s.hariFasa; } if (rumah && !E.milik(s) && s.tunai > E.kiraBiaya(rumah).deposit + 500 && s.anak) { E.beliRumah(s, rumah, 'biaya'); }
    if (s.sihat < 40) H.rawat(s); if (s.anak && !s.takaful) s.takaful = 1;
    const L = E.tidur(s, true, r), X = H.lompatHidup(s, F.lompat(s), L, r); malam++; if (X.peristiwa) ev++; if (s.tanya === 'kawan') H.pinjamKawan(s); s.tanya = ''; assert(s.tunai >= 0 && s.simpan >= 0 && Number.isFinite(E.nilaiBersih(s))); assert(malam < 80, 'terlalu lama'); return X;
  };
  let X; do X = hari(); while (!X.lahir); H.lahir(s, 'Adik', 'P', {}); const nk = E.nilaiBersih(s), uk = s.umurW; do X = hari(); while (!X.tamatAnak);
  assert.equal(s.anak.umur, 17); const b = H.generasiBaru(s); assert.equal(b.simpan, s.tabungAnak || 0); assert(b.ilmu.bm > 30); assert.equal(b.generasi, 2);
  return `${kursus || 'SPM'}: mula ${mula}, kahwin hari ${kahwinHari}, umur jadi ibu bapa ${Math.floor(uk)}, nilai ${nk} -> ${E.nilaiBersih(s)}, rumah ${s.rumah}, tunggakan ${s.tunggakan}, malam ${malam}, peristiwa ${ev}, zakat ${s.jumZakat || 0} (${zak}x), sayang ${s.anak.sayang}, ilmu ${s.anak.ilmu}, anak mula ${b.ilmu.bm}`;
}
console.log(hidup('perubatan', 'asasi', .9, 'teres', 'dewan')); console.log(hidup('seni', 'diploma', .6, 'kampung', 'kecil')); console.log(hidup('automotif', 'tvet', .7, 'kampung', 'dewan')); console.log(hidup('', '', .5, '', 'kecil'));
// pinjaman segera membesar; takaful melindungi; bengkel, masjid
let s = F.mulaHidup({}, 12); s.spm = {}; for (const k in F.SUBJEK) s.spm[k] = 50; F.terusKerja(s); H.ambilSegera(s); assert.equal(E.nilaiBersih(s), 500); for (let i = 0; i < 4; i++) H.lompatHidup(s, F.lompat(s), {}, () => .9); assert.equal(s.riba, 1037); assert(E.halangMohon(s, 'bank'));
s.tunai = 3000; assert.equal(H.bayarZakat(s), 'Tiada zakat perlu dibayar.'); H.semakZakat(s); assert(!s.zakat); H.semakZakat(s); assert.equal(s.zakat, 75); assert.equal(H.bayarZakat(s), '');
console.log('LULUS hidup');
