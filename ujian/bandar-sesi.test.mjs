import assert from 'node:assert/strict';
import { keputusan, ganjaran, upahBantu, betul, jumTabung, semakTabung, AKTIVITI, HADIAH, TABUNG } from '../app/bandar-sesi.js?v=34';
assert.equal(betul('10110'), 3); assert.equal(betul(undefined), 0);
const R = { a: { p: '11110', d: 1 }, b: { p: '11000', d: 1 }, c: { p: '1', d: 0 } };
let k = keputusan('lawan', ['a', 'b', 'c'], R, 'a'); assert.ok(k.menang && !k.seri && k.ramai); assert.equal(k.senarai[2].u, 'c');
assert.ok(!keputusan('lawan', ['a', 'b', 'c'], R, 'b').menang);
k = keputusan('lawan', ['a', 'b'], { a: { p: '110', d: 1 }, b: { p: '011', d: 1 } }, 'a'); assert.ok(k.seri && k.menang);
assert.ok(!keputusan('lawan', ['a', 'b'], { a: { p: '000', d: 1 }, b: { p: '000', d: 1 } }, 'a').menang);
k = keputusan('pasukan', ['a', 'b', 'c'], R, 'a'); assert.equal(k.perlu, 6); assert.equal(k.jum, 6); assert.ok(k.menang);   // yang keluar tak menaikkan sasaran
assert.ok(!keputusan('lawan', ['a', 'c'], { a: R.a, c: R.c }, 'a').ramai);   // tinggal seorang: tiada hadiah main bersama
const s = { hari: 1 }; assert.deepEqual([1, 2, 3, 4].map(() => ganjaran(s, 'lawan', true)), [15, 15, 15, 0]); s.hari = 2; assert.equal(ganjaran(s, 'lawan', false), 8); assert.equal(ganjaran({ hari: 1, induk: 'L' }, 'lawan', true), 0);
const h = { hari: 1 }; assert.equal([1, 2, 3, 4, 5, 6, 7].reduce(a => a + upahBantu(h), 0), HADIAH.hadBantu * HADIAH.bantu);
for (const j in AKTIVITI) assert.equal(HADIAH[j].length, 2);
const t = { tb: 100 }, L = [{ id: 'x', tb: 150 }, { id: 'k~U_1', tb: 999 }]; assert.equal(jumTabung(t, L), 250); assert.ok(!semakTabung(t, L)); t.tb = 160; assert.ok(semakTabung(t, L)); assert.ok(!semakTabung(t, L)); assert.equal(TABUNG, 300);
const baru = { tb: 0 }; assert.ok(!semakTabung(baru, [{ id: 'x', tb: 700 }])); assert.ok(!semakTabung(baru, []));   // pemain baru tak dapat hadiah lama
console.log('bandar-sesi lulus');
