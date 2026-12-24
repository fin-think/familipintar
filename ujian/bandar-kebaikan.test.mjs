// node ujian/bandar-kebaikan.test.mjs
import assert from 'node:assert/strict'; import * as K from '../app/bandar-kebaikan.js'; import * as E from '../app/bandar-ekonomi.js?v=16'; import { AYAT } from '../app/bandar-bersama.js';
const s = E.baru({}); assert(K.catat(s, 'salam', 'bank')); assert(!K.catat(s, 'salam', 'bank'), 'orang sama sekali sehari'); for (const d of 'abcdef') K.catat(s, 'salam', d); assert.equal(s.baik.jum, K.HAD_JENIS); assert(!K.catat(s, 'xx'));
for (let i = 0; i < 9; i++) { K.catat(s, 'terima', i); K.catat(s, 'syukur', i); K.catat(s, 'khidmat', i); } assert.equal(s.baik.jum, K.HAD_HARI); assert(!K.adaKejutan(s));
s.hari++; for (const k of ['salam', 'terima', 'syukur']) K.catat(s, k, 'x'); assert(K.adaKejutan(s)); let r = K.ambilKejutan(s); assert.equal(r.hadiah, 50); assert(!r.istiqamah && r.sebab.includes('ucap terima kasih')); assert(!K.adaKejutan(s)); assert.equal(K.ambilKejutan(s), null);
for (let i = 0; i < 4; i++) { s.hari++; for (const k of ['salam', 'terima', 'syukur']) K.catat(s, k, 'x'); } r = K.ambilKejutan(s); assert(r.istiqamah && r.hadiah === 100); s.hari += 2; K.catat(s, 'salam', 'q'); assert.equal(s.baik.turut, 0);
// hint: paling banyak 2 sehari, satu setiap jenis, berhenti bila dah biasa
const t = E.baru({}); assert(K.bolehHint(t, 'salam')); K.ambilHint(t, 'salam'); assert(!K.bolehHint(t, 'salam')); K.ambilHint(t, 'terima'); assert(!K.bolehHint(t, 'syukur')); t.hari++; assert(K.bolehHint(t, 'salam')); for (let i = 0; i < 4; i++) K.catat(t, 'salam', i); assert(!K.bolehHint(t, 'salam')); assert(K.bolehHint(t, 'terima'));
for (const k in K.HINT) { assert(K.JENIS[k]); const ada = new Set(); for (let i = 0; i < K.HINT[k].length; i++) { const q = K.ambilHint(E.baru({}), k); assert(q.pilihan.includes(q.betul) && new Set(q.pilihan).size === 3 && q.sebab.length > 20); } const u = E.baru({}); for (const _ of K.HINT[k]) ada.add(K.ambilHint(u, k).soal); assert.equal(ada.size, K.HINT[k].length); }
for (const [, x] of K.CAKAP) assert(AYAT.includes(x), x);
for (let h = 1; h < 40; h++) { const q = E.baru({}); q.hari = h; const a = K.sampahHari(q); assert.equal(new Set(a.map(x => x.id)).size, 3); K.catat(q, 'sampah', a[0].id); assert.equal(K.sampahHari(q).length, 2); }
console.log('LULUS kebaikan');
