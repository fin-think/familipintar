// node ujian/bandar-ekonomi.test.mjs
import assert from 'node:assert/strict';
import * as E from '../app/bandar-ekonomi.js';
let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// soalan setiap kerja: jawapan ada dalam 3 pilihan berbeza, nombor bulat, tidak negatif
for (const k in E.KERJA) for (let t = 0; t < 4; t++) for (let i = 0; i < 4000; i++) {
  const q = E.soalan(t, r, k);
  assert.equal(new Set(q.pilihan).size, 3); assert(q.pilihan.includes(q.jawapan)); assert(q.pilihan.every(x => x >= 0 && Number.isInteger(x)), q.teks + q.pilihan);
}
// modal ikut pilihan mula; pindah tidak memberi modal lagi
assert.equal(E.nilaiBersih(E.baru({}, 'ibubapa')), 2000); assert.equal(E.nilaiBersih(E.baru({}, 'hotel')), 5000);
let s = E.baru({}, 'ibubapa'); E.sewa(s, 'bilik'); assert.equal(s.tunai, 2000);
// nilai bersih hanya berubah melalui masuk/keluar
s = E.baru({}); E.simpanMasuk(s, 1000); E.beliLabur(s, 'emas', 500); assert.equal(E.nilaiBersih(s), 5000);
E.jualLabur(s, 'emas'); E.simpanKeluar(s, 9999); assert.equal(s.tunai, 5000);
// pembiayaan: deposit 1200, hutang 4800 + 480, habis dalam 60 hari
assert.equal(E.beliRumah(s, 'kampung', 'biaya'), ''); assert.equal(s.baki, 5280); assert.equal(E.nilaiBersih(s), 4520); assert.equal(E.jualRumah(s), ''); assert.equal(s.tunai, 4520);
s = E.baru({}); s.tunai = 99999; E.beliRumah(s, 'teres', 'biaya'); let h = 0; while (s.baki) { E.tidur(s, true, r); s.sihat = 100; h++; } assert.equal(h, 60);
// waktu makan: terlepas ditolak sekali; makan menanda waktu; makanan ringan tidak dikira
s = E.baru({}); assert.deepEqual(E.lalu(s, 3.5), ['sarapan']); assert.deepEqual(E.lalu(s, 1), []); assert(s.sihat > 91.9 && s.sihat < 92.1);
s.jam = 12.5; E.makan(s, 'buah'); assert(!s.mkn.tengah); E.makan(s, 'nasi'); assert.equal(s.mkn.tengah, 1); assert.deepEqual(E.lalu(s, 4), []);
s = E.baru({}); s.jam = 9.5; E.masak(s); assert.equal(s.mkn.sarapan, 1); // masak bermula dalam waktu sarapan dikira
s = E.baru({}, 'ibubapa'); assert.equal(E.makanPercuma(s, 'parents'), ''); assert(E.makanPercuma(s, 'parents')); s.jam = 13; assert(E.makanPercuma(s, 'parents'));
s = E.baru({}); assert.equal(E.makanPercuma(s, 'parents'), ''); s.jam = 19.5; assert(E.makanPercuma(s, 'parents'), 'pelawat seminggu sekali'); assert(E.makanPercuma(s, 'hotel'));
// jam kerja
s = E.baru({}); assert(E.halangKerja(s)); E.mulaKerja(s, 'bank'); assert(E.halangKerja(s)); s.jam = 9; assert.equal(E.halangKerja(s), ''); s.jam = 14.1; assert(E.halangKerja(s));
// cuai: tiada nilai negatif, ada tunggakan
s = E.baru({}); s.tunai = 10; for (let i = 0; i < 14; i++) { E.lalu(s, 15); E.tidur(s, false, r); assert(s.tunai >= 0 && s.simpan >= 0 && s.sihat >= 0); } assert(s.tunggakan > 0 && s.pengsan > 0);
s = E.baru({}); for (let i = 0; i < 4; i++) E.tidur(s, true, r); assert(s.pengsan > 0 || s.sihat < 50);
// misi utama ikut turutan
s = E.baru({}, 'ibubapa'); assert.equal(E.semakMisi(s).length, 0); E.mulaKerja(s, 'kerja'); assert.equal(E.semakMisi(s)[0].id, 'kerja');
for (let i = 0; i < 3; i++) { E.simpanMasuk(s, 400); assert.equal(E.semakMisi(s).length, i === 2 ? 1 : 0); E.tidur(s, true, r); s.sihat = 100; }
E.beliLabur(s, 'emas', 100); for (let i = 0; i < 3; i++) E.tidur(s, true, r); assert.equal(E.semakMisi(s)[0].id, 'labur');
for (const m of E.MISI) { assert(m.teks(s)); assert(m.ke(s)); }

function main(tinggal, kerja, syif, betul, hari) {
  const s = E.baru({}, tinggal), skor = [], nilai = []; E.mulaKerja(s, kerja);
  for (let d = 0; d < hari; d++) {
    if (E.makanPercuma(s, E.tempatTidur(s)) ) E.makan(s, 'nasi');
    s.jam = Math.max(s.jam, E.KERJA[kerja].buka); if (syif > 0 && !E.halangKerja(s)) E.tamatSyif(s, betul); E.lalu(s, Math.max(0, 12.3 - s.jam)); if (E.perluMakan(s)) E.makan(s, 'nasi');
    E.lalu(s, Math.max(0, 13.5 - s.jam)); if (syif > 1 && !E.halangKerja(s)) E.tamatSyif(s, betul); E.lalu(s, Math.max(0, 19.5 - s.jam)); if (E.makanPercuma(s, E.tempatTidur(s))) E.makan(s, 'nasi');
    const L = E.tidur(s, true, r); if (L.minggu) skor.push(L.minggu.jumlah); if (s.hari % 7 === 1) nilai.push(E.nilaiBersih(s));
  }
  console.log(`${tinggal}/${kerja}/${syif} syif: nilai ${nilai} | sihat ${s.sihat | 0} kenyang ${s.kenyang | 0} skor ${skor}`);
}
for (const t of ['ibubapa', 'bilik', 'hotel']) { main(t, 'kerja', 2, 4, 42); main(t, 'kerja', 1, 4, 42); }
main('bilik', 'makan', 2, 4, 42); main('bilik', 'bank', 2, 4, 42);
console.log('LULUS');
