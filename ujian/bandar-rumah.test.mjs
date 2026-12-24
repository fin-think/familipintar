// node ujian/bandar-rumah.test.mjs : kebersihan diri, bilangan bilik dan reka bentuk rumah
import assert from 'node:assert/strict'; import * as E from '../app/bandar-ekonomi.js?v=20';
const s = E.baru({}); s.kenyang = 90; assert(!E.adaLalat(s)); E.lalu(s, 5); assert(E.adaLalat(s), 'tak mandi sampai tengah hari: ada lalat'); const r = E.mandi(s); assert(!r.ralat && r.sihat === 3); assert.equal(s.bersih, 100); assert(E.mandi(s).ralat);
E.tamatSenam(s, 'jog'); assert.equal(s.bersih, 88); s.jam = 7; s.bersih = 100; const h = s.sihat; let L = E.tidur(s, true, () => .5); assert(!L.kotor); assert(s.bersih > 30 && s.bersih < 45, 'mandi semalam: pagi masih tiada lalat, ' + s.bersih); s.bersih = 5; L = E.tidur(s, true, () => .5); assert(L.kotor);
delete s.bersih; assert.equal(E.kebersihan(s), 70); E.lalu(s, 1); assert(s.bersih > 60);   // simpanan lama
const q = E.baru({}); q.fasa = 'kerja'; q.tunai = 500000; assert.equal(E.binaan(q), null); assert.equal(E.kiraBiaya('teres').harga, 350000); assert.equal(E.kiraBiaya('teres', { bilik: 4, tema: 'ceria' }).harga, 450000);
assert.equal(E.beliRumah(q, 'teres', 'tunai', { bilik: 3, tema: 'ceria' }), ''); assert.equal(q.tunai, 100000); assert.equal(q.nilaiRumah, 400000); assert.deepEqual(E.binaan(q), { bilik: 3, tema: 'ceria' });
assert(E.ubahSuai(q, { bilik: 2, tema: 'ceria' })); assert(E.ubahSuai(q, { bilik: 3, tema: 'ceria' })); assert.equal(E.kosUbah(q, { bilik: 4, tema: 'putih' }), 53000); assert.equal(E.ubahSuai(q, { bilik: 4, tema: 'putih' }), ''); assert.equal(q.tunai, 47000); assert.equal(q.nilaiRumah, 450000);
assert.equal(E.jualRumah(q), ''); assert.equal(E.binaan(q), null); q.rumah = 'kampung'; q.nilaiRumah = 180000; delete q.binaan; assert.deepEqual(E.binaan(q), E.binaanLalai());   // rumah dibeli sebelum ciri ini
console.log('LULUS rumah');
