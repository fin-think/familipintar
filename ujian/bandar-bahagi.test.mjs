// node ujian/bandar-bahagi.test.mjs
import assert from 'node:assert/strict'; import * as B from '../app/bandar-bahagi.js?v=32'; import * as E from '../app/bandar-ekonomi.js?v=32'; import * as F from '../app/bandar-fasa.js?v=32'; import * as H from '../app/bandar-hidup.js?v=32';
const jum = s => s.tunai + s.simpan + Object.values(s.labur).reduce((a, l) => a + l.kos, 0) + (s.jumSedekah || 0);
const a = F.mulaHidup({}, 10); E.tidur(a); const X = F.lompat(a); assert.equal(B.duitMasuk(a, X), 150); let j0 = jum(a); const o = B.buat(a, 150, B.cadang(a, 150)); assert.deepEqual(o, { simpan: 45, labur: 0, sedekah: 15, belanja: 90 }); assert.equal(jum(a), j0); assert.equal(B.rumusan(a).bintang, 3); assert.equal(B.rumusan(a).lagi, 155);
B.buat(a, 100, { simpan: 0, labur: 50, sedekah: 0 }); assert.equal(E.nilaiLabur(a), 0, 'pelajar belum boleh labur');
for (const [t, k] of [['spm'], ['diploma', 'it'], ['ijazah', 'perubatan']]) for (const kaya of [0, 60000]) {
  const s = F.mulaIkutUmur({}, 30); F.mulaKerjaDewasa(s, t, k); s.kerja = H.kerjayaKu(s) || 'kerja'; s.simpan = kaya; s.kereta = { jenis: 'kecil', nilai: 40000, baki: 40000, ansuran: 500, minyak: 50, keadaan: 90 }; const r = E.tamatSyif(s, 5), asal = JSON.stringify(s), bil = B.bilMalam(s); assert.equal(JSON.stringify(s), asal, 'anggaran bil tak ubah save'); assert(bil > 0);
  const p = B.cadang(s, r.gaji, bil); assert.equal(p.labur, kaya ? 10 : 0, 'dana kecemasan dulu'); const kr = B.kurangBil(s, r.gaji, p, bil); assert(!kr || !(p.labur + p.sedekah), 'cadangan tak buat bil tertunggak'); j0 = jum(s); B.buat(s, r.gaji, p, 'roti'); assert.equal(Math.round(jum(s)), Math.round(j0)); if (kaya) assert(s.labur.roti.kos > 0);
  const q = JSON.parse(JSON.stringify(s)), L = E.tidur(q, true, () => .9), Y = F.lompat(q); H.lompatHidup(q, Y, L, () => .9); if (!kr) assert.equal(q.tunggakan, 0); console.log(t, kaya, 'gaji', r.gaji, 'bil', bil, JSON.stringify(p));
}
assert.equal(B.buat(F.mulaHidup({}, 10), 0, { simpan: 50 }), null); console.log('LULUS bahagi');
