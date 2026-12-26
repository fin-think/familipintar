// node ujian/bandar-fasa.test.mjs
import assert from 'node:assert/strict';
import * as E from '../app/bandar-ekonomi.js?v=29';
import * as F from '../app/bandar-fasa.js';
import { BANK, ambil } from '../app/bandar-soalan.js';
let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let bil = 0; for (const k in BANK) { const t = new Set(); for (const q of BANK[k]) { bil++; assert.equal(q.length, 6, q[1]); assert([1, 2].includes(q[0])); assert.equal(new Set(q.slice(2, 5)).size, 3, q[1]); assert(!t.has(q[1]), 'ulang ' + q[1]); t.add(q[1]); } for (const a of [1, 2]) assert(BANK[k].filter(q => q[0] === a).length >= 2, k + a); }
for (const k of [...Object.keys(BANK), 'mt']) for (const u of [7, 12, 14, 18]) for (let i = 0; i < 60; i++) { const q = ambil(k, u, r); assert.equal(new Set(q.pilihan).size, 3); assert(q.pilihan.includes(q.jawapan)); }
for (const k in F.KURSUS) for (const x of F.KURSUS[k].soal) assert(BANK[x] || ['mt', 'bm', 'sj'].includes(x), x);
function main(tepat, pilih, umur = 12) {
  const s = F.mulaHidup({}, umur), jwb = n => { let b = 0; for (let i = 0; i < n; i++) if (r() < tepat) b++; return b; }, sub = Object.keys(F.SUBJEK); let i = 0, malam = 0;
  const makan = () => { if (E.perluMakan(s) && E.makanPercuma(s, E.tempatTidur(s))) E.makan(s, 'nasi'); };
  assert.equal(s.tunai, 500); assert(F.halangSPM(s));
  while (!s.pilih) {
    makan(); s.jam = Math.max(s.jam, 7.5);
    if (F.hariSPM(s)) { assert.equal(F.halangSPM(s), ''); F.tamatSPM(s, Object.fromEntries(sub.map(k => [k, jwb(3)]))); makan(); }
    else { while (!F.halangKelas(s)) F.tamatBelajar(s, 'kelas', sub[i++ % 6], jwb(4)); assert.equal(s.belajar.kelas, 3); makan(); while (!F.halangUlang(s)) F.tamatBelajar(s, 'ulang', sub[i++ % 6], jwb(4)); }
    E.lalu(s, Math.max(0, 19.2 - s.jam)); makan(); E.tidur(s, true, r); F.lompat(s); assert(++malam < 10);
  }
  const p = F.purata(s), g = Object.values(s.spm).map(F.gred).join(' '); if (pilih === 'kerja') { F.terusKerja(s); assert.equal(s.fasa, 'kerja'); return `SPM ${p} ${g} -> kerja, tunai ${s.tunai}`; }
  const awal = s.tunai; F.masukUni(s, pilih); let X, sem = 0;
  do { makan(); s.jam = Math.max(s.jam, 8); while (!F.halangKuliah(s)) F.tamatKuliah(s, jwb(4)); makan(); while (s.jam < 15 && !F.halangUlang(s)) F.tamatBelajar(s, 'ulang', '', jwb(4)); s.jam = Math.max(s.jam, 14); F.tamatPeriksa(s, jwb(5)); E.lalu(s, Math.max(0, 19.2 - s.jam)); makan(); E.tidur(s, true, r); X = F.lompat(s); assert(s.tunai >= 0); assert(++sem < 20); } while (!X.tamat);
  const baki = `${s.tunai}+${s.simpan}-${s.tunggakan}`; let tunggu = 0; while (F.bayarKonvo(s)) { assert.equal(s.fasa, 'uni'); assert.equal(E.halangMohon(s, 'kerja'), ''); if (!s.kerja) E.mulaKerja(s, 'kerja'); s.jam = 8; s.kenyang = 90; s.sihat = 90; while (!E.halangKerja(s)) { E.tamatSyif(s, 3); s.mkn = { sarapan: 1, tengah: 1, malam: 1 }; s.kenyang = 90; } E.tidur(s, true, r); F.lompat(s); assert(++tunggu < 8, 'konvo tak tercapai'); }
  assert.equal(s.fasa, 'kerja'); assert.equal(s.rumah, 'ibubapa'); assert(pilih.laluan === 'ipg' || s.sedia === undefined);
  return `akhir uni ${baki}, tunggu konvo ${tunggu} hari | SPM ${p} ${g} | ${pilih.kursus} ${pilih.uni} ${pilih.biaya}: ${sem} sem, PNGK ${X.pngk}, umur ${s.umurW}, tunai ${awal}->${s.tunai}, simpan ${s.simpan}, hutang belajar ${s.hutangBelajar || 0}, tunggakan ${s.tunggakan}, sihat ${s.sihat | 0}`;
}
for (const t of [.95, .7, .4, .33]) console.log('tepat', t, main(t, 'kerja'));
console.log(main(.95, { laluan: 'asasi', kursus: 'perubatan', uni: 'awam', biaya: 'biasiswa', tinggal: 'asrama' }));
console.log(main(.7, { laluan: 'stpm', kursus: 'niaga', uni: 'awam', biaya: 'pembiayaan', tinggal: 'bilik' }));
console.log(main(.7, { laluan: 'asasi', kursus: 'it', uni: 'awam', biaya: 'sendiri', tinggal: 'ibubapa' }));
console.log(main(.7, { laluan: 'diploma', kursus: 'it', uni: 'swasta', biaya: 'pembiayaan', tinggal: 'asrama' }));
console.log(main(.2, { laluan: 'tvet', kursus: 'automotif', uni: 'awam', biaya: 'pembiayaan', tinggal: 'asrama' }));
// IPG: syarat, tiada yuran atau hutang, terus jadi cikgu
{ const q = { spm: { bm: 72, bi: 70, sj: 71, mt: 75, sn: 80, pi: 55 } }; assert(F.layakIPG(q)); q.spm.sn = 69; assert(!F.layakIPG(q)); q.spm = { bm: 90, bi: 49, sj: 90, mt: 90, sn: 90, pi: 90 }; assert(!F.layakIPG(q), 'BI mesti kepujian'); }
console.log('IPG', main(.95, F.mohonIPG));
{ const q = F.mulaHidup({}, 12); q.spm = { bm: 80, bi: 80, sj: 80, mt: 80, sn: 80, pi: 80 }; const b = F.masukUni(q, F.mohonIPG); assert.equal(q.uni.yuran, 0); assert.equal(b[0].jumlah, 530 * 8); assert(!q.hutangBelajar); assert.equal(q.umurW, 19); assert(!F.praktikum(q)); q.hariFasa = 5; assert(F.praktikum(q)); q.uni.konvo = 1; q.tunai = 6000; assert.equal(F.bayarKonvo(q), ''); assert.equal(q.kerja, 'kj_guru'); assert.equal(q.sedia, 1); }
// tak ambil SPM: hari yang sama diulang. Tak ambil peperiksaan: pointer 0
let s = F.mulaHidup({}, 12); s.hariFasa = 4; E.tidur(s, true, r); assert(F.lompat(s).spmBelum); assert.equal(s.hariFasa, 4);
F.tamatSPM(s, {}); assert.equal(s.spm.bm, 18); assert.equal(F.kredit(s), 0); assert(!F.bolehLaluan(s, 'diploma')); assert(F.bolehLaluan(s, 'tvet'));
assert(E.halangMohon(s, 'kerja')); F.terusKerja(s); assert(E.halangMohon(s, 'bank')); assert.equal(E.halangMohon(s, 'kerja'), '');
const nb = E.nilaiBersih(s); s.hutangBelajar = 1500; s.ansurBelajar = 150; s.tunai = 5000; const nb2 = E.nilaiBersih(s); for (let i = 0; i < 3; i++) F.lompat(s); assert.equal(s.hutangBelajar, 0); assert.equal(E.nilaiBersih(s), nb2);
// fasa pekerja: laporan keluar setiap 2 malam selepas mula
s = F.mulaHidup({}, 12); s.hari = 11; s.spm = { bm: 60, bi: 60, mt: 60, sn: 60, sj: 60, pi: 60 }; F.terusKerja(s); let hari = 0, L; do { s.sihat = 100; L = E.tidur(s, true, r); F.lompat(s); hari++; } while (!L.minggu); assert.equal(hari, 2); assert.equal(L.minggu.no, 1);
console.log(bil, 'soalan. LULUS fasa');
// Mula ikut umur sebenar
{ const G = await import('../app/bandar-fasa.js?v=29'), H = await import('../app/bandar-hidup.js?v=29'); for (const [u, p] of [[undefined, 'sekolah'], [0, 'sekolah'], [9, 'sekolah'], [17, 'sekolah'], [18, 'uni'], [24, 'uni'], [25, 'kerja'], [60, 'kerja']]) if (G.peringkatUmur(u) !== p) throw new Error('umur ' + u);
  const semak = (x, m) => { if (!x) throw new Error(m); }; const a = G.mulaIkutUmur({}, 10); semak(a.fasa === 'sekolah' && !a.pilih && !a.mulaU && a.tunai === 500, 'anak kekal Form 5');
  const b = G.mulaIkutUmur({}, 20); semak(b.pilih && G.senaraiKursus('ijazah').every(k => !G.kurangKursus(b, k, 'ijazah').length) && G.layakIPG(b), 'uni terbuka'); G.masukUni(b, { laluan: 'diploma', kursus: 'it', uni: 'awam', biaya: 'pembiayaan', tinggal: 'asrama' }); semak(b.fasa === 'uni' && b.umurW === 20 && !b.pilih, 'umur uni');
  for (const t of G.LAYAK_MULA) for (const k of t === 'spm' ? [''] : G.senaraiKursus(t)) { const c = G.mulaIkutUmur({}, 45); semak(!G.mulaKerjaDewasa(c, t, k), t + k); semak(c.fasa === 'kerja' && c.umurW === 45 && c.sedia && c.layak === t && !c.hutangBelajar && c.tunai === 2000, 'kerja ' + t + k); semak(t === 'spm' ? !H.kerjayaKu(c) : H.kerjayaKu(c) === 'kj_' + k, 'kerjaya ' + k); G.lompat(c); semak(c.hariFasa === 2, 'hari'); }
  semak(G.mulaKerjaDewasa(G.mulaIkutUmur({}, 45), 'ijazah', 'masakan'), 'kursus salah ditolak'); console.log('mula ikut umur OK'); }
