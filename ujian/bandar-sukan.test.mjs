// node ujian/bandar-sukan.test.mjs
import assert from 'node:assert/strict'; import * as K from '../app/bandar-sukan.js'; import * as E from '../app/bandar-ekonomi.js?v=19';
let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
assert.equal(K.tendang(1, .95, 0, r), 'terlepas'); assert.equal(K.tendang(1, .6, -1, r), 'gol'); assert.equal(K.tendang(0, .3, 0, r), 'selamat');
function main(umur, bijak) { const n = { menang: 0, seri: 0, kalah: 0 }; for (let i = 0; i < 4000; i++) { const p = K.baru(); while (!K.tamat(p)) { p.saya.push(K.tendang(Math.floor(r() * 3) - 1, bijak ? .55 + r() * .2 : r(), K.komputerJaga(r), r)); const q = K.komputerTendang(umur, r); p.dia.push(K.tendang(q.arah, q.kuasa, bijak ? q.nampak : Math.floor(r() * 3) - 1, r)); } n[K.keputusan(p)]++; } return n; }
for (const u of [7, 11, 16]) { const a = main(u, true), b = main(u, false); console.log(u, 'fokus', a, 'teka', b); assert(a.menang > 2400); assert(b.menang > 500); }
const s = E.baru({}); s.sihat = 50; const t = s.tunai; let h = E.tamatBola(s, 'menang', K.BOLA); assert.equal(h.hadiah, 15); assert.equal(s.tunai, t + 15); assert.equal(s.sihat, 56); h = E.tamatBola(s, 'menang', K.BOLA); assert.equal(h.hadiah, 0); assert.equal(s.tunai, t + 15); assert.equal(s.bolaMenang, 2);
console.log('LULUS sukan');
