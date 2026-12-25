import assert from 'node:assert/strict';
import * as E from '../app/bandar-ekonomi.js?v=27';
import { SOALAN_SOLAT, JENIS, soalanSolat, turutan, QUNUT } from '../app/bandar-solat.js?v=27';
import { bacaan } from '../app/bandar-bacaan.js?v=27';
for (const w in E.SOLAT) for (const j of JENIS) for (const q of SOALAN_SOLAT[w][j]) { assert.equal(q.length, 5); assert.equal(new Set(q.slice(1, 4)).size, 3, q[0]); }
for (const w in E.SOLAT) assert(soalanSolat(w, 0, 1).jawapan === E.SOLAT[w].rakaat + ' rakaat');
assert.equal(Object.values(E.SOLAT).reduce((a, x) => a + x.rakaat, 0), 17);
assert(soalanSolat('subuh', 1, 1).teks.includes('sebelum solat fardu Subuh'));
for (let h = 0; h < 40; h++) for (const w in E.SOLAT) for (const n of [0, 1]) { const q = soalanSolat(w, n, h); assert(q.pilihan.includes(q.jawapan) && q.pilihan.length === 3); }
assert.deepEqual(turutan('subuh').slice(3, 7), [3, 4, QUNUT, 5]); for (const w of ['zohor', 'asar', 'maghrib', 'isyak']) assert(!turutan(w).includes(QUNUT));
assert(bacaan(QUNUT).length === 13);
// bayaran sekali sahaja, dua soalan, dan mula semula esok
const s = E.baru({}); const t = s.tunai; assert.equal(E.jawabKuiz(s, 'subuh', true), 2); assert.equal(E.jawabKuiz(s, 'subuh', false), 0); assert.equal(E.jawabKuiz(s, 'subuh', true), 0); assert.equal(s.tunai, t + 2); assert.equal(E.bilSolat(s), 0);
s.jam = 6.1; assert.equal(E.selesaiSolat(s, 'subuh', false).bil, 1); s.jam = 21; E.tidur(s, true); assert.equal(E.kuizSolat(s, 'subuh'), 0);
const lama = E.baru({}); delete lama.solat; assert.equal(E.kuizSolat(lama, 'asar'), 0); assert.equal(E.jawabKuiz(lama, 'asar', true), 2);
console.log('solat OK');
