// node ujian/bandar-bersama.test.mjs
import assert from 'node:assert/strict'; import * as B from '../app/bandar-bersama.js'; import * as K from '../app/bandar-sukan.js'; import * as E from '../app/bandar-ekonomi.js?v=20';
// Firestore tiruan: satu koleksi, pendengar dipanggil setiap kali tulis
let jam = 1e12, tulisan = 0; const DB = {}, dengar = [], hebah = () => dengar.forEach(f => f({ forEach: g => Object.values(DB).forEach(d => g({ data: () => structuredClone(d) })) }));
const fs = { doc: (d, c, i) => i, collection: () => 0, where: () => 0, query: () => 0, onSnapshot: (q, f) => { dengar.push(f); hebah(); return () => dengar.splice(dengar.indexOf(f), 1); }, setDoc: async (i, d) => { tulisan++; DB[i] = structuredClone(d); hebah(); } }, FP = { fs, db: 0 };
const anak = (id, x) => { const q = { x, t: 'parents', log: [] }; q.b = B.ciptaBersama({ FP, uid: 'U', id, jam: () => jam, ambil: () => ({ nama: id, w: '{}', t: q.t, x: q.x, z: 0, h: 0, g: 0 }), ubah: (j, k) => j !== 'data' && q.log.push(j + ':' + k.id) }); return q; };
const maju = async (ms, a) => { for (let i = 0; i < ms; i += 100) { jam += 100; for (const q of a) q.b.tik(); await null; await null; await null; } };
DB.lama = { owner_uid: 'U', anak_id: 'c', w: '{}', on: 1, masa: jam - 9e6 };   // sesi lama yang tak sempat ditutup
const a = anak('a', 1), b = anak('b', 2), S = [a, b]; await maju(1000, S);
assert.deepEqual(a.b.senarai().map(k => k.id), ['b']); assert.deepEqual(b.b.senarai().map(k => k.id), ['a']); assert.deepEqual(a.log, ['masuk:b']);
tulisan = 0; await maju(60000, S); assert(tulisan <= 8, 'diam: denyut sahaja, dapat ' + tulisan);
tulisan = 0; for (let i = 0; i < 100; i++) { a.x += .5; await maju(100, S); } assert(tulisan >= 9 && tulisan <= 14, 'bergerak 10 saat: ' + tulisan); assert(Math.abs(b.b.kawan('a').x - a.x) <= 6);
b.t = 'bank'; await maju(500, S); tulisan = 0; for (let i = 0; i < 100; i++) { a.x += .5; await maju(100, S); } assert(tulisan <= 4, 'tempat lain: jarang, dapat ' + tulisan);
a.b.khas({ kata: { i: 2, n: 'x1' } }); await maju(600, S); assert.equal(b.log.filter(x => x === 'kata:a').length, 1); await maju(30000, S); assert.equal(b.log.filter(x => x === 'kata:a').length, 1);
await maju(60000, [a]); assert.equal(a.b.senarai().length, 0); assert(a.log.includes('keluar:b'));   // peranti b mati
await maju(1000, S); assert.equal(a.b.senarai().length, 1); b.b.rehat(); await maju(300, [a]); assert.equal(a.b.senarai().length, 0);
// Penalti: dua peranti mesti dapat keputusan sama
const pilih = r => Math.floor(r() * 3) - 1; let beza = 0;
for (let m = 0; m < 300; m++) { const id = 'm' + m, p = [[], []], T = [K.baru(), K.baru()]; for (let n = 0; n < 10; n++) { const q = { a: pilih(Math.random), q: Math.random() }, j = pilih(Math.random); for (const w of [0, 1]) { const h = K.tendang(q.a, q.q, j, B.rawak(id, n)); T[w][B.penendang(n, w === 0) ? 'saya' : 'dia'].push(h); p[w].push(h); } } assert.deepEqual(p[0], p[1]); assert(K.tamat(T[0]) && K.tamat(T[1])); const L = { menang: 'kalah', kalah: 'menang', seri: 'seri' }; assert.equal(K.keputusan(T[0]), L[K.keputusan(T[1])]); beza += K.keputusan(T[0]) !== 'seri'; }
assert(beza > 100); const R = Array.from({ length: 5000 }, (_, i) => B.rawak('id' + i, i % 10)()); assert(Math.abs(R.reduce((x, y) => x + y) / 5000 - .5) < .03);
// Khidmat ibu bapa
const s = E.baru({}); s.sihat = 50; const t0 = s.tunai, T3 = E.tugasKhidmat(s); assert.equal(new Set(T3).size, 3); assert.equal(E.siapKhidmat(s, T3[0]).hadiah, 10); assert.equal(E.siapKhidmat(s, T3[0]), null); assert.equal(E.siapKhidmat(s, 'xx'), null); assert.equal(E.siapKhidmat(s, T3[1], true).hadiah, 15); const h = E.siapKhidmat(s, T3[2]); assert(h.semua && h.hadiah === 30); assert.equal(s.tunai, t0 + 55); assert.equal(s.sihat, 56);
let ist = 0; const ada = new Set(); for (let i = 0; i < 6; i++) { s.hari++; for (const k of E.tugasKhidmat(s)) { ada.add(k); ist += E.siapKhidmat(s, k).istimewa; } } assert.equal(ist, 2); assert.equal(ada.size, 6); assert(s.kasih >= 0 && s.kasih < 100);
console.log('LULUS bersama');
