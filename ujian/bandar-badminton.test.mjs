import assert from 'node:assert/strict';
import * as M from '../app/bandar-badminton.js?v=24';
import * as E from '../app/bandar-ekonomi.js?v=24';
let bn = 7; const r = () => (bn = (bn * 16807) % 2147483647) / 2147483647, gauss = () => (r() + r() + r() + r() - 2) / .577 ;
function main(umur, tahap, sd, smash = .15) {
  const p = M.baru(umur, tahap); let saat = 0, sasar = null;
  while (p.f !== 'tamat') { M.tik(p, .02, r); saat += .02; assert(saat < 900, 'tak tamat');
    if (p.f === 'servis' && p.servis === 'saya' && p.t > .8) M.pukul(p, Math.floor(r() * 3) - 1, false, r);
    if (p.f === 'terbang' && p.u.dari === 'dia') { if (sasar === null) sasar = p.u.T + gauss() * sd; if (p.u.t >= sasar) { M.pukul(p, Math.floor(r() * 3) - 1, r() < smash, r); sasar = 1e9; } } else sasar = null; }
  assert(Math.max(p.saya, p.dia) === 5 && p.saya !== p.dia); return [M.keputusan(p) === 'menang', saat];
}
const H = {}; for (const [u, sd] of [[7, .24], [10, .18], [16, .14]]) for (const t in M.TAHAP) { let m = 0, s = 0; for (let i = 0; i < 600; i++) { const [a, b] = main(u, t, sd); m += a; s += b; } H[u + t] = m / 600; console.log(u, t, (m / 6).toFixed(0) + '%', (s / 600).toFixed(0) + 's'); }
for (const u of [7, 10, 16]) { assert(H[u + 'mudah'] > H[u + 'sederhana'] && H[u + 'sederhana'] > H[u + 'susah']); assert(H[u + 'mudah'] > .6); assert(H[u + 'susah'] > .08); }
// tekan rambang tanpa tengok masa tidak boleh menang selalu
let m = 0; for (let i = 0; i < 300; i++) { const p = M.baru(10, 'sederhana'); let t = 0; while (p.f !== 'tamat') { M.tik(p, .05, r); if ((t += .05) > .2) { t = 0; M.pukul(p, 0, false, r); } } m += p.saya > p.dia; } console.log('tekan laju', (m / 3).toFixed(0) + '%'); assert(m / 300 < .5);
// masa: awal dan lewat
{ const p = M.baru(12, 'mudah'); p.servis = 'dia'; while (p.f !== 'terbang') M.tik(p, .05, r); assert.equal(M.pukul(p, 0), ''); p.u.t = p.u.T - .5; assert.equal(M.pukul(p, 0), 'awal'); p.kunci = 0; p.u.t = p.u.T; assert(M.bolehPukul(p)); assert.equal(M.pukul(p, 1), 'tepat'); assert.equal(M.pukul(p, 1), ''); }
// hadiah: sekali sehari, tak ganggu hadiah bola
{ const s = E.baru({}); s.sihat = 50; const t = s.tunai, a = E.tamatBadminton(s, 'menang', M.BADM); assert.equal(a.hadiah, 15); assert.equal(s.tunai, t + 15); assert.equal(E.tamatBadminton(s, 'menang', M.BADM).hadiah, 0); assert(!s.bola); E.tidur(s, true); assert.equal(E.tamatBadminton(s, 'kalah', M.BADM).hadiah, 5); }
console.log('badminton OK');
