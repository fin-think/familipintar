/* bandar-badminton.js - peraturan rali badminton. Tiada UI, tiada 3D.
 * Lorong: -1 kiri, 0 tengah, 1 kanan (ikut skrin). Watak lari sendiri; anak pilih arah dan masa pukulan.
 * Tiada pertaruhan: hadiah datang daripada mak ayah.
 */
export const BADM = { mata: 5, hadiah: { menang: 15, kalah: 5 }, sihat: 6, kenyang: 4, jam: .5 };
export const TAHAP = {
  mudah: { nama: 'Mudah', balas: .7, laju: 1.15, smash: 0, had: 1 },
  sederhana: { nama: 'Sederhana', balas: .86, laju: 1, smash: .15, had: .78 },
  susah: { nama: 'Susah', balas: .94, laju: .88, smash: .3, had: .64 }
};
const kumpulan = u => u < 9 ? 0 : u < 13 ? 1 : 2;
export const MASA = u => [1.95, 1.65, 1.45][kumpulan(u)], TINGKAP = u => [.42, .34, .28][kumpulan(u)];   // saat: tempoh terbang, dan had awal/lewat memukul
export const had = p => TINGKAP(p.umur) * TAHAP[p.tahap].had;   // tahap lebih susah, masa lebih sempit
const TEPAT = .42, KUNCI = .35, apit = (x, a, b) => Math.max(a, Math.min(b, x)), lorong = r => Math.floor(r() * 3) - 1;
export const baru = (umur = 12, tahap = 'mudah') => ({ saya: 0, dia: 0, umur, tahap, di: { saya: 0, dia: 0 }, servis: 'saya', f: 'servis', t: 0, n: 0, kunci: 0, u: null });
export const tamat = p => p.saya >= BADM.mata || p.dia >= BADM.mata;
export const keputusan = p => p.saya > p.dia ? 'menang' : 'kalah';
export const beza = p => p.u ? p.u.t - p.u.T : -9;                          // 0 = saat paling tepat
export const bolehPukul = p => p.f === 'terbang' && p.u.dari === 'dia' && Math.abs(beza(p)) <= had(p);
function terbang(p, dari, x1, jenis, nasib) {
  const T = MASA(p.umur) * TAHAP[p.tahap].laju * (jenis === 'smash' ? .62 : jenis === 'jaring' ? .3 : 1);
  p.u = { dari, x0: p.di[dari], x1, jenis, T, t: 0, nasib }; p.f = 'terbang'; p.n++; if (dari === 'dia') p.kunci = 0; if (jenis !== 'jaring') p.di[dari === 'saya' ? 'dia' : 'saya'] = x1;
}
function peluangBalas(p, arah, smash, tepat) {
  if (!p.n) return .95; return apit(TAHAP[p.tahap].balas - .1 * Math.abs(arah - p.di.dia) - (tepat ? .08 : 0) - (smash ? .34 : 0) - .01 * p.n, .1, .93);
}
// Anak memukul. Pulangan: '' (tiada kesan) | 'awal' | 'servis' | 'ok' | 'tepat' | 'smash' | 'jaring'
export function pukul(p, arah, smash = false, r = Math.random) {
  if (p.dua) return pukulDua(p, arah, smash, r);
  if (p.f === 'servis' && p.servis === 'saya') { const b = r() < peluangBalas(p, arah, false, false); terbang(p, 'saya', arah, 'biasa', b ? 'balas' : 'mata'); return 'servis'; }
  if (p.f !== 'terbang' || p.u.dari !== 'dia' || p.kunci > 0) return ''; const e = beza(p), w = had(p);
  if (e < -w) { if (e < -w * 2) return ''; p.kunci = p.tahap === 'mudah' ? KUNCI : 9; return 'awal'; }   // selain tahap mudah: satu ayunan sahaja, jadi tekan rambang tak jadi
  if (e > w) return '';
  const tepat = Math.abs(e) <= w * TEPAT; p.kunci = .15;
  if (smash && !tepat && r() < .35) { terbang(p, 'saya', arah, 'jaring', 'jaring'); return 'jaring'; }
  const b = r() < peluangBalas(p, arah, smash, tepat); terbang(p, 'saya', arah, smash ? 'smash' : 'biasa', b ? 'balas' : 'mata'); return smash ? 'smash' : tepat ? 'tepat' : 'ok';
}
function mata(p, siapa) { p[siapa]++; p.servis = siapa; p.f = 'jatuh'; p.t = 0; p.menang = siapa; }
// Satu langkah masa. Pulangan: '' | 'lawanPukul' | 'lawanSmash' | 'mataSaya' | 'mataDia' | 'sedia' | 'tamat'
export function tik(p, dt, r = Math.random) {
  if (p.dua) return tikDua(p, dt);
  p.t += dt; p.kunci = Math.max(0, p.kunci - dt); const T = TAHAP[p.tahap];
  if (p.f === 'servis') { if (p.servis === 'dia' && p.t > 1.1) { terbang(p, 'dia', lorong(r), 'biasa', ''); return 'lawanPukul'; } return ''; }
  if (p.f === 'jatuh') { if (p.t < 1.5) return ''; if (tamat(p)) { p.f = 'tamat'; return 'tamat'; } Object.assign(p, { f: 'servis', t: 0, n: 0, u: null, di: { saya: 0, dia: 0 } }); return 'sedia'; }
  if (p.f !== 'terbang') return ''; const u = p.u; u.t += dt;
  if (u.dari === 'dia') { if (u.t > u.T + had(p)) { mata(p, 'dia'); return 'mataDia'; } return ''; }
  if (u.t < u.T) return ''; if (u.nasib === 'jaring') { mata(p, 'dia'); return 'mataDia'; }
  if (u.nasib === 'mata') { if (u.t < u.T + .25) return ''; mata(p, 'saya'); return 'mataSaya'; }
  const sm = p.n > 2 && r() < T.smash; terbang(p, 'dia', lorong(r), sm ? 'smash' : 'biasa', ''); return sm ? 'lawanSmash' : 'lawanPukul';
}

// ---------------- DUA PERANTI ----------------
// Setiap aksi bernombor n dan sentiasa berselang-seli: selepas aku, mesti dia. k: p = pukul, s = smash, j = kena jaring, m = tak sempat pukul.
// Penerima main semula pukulan itu di skrin sendiri, ikut tempoh umur dia, jadi kelewatan internet tak mengurangkan masa memukul.
export const baruDua = (umur, tuan) => ({ ...baru(umur, 'sederhana'), dua: 1, servis: tuan ? 'saya' : 'dia', no: 0, keluar: null, masuk: null });
const hantar = (p, k, a = 0) => { p.keluar = { n: p.no++, k, a }; };
export function terimaAksi(p, e) { if (e && e.n === p.no && ['p', 's', 'j', 'm'].includes(e.k)) p.masuk = { k: e.k, a: [-1, 0, 1].includes(e.a) ? e.a : 0 }; }
export const giliranDia = p => p.f === 'servis' && p.servis === 'dia' || p.f === 'terbang' && p.u.dari === 'saya' && p.u.nasib === 'nanti';
function pukulDua(p, arah, smash, r) {
  if (p.f === 'servis' && p.servis === 'saya') { terbang(p, 'saya', arah, 'biasa', 'nanti'); hantar(p, 'p', arah); return 'servis'; }
  if (p.f !== 'terbang' || p.u.dari !== 'dia' || p.u.jenis === 'jaring' || p.kunci > 0) return ''; const e = beza(p), w = had(p);
  if (e < -w) { if (e < -w * 2) return ''; p.kunci = 9; return 'awal'; } if (e > w) return '';
  const tepat = Math.abs(e) <= w * TEPAT; p.kunci = .15;
  if (smash && !tepat && r() < .35) { terbang(p, 'saya', arah, 'jaring', 'jaring'); hantar(p, 'j', arah); return 'jaring'; }
  terbang(p, 'saya', arah, smash ? 'smash' : 'biasa', 'nanti'); hantar(p, smash ? 's' : 'p', arah); return smash ? 'smash' : tepat ? 'tepat' : 'ok';
}
function tikDua(p, dt) {
  p.t += dt; p.kunci = Math.max(0, p.kunci - dt); const m = p.masuk, ambil = () => { p.masuk = null; p.no++; }, dia = () => { ambil(); terbang(p, 'dia', -m.a || 0, m.k === 's' ? 'smash' : m.k === 'j' ? 'jaring' : 'biasa', ''); return m.k === 's' ? 'lawanSmash' : 'lawanPukul'; };
  if (p.f === 'servis') return p.servis === 'dia' && m && p.t > .3 ? dia() : '';
  if (p.f === 'jatuh') { if (p.t < 1.5) return ''; if (tamat(p)) { p.f = 'tamat'; return 'tamat'; } Object.assign(p, { f: 'servis', t: 0, n: 0, u: null, di: { saya: 0, dia: 0 } }); return 'sedia'; }
  if (p.f !== 'terbang') return ''; const u = p.u;
  if (u.dari === 'dia') { u.t += dt; if (u.jenis === 'jaring') { if (u.t < u.T) return ''; mata(p, 'saya'); return 'mataSaya'; } if (u.t <= u.T + had(p)) return ''; hantar(p, 'm'); mata(p, 'dia'); return 'mataDia'; }
  if (u.nasib === 'jaring') { u.t += dt; if (u.t < u.T) return ''; mata(p, 'dia'); return 'mataDia'; }
  u.s = (u.s || 0) + dt; u.t += dt * Math.min(1, (1 - u.t / u.T) * 3);   // makin perlahan dekat lawan sementara tunggu jawapan
  if (!m || u.s < u.T * .9) return ''; if (m.k !== 'm') return dia(); ambil(); u.t = u.T; mata(p, 'saya'); return 'mataSaya';
}
