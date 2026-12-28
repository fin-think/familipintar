// node ujian/bandar-kota.test.mjs
import assert from 'node:assert/strict'; import * as K from '../app/bandar-kota.js'; import * as BD from '../app/bandar-badminton.js?v=34'; import { ciptaBersama } from '../app/bandar-bersama.js?v=34';
let jam = 1e12; const DB = {}, dengar = [], padan = (d, w) => w.every(([k, , v]) => d[k] === v), hebah = c => dengar.filter(q => q.c === c).forEach(q => q.f({ forEach: g => Object.values(DB[c] || {}).filter(d => padan(d, q.w)).forEach(d => g({ data: () => structuredClone(d) })) }));
const fs = { doc: (d, c, i) => ({ c, i }), collection: (d, c) => c, where: (...a) => a, query: (c, ...w) => ({ c, w }), onSnapshot: (q, f) => { const o = { ...q, f }; dengar.push(o); hebah(q.c); return () => dengar.splice(dengar.indexOf(o), 1); }, setDoc: async (r, d) => { (DB[r.c] = DB[r.c] || {})[r.i] = structuredClone(d); hebah(r.c); }, getDocs: async q => ({ forEach: g => Object.values(DB[q.c] || {}).filter(d => padan(d, q.w)).forEach(d => g({ data: () => d })) }) }, FP = { fs, db: 0 };
const main = (uid, id, x, bdr = 1) => { const q = { x, t: 'bandar', log: [] }, ambil = () => ({ nama: id + ' bin Penuh', w: '{}', t: q.t, x: q.x, z: 0, h: 0, g: 0 }), ubah = (j, k) => j !== 'data' && q.log.push(j + (k ? ':' + k.id : '')); q.b = K.gabung(ciptaBersama({ FP, uid, id, jam: () => jam, ambil, ubah })); q.b.kota = K.ciptaKota({ FP, uid, id, kumpulan: 'G_keluarga', bdr, kel: 'Hasn Ahmad', jam: () => jam, ambil, ubah }); return q; };
const maju = async (ms, a) => { for (let i = 0; i < ms; i += 100) { jam += 100; for (const q of a) q.b.tik(); await null; await null; await null; await null; } };
const a = main('U', 'a', 1), a2 = main('U', 'a2', 2), c = main('V', 'c', 3), S = [a, a2, c]; await maju(1500, S);
assert.deepEqual(a.b.senarai().map(k => k.id).sort(), ['a2', 'k~V_c'], 'adik-beradik sekali sahaja, sepupu sekali'); assert.deepEqual(c.b.senarai().map(k => k.id).sort(), ['k~U_a', 'k~U_a2']); assert.deepEqual(a.b.serumah().map(k => k.id), ['a2']);
const d = DB.mle_kota.U_a; assert.equal(d.nama, 'a'); assert.equal(d.kel, 'Hasn');
// arahan dan laporan keluarga sendiri tidak pernah keluar ke keluarga besar
a.b.khas({ arah: [{ id: 1 }], balas: [], lapor: [2], buat: 3 }); a.b.khas({ kata: { i: 1, n: 'q' } }); await maju(800, S); for (const k of ['arah', 'balas', 'lapor', 'buat']) assert(!(k in DB.mle_kota.U_a)); assert.equal(DB.mle_bandar.U_a.lapor[0], 2); assert.deepEqual(c.log.filter(x => x.startsWith('kata')), ['kata:k~U_a']); assert.deepEqual(a2.log.filter(x => x.startsWith('kata')), ['kata:a']);
a.b.khas({ main: { id: 'm1', lawan: 'k~V_c' } }, 'k~V_c'); await maju(800, S); assert(!DB.mle_bandar.U_a.main); assert.equal(c.b.kawan('k~U_a').main.id, 'm1');
// bandar berlainan tidak nampak satu sama lain
const e = main('W', 'e', 1, 2); await maju(800, [...S, e]); assert.equal(e.b.senarai().length, 0);
// dokumen dipadam (contoh: admin), game berhenti dan tak tulis semula
delete DB.mle_kota.V_c; hebah('mle_kota'); await maju(1500, S); assert(c.log.includes('dibuang')); assert(!DB.mle_kota.V_c); assert(a.log.includes('keluar:k~V_c')); assert.deepEqual(a.b.senarai().map(k => k.id), ['a2']);
// had dan pilih bandar
const dok = (n, bdr, masa = jam) => Array.from({ length: n }, (_, i) => ({ on: 1, masa, bdr, owner_uid: 'X' + bdr + i, anak_id: 'z' })); assert.equal(K.pilihBandar(K.kira(dok(8, 1), 'k~q', jam)), 2); assert.equal(K.pilihBandar(K.kira(dok(7, 1), 'k~q', jam)), 1); assert.equal(K.pilihBandar(K.kira(dok(8, 1, jam - 2e5), 'k~q', jam)), 1); assert.equal(K.pilihBandar(K.kira([...dok(8, 1), ...dok(8, 2)], 'k~q', jam)), 3);
let n = 0; const stor = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } }, pg = async () => (n++, { id: 'G_keluarga', bil: 4 }); await K.cariKumpulan('U', pg, { stor }); await K.cariKumpulan('U', pg, { stor }); assert.equal(n, 1); await K.cariKumpulan('U', pg, { stor, paksa: true }); assert.equal(n, 2);
// Badminton dua peranti: skor mesti sama walaupun internet lambat dan umur berbeza
let bn = 5; const r = () => (bn = (bn * 16807) % 2147483647) / 2147483647, L = { menang: 'kalah', kalah: 'menang' }; let mg = 0, rali = 0;
for (let m = 0; m < 200; m++) {
  const P = [BD.baruDua(7 + m % 10, true), BD.baruDua(16 - m % 9, false)], talian = []; let t = 0, bil = 0;
  while (P.some(p => p.f !== 'tamat')) { t += .03; assert(t < 1500, 'tak tamat');
    for (const w of [0, 1]) { const p = P[w]; for (const q of talian.filter(q => q.ke === w && q.t <= t)) BD.terimaAksi(p, q.e); BD.tik(p, .03);
      if (p.f === 'servis' && p.servis === 'saya' && p.t > .8) BD.pukul(p, Math.floor(r() * 3) - 1, false, r); if (p.f === 'terbang' && p.u.dari === 'dia') { if (p.u.r === undefined) p.u.r = p.u.T + (r() + r() + r() - 1.5) * BD.had(p) * 1.5; if (p.u.t >= p.u.r) { p.u.r = 1e9; BD.pukul(p, Math.floor(r() * 3) - 1, r() < .2, r); } }
      if (p.keluar) { talian.push({ ke: 1 - w, t: t + .2 + r() * 1.2, e: p.keluar }); p.keluar = null; bil++; } } }
  assert.equal(P[0].saya, P[1].dia); assert.equal(P[0].dia, P[1].saya); assert.equal(BD.keputusan(P[0]), L[BD.keputusan(P[1])]); mg += BD.keputusan(P[0]) === 'menang'; rali += bil;
}
assert(mg > 20 && mg < 180); console.log('LULUS kota', mg, (rali / 200).toFixed(0) + ' pukulan');
{ // teks yang ditaip tak pernah keluar dari rumah
  const { gabung } = await import('../app/bandar-kota.js?v=34'), B = await import('../app/bandar-bersama.js?v=34'), assert = (await import('node:assert/strict')).default;
  const sal = () => { const h = []; return { h, senarai: () => [], semua: () => [], kawan: () => null, khas: x => h.push(x), tik() {}, tamat() {} }; }, r = sal(), k = sal(), q = sal(), g = gabung(r); g.kota = k; g.rakan = q;
  g.khas({ taip: { s: 'rahsia', n: 1 } }); g.khas({ kata: { i: 0, n: 2 }, taip: { s: 'x', n: 3 } }); assert.equal(r.h.length, 2); assert.deepEqual([k.h, q.h], [[{ kata: { i: 0, n: 2 } }], [{ kata: { i: 0, n: 2 } }]]);
  assert.equal(new Set(B.AYAT).size, B.AYAT.length); for (const [n, a] of B.KUMPULAN) assert.ok(a.length >= 7 && a.every(i => i >= 0), n); assert.equal(B.AYAT[1], 'Waalaikumussalam!'); assert.equal(B.AYAT[16], 'Dah makan belum?');
  assert.equal(B.bersihTaip('  a\n\u202e b  '), 'a b'); assert.equal(B.bersihTaip('z'.repeat(99)).length, 60); console.log('LULUS cakap', B.KUMPULAN.reduce((j, x) => j + x[1].length, 0));
}
