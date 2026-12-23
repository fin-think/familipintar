/* bandar-3d.js - dunia 3D untuk game app/bandar.html (Three.js 0.160.1 dalam app/vendor)
 * Ringan untuk tablet murah: semua bangunan digabung jadi satu mesh, tiada bayang sebenar, resolusi turun sendiri bila lambat.
 */
import * as T from './vendor/three-0.160.1.min.js';

// ---------------- pembina mesh gabungan (warna pada bucu) ----------------
const KOTAK = new T.BoxGeometry(1, 1, 1).toNonIndexed();
const BULAT = new T.CylinderGeometry(1, 1, 1, 10).toNonIndexed();
const KON = new T.ConeGeometry(1, 1, 7).toNonIndexed();
const KUBAH = new T.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
const PRISMA = (() => { // bumbung dua air, tapak 1x1, tinggi 1, rabung ikut paksi x
  const v = [[-.5, 0, .5], [.5, 0, .5], [.5, 1, 0], [-.5, 1, 0], [-.5, 0, -.5], [.5, 0, -.5]];
  const f = [0, 1, 2, 0, 2, 3, 5, 4, 3, 5, 3, 2, 1, 5, 2, 4, 0, 3, 0, 4, 5, 0, 5, 1];
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(f.flatMap(i => v[i]), 3)); g.computeVertexNormals(); return g;
})();
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _n = new T.Matrix3(), _c = new T.Color();
class Bina {
  constructor(ox = 0, oz = 0) { this.p = []; this.n = []; this.c = []; this.ox = ox; this.oz = oz; }
  g(geo, sx, sy, sz, x, y, z, warna, ry = 0, rx = 0) {
    _q.setFromEuler(_e.set(rx, ry, 0)); _m.compose(new T.Vector3(x + this.ox, y, z + this.oz), _q, new T.Vector3(sx, sy, sz)); _n.getNormalMatrix(_m); _c.set(warna);
    const P = geo.attributes.position, N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  // y = paras bawah kotak
  k(w, h, d, x, y, z, warna, ry) { return this.g(KOTAK, w, h, d, x, y + h / 2, z, warna, ry); }
  s(r, h, x, y, z, warna) { return this.g(BULAT, r, h, r, x, y + h / 2, z, warna); }
  kon(r, h, x, y, z, warna) { return this.g(KON, r, h, r, x, y + h / 2, z, warna); }
  kubah(r, h, x, y, z, warna) { return this.g(KUBAH, r, h, r, x, y, z, warna); }
  bumbung(w, h, d, x, y, z, warna) { return this.g(PRISMA, w, h, d, x, y, z, warna); }
  jadi(mat) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    return new T.Mesh(g, mat);
  }
}
function papan(teks, w, h, latar, warna = '#ffffff', saiz = 0) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext('2d'); x.fillStyle = latar; x.fillRect(0, 0, c.width, c.height);
  let s = saiz || c.height * .62; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = warna;
  do { x.font = `800 ${s}px "Baloo 2", Poppins, sans-serif`; s -= 2; } while (x.measureText(teks).width > c.width * .9 && s > 10);
  x.fillText(teks, c.width / 2, c.height * .54);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }));
}

// ---------------- WATAK ----------------
export const PILIHAN = {
  kulit: ['#f9d0a8', '#eab98f', '#c98d5e', '#9a6340', '#6b4229'],
  warnaRambut: ['#3b2d22', '#1d1a1a', '#8a5a33'],
  baju: ['#0d9488', '#00a2ee', '#e4572e', '#2f6fde', '#f2b134', '#d1477a', '#3f9b46', '#f4f4f0', '#333a48'],
  seluar: ['#464c66', '#2b3a55', '#5b4636', '#444b52', '#8c7a5b'],
  rambut: { L: [['pendek', 'Pendek'], ['tegak', 'Tegak'], ['kerinting', 'Kerinting']], P: [['bob', 'Bob'], ['ekor', 'Ekor kuda'], ['kerinting', 'Kerinting']] },
  kepala: { L: [['tiada', 'Tiada'], ['songkok', 'Songkok'], ['kopiah', 'Kopiah'], ['topi', 'Topi']], P: [['tudung', 'Tudung'], ['tiada', 'Tiada'], ['topi', 'Topi']] },
  gaya: { L: [['kasual', 'Kasual'], ['melayu', 'Baju Melayu']], P: [['kasual', 'Kasual'], ['kurung', 'Baju kurung']] }
};
export const WATAK_LALAI = {
  L: { jantina: 'L', kulit: '#f9d0a8', rambut: 'pendek', warnaRambut: '#3b2d22', kepala: 'tiada', warnaKepala: '#333a48', gaya: 'kasual', baju: '#0d9488', seluar: '#464c66' },
  P: { jantina: 'P', kulit: '#f9d0a8', rambut: 'bob', warnaRambut: '#3b2d22', kepala: 'tudung', warnaKepala: '#00a2ee', gaya: 'kurung', baju: '#f4f4f0', seluar: '#464c66' }
};
const gelap = (w, f = .75) => '#' + new T.Color(w).multiplyScalar(f).getHexString();
const BOLA = new T.SphereGeometry(1, 16, 12).toNonIndexed(), BOLA_K = new T.SphereGeometry(1, 9, 7).toNonIndexed(), BOLA_H = new T.SphereGeometry(1, 28, 20).toNonIndexed(), RAMBUT = new T.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
const PAIP = new T.CylinderGeometry(1, 1, 1, 14).toNonIndexed();
const SENYUM = new T.TorusGeometry(1, .17, 6, 12, 2.1).rotateZ(-Math.PI / 2 - 1.05).toNonIndexed();
const putar = a => new T.LatheGeometry(a.map(([x, y]) => new T.Vector2(x, y)), 18).toNonIndexed();
const BADAN = putar([[0, -.34], [.3, -.33], [.5, -.22], [.6, 0], [.61, .25], [.55, .6], [.42, .88], [.24, 1.02], [0, 1.05]]);
const KAIN = putar([[0, -.8], [.7, -.8], [.74, -.76], [.69, -.5], [.63, -.1], [.6, .18], [0, .2]]);
const SAMPING = putar([[0, -.3], [.63, -.26], [.645, 0], [.62, .18], [0, .2]]);
const matWatak = new T.MeshLambertMaterial({ vertexColors: true });
// Gaya kartun Famili Pintar: kepala bulat besar, badan lembut, pipi merah
export function binaWatak(w) {
  const G = new T.Group(), jala = []; const siap = (b, induk) => { const m = b.jadi(matWatak); induk.add(m); jala.push(m); return m; };
  const kurung = w.gaya === 'kurung', melayu = w.gaya === 'melayu', bajuKaki = kurung || melayu ? w.baju : w.seluar, kasut = kurung ? '#7a5238' : '#33363c';
  const bola = (b, x, y, z, rx, ry, rz, warna, kecil) => b.g(kecil ? BOLA_K : BOLA, rx, ry, rz, x, y, z, warna);
  // kaki: pangsi di pinggang dan lutut (lutut hanya dilipat semasa solat)
  const kaki = [], lutut = [], rk = kurung ? .25 : .21;
  for (const a of [-1, 1]) { const p = new T.Group(), q = new T.Group(); p.position.set(a * .27, .95, 0); q.position.y = -.42;
    siap(bola(new Bina().g(PAIP, rk, .44, rk, 0, -.2, 0, bajuKaki), 0, -.42, 0, rk, rk, rk, bajuKaki, 1), p);
    siap(bola(new Bina().g(PAIP, rk, .4, rk, 0, -.2, 0, bajuKaki), 0, -.42, .07, .24, .12, .34, kasut, 1), q); p.add(q); G.add(p); kaki.push(p); lutut.push(q); }
  const atas = new T.Group(); atas.position.y = .95; G.add(atas);           // badan + tangan + kepala: pangsi di pinggang
  const kain = new T.Group(); kain.position.y = .95; G.add(kain);           // kain kurung / samping, kekal tegak
  const badan = new T.Group(); atas.add(badan);
  { const b = new Bina().g(BADAN, 1, 1, .84, 0, 0, 0, w.baju); if (melayu) { for (const y of [.5, .68, .84]) bola(b, 0, y, .46 - (y - .5) * .38, .035, .035, .03, '#e0b13a', 1); } siap(b, badan); }
  if (kurung) siap(new Bina().g(KAIN, 1, 1, .88, 0, 0, 0, w.baju), kain);
  if (melayu) siap(new Bina().g(SAMPING, 1, 1, .88, 0, 0, 0, gelap(w.baju, .5)).g(PAIP, .652, .05, .574, 0, .06, 0, '#d9a531').g(PAIP, .648, .05, .57, 0, -.16, 0, '#d9a531'), kain);
  // tangan: pangsi di bahu
  const tangan = [-1, 1].map(a => { const p = new T.Group(); p.position.set(a * .56, .8, 0); const b = new Bina(); bola(b, a * .04, -.32, 0, .19, .46, .2, w.baju); bola(b, a * .05, -.8, .02, .165, .165, .165, w.kulit, 1); siap(b, p); atas.add(p); return p; });
  const kep = new T.Group(); kep.position.y = 1.07; atas.add(kep);
  { const b = new Bina(), k = w.kulit, Y = .46, wr = w.warnaRambut, kw = w.warnaKepala, gl = '#262b38'; b.g(BOLA_H, .66, .62, .62, 0, Y, 0, k);
    for (const a of [-1, 1]) { // mata, kening, pipi
      bola(b, a * .21, Y + .02, .555, .078, .088, .05, gl, 1); bola(b, a * .21 + .025, Y + .055, .6, .026, .028, .016, '#ffffff', 1);
      b.g(KOTAK, .15, .028, .03, a * .21, Y + .185, .585, '#3a2a20', 0, -.25); bola(b, a * .325, Y - .12, .5, .085, .075, .04, new T.Color(k).lerp(new T.Color('#f0645f'), .42), 1); }
    b.g(SENYUM, .105, .1, .1, 0, Y - .115, .585, '#7a3b2c', 0, .12);
    if (w.kepala === 'tudung') { b.g(BOLA_H, .755, .74, .726, 0, Y, -.15, kw); bola(b, 0, -.06, -.04, .74, .44, .62, kw); if (w.telekung) { bola(b, 0, -.34, -.04, .72, .62, .53, kw); } else bola(b, 0, -.2, .06, .6, .4, .56, kw); }
    else {
      for (const a of [-1, 1]) bola(b, a * .66, Y - .03, 0, .1, .14, .1, k, 1);
      const R = w.rambut, tutup = w.kepala !== 'tiada';
      b.g(RAMBUT, .7, .66, .67, 0, Y + .04, -.02, wr, 0, -.42); b.g(BOLA_H, .67, .56, .5, 0, Y + .02, -.2, wr);
      if (R === 'bob') { bola(b, 0, Y - .22, -.24, .7, .5, .46, wr); for (const a of [-1, 1]) bola(b, a * .6, Y - .16, .06, .15, .42, .24, wr, 1); }
      if (R === 'ekor') { bola(b, 0, Y + .3, -.68, .13, .13, .13, '#e4572e', 1); bola(b, 0, Y - .02, -.82, .2, .42, .2, wr); }
      if (!tutup && R === 'tegak') for (const [x, z, h] of [[-.3, .22, .2], [0, .3, .26], [.3, .22, .2], [-.16, 0, .24], [.16, 0, .24]]) b.kon(.17, h + .16, x, Y + .5, z, wr);
      if (R === 'kerinting') for (let i = 0; i < 13; i++) { const u = i * 2.4, y = i / 13; if (tutup && y < .45) continue; const c = Math.sqrt(1 - (1 - y * .9) ** 2); bola(b, Math.cos(u) * .62 * c, Y + .1 + .56 * (1 - y * .9), Math.sin(u) * .58 * c - .12, .2, .2, .2, wr, 1); }
      if (!tutup && R === 'pendek') bola(b, .12, Y + .54, .2, .42, .14, .34, wr);
      if (w.kepala === 'songkok') b.g(PAIP, .6, .4, .6, 0, Y + .58, -.06, '#17171b');
      if (w.kepala === 'kopiah') { b.g(PAIP, .61, .2, .6, 0, Y + .46, -.05, '#f3f0e6'); b.g(KUBAH, .61, .2, .6, 0, Y + .56, -.05, '#fbf9f2'); }
      if (w.kepala === 'topi') { b.g(KUBAH, .73, .58, .7, 0, Y + .22, -.03, kw, 0, -.12); bola(b, 0, Y + .28, .66, .42, .05, .36, gelap(kw, .85)); }
    }
    siap(b, kep); }
  let fasa = Math.random() * 6, sasar = null; const kini = { ...GERAK.berdiri };
  const terap = () => { const g = kini; for (const p of kaki) { p.position.y = g.pinggul; p.rotation.x = g.paha; } for (const q of lutut) q.rotation.x = g.lutut; atas.position.y = g.pinggul; atas.rotation.x = g.bongkok; kain.position.y = g.pinggul; kain.visible = g.lutut < .5;
    tangan[0].rotation.set(g.tx, 0, g.tz); tangan[1].rotation.set(g.tx, 0, -g.tz); tangan[0].scale.y = tangan[1].scale.y = g.ts; kep.rotation.y = g.toleh; };
  G.userData = {
    gerak(dt, laju, udara) { // laju 0..1
      if (sasar) { const f = 1 - Math.exp(-dt * 6); for (const q in kini) kini[q] += (sasar[q] - kini[q]) * f; terap(); return; }
      fasa += dt * (laju > .05 ? 10 * Math.max(.6, laju) : 2);
      const a = udara ? .5 : Math.sin(fasa) * .75 * laju, h = kurung ? .28 : 1;
      kaki[0].rotation.x = a * h; kaki[1].rotation.x = -a * h; tangan[0].rotation.x = udara ? -2.6 : -a; tangan[1].rotation.x = udara ? -2.6 : a;
      const n = laju > .05 ? 0 : Math.sin(fasa) * .02; badan.scale.y = 1 + n; kep.position.y = 1.07 + n;
    },
    pose(nama) { if (nama) { sasar = GERAK[nama]; badan.scale.y = 1; } else if (sasar) { sasar = null; Object.assign(kini, GERAK.berdiri); terap(); } },
    lambai(t) { tangan[1].rotation.x = 0; tangan[1].rotation.z = 2.5 + Math.sin(t * 7) * .3; },
    diam() { if (!sasar) tangan[1].rotation.z = 0; },
    buang() { jala.forEach(m => m.geometry.dispose()); }
  };
  return G;
}
// Gerakan solat. pinggul = tinggi pinggang; sudut dalam radian; tx/tz = tangan ke depan / ke tengah; ts = panjang tangan (siku dilipat)
const GERAK = {
  berdiri:  { pinggul: .95, bongkok: 0,    paha: 0,     lutut: 0,    tx: 0,     tz: 0,   ts: 1,   toleh: 0 },
  takbir:   { pinggul: .95, bongkok: 0,    paha: 0,     lutut: 0,    tx: -2.75, tz: -.12, ts: .62, toleh: 0 },
  qiyam:    { pinggul: .95, bongkok: .04,  paha: 0,     lutut: 0,    tx: -.95,  tz: .8,  ts: .8,  toleh: 0 },
  rukuk:    { pinggul: .95, bongkok: 1.5,  paha: 0,     lutut: 0,    tx: -.75,  tz: 0,   ts: 1,   toleh: 0 },
  sujud:    { pinggul: .66, bongkok: 1.6,  paha: 0,     lutut: 1.57, tx: -2.85, tz: -.1, ts: .8,  toleh: 0 },
  duduk:    { pinggul: .42,bongkok: .05,  paha: -1.57, lutut: 3.1,  tx: -.75,  tz: .1,  ts: .8,  toleh: 0 },
  salamkanan: { pinggul: .42,bongkok: .02, paha: -1.57, lutut: 3.1, tx: -.75,  tz: .1,  ts: .8,  toleh: -1.3 },
  salamkiri:  { pinggul: .42,bongkok: .02, paha: -1.57, lutut: 3.1, tx: -.75,  tz: .1,  ts: .8,  toleh: 1.3 }
};
const TELEKUNG = { telekung: 1, gaya: 'kurung', kepala: 'tudung', baju: '#f6f4ee', warnaKepala: '#f6f4ee' };

// ---------------- HAIWAN ----------------
// Muka ke +z, tapak kaki di y=0
export function binaPet(jenis, warna) {
  const b = new Bina(), o = (x, y, z, a, c, d, w, k = 1) => b.g(k ? BOLA_K : BOLA, a, c, d, x, y, z, w), mata = (y, z, x = .12, r = .05) => { for (const a of [-1, 1]) { o(a * x, y, z, r, r * 1.15, r * .7, '#262b38'); o(a * x + r * .3, y + r * .4, z + r * .6, r * .35, r * .35, r * .25, '#ffffff'); } };
  if (jenis === 'kucing') { const w = warna || '#f0953f', d = gelap(w, .8); o(0, .36, -.1, .26, .25, .4, w, 0); o(0, .3, .02, .19, .2, .3, '#fff3e0'); for (const z of [-.3, -.12, .06]) b.g(PAIP, .262 - Math.abs(z + .1) * .12, .05, .25, 0, .4, z, d, 0, Math.PI / 2); for (const x of [-.14, .14]) for (const z of [-.34, .16]) o(x, .12, z, .08, .14, .09, '#fff3e0');
    o(0, .74, .26, .31, .28, .27, w, 0); for (const a of [-1, 1]) { b.g(KON, .11, .22, .07, a * .19, 1.02, .24, w); b.g(KON, .06, .13, .05, a * .19, 1, .28, '#f7b7a8'); } o(0, .66, .47, .14, .1, .08, '#fff3e0'); o(0, .71, .55, .03, .022, .02, '#d9626b'); mata(.77, .5, .14); for (const y of [.94, .9]) b.g(KOTAK, .03, .09, .03, (y - .92) * 4, .98, .45, d); for (let i = 0; i < 5; i++) o(0, .42 + i * .11, -.5 - Math.sin(i * .7) * .12, .065, .08, .065, i === 4 ? '#fff3e0' : w); }
  if (jenis === 'arnab') { const w = warna || '#f7f4ee'; o(0, .33, -.1, .28, .28, .36, w, 0); o(0, .36, -.46, .11, .11, .11, '#ffffff'); for (const x of [-.15, .15]) { o(x, .09, .12, .08, .08, .15, w); o(x * 1.2, .1, -.2, .1, .1, .2, w); } o(0, .68, .2, .26, .25, .24, w, 0); for (const a of [-1, 1]) { o(a * .12, 1.08, .14, .075, .28, .06, w); o(a * .12, 1.08, .18, .04, .2, .04, '#f7b7c2'); } mata(.71, .41, .13); o(0, .64, .44, .035, .026, .02, '#e0798a'); for (const a of [-1, 1]) o(a * .17, .61, .38, .05, .04, .03, '#f9ccd2'); }
  if (jenis === 'hamster') { const w = warna || '#e0a867'; o(0, .3, 0, .3, .28, .34, w, 0); o(0, .26, .1, .22, .22, .28, '#fff3e0', 0); for (const a of [-1, 1]) { o(a * .2, .56, .06, .09, .09, .05, w); o(a * .2, .56, .1, .05, .05, .03, '#f7b7a8'); o(a * .16, .26, .3, .1, .09, .08, '#fff3e0'); o(a * .12, .05, .16, .07, .05, .1, '#f2c0a0'); } mata(.38, .33, .12, .045); o(0, .31, .4, .03, .022, .02, '#d9626b'); }
  if (jenis === 'burung') { const w = warna || '#39b36b'; o(0, .42, 0, .2, .27, .22, w, 0); o(0, .38, .08, .15, .2, .16, '#ffe08a'); o(0, .76, .06, .19, .18, .18, w, 0); b.g(KON, .07, .15, .07, 0, .74, .29, '#f2a02e', 0, Math.PI / 2); mata(.8, .19, .1, .042); for (const a of [-1, 1]) { o(a * .2, .44, -.04, .06, .2, .15, gelap(w, .8)); b.g(PAIP, .02, .18, .02, a * .07, .09, .02, '#f2a02e'); o(a * .07, .02, .06, .05, .02, .08, '#f2a02e'); } b.g(KOTAK, .13, .04, .34, 0, .28, -.28, gelap(w, .7), 0, .5); b.kon(.05, .16, 0, .9, .02, '#e4572e'); }
  const m = b.jadi(matWatak); m.userData.jenis = jenis; return m;
}
// ---------------- DUNIA ----------------
const BANGUNAN = { // pusat bangunan; pintu di sisi selatan (+z)
  rumah: { x: -20, z: -19, nama: 'Rumah' }, bank: { x: 20, z: -19, nama: 'Bank Bandar' },
  parents: { x: -41, z: -19, nama: 'Rumah Mak Ayah' }, hotel: { x: 41, z: -19, nama: 'Hotel' }, masjid: { x: 0, z: -19, nama: 'Masjid' }, haiwan: { x: 41, z: 7, nama: 'Kedai Haiwan' },
  kerja: { x: -20, z: 7, nama: 'Pasar Mini' }, makan: { x: 20, z: 7, nama: 'Kedai Makan' }
};
export const NAMA = Object.fromEntries(Object.entries(BANGUNAN).map(([k, v]) => [k, v.nama]));
const BILIK = { rumah: 200, bank: 240, kerja: 280, makan: 320, parents: 360, hotel: 400, masjid: 440, haiwan: 480 };
const TITIK_SOLAT = { rumah: [-2.4, 1.8], parents: [-2.6, 2.2], hotel: [1.6, 2.2], masjidL: [0, -1.2], masjidP: [0, 2.2] }; // kedudukan x bahagian dalam
export const PETA = { bangunan: BANGUNAN, jalanZ: [-8, 18], jalanX: [-30, -9, 9, 30], tapak: [['Klinik', -20, 27], ['Kedai', 20, 27]], padang: [-41, 6] };
const HAD = 33, HADX = 50;   // separuh saiz bandar (z, x). Untuk besarkan bandar: naikkan nilai ini dan tambah jalan + BANGUNAN

// ikut: kamera melekat pada arah watak (tanda = arah pusing kiri/kanan)
const PANDANG = [{ id: 'belakang', nama: 'Belakang' }, { id: 'depan', nama: 'Depan', ikut: 1 }, { id: 'mata', nama: 'Mata watak', ikut: -1 }, { id: 'jauh', nama: 'Jauh' }, { id: 'atas', nama: 'Dari atas' }];

export function ciptaDunia(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: (devicePixelRatio || 1) < 1.5, powerPreference: 'high-performance' });
  let nisbah = Math.min(devicePixelRatio || 1, 1.5);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .3, 140);
  S.fog = new T.Fog('#9bd7ee', 45, 105); S.background = new T.Color('#9bd7ee');
  const hemi = new T.HemisphereLight('#ffffff', '#a8b98a', 1.9), sun = new T.DirectionalLight('#fff3d6', 2); sun.position.set(18, 30, 22); S.add(hemi, sun);
  const matBina = new T.MeshLambertMaterial({ vertexColors: true }), matCermin = new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true });
  const kolaid = { bandar: [] }, zon = { bandar: [] }; for (const k in BILIK) { kolaid[k] = []; zon[k] = []; }
  const hal = (t, x, z, w, d, h = 9) => kolaid[t].push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h });
  const bandar = new T.Group(); S.add(bandar);

  // --- tanah, jalan, plaza ---
  const B = new Bina(), C = new Bina();
  B.k(190, .5, 150, 0, -.56, 0, '#7cb557'); B.k(HADX * 2 + 3, .06, HAD * 2 + 3, 0, -.07, 0, '#8ac662');
  const jalan = '#6d7480', kaki5 = '#d9d2c1';
  for (const z of [-8, 18]) { B.k(103, .04, 7.4, 0, 0, z, kaki5); B.k(103, .04, 5, 0, .02, z, jalan); for (let x = -48; x <= 48; x += 4) if (Math.abs(Math.abs(x) - 9) > 2.5 && Math.abs(Math.abs(x) - 30) > 2.5) B.k(1.6, .02, .18, x, .055, z, '#f3f0e4'); }
  for (const x of [-30, -9, 9, 30]) { B.k(7.4, .035, 69, x, 0, 0, kaki5); B.k(5, .04, 69, x, .021, 0, jalan); for (let z = -31; z <= 31; z += 4) if (Math.abs(z + 8) > 4 && Math.abs(z - 18) > 4) B.k(.18, .02, 1.6, x, .056, z, '#f3f0e4'); }
  for (const z of [-8, 18]) for (const x of [-30, -9, 9, 30]) for (let i = -2; i <= 2; i++) B.k(.5, .02, 1.6, x + i * .95, .066, z + 3.4, '#ffffff');
  B.k(10.4, .05, 18.4, 0, 0, 5, '#e6dcc4'); for (let i = -2; i <= 2; i++) for (let j = -4; j <= 4; j++) if ((i + j) % 2) B.k(1.98, .02, 1.98, i * 2.05, .045, 5 + j * 2.03, '#dccfb0');
  // pancuran
  B.s(2.5, .5, 0, 0, 4, '#c9bfa8'); C.s(2.15, .06, 0, .5, 4, '#5cc3e6'); B.s(.5, 1.5, 0, 0, 4, '#c9bfa8'); B.s(1.1, .16, 0, 1.45, 4, '#d9d0bb'); C.s(.9, .06, 0, 1.6, 4, '#7fd4ef'); hal('bandar', 0, 4, 4.4, 4.4, 1);
  for (const [x, z, r] of [[-3.8, 9.8, 0], [3.8, 9.8, 0], [-3.8, -1.2, 0], [3.8, -1.2, 0]]) { B.k(1.9, .12, .7, x, .45, z, '#a5713f'); B.k(1.9, .6, .1, x, .55, z - .35, '#a5713f'); B.k(.12, .45, .6, x - .75, 0, z, '#4b4f57'); B.k(.12, .45, .6, x + .75, 0, z, '#4b4f57'); hal('bandar', x, z, 1.9, .8, .5); }
  // pokok
  const pokok = (x, z, t = 0) => { if (t) { B.k(.4, 2.6, .4, x, 0, z, '#9c7247'); for (let i = 0; i < 6; i++) B.g(KOTAK, .5, .1, 2.2, x + Math.sin(i * 1.047) * 1, 2.65, z + Math.cos(i * 1.047) * 1, i % 2 ? '#4fa14a' : '#439140', i * 1.047, .35); } else { B.k(.45, 1.4, .45, x, 0, z, '#8a5f3a'); B.k(2, 1.5, 2, x, 1.2, z, '#4e9e48', .3); B.k(1.4, 1.1, 1.4, x, 2.5, z, '#62b257', .8); } hal('bandar', x, z, .6, .6, 0); };
  [[-49, -13], [-49, 0], [-13, -28], [13, -28], [49, -13], [49, 12], [-49, 13], [-38, 25], [38, 25], [-45, 29], [45, 29], [-13.6, 1], [13.6, 1], [49, 0], [36, 0], [-26, 0], [26, 0]].forEach((p, i) => pokok(p[0], p[1], 0));
  [[-4.6, 13], [4.6, 13], [-4.6, -3], [4.6, -3], [-24, -31], [24, -31], [0, -31], [-48, -31], [48, -31], [-4, 26], [4, 26], [0, 30]].forEach(p => pokok(p[0], p[1], 1));
  for (let i = 0; i < 64; i++) { const s = i % 2 ? 1 : -1, f = (i >> 2) / 15 - .5, u = 5 + (i * 7 % 5) * 1.6; const [x, z] = i % 4 < 2 ? [f * 124, s * (HAD + u)] : [s * (HADX + u), f * 84]; B.k(3, 2 + i % 3, 3, x, -.2, z, i % 3 ? '#4e9e48' : '#5fae54', i); }
  // lampu jalan
  for (const x of [-34.4, -13.2, 13.2, 34.4]) for (const z of [-3.6, 13.6]) { B.k(.16, 3.4, .16, x, 0, z, '#4b4f57'); C.k(.5, .3, .5, x, 3.4, z, '#fff0b8'); hal('bandar', x, z, .3, .3, 0); }

  const tanda = (teks, x, y, z, w, h, latar, warna, induk = bandar) => { const p = papan(teks, w, h, latar, warna); p.position.set(x, y, z); induk.add(p); return p; };
  const tingkap = (x, y, z, w, h) => { B.k(w + .24, h + .24, .1, x, y - .12, z, '#ffffff'); C.k(w, h, .1, x, y, z + .04, '#a9dcee'); };
  // --- Bank ---
  { const { x, z } = BANGUNAN.bank; B.k(12, .4, 9, x, 0, z, '#d8d2c4'); B.k(11, 5, 7.4, x, .4, z - .4, '#f4efe2'); B.k(12, .7, 9, x, 5.4, z, '#0f766e'); B.k(8, .8, 5, x, 6.1, z - .6, '#f4efe2'); B.k(8.4, .3, 5.4, x, 6.9, z - .6, '#0f766e');
    for (const a of [-5, -2.4, 2.4, 5]) B.s(.36, 5, x + a, .4, z + 4, '#fffdf6'); B.k(2.2, 3, .2, x, .4, z + 3.3, '#0b4f4a'); tingkap(x - 3.8, 1.7, z + 3.3, 1.7, 1.9); tingkap(x + 3.8, 1.7, z + 3.3, 1.7, 1.9); tanda('BANK BANDAR', x, 5.76, z + 4.52, 7, .66, '#0f766e'); hal('bandar', x, z, 12, 9, 7); }
  // --- Pasar Mini (kerja) ---
  { const { x, z } = BANGUNAN.kerja; B.k(12, .2, 9, x, 0, z, '#d8d2c4'); B.k(12, 4.2, 8, x, .2, z - .4, '#f7e6c4'); B.k(12.4, 1.3, 8.4, x, 4.4, z - .4, '#e4572e'); for (let i = 0; i < 8; i++) B.g(KOTAK, 1.5, .12, 1.7, x - 5.25 + i * 1.5, 3.5, z + 4.2, i % 2 ? '#ffffff' : '#e4572e', 0, .35);
    B.k(2.4, 2.9, .2, x, .2, z + 3.6, '#7a3a22'); tingkap(x - 3.7, 1.1, z + 3.6, 3, 1.7); tingkap(x + 3.7, 1.1, z + 3.6, 3, 1.7); for (const a of [-4.6, -3.4]) { B.k(1, .6, .9, x + a, .2, z + 4.6, '#a5713f'); B.k(.8, .2, .7, x + a, .75, z + 4.6, a < -4 ? '#f28c28' : '#58a544'); } tanda('PASAR MINI', x, 5.05, z + 3.83, 6.4, .95, '#e4572e'); hal('bandar', x, z, 12, 9, 5.5); }
  // --- Kedai Makan ---
  { const { x, z } = BANGUNAN.makan; B.k(12, .2, 9, x, 0, z, '#d8d2c4'); B.k(11, 3.9, 6.4, x, .2, z - 1.2, '#ffe08a'); B.bumbung(12.8, 2.3, 9.6, x, 4.1, z - .2, '#c2452d'); for (const a of [-5.4, 5.4]) B.k(.26, 4, .26, x + a, .1, z + 4, '#8a5f3a');
    B.k(2.2, 2.8, .2, x, .2, z + 2, '#6b3b1f'); tingkap(x - 3.5, 1.1, z + 2, 2.6, 1.6); tingkap(x + 3.5, 1.1, z + 2, 2.6, 1.6); for (const a of [-4, 4]) { B.s(.7, .1, x + a, .95, z + 3.6, '#fffdf6'); B.k(.14, .8, .14, x + a, .2, z + 3.6, '#4b4f57'); } tanda('KEDAI MAKAN', x, 4.42, z + 4.66, 6, .8, '#7a2c18', '#ffe08a'); hal('bandar', x, z - .8, 12, 7.4, 6); hal('bandar', x - 4, z + 3.6, 1.6, 1.6, 1); hal('bandar', x + 4, z + 3.6, 1.6, 1.6, 1); }
  // --- tapak akan datang ---
  for (const [n, x, z] of [['KLINIK', -20, 27], ['KEDAI', 20, 27]]) {
    B.k(12, .08, 8, x, 0, z, '#cdb083'); for (let i = -2; i <= 2; i++) { B.k(.2, 1.1, .2, x + i * 2.9, 0, z + 3.9, '#f2b134'); B.k(.2, 1.1, .2, x + i * 2.9, 0, z - 3.9, '#f2b134'); }
    for (const s of [-3.9, 3.9]) { B.k(11.8, .22, .1, x, .75, z + s, '#f2b134'); B.k(11.8, .22, .1, x, .35, z + s, '#ffffff'); } for (const s of [-5.8, 5.8]) { B.k(.1, .22, 7.8, x + s, .75, z, '#f2b134'); B.k(.1, .22, 7.8, x + s, .35, z, '#ffffff'); }
    B.kon(1.5, 1.2, x - 3.4, .05, z - 1, '#b58d55'); B.k(1.8, .5, .9, x + 3.4, .05, z - 1, '#c2553b'); B.k(1.2, .5, .9, x + 3.4, .55, z - 1, '#c2553b'); B.k(.16, 2.4, .16, x - 1.7, 0, z + 2, '#8a5f3a'); B.k(.16, 2.4, .16, x + 1.7, 0, z + 2, '#8a5f3a');
    tanda(n + ' · akan dibuka', x, 2, z + 2.12, 4.6, .9, '#fff7df', '#7a4a12'); hal('bandar', x, z, 12, 8, 1);
  }
  // --- Rumah mak ayah ---
  { const { x, z } = BANGUNAN.parents; B.k(12, .1, 10, x, 0, z, '#9ccf72'); B.k(10.4, 3.4, 6.6, x, .5, z - .6, '#fbf0d8'); B.k(10.8, .5, 8.4, x, 0, z + .3, '#b9a98c'); B.bumbung(12.4, 2.7, 9.8, x, 3.9, z, '#3f7a5a'); B.bumbung(4.6, 1.5, 3, x, 3.3, z + 3.4, '#4c8f6b'); for (const a of [-2, 2]) B.k(.24, 2.9, .24, x + a, .5, z + 4.2, '#ffffff');
    B.k(1.7, 2.5, .16, x, .5, z + 2.75, '#9c5a2e'); tingkap(x - 3.2, 1.6, z + 2.72, 1.8, 1.4); tingkap(x + 3.2, 1.6, z + 2.72, 1.8, 1.4); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { B.k(.5, .45, .5, x + s * (2.7 + i * .6), .5, z + 4, '#5aa04f', i); B.k(.2, .2, .2, x + s * (2.7 + i * .6), .95, z + 4, ['#e4572e', '#f2b134', '#d1477a'][i % 3]); }
    tanda('RUMAH MAK AYAH', x + 4.1, 1.7, z + 4.95, 3.4, .7, '#fff7df', '#2f6a4b'); B.k(.14, 1.7, .14, x + 4.1, 0, z + 4.85, '#8a5f3a'); hal('bandar', x, z, 11, 9, 5.5); }
  // --- Hotel ---
  { const { x, z } = BANGUNAN.hotel; B.k(12.4, .2, 10, x, 0, z, '#d8d2c4'); B.k(11.4, 9.6, 7, x, .2, z - .8, '#f3ead9'); B.k(11.8, .5, 7.4, x, 9.8, z - .8, '#2b3a55'); B.k(11.6, .3, 7.2, x, 3.6, z - .8, '#c79a3b'); B.k(11.6, .3, 7.2, x, 6.7, z - .8, '#c79a3b');
    B.k(5.4, .3, 2.6, x, 3.1, z + 3.6, '#2b3a55'); for (const a of [-2.4, 2.4]) B.s(.18, 2.9, x + a, .2, z + 4.6, '#c79a3b'); B.k(3, 2.7, .2, x, .2, z + 2.7, '#2b3a55'); C.k(1.2, 2.3, .1, x - .7, .3, z + 2.8, '#a9dcee'); C.k(1.2, 2.3, .1, x + .7, .3, z + 2.8, '#a9dcee'); B.k(2.4, .05, 3, x, .2, z + 3.9, '#b8322a');
    for (const y of [4.3, 7.4]) for (const a of [-4.2, -1.4, 1.4, 4.2]) tingkap(x + a, y, z + 2.7, 1.5, 1.7); for (const a of [-4.2, 4.2]) tingkap(x + a, 1.1, z + 2.7, 1.8, 1.8); tanda('HOTEL', x, 10.9, z + 2.9, 5, 1.3, '#2b3a55', '#ffd877'); B.k(5.2, 1.5, .1, x, 10.15, z + 2.82, '#c79a3b'); hal('bandar', x, z, 12, 9, 10); }
  // --- Masjid ---
  { const { x, z } = BANGUNAN.masjid; B.k(13.4, .3, 10, x, 0, z, '#e4ddcb'); B.k(10, 4.2, 7, x, .3, z - .8, '#fbf8ef'); B.k(10.4, .4, 7.4, x, 4.5, z - .8, '#0f766e'); B.s(2.9, .9, x, 4.9, z - .8, '#fbf8ef'); B.kubah(2.8, 2.9, x, 5.8, z - .8, '#17a398'); B.s(.09, 1, x, 8.6, z - .8, '#e0b13a'); B.kubah(.24, .3, x, 9.3, z - .8, '#e0b13a');
    for (const a of [-5.8, 5.8]) { B.k(1.3, 7.6, 1.3, x + a, .3, z + 2.4, '#fbf8ef'); B.k(1.7, .3, 1.7, x + a, 6.2, z + 2.4, '#0f766e'); B.kubah(.75, 1.2, x + a, 7.9, z + 2.4, '#17a398'); B.s(.05, .6, x + a, 9, z + 2.4, '#e0b13a'); hal('bandar', x + a, z + 2.4, 1.4, 1.4, 8); }
    for (const a of [-3.2, 0, 3.2]) { B.k(1.9, 2.4, .16, x + a, .3, z + 2.7, a ? '#8fd3cb' : '#7a4a28'); B.kubah(.95, .9, x + a, 2.7, z + 2.7, a ? '#8fd3cb' : '#7a4a28'); } tanda('MASJID', x, 4.7, z + 2.93, 3, .42, '#0f766e'); hal('bandar', x, z - .8, 10.4, 7.4, 8); }
  // --- padang permainan & taman ---
  { const x = -41, z = 6; B.k(11.6, .03, 14, x, 0, z, '#76b84f'); for (const s of [-1, 1]) { B.k(.12, .02, 13, x + s * 5.4, .03, z, '#ffffff'); B.k(10.8, .02, .12, x, .03, z + s * 6.5, '#ffffff'); for (const a of [-1.5, 1.5]) { B.k(.14, 1.7, .14, x + a, 0, z + s * 6.5, '#ffffff'); hal('bandar', x + a, z + s * 6.5, .3, .3, 0); } B.k(3.14, .14, .14, x, 1.7, z + s * 6.5, '#ffffff'); } B.k(10.8, .02, .12, x, .03, z, '#ffffff'); B.s(.32, .5, x + 1.2, .02, z + 1, '#ffffff'); }
  // --- Kedai Haiwan ---
  { const { x, z } = BANGUNAN.haiwan; B.k(12, .2, 9, x, 0, z, '#d8d2c4'); B.k(11, 4.2, 7, x, .2, z - .8, '#dff0fb'); B.k(11.4, .5, 7.4, x, 4.4, z - .8, '#8a4f9e'); for (let i = 0; i < 8; i++) B.g(KOTAK, 1.38, .12, 1.5, x - 4.83 + i * 1.38, 3.2, z + 3.3, i % 2 ? '#ffffff' : '#b98acb', 0, .35);
    B.k(2.2, 2.7, .2, x, .2, z + 2.7, '#5e3570'); tingkap(x - 3.5, 1, z + 2.7, 2.8, 1.6); tingkap(x + 3.5, 1, z + 2.7, 2.8, 1.6); B.s(1.1, .16, x, 5.6, z + 2.4, '#8a4f9e'); tanda('KEDAI HAIWAN', x, 4.02, z + 2.78, 5.6, .62, '#8a4f9e');
    B.g(BOLA_K, .75, .6, .25, x, 5.6, z + 2.8, '#ffc93c'); for (const [a, c] of [[-.75, .45], [-.27, .8], [.27, .8], [.75, .45]]) B.g(BOLA_K, .24, .3, .2, x + a, 5.75 + c, z + 2.8, '#ffc93c'); hal('bandar', x, z, 12, 9, 5.5); }
  // --- papan kerja di plaza ---
  for (const a of [-1.5, 1.5]) B.k(.18, 2.6, .18, a, 0, -2.6, '#6f4826'); B.k(3.5, 1.7, .14, 0, 1, -2.6, '#a5713f'); B.bumbung(4, .5, .9, 0, 2.7, -2.6, '#c2452d'); for (const [a, w] of [[-1, '#fff7df'], [0, '#cfeee8'], [1, '#ffe08a']]) B.k(.75, .75, .04, a, 1.1, -2.5, w); tanda('PAPAN KERJA', 0, 2.28, -2.51, 2.9, .5, '#a5713f', '#fff7df'); hal('bandar', 0, -2.6, 3.6, .5, 2); zon.bandar.push({ id: 'papan', x: 0, z: -1.3, r: 1.8, label: 'Baca papan kerja' });
  // kereta parkir
  for (const [x, z, w] of [[-23, -5.6, '#2f6fde'], [23, 15.6, '#f2b134'], [37, -5.6, '#d9452b']]) { B.k(3.4, .7, 1.6, x, .3, z, w); B.k(1.9, .6, 1.4, x - .1, 1, z, w); C.k(1.7, .42, 1.44, x - .1, 1.08, z, '#a9dcee'); for (const a of [-1, 1]) for (const b of [-.7, .7]) B.k(.6, .6, .26, x + a, 0, z + b, '#25272c'); hal('bandar', x, z, 3.4, 1.7, 1); }
  bandar.add(B.jadi(matBina)); const cermin = C.jadi(matCermin); bandar.add(cermin);
  // --- Rumah pemain (berubah ikut pilihan) ---
  const rumahG = new T.Group(); bandar.add(rumahG); hal('bandar', BANGUNAN.rumah.x, BANGUNAN.rumah.z, 11, 9, 5);
  function setRumah(j) {
    rumahG.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); rumahG.clear();
    if (j === 'ibubapa' || j === 'hotel') j = 'bilik';
    const { x, z } = BANGUNAN.rumah, b = new Bina(), c = new Bina(), t = (a, y, w, h, zz) => { b.k(w + .24, h + .24, .1, x + a, y - .12, zz, '#ffffff'); c.k(w, h, .1, x + a, y, zz + .04, '#a9dcee'); };
    b.k(12, .1, 10, x, 0, z, '#9ccf72');
    if (j === 'bilik') { b.k(11, 3, 6.5, x, .1, z - .5, '#cfd6da'); b.k(11.6, .35, 8, x, 3.1, z, '#7c8791'); for (const a of [-3.7, 0, 3.7]) b.k(1.3, 2.3, .16, x + a, .1, z + 2.75, a ? '#8d99a3' : '#e4572e'); t(-1.9, 1.2, .9, .9, z + 2.76); t(1.9, 1.2, .9, .9, z + 2.76); }
    if (j === 'sewa') { b.k(9, 3.4, 6.6, x, .1, z - .4, '#f3e3cf'); b.bumbung(10.4, 2.2, 8.2, x, 3.5, z - .3, '#8a6248'); b.k(1.5, 2.5, .16, x, .1, z + 2.95, '#2f6fde'); t(-2.8, 1.2, 1.6, 1.3, z + 2.92); t(2.8, 1.2, 1.6, 1.3, z + 2.92); }
    if (j === 'kampung') { b.k(9.6, 3.1, 6.2, x, .9, z - .6, '#c98d4f'); b.k(9.6, .3, 8, x, .7, z + .2, '#8a5a30'); for (const a of [-4.4, -1.6, 1.6, 4.4]) for (const d of [-3.2, 3.8]) b.k(.3, .8, .3, x + a, 0, z + d, '#6f4826'); b.bumbung(11.4, 3.1, 9.6, x, 4, z, '#9c3f28'); b.k(1.6, 2.4, .16, x, .95, z + 2.55, '#6f4826'); t(-2.9, 1.8, 1.5, 1.3, z + 2.52); t(2.9, 1.8, 1.5, 1.3, z + 2.52); for (let i = 0; i < 3; i++) b.k(2, .25 * (3 - i), .4, x, 0, z + 4.3 + i * .35, '#8a5a30'); }
    if (j === 'teres') { b.k(10, 6, 6.8, x, .1, z - .4, '#fbf6ea'); b.k(4.4, 6, .5, x - 2.8, .1, z + 3.1, '#0d9488'); b.bumbung(11, 2, 8.4, x, 6.1, z - .3, '#46535f'); b.k(4.6, .25, 2, x + 2, 3.1, z + 3.7, '#46535f'); b.k(1.6, 2.6, .16, x + 1.2, .1, z + 3.05, '#7a4a28'); t(-2.8, 1.2, 1.9, 1.5, z + 3.4); t(-2.8, 4.1, 1.9, 1.3, z + 3.4); t(1.2, 4.1, 1.6, 1.3, z + 3.02); t(3.7, 4.1, 1.4, 1.3, z + 3.02); }
    const p = papan('RUMAH', 2.4, .6, '#fff7df', '#7a4a12'); p.position.set(x + 4.4, 1.6, z + 4.9); rumahG.add(p); b.k(.14, 1.9, .14, x + 4.4, 0, z + 4.8, '#8a5f3a');
    rumahG.add(b.jadi(matBina), c.jadi(matCermin));
  }

  // --- bahagian dalam ---
  const dalam = {}, penjaga = []; let bakul = null;
  const NPC = (t, x, z, w) => { const o = binaWatak(w); o.scale.setScalar(.8); o.position.set(BILIK[t] + x, 0, z); dalam[t].add(o); penjaga.push(o); return o; };
  for (const [t, dinding, lantai, alas] of [['rumah', '#f6e7cf', '#c79a63', '#e4572e'], ['bank', '#e3f1ee', '#e8e2d2', '#0f766e'], ['kerja', '#fbeed3', '#dcd6c8', '#e4572e'], ['makan', '#ffeab0', '#c98d5a', '#7a2c18'], ['parents', '#fbf0d8', '#c79a63', '#3f7a5a'], ['hotel', '#efe3cc', '#8c3b34', '#2b3a55'], ['masjid', '#f7f3e6', '#1f8a80', '#0f766e'], ['haiwan', '#e9f3fa', '#d9cdb8', '#8a4f9e']]) {
    const g = dalam[t] = new T.Group(); g.visible = false; S.add(g); const o = BILIK[t], b = new Bina(o, 0), c = new Bina(o, 0);
    b.k(40, .2, 34, 0, -.32, 0, '#33424a'); b.k(14, .2, 11, 0, -.2, 0, lantai); for (let i = -3; i <= 3; i++) b.k(.05, .01, 11, i * 2, 0, 0, gelap(lantai, .88));
    b.k(14.4, 4, .3, 0, 0, -5.6, dinding); b.k(.3, 4, 11.2, -7.1, 0, 0, gelap(dinding, .93)); b.k(.3, 4, 11.2, 7.1, 0, 0, gelap(dinding, .93)); b.k(14.4, .35, .36, 0, 0, -5.55, gelap(dinding, .7)); b.k(14.6, .16, .5, 0, 4, -5.6, gelap(dinding, .7));
    b.k(2.6, .05, 1.3, 0, 0, 4.6, alas); b.k(2.2, .02, .9, 0, .05, 4.6, gelap(alas, 1.25));
    hal(t, o, -5.8, 15, .6); hal(t, o - 7.2, 0, .6, 12); hal(t, o + 7.2, 0, .6, 12); hal(t, o, 6, 15, .9);
    const Z = (id, x, z, label, r = 1.7) => zon[t].push({ id, x: o + x, z, r, label });
    const kaunter = (x, w, warna, teks) => { b.k(w, 1.15, .9, x, 0, -2.6, warna); b.k(w + .2, .12, 1.1, x, 1.15, -2.6, '#fffdf6'); hal(t, o + x, -2.6, w + .1, 1); if (teks) { const p = papan(teks, 3.4, .66, gelap(warna, .8)); p.position.set(o + x, 3.1, -5.4); g.add(p); } };
    if (t === 'bank') {
      [['simpan', -4.4, 'SIMPANAN', 'Buka simpanan'], ['labur', 0, 'PELABURAN', 'Lihat pelaburan'], ['biaya', 4.4, 'RUMAH', 'Beli rumah']].forEach(([id, x, tk, lb], i) => { kaunter(x, 3.4, '#0f766e', tk); Z(id, x, -1.2, lb); NPC(t, x, -3.7, i === 1 ? { ...WATAK_LALAI.L, gaya: 'melayu', kepala: 'songkok', baju: '#0f766e' } : { ...WATAK_LALAI.P, baju: '#0f766e', warnaKepala: i ? '#f4f4f0' : '#f2b134', kulit: PILIHAN.kulit[i] }); });
      b.k(1.2, 1, 2.6, -5.6, 0, 1.4, '#a5713f'); b.k(1.3, .08, 2.7, -5.6, 1, 1.4, '#fffdf6'); hal(t, o - 5.6, 1.4, 1.3, 2.7); Z('syif', -4, 1.4, 'Kerja di Bank'); NPC(t, -6.5, 1.4, { ...WATAK_LALAI.L, gaya: 'melayu', kepala: 'kopiah', baju: '#2b3a55' }).rotation.y = Math.PI / 2;
      for (const x of [-5.4, 5.4]) { b.s(.45, .7, x, 0, 3.6, '#c2553b'); b.kon(.7, 1.6, x, .6, 3.6, '#4e9e48'); hal(t, o + x, 3.6, .9, .9); }
    }
    if (t === 'makan') {
      kaunter(0, 7, '#c2452d', 'MENU HARI INI'); Z('pesan', 0, -1.2, 'Pesan makanan', 2.6); Z('syif', 5.2, -2.2, 'Kerja di sini', 1.6); b.k(2.6, .06, 2.2, 5.4, 0, -2.4, '#7a2c18'); NPC(t, 5.4, -4.2, { ...WATAK_LALAI.L, baju: '#c2452d', kepala: 'topi', warnaKepala: '#7a2c18' }); NPC(t, 0, -3.7, { ...WATAK_LALAI.P, baju: '#f4f4f0', warnaKepala: '#c2452d' }); NPC(t, -2.4, -3.9, { ...WATAK_LALAI.L, kepala: 'kopiah', baju: '#f4f4f0', kulit: PILIHAN.kulit[2] });
      for (const [i, x] of [[0, 1.4], [1, 2.2], [2, 3]]) { b.s(.32, .2, x, 1.27, -2.6, '#8f979d'); b.s(.27, .06, x, 1.45, -2.6, ['#e8b04a', '#c2452d', '#4e9e48'][i]); }
      for (const x of [-4.4, 4.4]) { b.s(.95, .1, x, .95, 1.6, '#fffdf6'); b.k(.18, .95, .18, x, 0, 1.6, '#4b4f57'); hal(t, o + x, 1.6, 1.7, 1.7); for (const a of [-1.45, 1.45]) { b.s(.36, .5, x + a, 0, 1.6, '#e4572e'); } }
    }
    if (t === 'kerja') {
      kaunter(-3, 4.4, '#e4572e', 'JURUWANG'); b.k(.8, .5, .5, -3.8, 1.27, -2.6, '#3d434d'); c.k(.6, .3, .02, -3.8, 1.36, -2.34, '#a7f0d8'); Z('syif', -3, -1.2, 'Kerja di sini', 2.1); NPC(t, -2.4, -3.8, { ...WATAK_LALAI.L, baju: '#e4572e', kepala: 'topi', warnaKepala: '#e4572e', kulit: PILIHAN.kulit[1] });
      const W = ['#f2b134', '#2f6fde', '#d1477a', '#3f9b46', '#f4f4f0', '#e4572e']; for (const [x, z] of [[4, -4.7], [4, -1.2], [4, 2]]) { b.k(4.6, .1, 1, x, .1, z, '#a5713f'); for (const y of [.75, 1.4]) b.k(4.6, .08, 1, x, y, z, '#a5713f'); b.k(4.6, 2, .1, x, .1, z - .45, '#8a5f3a'); for (let i = 0; i < 9; i++) for (const y of [.2, .83]) b.k(.36, .4, .5, x - 2 + i * .5, y, z + .1, W[(i + (y > .5 ? 2 : 0) + (z | 0) + 9) % 6]); hal(t, o + x, z, 4.7, 1.1); }
    }
    const sejadah = (x, z, w = '#0f766e') => { b.k(1.3, .03, 2.3, x, .05, z, w); b.k(1.05, .01, 2, x, .08, z, '#e8c765'); b.k(.9, .01, 1.84, x, .09, z, w); b.k(.4, .01, .5, x, .1, z - .5, '#e8c765'); };
    if (TITIK_SOLAT[t]) { const [x, z] = TITIK_SOLAT[t]; sejadah(x, z - .3, t === 'parents' ? '#8c3b34' : '#0f766e'); Z('solat', x, z, 'Solat', 1.2); }
    if (t === 'haiwan') {
      kaunter(-2.6, 5, '#8a4f9e', 'KAUNTER'); Z('kedaiPet', -2.6, -1.2, 'Beli haiwan dan makanan', 2.4); NPC(t, -2.6, -3.8, { ...WATAK_LALAI.P, baju: '#b98acb', warnaKepala: '#8a4f9e' });
      [['kucing', 2, -4.4], ['arnab', 4.2, -4.4], ['hamster', 6, -4.4], ['burung', 5.9, -1.6]].forEach(([q, x, z]) => { b.k(1.7, .5, 1.5, x, 0, z, '#a5713f'); b.k(1.6, .06, 1.4, x, .5, z, '#f2d9a4'); for (const c of [-.78, .78]) for (const d of [-.68, .68]) b.k(.06, 1.4, .06, x + c, .5, z + d, '#8f979d'); b.k(1.7, .07, 1.5, x, 1.9, z, '#8a4f9e'); const m = binaPet(q); m.position.set(o + x, .56, z); g.add(m); hal(t, o + x, z, 1.8, 1.6); });
      for (const x of [-5.6, -4.2]) { b.k(1.1, 1.3, .8, x, 0, 3, ['#f2b134', '#58a544'][x < -5 ? 0 : 1]); b.k(.8, .5, .06, x, .5, 3.42, '#fffdf6'); hal(t, o + x, 3, 1.2, .9); }
    }
    if (t === 'masjid') {
      for (let i = 0; i < 4; i++) b.k(13.6, .012, .1, 0, 0, -2.6 + i * 1.75, '#e8c765'); b.k(2.6, 3, .3, 0, 0, -5.4, '#0f766e'); b.k(1.9, 2.3, .1, 0, 0, -5.22, '#e8c765'); b.k(1.6, 2.1, .1, 0, 0, -5.17, '#f7f3e6'); b.k(1.4, .5, 1.6, 3.2, 0, -4.4, '#8a5a30'); b.k(1.2, .5, 1, 3.2, .5, -4.7, '#8a5a30'); b.k(1.3, 1.4, .12, 3.2, .5, -3.9, '#a5713f'); hal(t, o + 3.2, -4.5, 1.6, 1.8);
      for (const x of [-5, 5]) { b.k(1.5, 1.9, .1, x, 1.2, -5.42, '#8fd3cb'); b.s(.28, 3.9, x * 1.3, 0, -5, '#fdfaf2'); hal(t, o + x * 1.3, -5, .6, .6); }
      sejadah(0, -3.6); Z('solat', 0, 1.2, 'Solat berjemaah', 3);
      const J = (x, z, w) => { NPC(t, x, z, w).rotation.y = Math.PI; }; const lk = { ...WATAK_LALAI.L, gaya: 'melayu', kepala: 'kopiah' };
      J(0, -3.4, { ...lk, baju: '#f4f4f0', kulit: PILIHAN.kulit[2] }); J(-1.6, -1.2, { ...lk, baju: '#2f6fde' }); J(-3.2, -1.2, { ...lk, kepala: 'songkok', baju: '#3f9b46', kulit: PILIHAN.kulit[3] });
      J(-1.6, 2.2, { ...WATAK_LALAI.P, ...TELEKUNG }); J(-3.2, 2.2, { ...WATAK_LALAI.P, ...TELEKUNG, kulit: PILIHAN.kulit[2] });
    }
    if (t === 'parents') {
      const katil = (x, w) => { b.k(2.4, .5, 3.8, x, 0, -3.4, '#8a5a30'); b.k(2.2, .3, 3.6, x, .5, -3.4, '#fffdf6'); b.k(2.22, .34, 2.2, x, .5, -2.7, w); b.k(1.4, .22, .7, x, .8, -4.8, '#ffffff'); hal(t, o + x, -3.4, 2.5, 3.9); };
      katil(-5.4, '#3f9b46'); Z('tidur', -3.5, -2.6, 'Tidur'); b.k(2, 3, .9, -2.4, 0, -4.9, '#a5713f'); b.k(.05, 2.6, .02, -2.4, .2, -4.43, '#6f4826'); hal(t, o - 2.4, -4.9, 2.1, 1); Z('almari', -1.8, -3.6, 'Tukar baju', 1.2);
      b.k(5, 1.05, 1, 4.3, 0, -4.9, '#e9dcc2'); b.k(5.1, .1, 1.1, 4.3, 1.05, -4.9, '#6d7480'); b.s(.3, .3, 3, 1.15, -4.9, '#c2452d'); b.s(.26, .24, 4, 1.15, -4.9, '#8f979d'); hal(t, o + 4.3, -4.9, 5.2, 1.1);
      b.k(3.6, .12, 2, 3.2, .9, -.6, '#a5713f'); for (const a of [-1.5, 1.5]) b.k(.18, .9, 1.6, 3.2 + a, 0, -.6, '#8a5a30'); for (const [a, w] of [[-1, '#f6f4ec'], [0, '#e8b04a'], [1, '#4e9e48']]) b.s(.34, .1, 3.2 + a, 1.02, -.6, w); hal(t, o + 3.2, -.6, 3.7, 2.1); Z('keluarga', 3, 1.3, 'Makan dengan keluarga');
      NPC(t, 2.4, -2.4, { ...WATAK_LALAI.P, baju: '#8a4f9e', warnaKepala: '#f4f4f0' }); NPC(t, 4.1, -2.4, { ...WATAK_LALAI.L, gaya: 'melayu', kepala: 'kopiah', baju: '#2f6fde', rambut: 'pendek' });
      b.k(4, .03, 3, -3.4, .01, 1.8, '#3f7a5a'); b.k(3.5, .01, 2.5, -3.4, .04, 1.8, '#f2d9a4'); b.k(1.2, .5, 3, -6.2, 0, 1.8, '#2b7a78'); b.k(.4, 1.1, 3, -6.8, 0, 1.8, '#236563'); hal(t, o - 6.3, 1.8, 1.4, 3.1); Z('bakti', -4.6, 1.8, 'Bagi mak ayah'); b.s(.62, .36, 5.9, 0, 3, '#c98d4f'); b.s(.5, .05, 5.9, .34, 3, '#f2d9a4'); hal(t, o + 5.9, 3, 1.2, 1.2); Z('hadiahPet', 4.8, 3, 'Tengok bakul', 1.3); bakul = binaPet('kucing'); bakul.scale.setScalar(.8); bakul.position.set(o + 5.9, .3, 3); bakul.rotation.y = -.9; g.add(bakul);
      const f = papan('KELUARGA KAMI', 2.6, .6, '#8a5a30', '#fff7df'); f.position.set(o + 3.2, 3.1, -5.4); g.add(f);
    }
    if (t === 'hotel') {
      kaunter(3.4, 5, '#2b3a55', 'DAFTAR MASUK'); Z('jenis', 3.4, -1.2, 'Tanya bilik'); NPC(t, 3.4, -3.8, { ...WATAK_LALAI.P, baju: '#2b3a55', warnaKepala: '#ffd877' });
      b.k(.2, 2.2, 4.6, -1.6, 0, -3.2, '#c79a3b'); hal(t, o - 1.6, -3.2, .3, 4.7); b.k(2.8, .5, 3.8, -5.3, 0, -3.4, '#2b3a55'); b.k(2.6, .36, 3.6, -5.3, .5, -3.4, '#fffdf6'); b.k(2.62, .4, 1.4, -5.3, .5, -2.3, '#c79a3b'); for (const a of [-.6, .6]) b.k(1, .24, .7, -5.3 + a, .86, -4.8, '#ffffff'); hal(t, o - 5.3, -3.4, 2.9, 3.9); Z('tidur', -3.2, -2.8, 'Tidur');
      b.k(1.5, 2.8, .8, -2.7, 0, -5, '#6f4826'); hal(t, o - 2.7, -5, 1.6, .9); Z('almari', -2.7, -4, 'Tukar baju', 1);
      b.k(1.2, .95, 3, 6.2, 0, 1.6, '#fffdf6'); b.k(1.3, .08, 3.1, 6.2, .95, 1.6, '#c79a3b'); for (const [a, w] of [[-1, '#e8b04a'], [0, '#c2452d'], [1, '#4e9e48']]) b.s(.3, .2, 6.2, 1.03, 1.6 + a, w); hal(t, o + 6.2, 1.6, 1.3, 3.1); Z('sarapan', 4.7, 1.6, 'Sarapan hotel');
      b.k(4, .5, 1.2, -4, 0, 2.4, '#b8322a'); b.k(4, 1.1, .4, -4, 0, 3, '#96261f'); hal(t, o - 4, 2.5, 4.1, 1.5);
    }
    if (t === 'rumah') {
      b.k(2.6, .5, 4, -5, 0, -3, '#8a5a30'); b.k(2.4, .3, 3.8, -5, .5, -3, '#fffdf6'); b.k(2.42, .34, 2.4, -5, .5, -2.3, '#2f6fde'); b.k(1.5, .22, .8, -5, .8, -4.4, '#ffffff'); hal(t, o - 5, -3, 2.7, 4.1); Z('tidur', -3, -2.4, 'Tidur');
      b.k(2.2, 3, .9, -1.6, 0, -4.9, '#a5713f'); b.k(.05, 2.6, .02, -1.6, .2, -4.43, '#6f4826'); hal(t, o - 1.6, -4.9, 2.3, 1); Z('almari', -1.4, -3.5, 'Tukar baju', 1.3);
      b.k(4.4, 1.05, 1, 3.6, 0, -4.9, '#e9dcc2'); b.k(4.5, .1, 1.1, 3.6, 1.05, -4.9, '#6d7480'); b.k(1, .06, .7, 2.6, 1.15, -4.9, '#25272c'); b.s(.3, .3, 2.6, 1.2, -4.9, '#c2452d'); b.k(1.2, 2.5, 1, 6.3, 0, -4.9, '#dfe6ea'); hal(t, o + 4.1, -4.9, 5.6, 1.1); Z('dapur', 3.4, -3.4, 'Masak');
      b.s(1, .1, 3.8, .8, .8, '#a5713f'); b.k(.2, .8, .2, 3.8, 0, .8, '#8a5a30'); hal(t, o + 3.8, .8, 1.8, 1.8); for (const a of [-1.5, 1.5]) b.k(.7, .5, .7, 3.8 + a, 0, .8, '#e4572e'); b.k(4, .03, 3, -2.4, .01, 1.8, '#0d9488'); b.k(3.5, .01, 2.5, -2.4, .04, 1.8, '#f2d9a4');
      b.k(2, 1.3, .08, 6.94, 1.7, 1, '#fff7df', Math.PI / 2); b.k(1.4, .9, .1, 6.9, 1.9, 1, '#2f6fde', Math.PI / 2); Z('jenis', 5.7, 2.9, 'Pilih rumah'); b.k(1.2, .9, .6, 6.4, 0, 3, '#a5713f'); b.k(.5, .02, .4, 6.4, .9, 3, '#ffffff'); hal(t, o + 6.4, 3, 1.3, .8);
    }
    Z('keluar', 0, 4.5, 'Keluar', 1.5); g.add(b.jadi(matBina)); if (c.p.length) g.add(c.jadi(matCermin));
  }
  // zon pintu di bandar
  const PINTU = {}; for (const [k, b] of Object.entries(BANGUNAN)) { PINTU[k] = { x: b.x, z: b.z + 5.7 }; zon.bandar.push({ id: 'masuk:' + k, x: b.x, z: b.z + 5.3, r: 2.2, label: 'Masuk ' + b.nama }); }

  // --- penduduk ---
  const orang = [
    [{ ...WATAK_LALAI.P, baju: '#2f6fde', warnaKepala: '#f4f4f0' }, [[-6, -4.6], [6, -4.6], [6, 12.8], [-6, 12.8]]],
    [{ ...WATAK_LALAI.L, gaya: 'melayu', kepala: 'songkok', baju: '#3f9b46', kulit: '#c98d5e' }, [[-47, -11.4], [47, -11.4]]],
    [{ ...WATAK_LALAI.P, gaya: 'kasual', baju: '#e4572e', warnaKepala: '#333a48', kulit: '#c98d5e' }, [[33, 21.4], [-33, 21.4], [-33, 14.6], [33, 14.6]]],
    [{ ...WATAK_LALAI.L, baju: '#f2b134', kulit: '#9a6340', rambut: 'kerinting' }, [[12.6, 20.9], [12.6, -28], [5.6, -28], [5.6, 20.9]]]
  ].map(([w, laluan], i) => { const o = binaWatak(w); o.scale.setScalar(.8); o.position.set(laluan[0][0], 0, laluan[0][1]); bandar.add(o); return { o, laluan, n: 1, laju: 1.6 + i * .3 }; });

  // --- anak kucing sesat di padang ---
  const sesat = binaPet('kucing', '#a9adb5'); sesat.position.set(-37.5, 0, 10); bandar.add(sesat); const zSesat = { id: 'jumpaPet', x: -37.5, z: 10, r: 2.2, label: 'Tengok anak kucing' }; zon.bandar.push(zSesat);
  // --- haiwan pemain: ikut di belakang ---
  let pets = []; function setPet(a) { pets.forEach(m => { S.remove(m); m.geometry.dispose(); }); pets = a.map((p, i) => { const m = binaPet(p.jenis, p.asal === 'jumpa' ? '#a9adb5' : ''); m.position.set(pos.x + .8 * (i + 1), 0, pos.z + 1); S.add(m); return m; }); }
  function gerakPet(dt) { let ax = pos.x, az = pos.z; pets.forEach((m, i) => { m.visible = (mod === 'main' || mod === 'solat') && tempat !== 'masjid'; const dx = ax - m.position.x, dz = az - m.position.z, d = Math.hypot(dx, dz), jr = i ? 1 : 1.5; let l = 0; if (d > 9) { m.position.set(ax + .6, 0, az + 1); } else if (d > jr) { l = Math.min((d - jr) * 5, 8); m.position.x += dx / d * l * dt; m.position.z += dz / d * l * dt; const h = Math.atan2(dx, dz); m.rotation.y += Math.atan2(Math.sin(h - m.rotation.y), Math.cos(h - m.rotation.y)) * Math.min(1, dt * 10); } m.position.y = l > .4 ? Math.abs(Math.sin(t * 11 + i)) * (m.userData.jenis === 'arnab' ? .4 : .14) : m.userData.jenis === 'burung' ? 0 : 0; m.scale.y = 1 + Math.sin(t * 3 + i) * .02; ax = m.position.x; az = m.position.z; }); }

  // --- bayang bulat, penanda ---
  const cBayang = document.createElement('canvas'); cBayang.width = cBayang.height = 64; { const x = cBayang.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(20,30,20,.45)'); g.addColorStop(1, 'rgba(20,30,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const mBayang = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cBayang), transparent: true, depthWrite: false }), gBayang = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const bayang = new T.Mesh(gBayang, mBayang); S.add(bayang); orang.forEach(p => { const b = new T.Mesh(gBayang, mBayang); b.position.y = .1; b.scale.setScalar(1.1); p.o.add(b); });
  const penanda = new T.Group(); { const a = new T.Mesh(new T.ConeGeometry(.55, 1.1, 4), new T.MeshBasicMaterial({ color: '#ffc93c' })); a.rotation.x = Math.PI; const c = new T.Mesh(new T.RingGeometry(1, 1.25, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc93c', transparent: true, opacity: .85 })); penanda.add(a, c); penanda.userData = { a, c }; S.add(penanda); }

  // ---------------- keadaan ----------------
  const apit = (x, a, b) => Math.max(a, Math.min(b, x)); let asal = null;
  let watak = null, tempat = 'bandar', mod = 'mula', t = 0, vy = 0, yaw = 0, jarak = 9, sasaran = null, laju = 0, kelabu = [0, 0];
  const pos = new T.Vector3(0, 0, 11), arah = { x: 0, y: 0 }, lihat = new T.Vector3(0, 1.6, 11); let hadap = Math.PI;
  const pandang = new T.Vector3();
  let wKini = null, pandangan = 0, condong = 0, pusingSolat = 0;
  function setWatak(w) { wKini = w; if (watak) { S.remove(watak); watak.userData.buang(); } watak = binaWatak(w); watak.scale.setScalar(.85); S.add(watak); watak.position.copy(pos); watak.rotation.y = hadap; }
  function pindah(tp, x, z, h) { tempat = tp; bandar.visible = tp === 'bandar'; for (const k in dalam) dalam[k].visible = k === tp; pos.set(x, 0, z); hadap = h; vy = 0; yaw = 0; condong = 0; laju = 0; lihat.set(x, 1.6, z); jarak = tp === 'bandar' ? 9 : 10; terapWaktu(); }
  const masuk = k => pindah(k, BILIK[k], 3.4, Math.PI);
  const keluar = () => { const k = tempat; pindah('bandar', PINTU[k].x, PINTU[k].z + .8, 0); };
  const keMula = () => pindah('bandar', 0, 11, Math.PI);

  const LANGIT = [[0, '#1b2a4a', .75, .35], [6, '#f6b98a', 1.2, .9], [7.5, '#a6dcf0', 1.8, 1.9], [16.5, '#a6dcf0', 1.9, 2], [18.6, '#f3a56e', 1.4, 1.2], [20, '#3a4672', 1, .5], [24, '#1b2a4a', .8, .35]];
  let jamKini = 9; const cA = new T.Color(), cB = new T.Color();
  function terapWaktu() {
    let i = 0; while (i < LANGIT.length - 2 && jamKini >= LANGIT[i + 1][0]) i++;
    const a = LANGIT[i], b = LANGIT[i + 1], f = Math.min(1, (jamKini - a[0]) / (b[0] - a[0])); cA.set(a[1]).lerp(cB.set(b[1]), f);
    const d = tempat !== 'bandar'; S.background.copy(d ? cB.set('#33424a') : cA); S.fog.color.copy(S.background); hemi.intensity = d ? 2 : a[2] + (b[2] - a[2]) * f; sun.intensity = d ? 1.5 : a[3] + (b[3] - a[3]) * f;
    const malam = Math.max(0, Math.min(1, (jamKini - 18) / 1.5)); matCermin.color.setRGB(1 + malam * .5, 1 + malam * .12, 1 - malam * .5);
  }
  const setWaktu = j => { if (Math.abs(j - jamKini) > .02) { jamKini = j; terapWaktu(); } };

  function langgar() {
    const r = .5; for (const k of kolaid[tempat]) { if (k.h && pos.y >= k.h) continue; const nx = Math.max(k.x0, Math.min(pos.x, k.x1)), nz = Math.max(k.z0, Math.min(pos.z, k.z1)), dx = pos.x - nx, dz = pos.z - nz, d = dx * dx + dz * dz; if (d >= r * r) continue; if (d > 1e-6) { const q = Math.sqrt(d); pos.x = nx + dx / q * r; pos.z = nz + dz / q * r; } else { const e = [[pos.x - k.x0, -1, 0], [k.x1 - pos.x, 1, 0], [pos.z - k.z0, 0, -1], [k.z1 - pos.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; pos.x += e[1] * (e[0] + r); pos.z += e[2] * (e[0] + r); } }
    if (tempat === 'bandar') { pos.x = Math.max(-HADX, Math.min(HADX, pos.x)); pos.z = Math.max(-HAD, Math.min(HAD, pos.z)); }
  }
  function zonDekat() { let z = null, m = 1e9; for (const q of zon[tempat]) { if (q.mati) continue; const d = Math.hypot(q.x - pos.x, q.z - pos.z); if (d < q.r && d < m) { m = d; z = q; } } return z; }
  function titikSasaran() {
    if (!sasaran) return null; const [b, z] = sasaran;
    if (tempat === 'bandar') return zon.bandar.find(q => q.id === (b === 'papan' ? b : 'masuk:' + b));
    return zon[tempat].find(q => q.id === (tempat === b ? z : 'keluar'));
  }
  function arahSasaran() { const q = titikSasaran(); if (!q) return null; const dx = q.x - pos.x, dz = q.z - pos.z, V = PANDANG[pandangan], y = V.ikut ? hadap + (V.id === 'mata' ? Math.PI : 0) : tempat === 'bandar' ? yaw : 0; return Math.atan2(dx * Math.cos(y) - dz * Math.sin(y), -dx * Math.sin(y) - dz * Math.cos(y)); }

  function update(dt, jalan = true) {
    t += dt;
    if (mod === 'main' && watak) {
      let ix = jalan ? arah.x : 0, iy = jalan ? arah.y : 0; const m = Math.min(1, Math.hypot(ix, iy));
      const ikut = PANDANG[pandangan].ikut;
      if (ikut && m > .12) { // kamera ikut muka watak: kiri/kanan pusing, atas/bawah jalan
        hadap += ix * ikut * 2.6 * dt; pos.x += Math.sin(hadap) * iy * 6 * dt; pos.z += Math.cos(hadap) * iy * 6 * dt; laju += (Math.abs(iy) - laju) * Math.min(1, dt * 12);
      } else if (m > .12) { const vx = ix * Math.cos(yaw) - iy * Math.sin(yaw), vz = -ix * Math.sin(yaw) - iy * Math.cos(yaw), n = Math.hypot(vx, vz); pos.x += vx / n * 7 * m * dt; pos.z += vz / n * 7 * m * dt; const h = Math.atan2(vx, vz); hadap += Math.atan2(Math.sin(h - hadap), Math.cos(h - hadap)) * Math.min(1, dt * 12); laju += (m - laju) * Math.min(1, dt * 12); } else laju += (0 - laju) * Math.min(1, dt * 12);
      vy -= 22 * dt; pos.y += vy * dt; if (pos.y <= 0) { pos.y = 0; vy = 0; } langgar();
      watak.position.copy(pos); watak.rotation.y = hadap; watak.userData.diam(); watak.userData.gerak(dt, laju, pos.y > .15);
    } else if (watak) { watak.position.copy(pos); watak.userData.gerak(dt, 0, false); if (mod === 'cipta') { watak.rotation.y = hadap + Math.sin(t * .8) * .35; if (t % 6 < 1.6) watak.userData.lambai(t); else watak.userData.diam(); } }
    if (watak) { bayang.visible = mod !== 'mula'; watak.visible = mod !== 'mula'; bayang.position.set(pos.x, .1, pos.z); bayang.scale.setScalar(1 - Math.min(.5, pos.y * .2)); }
    if (tempat === 'bandar') for (const p of orang) { const q = p.laluan[p.n], dx = q[0] - p.o.position.x, dz = q[1] - p.o.position.z, d = Math.hypot(dx, dz); if (d < .2) p.n = (p.n + 1) % p.laluan.length; else { p.o.position.x += dx / d * p.laju * dt; p.o.position.z += dz / d * p.laju * dt; p.o.rotation.y = Math.atan2(dx, dz); } p.o.userData.gerak(dt, .5, false); }
    else penjaga.forEach(p => { if (p.parent.visible) p.userData.gerak(dt, 0, false); });
    if (mod === 'solat' && watak) watak.rotation.y = Math.PI;
    const q = mod === 'main' ? titikSasaran() : null; penanda.visible = !!q; if (q) { penanda.position.set(q.x, 0, q.z); const dl = tempat !== 'bandar'; penanda.userData.a.scale.setScalar(dl ? .6 : 1); penanda.userData.a.position.y = (dl ? 2.9 : 3.6) + Math.sin(t * 4) * .25; penanda.userData.a.rotation.y = t * 2; penanda.userData.a.visible = Math.hypot(q.x - pos.x, q.z - pos.z) > 2.2; penanda.userData.c.position.y = .12; }
    gerakPet(dt); if (sesat.visible) { sesat.rotation.y = Math.sin(t * .7) * .8; sesat.position.y = Math.max(0, Math.sin(t * 3)) * .12; }
    kamera(dt);
  }
  function kamera(dt) {
    const tegak = cam.aspect < 1, V = PANDANG[pandangan]; if (watak && mod === 'main') watak.visible = V.id !== 'mata';
    if (mod === 'solat') { const y = pusingSolat, r = tegak ? 7.4 : 5.6, X = BILIK[tempat]; cam.position.set(apit(pos.x + Math.sin(y) * r, X - 6.7, X + 6.7), 2.5, apit(pos.z + Math.cos(y) * r, -5, 7.5)); cam.lookAt(pos.x, 1.2, pos.z - .3); return; }
    if (mod === 'main' && V.ikut) {
      const dl = tempat !== 'bandar', X = dl ? BILIK[tempat] : 0, sx = Math.sin(hadap), sz = Math.cos(hadap);
      if (V.id === 'mata') { cam.position.set(pos.x + sx * .1, 2.15 + pos.y, pos.z + sz * .1); cam.lookAt(pos.x + sx * 6, 2.15 + pos.y + (-.9 - condong * 6), pos.z + sz * 6); return; }
      let r = dl ? 4.6 : tegak ? 6.2 : 5.4; if (!dl) for (let s = 1; s <= r; s += .4) { const x = pos.x + sx * s, z = pos.z + sz * s; if (kolaid.bandar.some(k => k.h > 2 && x > k.x0 - .3 && x < k.x1 + .3 && z > k.z0 - .3 && z < k.z1 + .3)) { r = Math.max(3, s - .5); break; } }
      const x = pos.x + sx * r, z = pos.z + sz * r; cam.position.set(dl ? apit(x, X - 6.7, X + 6.7) : x, (dl ? 2.5 : 3.4) + condong * 4, dl ? apit(z, -5, 7) : z); cam.lookAt(pos.x, 1.4 + pos.y * .5, pos.z); return;
    }
    if (mod === 'mula') { const a = t * .06; cam.position.set(Math.sin(a) * 34, 19, Math.cos(a) * 34 + 3); pandang.set(0, 1, 0); cam.lookAt(pandang); return; }
    if (mod === 'cipta') { const h = hadap; cam.position.set(pos.x + Math.sin(h) * 6.4, 2.4, pos.z + Math.cos(h) * 6.4); cam.lookAt(pos.x, 1.35, pos.z); return; }
    lihat.lerp(_v.set(pos.x, 1.6 + pos.y * .4, pos.z), Math.min(1, dt * 10));
    const d = tempat !== 'bandar', atas = V.id === 'atas', sudut = atas ? 1.4 : d ? .78 : apit((V.id === 'jauh' ? .62 : .5) + condong, .2, 1.2); let mahu = d ? (tegak ? 13 : 9.5) : (tegak ? 11.5 : 9.5); if (V.id === 'jauh') mahu *= d ? 1.15 : 1.75; if (atas) mahu = d ? mahu * 1.15 : tegak ? 30 : 24; const y = d ? 0 : yaw;
    if (d) pandang.set(BILIK[tempat] + (lihat.x - BILIK[tempat]) * (tegak ? .85 : .5), 1, lihat.z * .5 - .8); else pandang.copy(lihat);
    const ax = Math.sin(y) * Math.cos(sudut), ay = Math.sin(sudut), az = Math.cos(y) * Math.cos(sudut);
    if (!d && !atas) for (let s = 1; s <= mahu; s += .5) { const x = pandang.x + ax * s, yy = pandang.y + ay * s, z = pandang.z + az * s; if (kolaid.bandar.some(k => k.h >= 2 && yy < k.h + 1 && x > k.x0 - .5 && x < k.x1 + .5 && z > k.z0 - .5 && z < k.z1 + .5)) { mahu = Math.max(2.5, s - .5); break; } }
    jarak += (mahu - jarak) * Math.min(1, dt * (mahu < jarak ? 14 : 4));
    cam.position.set(pandang.x + ax * jarak, pandang.y + ay * jarak, pandang.z + az * jarak); cam.lookAt(pandang);
  }
  function saiz() { const w = innerWidth, h = innerHeight; R.setPixelRatio(nisbah); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 58 : 48; bingkai(...kelabu); }
  function bingkai(x, y) { kelabu = [x, y]; const w = innerWidth, h = innerHeight; if (x || y) cam.setViewOffset(w, h, x * w, y * h, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
  // turunkan resolusi jika peranti lambat
  let kira = 0, jum = 0; function prestasi(dt) { if (dt > .25) return; jum += dt; if (++kira < 90) return; const p = jum / kira; kira = jum = 0; if (p > 1 / 32 && nisbah > .6) { nisbah = Math.max(.6, nisbah * .8); saiz(); } }

  setRumah('bilik'); terapWaktu(); saiz(); addEventListener('resize', saiz);
  return {
    setWatak, setRumah, setWaktu, masuk, keluar, keMula, update, bingkai, zonDekat, arahSasaran, prestasi, arah,
    render: () => R.render(S, cam), lompat() { if (pos.y <= .01 && mod === 'main') { vy = 8; return true; } }, pusing(d, e = 0) { if (mod === 'solat') { pusingSolat += d; return; } const V = PANDANG[pandangan]; if (V.ikut) hadap += V.id === 'mata' ? d : -d; else if (tempat === 'bandar') yaw += d; condong = apit(condong + e, -.3, .6); },
    // --- solat: letak watak di sejadah, tukar ke telekung jika perempuan, jemaah masjid ikut sekali ---
    mulaSolat(j) { const [x, z] = TITIK_SOLAT[tempat === 'masjid' ? 'masjid' + j : tempat]; pos.set(BILIK[tempat] + x, 0, z); hadap = Math.PI; pusingSolat = 1.85; asal = wKini; if (j === 'P') setWatak({ ...wKini, ...TELEKUNG }); watak.visible = true; mod = 'solat'; this.poseSolat('berdiri'); },
    poseSolat(n) { watak.userData.pose(n); if (tempat === 'masjid') penjaga.forEach(p => { if (p.parent.visible) p.userData.pose(n); }); },
    tamatSolat() { this.poseSolat(null); setWatak(asal); mod = 'main'; lihat.set(pos.x, 1.6, pos.z); },
    setPet, setJumpa(ada, bakulAda) { sesat.visible = ada; zSesat.mati = !ada; bakul.visible = bakulAda; const q = zon.parents.find(x => x.id === 'hadiahPet'); q.mati = !bakulAda; },
    get pandangan() { return PANDANG[pandangan].nama; }, tukarPandangan() { pandangan = (pandangan + 1) % PANDANG.length; condong = 0; if (watak) watak.visible = true; if (PANDANG[pandangan].id === 'belakang') yaw = hadap + Math.PI; return PANDANG[pandangan].nama; }, get hadap() { return hadap; },
    setMod(m) { mod = m; if (m === 'cipta') hadap = 0; if (watak) watak.visible = true; }, setSasaran(s) { sasaran = s; }, get tempat() { return tempat; }, get pos() { return pos; }, info: () => R.info.render,
    teleport(x, z) { pos.set(x, 0, z); }
  };
}
