// node ujian/bandar-ekonomi.test.mjs
import assert from 'node:assert/strict';
import * as E from '../app/bandar-ekonomi.js';
let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// soalan: jawapan sentiasa ada dalam 3 pilihan berbeza dan tidak negatif
for (let t = 0; t < 4; t++) for (let i = 0; i < 5000; i++) {
  const q = E.soalan(t, r);
  assert.equal(new Set(q.pilihan).size, 3); assert(q.pilihan.includes(q.jawapan)); assert(q.pilihan.every(x => x >= 0 && Number.isInteger(x)), q.teks);
}
// jumlah wang terpelihara: nilai bersih hanya berubah melalui masuk/keluar
let s = E.baru({});
assert.equal(E.nilaiBersih(s), 5000);
E.simpanMasuk(s, 1000); E.beliLabur(s, 'emas', 500); assert.equal(E.nilaiBersih(s), 5000);
E.jualLabur(s, 'emas'); E.simpanKeluar(s, 9999); assert.equal(s.tunai, 5000);
// pembiayaan: deposit 1200, hutang 4800 + 480
assert.equal(E.beliRumah(s, 'kampung', 'biaya'), ''); assert.equal(s.tunai, 3800); assert.equal(s.baki, 5280); assert.equal(E.nilaiBersih(s), 4520);
assert.equal(E.jualRumah(s), ''); assert.equal(s.tunai, 4520);
// habis bayar ansuran dalam 60 hari
s = E.baru({}); s.tunai = 99999; E.beliRumah(s, 'teres', 'biaya'); let h = 0; while (s.baki) { E.tidur(s, true, r); s.sihat = 100; h++; } assert.equal(h, 60);
// tiada duit langsung: tunggakan, bukan tunai negatif
s = E.baru({}); s.tunai = 10; for (let i = 0; i < 14; i++) { E.lalu(s, 15); E.tidur(s, false, r); assert(s.tunai >= 0 && s.simpan >= 0 && s.sihat >= 0); } assert(s.tunggakan > 0); assert(s.pengsan > 0);
console.log('tunggakan selepas 14 hari cuai:', s.tunggakan, 'pengsan', s.pengsan);
// gaya main
function main(syif, betul, menu, hari, beli) {
  const s = E.baru({}); const skor = [];
  for (let d = 0; d < hari; d++) {
    E.makan(s, menu); for (let i = 0; i < syif; i++) { if (!E.halangKerja(s)) E.tamatSyif(s, betul); E.makan(s, menu); }
    E.lalu(s, Math.max(0, 21 - s.jam));
    if (beli && !E.milik(s) && s.hari > 7) E.beliRumah(s, 'kampung', 'biaya');
    const L = E.tidur(s, true, r); if (L.minggu) skor.push(L.minggu.jumlah);
  }
  return `nilai ${E.nilaiBersih(s)} tunai ${s.tunai} sihat ${s.sihat | 0} kenyang ${s.kenyang | 0} pangkat ${E.pangkat(s)} skor ${skor}`;
}
console.log('rajin 2 syif', main(2, 4, 'nasi', 28));
console.log('rajin + beli rumah', main(2, 4, 'nasi', 28, true));
console.log('1 syif', main(1, 3, 'nasi', 28));
console.log('makan segera', main(2, 4, 'segera', 28));
console.log('tak kerja', main(0, 0, 'nasi', 28));
console.log('LULUS');
// tidur berturut-turut tanpa makan mesti menjejaskan kesihatan
s = E.baru({}); for (let i = 0; i < 4; i++) E.tidur(s, true, r); assert(s.pengsan > 0 || s.sihat < 50, 'tidur tanpa makan: sihat ' + s.sihat);
