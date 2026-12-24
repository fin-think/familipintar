// node ujian/bandar-soalan.test.mjs - semua soalan sah, level ikut umur, tiada ulangan awal
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import { BM, SJ, PI } from '../app/bandar-soalan-bmsj.js?v=12';
import { ambil, kolam, level, namaLevel, BANK, matematik } from '../app/bandar-soalan.js?v=12';
for (const u of [7, 14]) assert(kolam('bi', u).length >= 7);   // bank belum dimuat: guna simpanan
globalThis.window = globalThis; for (const f of ['soalan-english', 'penjelasan-english', 'soalan-sains', 'penjelasan-sains', 'soalan-kafa', 'penjelasan-kafa']) vm.runInThisContext(fs.readFileSync(new URL(`../app/${f}.js`, import.meta.url), 'utf8'));
assert.deepEqual([5, 7, 12, 13, 17, 18].map(namaLevel), ['Darjah 1', 'Darjah 1', 'Darjah 6', 'Form 1', 'Form 5', 'Form 5']); assert.equal(level(undefined), 6);
for (const [n, b, p] of [['BM', BM, 11], ['SJ', SJ, 11], ['PI', PI, 5]]) { assert.equal(b.length, p); b.forEach((l, i) => { assert.equal(l.length, 10, n + i); l.forEach(q => { assert.equal(q.length, 5, q[0]); assert.equal(new Set(q.slice(1, 4)).size, 3, q[0]); }); assert.equal(new Set(l.map(q => q[0] + q[1])).size, 10, n + i); }); }
let sebab = 0, jum = 0; for (let u = 5; u <= 18; u++) { const kira = []; for (const k of ['bm', 'bi', 'sn', 'sj', 'pi']) { const a = kolam(k, u); kira.push(k + a.length); for (const q of a) { assert(q.pilihan.includes(q.jawapan), q.teks); assert.equal(new Set(q.pilihan).size, q.pilihan.length, q.teks); assert(q.cara && !/[<>]/.test(q.teks + q.pilihan.join('')), q.teks); jum++; if (q.sebab) sebab++; } const n = Math.min(a.length, 20), s = new Set(); for (let i = 0; i < n; i++) { const q = ambil(k, u); s.add(q.teks + q.jawapan); } assert(s.size >= n - 6, `${k} ${u} ${s.size}/${n}`); } console.log(u, namaLevel(u), kira.join(' ')); }
for (let l = 1; l <= 11; l++) { const c = new Set(); for (let i = 0; i < 400; i++) { const q = matematik(l); assert.equal(new Set(q.pilihan).size, 3, q.teks); assert(q.pilihan.includes(q.jawapan)); if (l < 7) assert(!/−\d/.test(q.jawapan)); c.add(q.teks); } console.log(l, [...c].slice(0, 5).join('  ')); }
for (const k in BANK) for (const u of [7, 15]) for (let i = 0; i < 30; i++) assert(ambil(k, u).teks);
console.log(`${jum} semakan, ${sebab} ada sebab salah. LULUS soalan`);
