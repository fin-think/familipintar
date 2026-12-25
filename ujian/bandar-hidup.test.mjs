// node ujian/bandar-hidup.test.mjs - satu kehidupan penuh: kerja, kahwin, anak sampai 17 tahun, generasi baru
import assert from 'node:assert/strict';
import * as E from '../app/bandar-ekonomi.js?v=26';
import * as F from '../app/bandar-fasa.js?v=26';
import * as H from '../app/bandar-hidup.js';
import { BANK } from '../app/bandar-soalan.js';
let seed = 5; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const k in F.KURSUS) { const K = H.KERJAYA[k]; assert(K, k); assert(K.nama, k); for (const x of K.soal) assert(BANK[x] || ['mt', 'bm', 'sj'].includes(x), x); }
function hidup(kursus, tahap, tepat, rumah, majlis, gaya = {}) {
  const s = F.mulaHidup({}, 12); s.spm = Object.fromEntries(Object.keys(F.SUBJEK).map(k => [k, 90]));
  const ma = w => { if (E.makanPercuma(s, E.tempatTidur(s))) { if (E.milik(s) && w !== 'tengah') E.masak(s); else E.makan(s, 'nasi'); } };
  if (kursus) {
    F.masukUni(s, { laluan: tahap, kursus, uni: 'awam', biaya: 'pembiayaan', tinggal: 'asrama' }); let n = 0;
    while (s.fasa === 'uni') { if (s.uni.konvo && !F.bayarKonvo(s)) break; s.kenyang = 80; s.sihat = 90; if (gaya.sambilan || s.uni.konvo) { if (!s.kerja) E.mulaKerja(s, 'kerja'); s.jam = 8; while (!E.halangKerja(s)) { E.tamatSyif(s, 3); s.kenyang = 80; } } s.uni.titik = 15; s.uni.periksa = 4; s.kosMakan = 14; s.mkn = { sarapan: 1, tengah: 1, malam: 1 }; E.tidur(s, true, r); F.lompat(s); assert(++n < 20); }
  } else F.terusKerja(s);
  const mula = E.nilaiBersih(s), k = H.kerjayaKu(s) || 'kerja'; let malam = 0, ev = 0, kahwinHari = 0, zak = 0, sedia = 0, tolak = 0; const jejak = [];
  E.mulaKerja(s, 'kerja');
  const hari = () => {
    if (k !== 'kerja' && s.kerja === 'kerja') { if (E.halangMohon(s, k) && !F.buatPersediaan(s)) sedia = s.hariFasa; if (!E.halangMohon(s, k)) E.mulaKerja(s, k); }
    ma('sarapan'); s.jam = Math.max(s.jam, 8); if (!E.halangKerja(s)) E.tamatSyif(s, Math.round(5 * tepat)); if (E.perluMakan(s)) E.makan(s, 'nasi'); s.jam = Math.max(s.jam, 13); if (E.perluMakan(s)) E.makan(s, 'nasi'); if (!E.halangKerja(s)) E.tamatSyif(s, Math.round(5 * tepat)); s.jam = Math.max(s.jam, 19); ma('malam');
    if (gaya.kereta && !s.kereta && s.kerja === k && s.tunai > 15000) { if (E.beliKereta(s, gaya.kereta, '#fff', 'biaya')) tolak++; }
    if (s.anak) { if (!s.anak.main) H.mainAnak(s); if (!s.anak.ajar) H.ajarAnak(s, 3); if (malam % 2 && s.tunai > 9000) H.tabung(s, 1000); if (s.tunai > 25000 && !s.haji) { H.tabungHaji(s, 5000); H.pergiHaji(s); } } if (s.zakat && !H.bayarZakat(s)) zak++;
    if (s.fasa === 'kerja' && !H.halangKahwin(s) && s.tunai > H.KAHWIN.majlis[majlis].kos + 3000) { assert.equal(H.kahwin(s, majlis, { nama: 'A' }), ''); kahwinHari = s.hariFasa; }
    if (rumah && !E.milik(s) && s.anak && s.tunai > E.kiraBiaya(rumah).deposit + 5000) { if (E.beliRumah(s, rumah, 'biaya')) tolak++; }
    if (s.sihat < 40) H.rawat(s); if (s.anak && !s.takaful) s.takaful = 1;
    const L = E.tidur(s, true, r), X = H.lompatHidup(s, F.lompat(s), L, r); malam++; if (X.peristiwa) ev++; if (s.tanya === 'kawan') H.pinjamKawan(s); s.tanya = ''; assert(s.tunai >= 0 && s.simpan >= 0 && Number.isFinite(E.nilaiBersih(s))); assert(malam < 80, 'terlalu lama'); if (malam % 3 === 0) jejak.push(Math.round(s.tunai / 1000)); return X;
  };
  let X; do X = hari(); while (!X.lahir); H.lahir(s, 'Adik', 'P', {}); const nk = E.nilaiBersih(s), uk = s.umurW; do X = hari(); while (!X.tamatAnak);
  assert.equal(s.anak.umur, 17); const b = H.generasiBaru(s); assert.equal(b.simpan, s.tabungAnak || 0); assert(b.ilmu.bm > 30); assert.equal(b.generasi, 2);
  return `${kursus || 'SPM'}: mula ${mula}, sedia hari ${sedia}, kahwin hari ${kahwinHari} (umur ${Math.floor(uk)}), gaji akhir ${E.gajiBulan(s)}, nilai ${nk} -> ${E.nilaiBersih(s)}, tunai ribu ${jejak}, rumah ${s.rumah}, kereta ${s.kereta && s.kereta.jenis}, bank tolak ${tolak}, tunggak ${s.tunggakan}, zakat ${s.jumZakat || 0}, haji ${s.haji || '-'}, kwsp ${s.kwsp}, tabung ${s.tabungAnak || 0}, hutang belajar ${s.hutangBelajar || 0}`;
}
console.log(hidup('perubatan', 'asasi', .9, 'teres', 'dewan', { sambilan: 1, kereta: 'keluarga' })); console.log(hidup('niaga', 'stpm', .8, 'teres', 'kecil', { kereta: 'kecil' })); console.log(hidup('seni', 'diploma', .6, 'kampung', 'kecil', { kereta: 'kecil' })); console.log(hidup('automotif', 'tvet', .7, 'kampung', 'dewan')); console.log(hidup('', '', .5, '', 'kecil'));
// pinjaman segera membesar; pintu fasa; haji; zakat
let s = F.mulaHidup({}, 12); s.spm = {}; for (const k in F.SUBJEK) s.spm[k] = 50; F.terusKerja(s); H.ambilSegera(s); assert.equal(E.nilaiBersih(s), 500); for (let i = 0; i < 4; i++) H.lompatHidup(s, F.lompat(s), {}, () => .9); assert.equal(s.riba, 6221); assert(E.halangMohon(s, 'bank'));
s.layak = 'ijazah'; s.uni = { kursus: 'it', png: [3] }; assert.match(E.halangMohon(s, 'kj_it'), /persediaan/); assert.equal(E.halangMohon(s, 'makan'), ''); s.tunai = 2000; assert.equal(F.buatPersediaan(s), ''); assert.equal(s.tunai, 0); assert.equal(E.halangMohon(s, 'kj_it'), '');
s.riba = 0; s.kerja = 'kerja'; s.tunai = 50000; assert.equal(H.kosHaji(s), 15000); H.tabungHaji(s, 10000); assert(H.pergiHaji(s)); H.tabungHaji(s, 10000); s.sihat = 90; assert.equal(H.pergiHaji(s), ''); assert.equal(s.tunai, 35000); assert(H.pergiHaji(s));
s.tunai = 40000; H.semakZakat(s); assert(!s.zakat); H.semakZakat(s); assert.equal(s.zakat, 1000); assert.equal(H.bayarZakat(s), '');
console.log('LULUS hidup');
