/* bandar-3d.js - dunia 3D untuk game app/bandar.html (Three.js 0.160.1 dalam app/vendor)
 * Ringan untuk tablet murah: semua bangunan digabung jadi satu mesh, tiada bayang sebenar, resolusi turun sendiri bila lambat.
 */
import * as T from './vendor/three-0.160.1.min.js';

// ---------------- pembina mesh gabungan (warna pada bucu) ----------------
const KOTAK = new T.BoxGeometry(1, 1, 1).toNonIndexed();
const BULAT = new T.CylinderGeometry(1, 1, 1, 14).toNonIndexed();
const KON = new T.ConeGeometry(1, 1, 14).toNonIndexed();
const KUBAH = new T.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
// Bumbung lembut: keratan segi tiga membulat, hujung mengecil (tapak 1x1, tinggi 1, rabung ikut paksi x)
const BUMBUNG = (() => {
  const N = 14, st = [[-.5, .72], [-.485, .88], [-.44, .97], [-.36, 1], [.36, 1], [.44, .97], [.485, .88], [.5, .72]], v = [], f = [], e = 2 / 1.45;
  for (const [x, k] of st) for (let i = 0; i <= N; i++) { const a = Math.PI * i / N, c = Math.cos(a), s = Math.sin(a); v.push(x, Math.pow(Math.max(0, s), e) * k, .5 * Math.sign(c) * Math.pow(Math.abs(c), e) * (.9 + .1 * k)); }
  const M = N + 1; for (let s = 0; s < st.length - 1; s++) for (let i = 0; i < N; i++) { const a = s * M + i, b = a + M; f.push(a, b, a + 1, b, b + 1, a + 1); }
  for (const [s, u] of [[0, 0], [st.length - 1, 1]]) for (let i = 1; i < N; i++) { const a = s * M; u ? f.push(a, a + i, a + i + 1) : f.push(a, a + i + 1, a + i); }
  for (let s = 0; s < st.length - 1; s++) { const a = s * M, b = a + N; f.push(a, b, a + M, b, b + M, a + M); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(f); g.computeVertexNormals(); return g.toNonIndexed();
})();
// Kotak berbucu bulat. s = bilangan langkah lengkung (0 = serong licin 44 segi tiga)
const kotakBulat = (() => {
  const C = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) C.push([x, y, z]);
  const idx = (x, y, z) => ((x > 0) * 4 + (y > 0) * 2 + (z > 0)) * 3, F = [], tri = (a, b, c) => F.push([a, b, c]), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const S = [-1, 1];
  for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, w = (ax + 2) % 3, P = (a, b, c) => { const q = [0, 0, 0]; q[ax] = a; q[u] = b; q[w] = c; return q; };
    for (const a of S) quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([b, c]) => idx(...P(a, b, c)) + ax));                       // muka
    for (const b of S) for (const c of S) quad(idx(...P(-1, b, c)) + u, idx(...P(1, b, c)) + u, idx(...P(1, b, c)) + w, idx(...P(-1, b, c)) + w); } // tepi
  for (const c of C) { const i = idx(...c); tri(i, i + 1, i + 2); }                                                                // bucu
  const cache = new Map();
  return (w, h, d, r, s = 0) => {
    const key = [w, h, d, r, s].map(x => x.toFixed(2)).join(); if (cache.has(key)) return cache.get(key);
    const H = [w / 2, h / 2, d / 2], p = [], n = [];
    if (!s) {
      const V = []; for (const c of C) for (let a = 0; a < 3; a++) { const q = c.map((v, i) => v * (i === a ? H[i] : H[i] - r)), m = [0, 0, 0]; m[a] = c[a]; V.push([q, m]); }
      for (const f of F) { const [A, B, D] = f.map(i => V[i]), e = (a, b, k) => b[0][k] - a[0][k], nx = e(A, B, 1) * e(A, D, 2) - e(A, B, 2) * e(A, D, 1), ny = e(A, B, 2) * e(A, D, 0) - e(A, B, 0) * e(A, D, 2), nz = e(A, B, 0) * e(A, D, 1) - e(A, B, 1) * e(A, D, 0), k = nx * A[0][0] + ny * A[0][1] + nz * A[0][2] + nx * D[0][0] + ny * D[0][1] + nz * D[0][2] < 0 ? [A, D, B] : [A, B, D]; for (const v of k) { p.push(...v[0]); n.push(...v[1]); } }
    } else {
      const K = 2 * s + 1, off = i => i <= s ? -Math.tan(Math.PI / 4 * (s - i) / s) : Math.tan(Math.PI / 4 * (i - s - 1) / s), dal = (i, a) => (i <= s ? -1 : 1) * (H[a] - r);
      for (let ax = 0; ax < 3; ax++) for (const sg of S) { const u = (ax + 1) % 3, q = (ax + 2) % 3, V = (i, j) => { const o = [0, 0, 0], c = [0, 0, 0]; o[ax] = sg; o[u] = off(i); o[q] = off(j); c[ax] = sg * (H[ax] - r); c[u] = dal(i, u); c[q] = dal(j, q); const l = Math.hypot(...o); return [c.map((v, k) => v + o[k] / l * r), o.map(v => v / l)]; };
        for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) { const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), e = V(i, j + 1); for (const v of sg > 0 ? [a, b, c, a, c, e] : [a, c, b, a, e, c]) { p.push(...v[0]); n.push(...v[1]); } } }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); cache.set(key, g); return g;
  };
})();
// Plat berbucu bulat (tingkap, pintu, tikar): segi empat bulat setebal d menghadap z
const plat = (() => { const cache = new Map(); return (w, h, d, r) => { const key = [w, h, d, r].map(x => x.toFixed(2)).join(); if (cache.has(key)) return cache.get(key);
  const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  let g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -d / 2); if (g.index) g = g.toNonIndexed(); cache.set(key, g); return g; }; })();
const DAUN = new T.SphereGeometry(1, 10, 7).toNonIndexed();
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
  k(w, h, d, x, y, z, warna, ry) {
    const m = Math.min(w, h, d);
    if (d <= .22 && w >= .4 && h >= .4) return this.g(plat(w, h, d, Math.min(w, h) * .2), 1, 1, 1, x, y + h / 2, z, warna, ry);
    if (h <= .22 && w >= 2 && d >= 1.2 && w < 13.7 && d < 13.7) return this.g(plat(w, d, h, Math.min(w, d) * .14), 1, 1, 1, x, y + h / 2, z, warna, ry, -Math.PI / 2);
    if (m < .1) return this.g(KOTAK, w, h, d, x, y + h / 2, z, warna, ry);
    const r = Math.min(m * .42, .55); return this.g(kotakBulat(w, h, d, r, r > .3 ? 2 : 0), 1, 1, 1, x, y + h / 2, z, warna, ry);
  }
  bola(rx, ry, rz, x, y, z, warna) { return this.g(DAUN, rx, ry, rz, x, y, z, warna); }
  s(r, h, x, y, z, warna) { return this.g(BULAT, r, h, r, x, y + h / 2, z, warna); }
  kon(r, h, x, y, z, warna) { return this.g(KON, r, h, r, x, y + h / 2, z, warna); }
  kubah(r, h, x, y, z, warna) { return this.g(KUBAH, r, h, r, x, y, z, warna); }
  bumbung(w, h, d, x, y, z, warna) { return this.g(BUMBUNG, w, h * 1.08, d, x, y - .05, z, warna); }
  jadi(mat) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    return new T.Mesh(g, mat);
  }
}
function papan(teks, w, h, latar, warna = '#ffffff', saiz = 0) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext('2d'); x.fillStyle = latar; x.beginPath(); x.roundRect(0, 0, c.width, c.height, c.height * .3); x.fill();
  let s = saiz || c.height * .62; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = warna;
  const L = teks.split('\n'); if (L.length > 1) s = c.height * .82 / L.length;
  do { x.font = `800 ${s}px "Baloo 2", Poppins, sans-serif`; s -= 2; } while (L.some(q => x.measureText(q).width > c.width * .9) && s > 10);
  L.forEach((q, i) => x.fillText(q, c.width / 2, L.length > 1 ? c.height * (.5 + (i - (L.length - 1) / 2) * .84 / L.length + .03) : c.height * .54));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true }));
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
const BOLA = new T.SphereGeometry(1, 14, 9).toNonIndexed(), BOLA_K = new T.SphereGeometry(1, 8, 6).toNonIndexed(), BOLA_H = new T.SphereGeometry(1, 22, 14).toNonIndexed(), RAMBUT = new T.SphereGeometry(1, 22, 7, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
const PAIP = new T.CylinderGeometry(1, 1, 1, 14).toNonIndexed();
const SENYUM = new T.TorusGeometry(1, .17, 6, 12, 2.1).rotateZ(-Math.PI / 2 - 1.05).toNonIndexed();
const LENGKUNG = new T.TorusGeometry(1, .2, 6, 12, 2.3).rotateZ(Math.PI / 2 - 1.15).toNonIndexed();
const putar = a => new T.LatheGeometry(a.map(([x, y]) => new T.Vector2(x, y)), 14).toNonIndexed();
const BADAN = putar([[0, -.34], [.3, -.33], [.5, -.22], [.6, 0], [.61, .25], [.55, .6], [.42, .88], [.24, 1.02], [0, 1.05]]);
const KAIN = putar([[0, -.8], [.7, -.8], [.74, -.76], [.69, -.5], [.63, -.1], [.6, .18], [0, .2]]);
const SAMPING = putar([[0, -.3], [.63, -.26], [.645, 0], [.62, .18], [0, .2]]);
const TUDUNG = putar([[.4, -.46], [.76, -.5], [.78, -.42], [.71, -.24], [.62, -.06], [.52, .06], [.4, .16]]);
const matWatak = new T.MeshPhongMaterial({ vertexColors: true, specular: '#3a3a3a', shininess: 45 });   // kilat lembut macam mainan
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
  const badan = new T.Group(); badan.scale.set(.93, .86, .95); atas.add(badan);
  { const b = new Bina().g(BADAN, 1, 1, .84, 0, 0, 0, w.baju); if (melayu) { for (const y of [.5, .68, .84]) bola(b, 0, y, .46 - (y - .5) * .38, .035, .035, .03, '#e0b13a', 1); } siap(b, badan); }
  if (kurung) siap(new Bina().g(KAIN, 1, 1, .88, 0, 0, 0, w.kain || w.baju), kain);
  if (melayu) siap(new Bina().g(SAMPING, 1, 1, .88, 0, 0, 0, gelap(w.baju, .5)).g(PAIP, .652, .05, .574, 0, .06, 0, '#d9a531').g(PAIP, .648, .05, .57, 0, -.16, 0, '#d9a531'), kain);
  // tangan: pangsi di bahu
  const tangan = [-1, 1].map(a => { const p = new T.Group(); p.position.set(a * .52, .7, 0); p.userData.y = 1; const b = new Bina(); bola(b, a * .04, -.29, 0, .185, .42, .195, w.baju); bola(b, a * .05, -.72, .02, .17, .17, .17, w.kulit, 1); siap(b, p); atas.add(p); return p; });
  const kep = new T.Group(); kep.position.y = .93; kep.scale.setScalar(1.24); atas.add(kep);
  { const b = new Bina(), k = w.kulit, Y = .46, wr = w.warnaRambut, kw = w.warnaKepala, gl = '#262b38'; b.g(BOLA_H, .66, .62, .62, 0, Y, 0, k);
    if (w.kepala === 'tudung') { b.g(BOLA_H, .755, .74, .726, 0, Y, -.15, kw); b.g(TUDUNG, 1, w.telekung ? 1.5 : 1, .84, 0, w.telekung ? .02 : 0, 0, kw); }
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
  // muka: setiap emosi satu mesh, dibina bila perlu
  const wajah = {}; const emosi = e => { if (!wajah[e]) { const b = new Bina(), Y = .46, gl = '#262b38', mrh = new T.Color(w.kulit).lerp(new T.Color('#f0645f'), .45), sedih = e === 'sedih', gembira = e === 'gembira', tidur = e === 'mengantuk';
    for (const a of [-1, 1]) {
      if (gembira) b.g(LENGKUNG, .085, .1, .1, a * .22, Y - .01, .575, gl, 0, -.05); else if (tidur) b.g(SENYUM, .085, .07, .1, a * .22, Y + .03, .57, gl, 0, 0);
      else { bola(b, a * .22, Y + .01, .553, .088, .1, .05, gl, 1); bola(b, a * .22 + .028, Y + .05, .604, .032, .034, .016, '#ffffff', 1); bola(b, a * .22 - .03, Y - .03, .6, .016, .017, .01, '#ffffff', 1); }
      const kn = new T.CapsuleGeometry(.018, .1, 3, 6).rotateZ(Math.PI / 2 + a * (sedih ? -.42 : gembira ? .12 : 0)).toNonIndexed(); b.g(kn, 1, 1, 1, a * .22, Y + (gembira ? .22 : .185), .572, '#3a2a20', 0, -.25);
      bola(b, a * .345, Y - .12, .49, .1, .08, .045, mrh, 1); }
    if (sedih) { b.g(LENGKUNG, .085, .07, .1, 0, Y - .24, .555, '#7a3b2c', 0, .2); bola(b, .47, Y + .24, .36, .05, .08, .05, '#8fd8f7', 1); b.g(KON, .045, .1, .045, .47, Y + .33, .35, '#8fd8f7'); }
    else if (gembira) { bola(b, 0, Y - .2, .545, .13, .1, .05, '#8c3428', 1); bola(b, 0, Y - .245, .565, .08, .045, .04, '#f08a86', 1); bola(b, 0, Y - .135, .57, .1, .025, .035, '#ffffff', 1); }
    else if (tidur) bola(b, 0, Y - .2, .56, .045, .055, .04, '#8c3428', 1); else b.g(SENYUM, .105, .1, .1, 0, Y - .115, .585, '#7a3b2c', 0, .12);
    wajah[e] = siap(b, kep); } for (const k in wajah) wajah[k].visible = k === e; };
  emosi(w.emosi || 'biasa');
  let fasa = Math.random() * 6, sasar = null; const kini = { ...GERAK.berdiri };
  const terap = () => { const g = kini; for (const p of kaki) { p.position.y = g.pinggul; p.rotation.x = g.paha; } for (const q of lutut) q.rotation.x = g.lutut; atas.position.y = g.pinggul; atas.rotation.x = g.bongkok; kain.position.y = g.pinggul; kain.visible = g.lutut < .5;
    tangan[0].rotation.set(g.tx, 0, g.tz); tangan[1].rotation.set(g.tx, 0, -g.tz); tangan[0].scale.y = tangan[1].scale.y = g.ts; kep.rotation.y = g.toleh; };
  G.userData = {
    emosi,
    gerak(dt, laju, udara) { // laju 0..1
      if (sasar) { const f = 1 - Math.exp(-dt * 6); for (const q in kini) kini[q] += (sasar[q] - kini[q]) * f; terap(); return; }
      fasa += dt * (laju > .05 ? 10 * Math.max(.6, laju) : 2);
      const a = udara ? .5 : Math.sin(fasa) * .75 * laju, h = kurung ? .28 : 1;
      kaki[0].rotation.x = a * h; kaki[1].rotation.x = -a * h; tangan[0].rotation.x = udara ? -2.6 : -a; tangan[1].rotation.x = udara ? -2.6 : a;
      const n = laju > .05 ? 0 : Math.sin(fasa) * .02; badan.scale.y = .86 + n; kep.position.y = .93 + n;
    },
    pose(nama) { if (nama) { sasar = GERAK[nama]; badan.scale.y = .86; kep.scale.setScalar(1.06); } else if (sasar) { sasar = null; kep.scale.setScalar(1.24); Object.assign(kini, GERAK.berdiri); terap(); } },
    lambai(t) { tangan[1].rotation.x = 0; tangan[1].rotation.z = 2.5 + Math.sin(t * 7) * .3; },
    raket(v, x, z) { if (v && !v.parent) tangan[0].add(v); tangan[0].rotation.set(x, 0, z); },   // tangan kanan
    diam() { if (!sasar) tangan[1].rotation.z = 0; },
    buang() { jala.forEach(m => m.geometry.dispose()); }
  };
  return G;
}
// Gerakan solat. pinggul = tinggi pinggang; sudut dalam radian; tx/tz = tangan ke depan / ke tengah; ts = panjang tangan (siku dilipat)
const GERAK = {
  berdiri:  { pinggul: .95, bongkok: 0,    paha: 0,     lutut: 0,    tx: 0,     tz: 0,   ts: 1,   toleh: 0 },
  takbir:   { pinggul: .95, bongkok: 0,    paha: 0,     lutut: 0,    tx: -2.6,  tz: -.42, ts: .95, toleh: 0 },
  qiyam:    { pinggul: .95, bongkok: .04,  paha: 0,     lutut: 0,    tx: -1.2,  tz: .75, ts: .98, toleh: 0 },
  rukuk:    { pinggul: .95, bongkok: 1.5,  paha: 0,     lutut: 0,    tx: -.75,  tz: 0,   ts: 1,   toleh: 0 },
  sujud:    { pinggul: .66, bongkok: 1.5,  paha: 0,     lutut: 1.57, tx: -2.85, tz: -.1, ts: .8,  toleh: 0 },
  duduk:    { pinggul: .42,bongkok: .05,  paha: -1.57, lutut: 3.1,  tx: -.75,  tz: .1,  ts: .8,  toleh: 0 },
  salamkanan: { pinggul: .42,bongkok: .02, paha: -1.57, lutut: 3.1, tx: -.75,  tz: .1,  ts: .8,  toleh: -1.3 },
  salamkiri:  { pinggul: .42,bongkok: .02, paha: -1.57, lutut: 3.1, tx: -.75,  tz: .1,  ts: .8,  toleh: 1.3 }
};
GERAK.qunut = { ...GERAK.berdiri, tx: -1.75, tz: .3, ts: .8 };
GERAK.urut = { ...GERAK.berdiri, bongkok: .12, tx: -1.35, tz: .16, ts: .95 };
GERAK.bintang = { ...GERAK.berdiri, tz: -2.5 };
GERAK.pandu = { pinggul: .5, bongkok: .05, paha: -1.4, lutut: .9, tx: -1.25, tz: .18, ts: .85, toleh: 0 };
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
// ---------------- KERETA ----------------
// Muka ke +z, atas terbuka supaya pemandu nampak
export const WARNA_KERETA = ['#ee5d4a', '#4a8df0', '#ffc247', '#3fae74', '#f4f4f0', '#8a4f9e'];
export function binaKereta(jenis, w) {
  const b = new Bina(), kb = (W, H, D, x, y, z, c, r = .3) => b.g(kotakBulat(W, H, D, r, 2), 1, 1, 1, x, y, z, c), pj = { kecil: 3, keluarga: 3.9, sport: 3.9 }[jenis], lb = jenis === 'kecil' ? 1.75 : 1.95, d = gelap(w, .82);
  kb(lb, .62, pj, 0, .68, 0, w, .28); kb(lb * .96, .3, pj * .3, 0, jenis === 'sport' ? .98 : 1.08, pj * .31, w, .14); kb(lb * .96, .34, pj * .22, 0, 1.06, -pj * .36, w, .16);
  for (const s of [-1, 1]) kb(.2, .42, pj * .5, s * (lb / 2 - .1), 1.02, -pj * .04, w, .09);
  kb(lb * .8, .2, pj * .42, 0, .98, -pj * .04, '#4b3b36', .09); kb(lb * .72, .62, .24, 0, 1.3, -pj * .22, '#6b4f45', .11);
  b.g(plat(lb * .86, .5, .06, .12), 1, 1, 1, 0, 1.44, pj * .17, '#bfe6f5', 0, -.35); b.g(new T.TorusGeometry(.2, .035, 6, 14).toNonIndexed(), 1, 1, 1, 0, 1.3, pj * .08, '#33363c', 0, -.5);
  for (const s of [-1, 1]) { for (const z of [-pj * .31, pj * .31]) { b.g(new T.CylinderGeometry(1, 1, 1, 14).rotateZ(Math.PI / 2).toNonIndexed(), .3, .4, .4, s * (lb / 2 - .02), .4, z, '#34373e'); b.g(new T.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2).toNonIndexed(), .33, .19, .19, s * (lb / 2 - .01), .4, z, '#e6eaee'); }
    b.g(BOLA_K, .17, .17, .1, s * lb * .33, .82, pj / 2 - .02, '#fff6cf'); b.g(BOLA_K, .16, .1, .08, s * lb * .34, .82, -pj / 2 + .02, '#d9333a'); }
  kb(lb * .5, .14, .1, 0, .6, pj / 2, '#dfe3e8', .04); kb(lb * .9, .16, .16, 0, .45, pj / 2 - .02, d, .07); kb(lb * .9, .16, .16, 0, .45, -pj / 2 + .02, d, .07);
  if (jenis === 'keluarga') { for (const s of [-1, 1]) for (const z of [-pj * .3, pj * .14]) b.k(.09, 1.25, .09, s * (lb / 2 - .14), 1.15, z, d); kb(lb * .98, .16, pj * .52, 0, 2.42, -pj * .08, w, .07); }
  if (jenis === 'sport') { for (const s of [-1, 1]) b.k(.1, .4, .14, s * lb * .36, 1.1, -pj * .44, d); kb(lb * 1.02, .1, .44, 0, 1.55, -pj * .45, d, .045); for (const s of [-1, 1]) b.g(plat(.16, pj * .29, .03, .05), 1, 1, 1, s * .2, 1.145, pj * .31, '#ffffff', 0, -Math.PI / 2); }
  const m = b.jadi(matWatak); m.userData.panjang = pj; return m;
}
// ---------------- DUNIA ----------------
const BANGUNAN = { // pusat bangunan; pintu di sisi selatan (+z)
  rumah: { x: -20, z: -19, nama: 'Rumah' }, bank: { x: 20, z: -19, nama: 'Bank Bandar' },
  parents: { x: -41, z: -19, nama: 'Rumah Mak Ayah' }, hotel: { x: 41, z: -19, nama: 'Hotel' }, masjid: { x: 0, z: -19, nama: 'Masjid' }, haiwan: { x: 41, z: 7, nama: 'Kedai Haiwan' }, kereta: { x: 0, z: 29, nama: 'Kedai Kereta' }, sekolah: { x: -41, z: 29, nama: 'Sekolah' }, uni: { x: 20, z: 29, nama: 'Universiti' }, klinik: { x: -20, z: 29, nama: 'Klinik' }, pejabat: { x: 0, z: 51, nama: 'Pejabat' }, dewan: { x: -20, z: 51, nama: 'Dewan' }, asrama: { x: 37.6, z: 29, nama: 'Asrama', w: 7.4 }, surau: { x: 46, z: 29, nama: 'Surau', w: 6.6 },   // w = lebar (lalai 12)
  kerja: { x: -20, z: 7, nama: 'Pasar Mini' }, makan: { x: 20, z: 7, nama: 'Kedai Makan' }
};
export const NAMA = Object.fromEntries(Object.entries(BANGUNAN).map(([k, v]) => [k, v.nama]));
const BILIK = { rumah: 200, bank: 240, kerja: 280, makan: 320, parents: 360, hotel: 400, masjid: 440, haiwan: 480, kereta: 520, sekolah: 560, uni: 600, klinik: 640, pejabat: 680, dewan: 720, asrama: 760, surau: 800 };
const TITIK_SOLAT = { rumah: [-2.4, 1.8], parents: [-2.6, 2.2], hotel: [1.6, 2.2], asrama: [-1.4, 1.7], masjidL: [0, -1.2], masjidP: [0, 2.2], surauL: [0, -1.2], surauP: [0, 2.2] }, JEMAAH = t => t === 'masjid' || t === 'surau'; // kedudukan x bahagian dalam
export const PETA = { bangunan: BANGUNAN, jalanZ: [-8, 18, 40, 62], jalanX: [-30, -9, 9, 30], stesen: [41, 51], taman: [20, 51], badminton: [-41, 51], utara: -35, selatan: 71, tapak: [], padang: [-41, 6] };
const HAD = 33, HADX = 50, HADS = 69;   // HADS = sempadan selatan. separuh saiz bandar (z, x). Untuk besarkan bandar: naikkan nilai ini dan tambah jalan + BANGUNAN

// ikut: kamera melekat pada arah watak (tanda = arah pusing kiri/kanan)
const PANDANG = [{ id: 'belakang', nama: 'Belakang' }, { id: 'depan', nama: 'Depan', ikut: 1 }, { id: 'mata', nama: 'Mata watak', ikut: -1 }, { id: 'jauh', nama: 'Jauh' }, { id: 'atas', nama: 'Dari atas' }];

export function ciptaDunia(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: (devicePixelRatio || 1) < 1.5, powerPreference: 'high-performance' });
  let nisbah = Math.min(devicePixelRatio || 1, 1.5);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .3, 140);
  S.fog = new T.Fog('#9bd7ee', 45, 105); S.background = new T.Color('#9bd7ee');
  const hemi = new T.HemisphereLight('#ffffff', '#e2d2b4', 2), sun = new T.DirectionalLight('#fff3d6', 2); sun.position.set(18, 30, 22); S.add(hemi, sun);
  const matBina = new T.MeshLambertMaterial({ vertexColors: true }), matCermin = new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true });
  const kolaid = { bandar: [] }, zon = { bandar: [] }; for (const k in BILIK) { kolaid[k] = []; zon[k] = []; }
  const hal = (t, x, z, w, d, h = 9) => kolaid[t].push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h });
  const bandar = new T.Group(); S.add(bandar); let awan = null;

  // --- tanah, jalan, plaza ---
  const B = new Bina(), C = new Bina();
  B.k(190, .5, 205, 0, -.56, 19, '#7cb557'); B.k(HADX * 2 + 3, .06, HAD + HADS + 3, 0, -.07, (HADS - HAD) / 2, '#8ac662');
  const jalan = '#6d7480', kaki5 = '#d9d2c1';
  for (const z of [-8, 18, 40, 62]) { B.k(103, .04, 7.4, 0, 0, z, kaki5); B.k(103, .04, 5, 0, .02, z, jalan); for (let x = -48; x <= 48; x += 4) if (Math.abs(Math.abs(x) - 9) > 2.5 && Math.abs(Math.abs(x) - 30) > 2.5) B.k(1.6, .02, .18, x, .055, z, '#f3f0e4'); }
  for (const x of [-30, -9, 9, 30]) { B.k(7.4, .035, 105, x, 0, 18, kaki5); B.k(5, .04, 105, x, .021, 18, jalan); for (let z = -31; z <= 67; z += 4) if (Math.abs(z + 8) > 4 && Math.abs(z - 18) > 4 && Math.abs(z - 40) > 4 && Math.abs(z - 62) > 4) B.k(.18, .02, 1.6, x, .056, z, '#f3f0e4'); }
  for (const z of [-8, 18, 40, 62]) for (const x of [-30, -9, 9, 30]) for (let i = -2; i <= 2; i++) B.k(.5, .02, 1.6, x + i * .95, .066, z + 3.4, '#ffffff');
  B.k(10.4, .05, 18.4, 0, 0, 5, '#e6dcc4'); for (let i = -2; i <= 2; i++) for (let j = -4; j <= 4; j++) if ((i + j) % 2) B.k(1.98, .02, 1.98, i * 2.05, .045, 5 + j * 2.03, '#dccfb0');
  // pancuran
  B.s(2.5, .42, 0, 0, 4, '#d6ccb5'); B.g(new T.TorusGeometry(2.35, .2, 8, 28).rotateX(Math.PI / 2).toNonIndexed(), 1, 1, 1, 0, .46, 4, '#e4dbc6'); C.s(2.2, .05, 0, .42, 4, '#5cc3e6'); B.s(.38, 1.3, 0, .3, 4, '#d6ccb5'); B.bola(1.05, .3, 1.05, 0, 1.52, 4, '#e4dbc6'); C.s(.86, .06, 0, 1.76, 4, '#7fd4ef'); C.bola(.2, .34, .2, 0, 2.02, 4, '#c9eefa'); hal('bandar', 0, 4, 4.4, 4.4, 1);
  for (const [x, z, r] of [[-3.8, 9.8, 0], [3.8, 9.8, 0], [-3.8, -1.2, 0], [3.8, -1.2, 0]]) { B.k(1.9, .12, .7, x, .45, z, '#a5713f'); B.k(1.9, .6, .1, x, .55, z - .35, '#a5713f'); B.k(.12, .45, .6, x - .75, 0, z, '#4b4f57'); B.k(.12, .45, .6, x + .75, 0, z, '#4b4f57'); hal('bandar', x, z, 1.9, .8, .5); }
  // pokok
  const pokok = (x, z, t = 0) => {
    if (t) { for (let i = 0; i < 4; i++) B.g(BOLA_K, .25 - i * .02, .46, .25 - i * .02, x + Math.sin(i * .6) * .12, .3 + i * .7, z, i % 2 ? '#a87b4e' : '#9c7247'); for (let i = 0; i < 7; i++) { const a = i * .898, s = Math.sin(a), c = Math.cos(a); B.g(BOLA_K, .3, .1, .8, x + s * .7 + .1, 2.86, z + c * .7, i % 2 ? '#58ad50' : '#4a9d47', a, .12); B.g(BOLA_K, .24, .08, .55, x + s * 1.55 + .1, 2.6, z + c * 1.55, i % 2 ? '#58ad50' : '#4a9d47', a, .62); } for (const a of [0, 2, 4]) B.g(BOLA_K, .15, .17, .15, x + .1 + Math.sin(a) * .22, 2.66, z + Math.cos(a) * .22, '#8a5f3a'); }
    else { B.s(.24, 1.5, x, 0, z, '#8f6440'); B.bola(1.25, 1.05, 1.25, x, 2.1, z, '#55a54e'); B.bola(.85, .75, .85, x + .75, 1.85, z + .35, '#4d9b47'); B.bola(.8, .7, .8, x - .75, 1.95, z + .15, '#5fb057'); B.bola(.9, .8, .9, x + .05, 2.95, z - .05, '#6bbb60'); }
    hal('bandar', x, z, .6, .6, 0); };
  // semak dan bunga di tepi jalan
  for (let i = 0; i < 34; i++) { const x = ((i * 37) % 97) - 48, z = [-12.6, -3.4, 13.4, 22.8][i % 4]; if ([-30, -9, 9, 30].some(j => Math.abs(x - j) < 5) || Math.abs(x) < 7 || [-41, -20, 20, 41].some(j => Math.abs(x - j) < 3.4)) continue; B.bola(.5, .38, .45, x, .25, z, '#58a850'); B.bola(.36, .3, .34, x + .45, .2, z + .1, '#68b85e'); for (let k = 0; k < 3; k++) B.g(BOLA_K, .09, .09, .09, x - .25 + k * .3, .58 - k * .06, z + .2, ['#f7a8c4', '#ffd45e', '#ffffff'][(i + k) % 3]); }
  [[-49, -13], [-49, 0], [-13, -28], [13, -28], [49, -13], [49, 12], [-49, 13], [-49, 24], [-34, 34], [-48.6, 55.5], [-49, 66], [49, 66], [-13.6, 1], [13.6, 1], [49, 0], [36, 0], [-26, 0], [26, 0]].forEach((p, i) => pokok(p[0], p[1], 0));
  [[-4.6, 13], [4.6, 13], [-4.6, -3], [4.6, -3], [-24, -31], [24, -31], [0, -31], [-48, -31], [48, -31], [-26, 24], [26, 24], [-47, 45], [47, 45]].forEach(p => pokok(p[0], p[1], 1));
  for (let i = 0; i < 64; i++) { const s = i % 2 ? 1 : -1, f = (i >> 2) / 15 - .5, u = 5 + (i * 7 % 5) * 1.6; const [x, z] = i % 4 < 2 ? [f * 124, s > 0 ? HADS + u : -HAD - u] : [s * (HADX + u), f * 120 + 18]; const s2 = 1.7 + i % 3 * .35; B.bola(s2, s2 * .95, s2, x, s2 * .7, z, i % 3 ? '#55a54e' : '#68b85e'); B.bola(s2 * .7, s2 * .65, s2 * .7, x + s2 * .7, s2 * .5, z + .5, '#5fb057'); }
  for (const [x, z, r] of [[-70, -58, 22], [-34, -66, 26], [8, -68, 24], [48, -62, 27], [82, -40, 20], [-84, -22, 20], [-86, 20, 18], [86, 14, 20], [-50, 98, 20], [0, 104, 24], [52, 98, 20], [-88, 60, 20], [88, 58, 20]]) B.bola(r, r * .42, r * .8, x, -1, z, x % 4 ? '#7cbd62' : '#8ac86c');
  // lampu jalan
  for (const x of [-34.4, -13.2, 13.2, 34.4]) for (const z of [-3.6, 13.6, 35.6, 57.6]) { B.s(.09, 3.3, x, 0, z, '#5b616c'); B.s(.24, .2, x, 0, z, '#5b616c'); C.bola(.32, .32, .32, x, 3.5, z, '#fff0b8'); B.g(KUBAH, .34, .2, .34, x, 3.68, z, '#5b616c'); hal('bandar', x, z, .3, .3, 0); }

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
  for (const [n, x, z] of []) {
    B.k(12, .08, 8, x, 0, z, '#cdb083'); for (let i = -2; i <= 2; i++) { B.k(.2, 1.1, .2, x + i * 2.9, 0, z + 3.9, '#f2b134'); B.k(.2, 1.1, .2, x + i * 2.9, 0, z - 3.9, '#f2b134'); }
    for (const s of [-3.9, 3.9]) { B.k(11.8, .22, .1, x, .75, z + s, '#f2b134'); B.k(11.8, .22, .1, x, .35, z + s, '#ffffff'); } for (const s of [-5.8, 5.8]) { B.k(.1, .22, 7.8, x + s, .75, z, '#f2b134'); B.k(.1, .22, 7.8, x + s, .35, z, '#ffffff'); }
    B.kon(1.5, 1.2, x - 3.4, .05, z - 1, '#b58d55'); B.k(1.8, .5, .9, x + 3.4, .05, z - 1, '#c2553b'); B.k(1.2, .5, .9, x + 3.4, .55, z - 1, '#c2553b'); B.k(.16, 2.4, .16, x - 1.7, 0, z + 2, '#8a5f3a'); B.k(.16, 2.4, .16, x + 1.7, 0, z + 2, '#8a5f3a');
    tanda(n + ' · akan dibuka', x, 2, z + 2.12, 4.6, .9, '#fff7df', '#7a4a12'); hal('bandar', x, z, 12, 8, 1);
  }
  // --- Rumah mak ayah ---
  { const { x, z } = BANGUNAN.parents; B.k(12, .1, 10, x, 0, z, '#9ccf72'); B.k(10.4, 3.4, 6.6, x, .5, z - .6, '#fbf0d8'); B.k(10.8, .5, 8.4, x, 0, z + .3, '#b9a98c'); B.bumbung(12.4, 2.7, 9.8, x, 3.9, z, '#3f7a5a'); B.bumbung(4.6, 1.5, 3, x, 3.3, z + 3.4, '#4c8f6b'); for (const a of [-2, 2]) B.k(.24, 2.9, .24, x + a, .5, z + 4.2, '#ffffff');
    B.k(1.7, 2.5, .16, x, .5, z + 2.75, '#9c5a2e'); tingkap(x - 3.2, 1.6, z + 2.72, 1.8, 1.4); tingkap(x + 3.2, 1.6, z + 2.72, 1.8, 1.4); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { B.bola(.36, .32, .34, x + s * (2.7 + i * .6), .72, z + 4, '#5fae54'); B.k(.2, .2, .2, x + s * (2.7 + i * .6), .95, z + 4, ['#e4572e', '#f2b134', '#d1477a'][i % 3]); }
    tanda('RUMAH MAK AYAH', x + 4.1, 1.7, z + 4.95, 3.4, .7, '#fff7df', '#2f6a4b'); B.k(.14, 1.7, .14, x + 4.1, 0, z + 4.85, '#8a5f3a'); hal('bandar', x, z, 11, 9, 5.5); }
  // --- Hotel ---
  { const { x, z } = BANGUNAN.hotel; B.k(12.4, .2, 10, x, 0, z, '#d8d2c4'); B.k(11.4, 9.6, 7, x, .2, z - .8, '#f3ead9'); B.k(11.8, .5, 7.4, x, 9.8, z - .8, '#2b3a55'); B.k(11.6, .3, 7.2, x, 3.6, z - .8, '#c79a3b'); B.k(11.6, .3, 7.2, x, 6.7, z - .8, '#c79a3b');
    B.k(5.4, .3, 2.6, x, 3.1, z + 3.6, '#2b3a55'); for (const a of [-2.4, 2.4]) B.s(.18, 2.9, x + a, .2, z + 4.6, '#c79a3b'); B.k(3, 2.7, .2, x, .2, z + 2.7, '#2b3a55'); C.k(1.2, 2.3, .1, x - .7, .3, z + 2.8, '#a9dcee'); C.k(1.2, 2.3, .1, x + .7, .3, z + 2.8, '#a9dcee'); B.k(2.4, .05, 3, x, .2, z + 3.9, '#b8322a');
    for (const y of [4.3, 7.4]) for (const a of [-4.2, -1.4, 1.4, 4.2]) tingkap(x + a, y, z + 2.7, 1.5, 1.7); for (const a of [-4.2, 4.2]) tingkap(x + a, 1.1, z + 2.7, 1.8, 1.8); tanda('HOTEL', x, 10.9, z + 2.9, 5, 1.3, '#2b3a55', '#ffd877'); B.k(5.2, 1.5, .1, x, 10.15, z + 2.82, '#c79a3b'); hal('bandar', x, z, 12, 9, 10); }
  // --- Masjid ---
  { const { x, z } = BANGUNAN.masjid; B.k(13.4, .3, 10, x, 0, z, '#e4ddcb'); B.k(10, 4.2, 7, x, .3, z - .8, '#fbf8ef'); B.k(10.4, .4, 7.4, x, 4.5, z - .8, '#0f766e'); B.s(2.9, .9, x, 4.9, z - .8, '#fbf8ef'); B.kubah(2.8, 2.9, x, 5.8, z - .8, '#17a398'); B.s(.09, 1, x, 8.6, z - .8, '#e0b13a'); B.kubah(.24, .3, x, 9.3, z - .8, '#e0b13a');
    for (const a of [-5.8, 5.8]) { B.s(.62, 7.6, x + a, .3, z + 2.4, '#fbf8ef'); B.bola(.95, .24, .95, x + a, 6.3, z + 2.4, '#17a398'); B.kubah(.75, 1.2, x + a, 7.9, z + 2.4, '#17a398'); B.s(.05, .6, x + a, 9, z + 2.4, '#e0b13a'); hal('bandar', x + a, z + 2.4, 1.4, 1.4, 8); }
    for (const a of [-3.2, 0, 3.2]) { B.k(1.9, 2.4, .16, x + a, .3, z + 2.7, a ? '#8fd3cb' : '#7a4a28'); B.kubah(.95, .9, x + a, 2.7, z + 2.7, a ? '#8fd3cb' : '#7a4a28'); } tanda('MASJID', x, 4.7, z + 2.93, 3, .42, '#0f766e'); hal('bandar', x, z - .8, 10.4, 7.4, 8); }
  // --- padang permainan & taman ---
  { const x = -41, z = 6; B.k(11.6, .03, 14, x, 0, z, '#76b84f'); for (const s of [-1, 1]) { B.k(.12, .02, 13, x + s * 5.4, .03, z, '#ffffff'); B.k(10.8, .02, .12, x, .03, z + s * 6.5, '#ffffff'); for (const a of [-2.6, 2.6]) { B.k(.16, 2.6, .16, x + a, 0, z + s * 6.5, '#ffffff'); hal('bandar', x + a, z + s * 6.5, .3, .3, 0); } B.k(5.36, .16, .16, x, 2.6, z + s * 6.5, '#ffffff'); for (let i = -4; i <= 4; i++) B.k(.03, 2.6, .03, x + i * .58, 0, z + s * 7.4, '#dfe9e4'); for (let i = 0; i < 4; i++) B.k(5.2, .03, .03, x, .5 + i * .68, z + s * 7.4, '#dfe9e4'); } B.k(10.8, .02, .12, x, .03, z, '#ffffff'); }
  // --- Kedai Haiwan ---
  { const { x, z } = BANGUNAN.haiwan; B.k(12, .2, 9, x, 0, z, '#d8d2c4'); B.k(11, 4.2, 7, x, .2, z - .8, '#dff0fb'); B.k(11.4, .5, 7.4, x, 4.4, z - .8, '#8a4f9e'); for (let i = 0; i < 8; i++) B.g(KOTAK, 1.38, .12, 1.5, x - 4.83 + i * 1.38, 3.2, z + 3.3, i % 2 ? '#ffffff' : '#b98acb', 0, .35);
    B.k(2.2, 2.7, .2, x, .2, z + 2.7, '#5e3570'); tingkap(x - 3.5, 1, z + 2.7, 2.8, 1.6); tingkap(x + 3.5, 1, z + 2.7, 2.8, 1.6); B.s(1.1, .16, x, 5.6, z + 2.4, '#8a4f9e'); tanda('KEDAI HAIWAN', x, 4.02, z + 2.78, 5.6, .62, '#8a4f9e');
    B.g(BOLA_K, .75, .6, .25, x, 5.6, z + 2.8, '#ffc93c'); for (const [a, c] of [[-.75, .45], [-.27, .8], [.27, .8], [.75, .45]]) B.g(BOLA_K, .24, .3, .2, x + a, 5.75 + c, z + 2.8, '#ffc93c'); hal('bandar', x, z, 12, 9, 5.5); }
  // --- Kedai Kereta ---
  { const { x, z } = BANGUNAN.kereta; B.k(12, .2, 9, x, 0, z, '#d8d2c4'); B.k(11.4, 4.4, 7, x, .2, z - .8, '#eef2f5'); B.k(11.8, .7, 7.4, x, 4.6, z - .8, '#2f6fde'); B.k(2.2, 2.8, .2, x, .2, z + 2.7, '#1e4a9c'); tingkap(x - 3.6, .6, z + 2.7, 3.2, 2.6); tingkap(x + 3.6, .6, z + 2.7, 3.2, 2.6); tanda('KEDAI KERETA', x, 4.0, z + 2.8, 6, .74, '#2f6fde'); hal('bandar', x, z - .4, 12, 8, 5.5); }
  // --- Sekolah ---
  { const { x, z } = BANGUNAN.sekolah; B.k(13, .2, 10, x, 0, z, '#d8d2c4'); B.k(12.4, 6, 6, x, .2, z - 1.6, '#fbf3dc'); B.k(12.6, .3, 7, x, 3.2, z - 1.2, '#4a8df0'); B.bumbung(13.4, 1.9, 7.8, x, 6.1, z - 1.4, '#d9623f'); B.k(3.6, 3.3, 2, x, .2, z + 2, '#fbf3dc'); B.bumbung(4.4, 1.3, 3, x, 3.4, z + 2, '#d9623f'); B.k(1.9, 2.6, .2, x, .2, z + 3.05, '#7a4a28');
    for (const a of [-4.8, -2.9, 2.9, 4.8]) tingkap(x + a, 1.2, z + 1.45, 1.3, 1.3); for (const a of [-4.8, -2.9, -.9, .9, 2.9, 4.8]) tingkap(x + a, 4.1, z + 1.45, 1.3, 1.3); tanda('SEKOLAH', x, 3.72, z + 3.56, 3, .5, '#2f6fde'); B.s(.07, 5.6, x + 5.6, .1, z + 4, '#dfe3e8'); B.k(1.4, .8, .06, x + 4.85, 4.8, z + 4, '#ffc93c'); hal('bandar', x, z - 1.6, 12.6, 6.6, 7); hal('bandar', x, z + 1.8, 3.8, 2.4, 4); hal('bandar', x + 5.6, z + 4, .4, .4, 0); }
  // --- Universiti ---
  { const { x, z } = BANGUNAN.uni; B.k(13, .3, 10, x, 0, z, '#d8d2c4'); B.k(12, 5, 6.6, x, .3, z - 1.2, '#f3ead9'); B.k(12.4, .6, 7, x, 5.3, z - 1.2, '#7a3b5e'); B.bumbung(7, 2.1, 7.6, x, 5.7, z - .8, '#7a3b5e'); for (const a of [-2.8, -1.4, 1.4, 2.8]) B.s(.28, 4.6, x + a, .3, z + 3.1, '#fffdf6'); B.k(6.8, .7, 2, x, 4.9, z + 2.9, '#fffdf6'); B.k(2, 2.9, .2, x, .3, z + 2.2, '#5a2a45');
    for (const a of [-4.8, 4.8]) { tingkap(x + a, 1, z + 2.15, 1.7, 1.5); tingkap(x + a, 3.3, z + 2.15, 1.7, 1.3); } B.k(2.2, 4, 2.2, x, 7.2, z - 1.6, '#f3ead9'); B.g(KON, 1.9, 1.7, 1.9, x, 12, z - 1.6, '#7a3b5e'); C.g(BULAT, .7, .1, .7, x, 9.7, z - .46, '#fffdf6', 0, Math.PI / 2); B.k(.08, .5, .06, x, 9.7, z - .38, '#33363c'); B.k(.34, .08, .06, x + .14, 9.68, z - .38, '#33363c'); tanda('UNIVERSITI', x, 5.25, z + 3.93, 5.2, .56, '#7a3b5e'); hal('bandar', x, z - 1, 12.4, 7, 8); for (const a of [-2.8, -1.4, 1.4, 2.8]) hal('bandar', x + a, z + 3.1, .5, .5, 0); }
  // --- Asrama (sebelah uni) ---
  { const { x, z } = BANGUNAN.asrama; B.k(7.8, .2, 10, x, 0, z, '#d8d2c4'); B.k(7, 8.6, 6.4, x, .2, z - 1, '#fbeedb'); B.k(7.4, .5, 6.8, x, 8.8, z - 1, '#2f6f9e'); for (const y of [3, 5.9]) B.k(7.3, .24, 7.4, x, y, z - .6, '#2f6f9e');
    B.k(1.8, 2.5, .2, x, .2, z + 2.25, '#1f4d70'); for (const a of [-2.35, 2.35]) tingkap(x + a, 1, z + 2.25, 1.3, 1.3); for (const y of [3.24, 6.14]) { for (const a of [-2.35, 0, 2.35]) tingkap(x + a, y + .7, z + 2.25, 1.3, 1.4); B.k(7.1, .09, .09, x, y + .75, z + 3, '#ffffff'); for (let i = -6; i <= 6; i++) B.k(.07, .75, .07, x + i * .56, y, z + 3, '#ffffff'); }
    for (const [a, w] of [[-1.3, '#ee5d4a'], [.9, '#ffc247'], [1.5, '#4a8df0']]) B.k(.42, .5, .04, x + a, 3.42, z + 3.06, w); tanda('ASRAMA', x, 9.1, z + 2.5, 4.6, .8, '#2f6f9e'); hal('bandar', x, z - 1, 7.2, 6.6, 9); }
  // --- Surau (sebelah asrama) ---
  { const { x, z } = BANGUNAN.surau; B.k(7, .3, 10, x, 0, z, '#e4ddcb'); B.k(5.6, 3.3, 5.4, x, .3, z - 1.2, '#fffdf6'); B.k(6.6, .3, 7.4, x, 3.6, z - .6, '#3f9b6a'); B.k(4.4, .7, 4.2, x, 3.9, z - 1.2, '#fffdf6'); B.k(5, .24, 4.8, x, 4.6, z - 1.2, '#3f9b6a'); B.kubah(1.35, 1.5, x, 4.84, z - 1.2, '#e0b13a'); B.s(.05, .6, x, 6.3, z - 1.2, '#e0b13a');
    for (const a of [-2.8, -1, 1, 2.8]) B.s(.15, 3.3, x + a, .3, z + 2.7, '#fffdf6'); B.k(1.5, 2.2, .16, x, .3, z + 1.55, '#7a4a28'); B.kubah(.75, .6, x, 2.5, z + 1.55, '#7a4a28'); for (const a of [-1.85, 1.85]) { B.k(1, 1.7, .14, x + a, .9, z + 1.55, '#8fd3cb'); B.kubah(.5, .5, x + a, 2.6, z + 1.55, '#8fd3cb'); }
    B.s(.3, 1, x + 2.6, .3, z + 3.9, '#bfe6f5'); B.k(.9, .3, .9, x + 2.6, .3, z + 3.9, '#d6ccb5'); tanda('SURAU', x, 3.48, z + 3.14, 2.8, .54, '#2f7d54'); hal('bandar', x, z - 1.2, 5.8, 5.6, 6); hal('bandar', x + 2.6, z + 3.9, .9, .9, 1); }
  // --- Klinik ---
  { const { x, z } = BANGUNAN.klinik; B.k(12, .2, 9, x, 0, z, '#d8d2c4'); B.k(11, 4.4, 7, x, .2, z - .8, '#ffffff'); B.k(11.4, .5, 7.4, x, 4.6, z - .8, '#3fae9a'); B.k(2.3, 2.8, .2, x, .2, z + 2.7, '#8fd3cb'); for (const a of [-3.6, 3.6]) tingkap(x + a, 1.1, z + 2.7, 2.6, 1.6); tanda('KLINIK', x - .4, 3.9, z + 2.8, 3.4, .66, '#3fae9a'); B.k(.36, 1.2, .16, x + 2.7, 3.35, z + 2.82, '#3fae9a'); B.k(1.2, .36, .16, x + 2.7, 3.77, z + 2.84, '#3fae9a'); hal('bandar', x, z - .4, 12, 8, 5.5); }
  // --- Pejabat ---
  { const { x, z } = BANGUNAN.pejabat; B.k(12, .2, 9, x, 0, z, '#d8d2c4'); B.k(9.6, 12, 7, x, .2, z - .8, '#7fb6d9'); for (let i = 0; i < 5; i++) { B.k(9.9, .34, 7.3, x, 2.7 + i * 2.3, z - .8, '#f4f7fa'); if (i < 4) for (const a of [-3.3, -1.1, 1.1, 3.3]) C.k(1.7, 1.5, .1, x + a, 3.35 + i * 2.3, z + 2.75, '#c9ecf8'); } B.k(5, .3, 2.2, x, 2.9, z + 3.6, '#2b3a55'); B.k(2.6, 2.6, .2, x, .2, z + 2.75, '#2b3a55'); tanda('PEJABAT', x, 3.42, z + 3.9, 4, .62, '#2b3a55'); hal('bandar', x, z - .8, 10, 7.6, 12); }
  // --- Dewan ---
  { const { x, z } = BANGUNAN.dewan; B.k(13, .2, 10, x, 0, z, '#d8d2c4'); B.k(12, 4.2, 7.4, x, .2, z - .8, '#fbeee6'); B.bumbung(13.4, 3, 9.4, x, 4.3, z - .6, '#b8577f'); for (const a of [-2, 2]) B.s(.24, 3.6, x + a, .2, z + 3.9, '#ffffff'); B.k(5, .4, 2.6, x, 3.7, z + 3.6, '#ffffff'); B.k(2.4, 2.8, .2, x, .2, z + 3, '#8a3f5e'); for (const a of [-4.2, 4.2]) tingkap(x + a, 1.1, z + 3, 2, 1.7); for (const a of [-2, 2]) for (let i = 0; i < 4; i++) B.g(BOLA_K, .2, .2, .2, x + a + Math.cos(i * 1.6) * .22, 3.4, z + 4 + Math.sin(i * 1.6) * .22, ['#f7a8c4', '#ffffff', '#ffd45e', '#f7a8c4'][i]); tanda('DEWAN', x, 3.92, z + 4.93, 3, .5, '#8a3f5e'); hal('bandar', x, z - .8, 12.2, 7.8, 6); }
  const kerusiAyun = (b, x, y, z) => { for (const a of [-.74, .74]) b.k(.05, 2.45, .05, x + a, y - 2.45, z, '#5b616c'); b.k(1.56, .12, .55, x, y - 2.55, z, '#ee5d4a'); };
  // --- Taman permainan ---
  { const x = 20, z = 51; B.k(13, .06, 12, x, 0, z, '#f2d9a4'); B.k(2, .2, 2, x - 3, 2, z - 2, '#ee5d4a'); for (const a of [-.9, .9]) for (const d of [-.9, .9]) B.s(.1, 3.2, x - 3 + a, 0, z - 2 + d, '#4a8df0'); B.kon(1.7, 1.2, x - 3, 3.2, z - 2, '#ffc247'); B.g(plat(1.1, 3.6, .14, .3), 1, 1, 1, x - 3, 1.05, z + .5, '#ffc247', 0, -1.03); hal('bandar', x - 3, z - 1.2, 2.4, 4, 2);
    for (const a of [-2.2, 2.2]) for (const d of [-.7, .7]) B.g(BULAT, .09, 3.6, .09, x + 3.2 + a, 1.65, z - 2 + d, '#3fae74', 0, d * .38); B.g(new T.CylinderGeometry(.09, .09, 4.6, 8).rotateZ(Math.PI / 2).toNonIndexed(), 1, 1, 1, x + 3.2, 3.3, z - 2, '#3fae74'); kerusiAyun(B, x + 4.35, 3.3, z - 2); hal('bandar', x + 3.2, z - 2, 4.8, 1.4, 2); B.k(1.9, .12, .7, x + 3.5, .45, z + 3.4, '#a5713f'); B.k(1.5, .45, .5, x + 3.5, 0, z + 3.4, '#4b4f57'); tanda('TAMAN PERMAINAN', x, 3.1, z - 5.6, 4.6, .7, '#3fae74'); for (const a of [-1.6, 1.6]) B.k(.14, 3.2, .14, x + a, 0, z - 5.7, '#8a5f3a'); }
  const zTaman = { id: 'taman', x: 20, z: 53.5, r: 3.4, label: 'Main di taman' }; zon.bandar.push(zTaman);
  const ayun = new T.Group(); { const b = new Bina(); kerusiAyun(b, 0, 0, 0); ayun.add(b.jadi(matWatak)); ayun.position.set(22.05, 3.3, 49); bandar.add(ayun); }
  const zSenam = { id: 'senam', x: -42, z: 3.5, r: 3, label: 'Main bola, bersenam' }; zon.bandar.push(zSenam); tanda('PADANG', -47.6, 2.4, 11.4, 2.8, .7, '#3fae74'); B.k(.14, 2.1, .14, -47.6, 0, 11.3, '#8a5f3a');
  const bolaG = new T.Group(); { const b = new Bina().g(BOLA, .3, .3, .3, 0, 0, 0, '#ffffff'); for (const [a, c, d] of [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]]) b.g(BOLA_K, .1, .1, .1, a * .23, c * .23, d * .23, '#2b3a55'); bolaG.add(b.jadi(matWatak)); bolaG.position.set(-39.8, .31, 7); bandar.add(bolaG); }
  // --- Gelanggang badminton: jaring melintang x, pemain di selatan ---
  { const [x, z] = PETA.badminton; B.k(9.4, .04, 13.6, x, 0, z, '#2f7d8c'); B.k(6.6, .02, 11.2, x, .035, z, '#3f9b6a'); for (const a of [-3.2, -2.75, 2.75, 3.2]) B.k(.07, .012, 10.8, x + a, .055, z, '#ffffff'); for (const a of [-5.4, -4.9, -1.6, 1.6, 4.9, 5.4]) B.k(6.45, .012, .07, x, .055, z + a, '#ffffff'); for (const s of [-1, 1]) B.k(.07, .012, 3.3, x, .055, z + s * 3.25, '#ffffff');
    for (const a of [-3.45, 3.45]) { B.s(.07, 1.75, x + a, 0, z, '#33475a'); B.k(.5, .1, .5, x + a, .03, z, '#33475a'); } B.k(6.9, .1, .05, x, 1.62, z, '#ffffff'); for (let i = 0; i < 5; i++) B.k(6.9, .025, .025, x, .8 + i * .17, z, '#dfe9e4'); for (let i = -16; i <= 16; i++) B.k(.025, .85, .025, x + i * .21, .8, z, '#dfe9e4'); hal('bandar', x, z, 7.2, .3, 1.7);
    B.k(.7, .12, 2.2, x + 6.3, .42, z + 1, '#a5713f'); for (const a of [-.8, .8]) B.k(.5, .42, .14, x + 6.3, 0, z + 1 + a, '#4b4f57'); hal('bandar', x + 6.3, z + 1, .8, 2.3, .5); tanda('BADMINTON', x, 2.5, z - 7.1, 3.4, .7, '#2f7d8c'); for (const a of [-1.3, 1.3]) B.k(.14, 2.6, .14, x + a, 0, z - 7.2, '#8a5f3a'); }
  const zBadm = { id: 'badminton', x: PETA.badminton[0], z: PETA.badminton[1] + 4.6, r: 4, label: 'Main badminton' }; zon.bandar.push(zBadm);
  // --- Stesen minyak ---
  { const [x, z] = PETA.stesen; B.k(12, .12, 9, x, 0, z, '#cfd3d6'); for (const a of [-4.2, 4.2]) { B.s(.24, 4, x + a, .1, z, '#ffffff'); hal('bandar', x + a, z, .6, .6, 5); } B.k(11, .8, 6.4, x, 4, z, '#3fae74'); B.k(11.1, .2, 6.5, x, 4.2, z, '#ffffff'); tanda('STESEN MINYAK', x, 4.42, z + 3.24, 5.4, .62, '#3fae74');
    for (const a of [-1.7, 1.7]) { B.k(1, 1.7, .7, x + a, .12, z, '#ee5d4a'); B.k(.7, .5, .1, x + a, 1.05, z + .36, '#dff3fb'); B.bola(.12, .3, .12, x + a + .55, 1, z + .1, '#33363c'); hal('bandar', x + a, z, 1.1, .8, 2); } }
  const zMinyak = { id: 'minyak', x: PETA.stesen[0], z: PETA.stesen[1] + 3.5, r: 4.6, label: 'Isi minyak', mati: true }, zKereta = { id: 'naik', x: 0, z: 0, r: 2.7, label: 'Naik kereta', mati: true }; zon.bandar.push(zMinyak, zKereta);
  // --- papan kerja di plaza ---
  for (const a of [-1.5, 1.5]) B.k(.18, 2.6, .18, a, 0, -2.6, '#6f4826'); B.k(3.5, 1.7, .14, 0, 1, -2.6, '#a5713f'); B.bumbung(4, .5, .9, 0, 2.7, -2.6, '#c2452d'); for (const [a, w] of [[-1, '#fff7df'], [0, '#cfeee8'], [1, '#ffe08a']]) B.k(.75, .75, .04, a, 1.1, -2.5, w); tanda('PAPAN KERJA', 0, 2.28, -2.51, 2.9, .5, '#a5713f', '#fff7df'); hal('bandar', 0, -2.6, 3.6, .5, 1.9); zon.bandar.push({ id: 'papan', x: 0, z: -1.3, r: 1.8, label: 'Baca papan kerja' });
  // kereta parkir
  for (const [x, z, w] of [[-23, -5.6, '#4a8df0'], [23, 15.6, '#ffc247'], [37, -5.6, '#ee5d4a']]) { B.g(kotakBulat(3.3, .95, 1.75, .42, 2), 1, 1, 1, x, .78, z, w); B.g(kotakBulat(1.95, .95, 1.5, .42, 2), 1, 1, 1, x - .1, 1.5, z, w); C.g(kotakBulat(2.02, .5, 1.2, .2), 1, 1, 1, x - .1, 1.56, z, '#c4e8f6'); C.g(kotakBulat(1.5, .5, 1.56, .2), 1, 1, 1, x - .1, 1.56, z, '#c4e8f6'); for (const a of [-1, 1]) { for (const b of [-.78, .78]) { B.g(BULAT, .36, .3, .36, x + a, .36, z + b, '#34373e', 0, Math.PI / 2); B.g(BULAT, .17, .32, .17, x + a, .36, z + b, '#dfe3e8', 0, Math.PI / 2); } C.bola(.08, .13, .13, x + 1.64, .85, z + a * .55, '#fff3c4'); } hal('bandar', x, z, 3.4, 1.7, 1); }
  // awan
  { const A = new Bina(); for (const [x, y, z, s] of [[-52, 26, -48, 1.5], [-12, 31, -58, 1.9], [34, 27, -52, 1.6], [66, 30, -20, 1.4], [-70, 29, 6, 1.5], [18, 32, 52, 1.6], [-34, 28, 46, 1.4]]) for (const [a, b, r] of [[0, 0, 3], [3, -.4, 2.2], [-3, -.5, 2.3], [1.2, 1.2, 2.2], [-1.4, 1, 2]]) A.bola(r * s, r * s * .62, r * s * .7, x + a * s, y + b * s, z, '#ffffff'); awan = A.jadi(new T.MeshBasicMaterial({ vertexColors: true, fog: false })); bandar.add(awan); }
  bandar.add(B.jadi(matBina)); const cermin = C.jadi(matCermin); bandar.add(cermin);
  // --- Rumah pemain (berubah ikut pilihan) ---
  const rumahG = new T.Group(); bandar.add(rumahG); hal('bandar', BANGUNAN.rumah.x, BANGUNAN.rumah.z, 11, 9, 5);
  const RUPA = { // tema rumah: dinding dalam, lantai, alas, kayu, kain, dinding luar, bumbung
    moden: ['#f6e7cf', '#c79a63', '#2f6fde', '#8a5a30', '#2f6fde', '', ''], klasik: ['#efe0bd', '#8f5f38', '#3f7a5a', '#6f4826', '#3f7a5a', '#b9793f', '#5b3420'],
    ceria: ['#fff0b8', '#e2a96b', '#ee6f9a', '#f2a65a', '#ee6f9a', '#ffd45e', '#d9527a'], putih: ['#ffffff', '#ddd3c4', '#8f979d', '#b9a88f', '#9fb4c0', '#ffffff', '#5a6670'] };
  function setRumah(j, bina) {
    if (dalam.rumah) binaDalam('rumah', j, bina); const rp = bina && RUPA[bina.tema] || RUPA.moden, luar = w => rp[5] || w, atap = w => rp[6] || w;
    rumahG.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); rumahG.clear();
    if (j === 'ibubapa' || j === 'hotel') j = 'bilik';
    const { x, z } = BANGUNAN.rumah, b = new Bina(), c = new Bina(), t = (a, y, w, h, zz) => { b.k(w + .24, h + .24, .1, x + a, y - .12, zz, '#ffffff'); c.k(w, h, .1, x + a, y, zz + .04, '#a9dcee'); };
    b.k(12, .1, 10, x, 0, z, '#9ccf72');
    if (j === 'bilik') { b.k(11, 3, 6.5, x, .1, z - .5, '#cfd6da'); b.k(11.6, .35, 8, x, 3.1, z, '#7c8791'); for (const a of [-3.7, 0, 3.7]) b.k(1.3, 2.3, .16, x + a, .1, z + 2.75, a ? '#8d99a3' : '#e4572e'); t(-1.9, 1.2, .9, .9, z + 2.76); t(1.9, 1.2, .9, .9, z + 2.76); }
    if (j === 'sewa') { b.k(9, 3.4, 6.6, x, .1, z - .4, '#f3e3cf'); b.bumbung(10.4, 2.2, 8.2, x, 3.5, z - .3, '#8a6248'); b.k(1.5, 2.5, .16, x, .1, z + 2.95, '#2f6fde'); t(-2.8, 1.2, 1.6, 1.3, z + 2.92); t(2.8, 1.2, 1.6, 1.3, z + 2.92); }
    if (j === 'kampung') { b.k(9.6, 3.1, 6.2, x, .9, z - .6, luar('#c98d4f')); b.k(9.6, .3, 8, x, .7, z + .2, '#8a5a30'); for (const a of [-4.4, -1.6, 1.6, 4.4]) for (const d of [-3.2, 3.8]) b.k(.3, .8, .3, x + a, 0, z + d, '#6f4826'); b.bumbung(11.4, 3.1, 9.6, x, 4, z, atap('#9c3f28')); b.k(1.6, 2.4, .16, x, .95, z + 2.55, '#6f4826'); t(-2.9, 1.8, 1.5, 1.3, z + 2.52); t(2.9, 1.8, 1.5, 1.3, z + 2.52); for (let i = 0; i < 3; i++) b.k(2, .25 * (3 - i), .4, x, 0, z + 4.3 + i * .35, '#8a5a30'); }
    if (j === 'teres') { b.k(10, 6, 6.8, x, .1, z - .4, luar('#fbf6ea')); b.k(4.4, 6, .5, x - 2.8, .1, z + 3.1, '#0d9488'); b.bumbung(11, 2, 8.4, x, 6.1, z - .3, atap('#46535f')); b.k(4.6, .25, 2, x + 2, 3.1, z + 3.7, '#46535f'); b.k(1.6, 2.6, .16, x + 1.2, .1, z + 3.05, '#7a4a28'); t(-2.8, 1.2, 1.9, 1.5, z + 3.4); t(-2.8, 4.1, 1.9, 1.3, z + 3.4); t(1.2, 4.1, 1.6, 1.3, z + 3.02); t(3.7, 4.1, 1.4, 1.3, z + 3.02); }
    const p = papan('RUMAH', 2.4, .6, '#fff7df', '#7a4a12'); p.position.set(x + 4.4, 1.6, z + 4.9); rumahG.add(p); b.k(.14, 1.9, .14, x + 4.4, 0, z + 4.8, '#8a5f3a');
    rumahG.add(b.jadi(matBina), c.jadi(matCermin));
  }

  // --- bahagian dalam ---
  const TUA = { parents: { m: [2.4, -2.4, 0], a: [4.1, -2.4, 0], z: [.9, -2.7] }, rumah: { m: [-6, .3, Math.PI / 2], a: [-6, 1.8, Math.PI / 2], z: [-4.5, 1.1] }, klinik: { m: [4, 1.6, 0], a: [5.6, 1.6, 0], z: [4.8, 2.9] } };
  let tuaKini = 'parents'; function setTua(q, label) { if (!TUA[q]) q = 'parents'; for (const k in TUA) { const z = zon[k].find(x => x.id === 'khidmat'); z.mati = k !== q; if (label) z.label = label; } if (q === tuaKini) return; tuaKini = q; const o = BILIK[q], X = TUA[q]; [X.m, X.a].forEach(([x, z, h], i) => { tua[i].position.set(o + x, 0, z); tua[i].rotation.y = h; dalam[q].add(tua[i]); }); seru.position.set(o + X.m[0], 2.75, X.m[1] + .05); dalam[q].add(seru); }
  const dalam = {}, penjaga = [], tua = []; let bakul = null, seru = null;
  // rupa bot mak ayah ikut watak yang ibu bapa cipta; hilang bila orangnya sedang main
  const rupaTua = []; function setInduk(i, w, ada) { const l = tua[i], k = w ? JSON.stringify(w) : ''; if (w && rupaTua[i] !== k) { rupaTua[i] = k; const o = binaWatak({ ...w, emosi: 'gembira' }); o.scale.copy(l.scale); o.position.copy(l.position); o.rotation.copy(l.rotation); l.parent.add(o); l.parent.remove(l); l.userData.buang(); penjaga[penjaga.indexOf(l)] = o; tua[i] = o; } tua[i].visible = ada; }
  const NPC = (t, x, z, w) => { const o = binaWatak(w); o.scale.setScalar(.8); o.position.set(BILIK[t] + x, 0, z); dalam[t].add(o); penjaga.push(o); return o; };
  const lebar = {}, PANCUR = {}, HIAS = [['rumah', '#f6e7cf', '#c79a63', '#e4572e'], ['bank', '#e3f1ee', '#e8e2d2', '#0f766e'], ['kerja', '#fbeed3', '#dcd6c8', '#e4572e'], ['makan', '#ffeab0', '#c98d5a', '#7a2c18'], ['parents', '#fbf0d8', '#c79a63', '#3f7a5a'], ['hotel', '#efe3cc', '#8c3b34', '#2b3a55'], ['masjid', '#f7f3e6', '#1f8a80', '#0f766e'], ['haiwan', '#e9f3fa', '#d9cdb8', '#8a4f9e'], ['kereta', '#e8eef4', '#c9ced4', '#2f6fde'], ['sekolah', '#fdf6e3', '#d9b98a', '#2f6fde'], ['uni', '#f3ead9', '#c9b08a', '#7a3b5e'], ['klinik', '#f2faf8', '#d5e6e2', '#3fae9a'], ['pejabat', '#eaf2f8', '#b9c4cf', '#2b3a55'], ['dewan', '#fdf1ec', '#d9a98a', '#8a3f5e'], ['asrama', '#f3f1e2', '#cfa673', '#2f6f9e'], ['surau', '#fffdf6', '#3f9b6a', '#2f7d54']];
  function binaDalam(t, jenis, bina) {
    let [, dinding, lantai, alas] = HIAS.find(q => q[0] === t); const dulu = dalam[t], keadaan = {}, rp = t === 'rumah' && bina && RUPA[bina.tema] || RUPA.moden; if (t === 'rumah') [dinding, lantai, alas] = rp;
    if (dulu) { for (const q of zon[t]) if (q.mati !== undefined) keadaan[q.id] = [q.mati, q.label]; if (tua[0].parent === dulu) { tua.forEach(m => dulu.remove(m)); dulu.remove(seru); } S.remove(dulu); dulu.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); zon[t].length = 0; kolaid[t].length = 0; }
    // sayap = bilik di sebelah kanan ruang tamu, setiap satu ada pintu ke koridor depan
    const sayap = t === 'parents' ? [['anak2', 8, 'BILIK ANAK'], ['mandi', 5, 'BILIK MANDI'], ['besar', 7, 'BILIK MAK AYAH']] : t === 'asrama' ? [['mandi', 5, 'BILIK MANDI']] : t !== 'rumah' ? [] : jenis === 'sewa' || jenis === 'kampung' || jenis === 'teres' ? [['utama', 7.5, 'BILIK TIDUR'], ['mandi', 5, 'BILIK MANDI'], ['anak', 7, 'BILIK ANAK'], ['tetamu', 7, 'BILIK TETAMU'], ['kerja', 7, 'BILIK BACAAN']].slice(0, 1 + (bina ? +bina.bilik : 2)) : [['mandi', 5, 'BILIK MANDI']];
    const L = lebar[t] = sayap.reduce((a, q) => a + q[1], 0);
    const g = dalam[t] = new T.Group(); g.visible = !!dulu && tempat === t; S.add(g); const o = BILIK[t], b = new Bina(o, 0), c = new Bina(o, 0);
    b.k(40, .2, 34, 0, -.32, 0, '#33424a'); b.k(14, .2, 11, 0, -.2, 0, lantai); for (let i = -3; i <= 3; i++) b.k(.05, .01, 11, i * 2, 0, 0, gelap(lantai, .88));
    b.k(14.4, 4, .3, 0, 0, -5.6, dinding); b.k(.3, 4, 11.2, -7.1, 0, 0, gelap(dinding, .93)); b.k(.3, 4, 11.2, 7.1 + L, 0, 0, gelap(dinding, .93)); b.k(14.4, .35, .36, 0, 0, -5.55, gelap(dinding, .7)); b.k(14.6, .16, .5, 0, 4, -5.6, gelap(dinding, .7));
    b.k(2.6, .05, 1.3, 0, 0, 4.6, alas); b.k(2.2, .02, .9, 0, .05, 4.6, gelap(alas, 1.25));
    hal(t, o, -5.8, 15, .6); hal(t, o - 7.2, 0, .6, 12); hal(t, o + 7.2 + L, 0, .6, 12); hal(t, o, 6, 15, .9);
    const Z = (id, x, z, label, r = 1.7) => zon[t].push({ id, x: o + x, z, r, label });
    const mejaTulis = (x, z) => { b.k(1.2, .95, 1.9, x, 0, z, '#a5713f'); b.k(1.3, .08, 2, x, .95, z, '#c99a63'); b.k(.5, .1, .7, x, 1.03, z - .3, '#ee5d4a'); b.k(.5, .1, .7, x, 1.13, z - .3, '#4a8df0'); b.k(.55, .03, .4, x + .05, 1.03, z + .5, '#ffffff'); hal(t, o + x, z, 1.3, 2); };
    const pancur = (x, z) => { PANCUR[t] = { x: o + x, z }; b.k(1.9, .16, 1.7, x, 0, z, '#ffffff'); b.k(1.9, 2.7, .08, x, .1, z - .84, '#9fd8e0'); for (let i = 0; i < 3; i++) b.k(1.9, .04, .02, x, .7 + i * .7, z - .79, '#ffffff'); b.k(.07, 2.1, .07, x + .6, .5, z - .72, '#aab4ba'); b.k(.07, .07, .55, x + .6, 2.55, z - .5, '#aab4ba'); b.g(BOLA_K, .2, .07, .2, x + .6, 2.5, z - .25, '#8f979d'); for (const a of [-.92, .92]) b.k(.06, 2.5, .06, x + a, .1, z + .82, '#aab4ba'); b.k(1.9, .06, .06, x, 2.56, z + .82, '#aab4ba'); hal(t, o + x, z, 1.95, 1.7); };
    const katilB = (x, z, w, kain, tidur) => { const kayu = t === 'parents' ? '#8a5a30' : rp[3]; b.k(w, .5, 3.8, x, 0, z, kayu); b.k(w, 1.2, .16, x, 0, z - 1.9, kayu); b.k(w - .2, .3, 3.6, x, .5, z, '#fffdf6'); b.k(w - .18, .34, 2.2, x, .5, z + .7, kain); for (const a of w > 2.2 ? [-.58, .58] : [0]) b.k(.95, .22, .65, x + a, .8, z - 1.4, '#ffffff'); hal(t, o + x, z, w + .1, 3.9); };
    if (L) {
      b.k(L + 14, .2, 34, 13 + L / 2, -.34, 0, '#33424a'); b.k(L, .2, 11, 7 + L / 2, -.2, 0, lantai); for (let x = 8; x < 7 + L; x += 2) b.k(.05, .01, 11, x, 0, 0, gelap(lantai, .88)); b.k(L + .1, 4, .3, 7.1 + L / 2, 0, -5.6, dinding); b.k(L, .35, .36, 7.1 + L / 2, 0, -5.55, gelap(dinding, .7)); b.k(L + .1, .16, .5, 7.1 + L / 2, 4, -5.6, gelap(dinding, .7));
      hal(t, o + 7 + L / 2, -5.8, L + 1, .6); hal(t, o + 7 + L / 2, 6, L + 1, .9); const ding = gelap(dinding, .9), TG = 1.25, sekat = (x, z, w, d) => { b.k(w, TG, d, x, 0, z, ding); b.k(w + .06, .08, d + .06, x, TG, z, gelap(dinding, .72)); hal(t, o + x, z, w, d); };
      b.k(L - .8, .03, 1.5, 7 + L / 2, .01, 1.6, alas); b.k(L - 1.3, .01, 1.1, 7 + L / 2, .04, 1.6, gelap(alas, 1.3)); sekat(7.05, -2.95, .22, 5.2); b.s(.32, .55, 6.5 + L, 0, 4.7, '#c2553b'); b.kon(.6, 1.3, 6.5 + L, .5, 4.7, '#4e9e48'); hal(t, o + 6.5 + L, 4.7, .7, .7);
      let x0 = 7.1; for (const [k, w, nama] of sayap) {
        const d = x0 + w / 2, sisi = w / 2 - .95; for (const a of [-1, 1]) sekat(d + a * (.95 + sisi / 2), -.35, sisi, .22); if (x0 + w < 7 + L) sekat(x0 + w, -2.95, .22, 5.2); { const p = papan(nama, 2.5, .5, gelap(alas, .8)); p.position.set(o + d, 3.35, -5.4); g.add(p); } b.k(1.6, .04, .8, d, .01, .2, gelap(alas, .85));
        const almari = x => { const y = t === 'parents' ? '#a5713f' : rp[3]; b.k(2, 3, .9, x, 0, -4.9, y); b.k(.05, 2.6, .02, x, .2, -4.43, gelap(y, .7)); hal(t, o + x, -4.9, 2.1, 1); }, meja2 = (x, z) => { b.k(.7, .6, .7, x, 0, z, '#c99a63'); b.s(.12, .3, x, .6, z, '#8f979d'); b.g(BOLA_K, .26, .2, .26, x, 1.05, z, '#ffe08a'); hal(t, o + x, z, .8, .8); };
        if (k === 'mandi') { b.k(w - .3, .02, 4.9, d, 0, -2.95, '#d3ecef'); for (let i = 1; i < 5; i++) b.k(w - .3, .005, .04, d, .02, -.6 - i * .95, '#ffffff'); pancur(x0 + 1.2, -4.5); b.k(1, .85, .7, x0 + 2.95, 0, -5, '#ffffff'); b.g(BOLA_K, .34, .08, .24, x0 + 2.95, .86, -4.95, '#bfe6f5'); b.k(.05, .3, .05, x0 + 2.95, .85, -5.25, '#8f979d'); c.k(.9, 1, .04, x0 + 2.95, 1.6, -5.42, '#dff3fa'); hal(t, o + x0 + 2.95, -5, 1.05, .8);
          b.s(.34, .5, x0 + 4.2, 0, -4.4, '#ffffff'); b.g(BOLA_K, .4, .08, .46, x0 + 4.2, .54, -4.4, '#f4f7fa'); b.k(.8, .9, .3, x0 + 4.2, .3, -5.05, '#ffffff'); hal(t, o + x0 + 4.2, -4.7, .9, 1.4); Z('mandi', x0 + 2.4, -2.9, 'Mandi', 1.5); }
        if (k === 'anak2') { const x = x0 + 1.5, y = '#8a5a30'; katilB(x, -3.45, 2.3, '#3f9b46'); b.k(2.3, .22, 3.8, x, 2.15, -3.45, y); b.k(2.1, .26, 3.6, x, 2.37, -3.45, '#fffdf6'); b.k(2.12, .3, 2.2, x, 2.37, -2.75, '#4a8df0'); b.k(1.2, .2, .7, x, 2.63, -4.85, '#ffffff'); for (const a of [-1.1, 1.1]) for (const z of [-5.25, -1.62]) b.k(.15, 3, .15, x + a, 0, z, y); for (let i = 0; i < 4; i++) b.k(.1, .08, .7, x + 1.2, .7 + i * .45, -2.1, y);
          Z('tidur', x0 + 3.5, -2.5, 'Tidur', 1.4); almari(x0 + 4.2); Z('almari', x0 + 4.4, -3.7, 'Tukar baju', 1.1); mejaTulis(x0 + 7.1, -3.2); Z('ulangkaji', x0 + 5.8, -2.6, 'Ulang kaji', 1.3); }
        if (k === 'besar') { katilB(x0 + 1.9, -3.45, 2.8, '#8a4f9e'); almari(x0 + 5.4); meja2(x0 + 3.8, -5); b.k(2.4, .03, 1.6, x0 + 5, .02, -2.2, '#e8c765'); }
        if (k === 'utama') { katilB(x0 + 1.8, -3.45, 2.8, rp[4]); meja2(x0 + 3.6, -5.1); Z('tidur', x0 + 3.9, -2.4, 'Tidur', 1.4); almari(x0 + 5.7); Z('almari', x0 + 5.7, -3.6, 'Tukar baju', 1.2); }
        if (k === 'anak') { katilB(x0 + 1.3, -3.45, 1.8, '#ffc247'); b.k(1.6, .7, .8, x0 + 4.8, 0, -4.9, '#ee5d4a'); for (const [a, w2] of [[-.4, '#4a8df0'], [.1, '#ffc247'], [.5, '#3fae74']]) b.g(BOLA_K, .22, .22, .22, x0 + 4.8 + a, .85, -4.9, w2); hal(t, o + x0 + 4.8, -4.9, 1.7, .9); b.s(1, .03, x0 + 4.6, .01, -2.4, '#8fd3cb'); }
        if (k === 'tetamu') { katilB(x0 + 1.6, -3.45, 2.3, rp[4]); meja2(x0 + 3.3, -5.1); b.k(1.2, .5, 1.1, x0 + 5.6, 0, -4.7, rp[4]); b.k(1.2, 1.1, .3, x0 + 5.6, 0, -5.2, gelap(rp[4], .85)); hal(t, o + x0 + 5.6, -4.8, 1.3, 1.3); }
        if (k === 'kerja') { b.k(3, 2.6, .6, x0 + 1.8, 0, -5.1, rp[3]); for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) b.k(.24, .55, .3, x0 + .6 + j * .3, .25 + i * .8, -4.85, ['#ee5d4a', '#4a8df0', '#ffc247', '#3fae74', '#8a4f9e'][(i * 2 + j) % 5]); hal(t, o + x0 + 1.8, -5.1, 3.1, .8); b.k(2, .1, 1, x0 + 5.2, .85, -4.6, '#c99a63'); for (const a of [-.85, .85]) b.k(.1, .85, .8, x0 + 5.2 + a, 0, -4.6, '#6d7480'); b.k(.8, .5, .06, x0 + 5.2, 1, -4.85, '#33363c'); hal(t, o + x0 + 5.2, -4.6, 2.1, 1.1); b.k(2.4, .03, 1.6, x0 + 3.4, .02, -2.4, alas); }
        x0 += w; }
    }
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
    const meja = (x, z, w = '#a5713f') => { b.k(1.5, .1, .9, x, .82, z, w); for (const a of [-.6, .6]) b.k(.1, .82, .7, x + a, 0, z, '#6d7480'); b.k(.8, .45, .6, x, 0, z + .95, '#4a8df0'); hal(t, o + x, z + .3, 1.6, 1.8); };
    if (t === 'klinik') {
      kaunter(-3.6, 5, '#3fae9a', 'KAUNTER'); Z('rawat', -3.6, -1.2, 'Jumpa doktor', 2.2); NPC(t, -3.6, -3.8, { ...WATAK_LALAI.P, baju: '#f4f4f0', warnaKepala: '#3fae9a' });
      b.k(2.2, .7, 4, 5.2, 0, -3, '#dfe6ea'); b.k(2, .26, 3.8, 5.2, .7, -3, '#ffffff'); b.k(1.3, .2, .7, 5.2, .95, -4.3, '#8fd3cb'); hal(t, o + 5.2, -3, 2.3, 4.1); mejaTulis(1.6, -3.4); Z('syif', 1.8, -1.4, 'Bilik doktor', 1.4); for (const x of [-5.8, -4.6, -3.4]) { b.k(.9, .5, .8, x, 0, 3, '#3fae9a'); b.k(.9, .8, .2, x, .4, 3.4, '#2f8c7c'); } hal(t, o - 4.6, 3.1, 3.4, 1);
    }
    if (t === 'pejabat') {
      kaunter(0, 4, '#2b3a55', 'PENYAMBUT TETAMU'); Z('syif', 0, -1.2, 'Masuk kerja', 2.2); NPC(t, 0, -3.8, { ...WATAK_LALAI.P, baju: '#4a8df0', warnaKepala: '#2b3a55' });
      for (const [x, z] of [[-5, -3], [5, -3], [-5, 1.4], [5, 1.4]]) { b.k(2.2, .1, 1.1, x, .85, z, '#e8dcc6'); for (const a of [-.95, .95]) b.k(.12, .85, .9, x + a, 0, z, '#6d7480'); b.k(.9, .6, .08, x, 1.05, z - .25, '#33363c'); c.k(.8, .5, .02, x, 1.1, z - .2, '#bfe6f5'); b.s(.3, .5, x, 0, z + .9, '#4a8df0'); hal(t, o + x, z + .2, 2.3, 1.7); } NPC(t, -5, -1.7, { ...WATAK_LALAI.L, baju: '#8a4f9e', kulit: PILIHAN.kulit[2] }).rotation.y = Math.PI;
    }
    if (t === 'dewan') {
      b.k(7, .4, 2.6, 0, 0, -4.2, '#f7dfe6'); hal(t, o, -4.3, 7.1, 2.6); b.k(6, 2.8, .2, 0, .4, -5.35, '#f7a8c4'); b.k(2.8, .7, 1, 0, .4, -4.6, '#ffffff'); b.k(2.8, 1.1, .3, 0, .9, -5.05, '#e8c765'); for (const x of [-2.6, 2.6]) for (let i = 0; i < 9; i++) b.g(BOLA_K, .24, .24, .24, x + Math.cos(i * 2.4) * .3, 1 + i * .26, -4.9 + Math.sin(i * 2.4) * .24, ['#ffffff', '#f48fb1', '#ffd45e'][i % 3]); Z('kahwin', 0, -1.6, 'Rancang perkahwinan', 2.4);
      for (const x of [-4.8, 4.8]) for (const z of [-.6, 2.8]) { b.s(1, .1, x, .85, z, '#ffffff'); b.s(.12, .85, x, 0, z, '#e8c765'); b.g(BOLA_K, .22, .2, .22, x, 1.1, z, '#f48fb1'); for (const a of [-1.4, 1.4]) b.s(.32, .5, x + a, 0, z, '#e8c765'); hal(t, o + x, z, 1.8, 1.8); } NPC(t, 2.6, -2.2, { ...WATAK_LALAI.P, emosi: 'gembira', baju: '#b8577f', warnaKepala: '#ffd45e' });
    }
    if (t === 'sekolah') {
      b.k(6.4, 2, .14, -.6, 1.5, -5.36, '#a5713f'); b.k(6, 1.7, .1, -.6, 1.65, -5.28, '#ffffff'); const q = papan('BERSEDIA SPM', 3.6, .6, '#ffffff', '#2f6fde'); q.position.set(o - .6, 2.8, -5.2); g.add(q);
      b.k(2, .95, .9, -.6, 0, -3.7, '#a5713f'); hal(t, o - .6, -3.7, 2.1, 1); NPC(t, 1.4, -4, { ...WATAK_LALAI.P, baju: '#d1477a', warnaKepala: '#8a4f9e' }); Z('kelas', -.6, -2, 'Masuk kelas', 2); for (const x of [-4.6, -1.8, 1]) for (const z of [.4]) meja(x, z); NPC(t, -4.6, 1.5, { ...WATAK_LALAI.L, baju: '#f4f4f0', seluar: '#2f6b4f' }).rotation.y = Math.PI; NPC(t, 1, 1.5, { ...WATAK_LALAI.P, baju: '#f4f4f0', kain: '#2a9fb5', warnaKepala: '#f4f4f0', kulit: PILIHAN.kulit[2] }).rotation.y = Math.PI;
      b.k(1.1, 1, 3, 6, 0, -3, '#ffc247'); b.k(1.2, .08, 3.1, 6, 1, -3, '#fffdf6'); hal(t, o + 6, -3, 1.2, 3.1); const k = papan('KANTIN', 2.2, .56, '#c2452d'); k.position.set(o + 6.92, 2.7, -3); k.rotation.y = -Math.PI / 2; g.add(k); Z('pesan', 4.5, -3, 'Beli di kantin', 1.6);
      mejaTulis(6.2, 2.2); Z('tuisyen', 4.7, 2.2, 'Kelas tuisyen', 1.6); Z('syif', 1.9, -2.6, 'Meja cikgu', 1.1); NPC(t, 6.4, 3.8, { ...WATAK_LALAI.L, gaya: 'melayu', kepala: 'songkok', baju: '#3f9b46' }).rotation.y = -Math.PI / 2;
    }
    if (t === 'asrama') { // dua katil sebilik
      const y = rp[3]; katilB(-5.3, -3.45, 2, '#2f6fde'); Z('tidur', -3.7, -3, 'Tidur', 1.4); katilB(5.2, -3.45, 2, '#3fae74'); for (const x of [-2.4, 2.4]) { b.k(1.7, 2.8, .9, x, 0, -4.9, y); b.k(.05, 2.4, .02, x, .2, -4.43, gelap(y, .7)); hal(t, o + x, -4.9, 1.8, 1); } Z('almari', -2, -3.6, 'Tukar baju', 1);
      mejaTulis(-6.2, .9); Z('ulangkaji', -4.8, .9, 'Ulang kaji', 1.4); mejaTulis(-6.2, 3.6); b.k(1.9, 1.3, .08, 0, 1.6, -5.4, '#a5713f'); for (const [x, y2, w] of [[-.5, 2.25, '#ffe08a'], [.3, 2.35, '#8fd3cb'], [-.1, 1.75, '#f7a8c4']]) b.k(.5, .42, .04, x, y2, -5.34, w);
      b.k(3, .03, 1.8, 3, .02, -.6, '#e8c765'); b.k(2.7, .01, 1.5, 3, .05, -.6, alas); { const p = papan('BILIK SAYA', 2.4, .5, alas); p.position.set(o - 4.9, 3.35, -5.4); g.add(p); } }
    if (t === 'surau') { // kecil, untuk pelajar
      for (let i = 0; i < 4; i++) b.k(13.6, .012, .08, 0, 0, -2.6 + i * 1.75, '#ffffff'); b.k(2.4, 2.7, .3, 0, 0, -5.4, '#8a5a30'); b.k(1.7, 2.2, .1, 0, 0, -5.22, '#2f7d54'); b.kubah(.85, .4, 0, 2.2, -5.2, '#2f7d54');
      for (const x of [-4.4, 4.4]) { b.k(2.2, 1.7, .1, x, 1.3, -5.42, '#8a5a30'); b.k(1.9, 1.4, .06, x, 1.45, -5.36, '#bfe6f5'); } b.k(1.5, 1.6, .6, 5.9, 0, -3, '#8a5a30'); for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) b.k(.2, .46, .3, 5.4 + j * .25, .2 + i * .7, -2.8, ['#0f766e', '#e0b13a', '#8c3b34'][(i + j) % 3]); hal(t, o + 5.9, -3, 1.6, .7);
      b.k(2, .06, .4, 5.6, 1.5, 3.4, '#8a5a30'); for (const a of [-.9, .9]) b.k(.08, 1.5, .08, 5.6 + a, 0, 3.4, '#8a5a30'); for (const a of [-.5, .4]) b.k(.7, 1, .12, 5.6 + a, .55, 3.4, '#f6f4ee'); hal(t, o + 5.6, 3.4, 2.1, .5);
      sejadah(0, -3.6, '#8c3b34'); Z('solat', 0, 1.2, 'Solat berjemaah', 3); const J = (x, z, w) => { NPC(t, x, z, w).rotation.y = Math.PI; }, lk = { ...WATAK_LALAI.L, kepala: 'kopiah' };
      J(0, -3.4, { ...lk, gaya: 'melayu', baju: '#8a5a30' }); J(-3.2, -1.2, { ...lk, baju: '#ffc247', kulit: PILIHAN.kulit[2] }); J(-1.6, 2.2, { ...WATAK_LALAI.P, ...TELEKUNG, kulit: PILIHAN.kulit[1] }); J(-1.6, -1.2, { ...lk, kepala: 'songkok', baju: '#4a8df0' }); }
    if (t === 'uni') {
      { const y = '#8a5a30'; b.k(4, 2.7, .6, -4.8, 0, -5.1, y); for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) b.k(.24, .55, .3, -6.5 + j * .31, .25 + i * .82, -4.85, ['#ee5d4a', '#4a8df0', '#ffc247', '#3fae74', '#8a4f9e'][(i * 2 + j) % 5]); hal(t, o - 4.8, -5.1, 4.1, .8); const p = papan('PERPUSTAKAAN', 3.4, .56, '#5a2a45'); p.position.set(o - 4.8, 3.25, -5.4); g.add(p); }
      for (const [x, z] of [[-5.6, -2.2], [-3.4, -2.2], [-5.6, .9], [-3.4, .9]]) meja(x, z); NPC(t, -5.6, -1.1, { ...WATAK_LALAI.L, baju: '#4a8df0', kulit: PILIHAN.kulit[2] }).rotation.y = Math.PI; NPC(t, -3.4, 2, { ...WATAK_LALAI.P, baju: '#3f9b46', warnaKepala: '#ffc247' }).rotation.y = Math.PI;
      b.k(5, 2, .14, 1.2, 1.5, -5.36, '#5a2a45'); b.k(4.7, 1.7, .1, 1.2, 1.65, -5.28, '#ffffff'); b.k(1, 1.25, .7, 1.2, 0, -3.8, '#7a3b5e'); hal(t, o + 1.2, -3.8, 1.1, .8); NPC(t, 2.7, -4, { ...WATAK_LALAI.L, baju: '#33363c', kepala: 'songkok' }); Z('kuliah', 1.2, -2.2, 'Dewan kuliah', 1.8);
      mejaTulis(2.6, 2.4); Z('syif', 1.3, 2.4, 'Bilik pensyarah', 1);
      b.k(1.1, 1, 2.6, 6.1, 0, -3.4, '#c2452d'); b.k(1.2, .08, 2.7, 6.1, 1, -3.4, '#fffdf6'); hal(t, o + 6.1, -3.4, 1.2, 2.7); const k = papan('KAFE', 2, .56, '#c2452d'); k.position.set(o + 6.92, 2.7, -3.4); k.rotation.y = -Math.PI / 2; g.add(k); Z('pesan', 4.7, -3.4, 'Beli di kafe', 1.5);
      mejaTulis(6.2, .9); Z('periksa', 4.8, .9, 'Dewan peperiksaan', 1.4); NPC(t, 6.4, 2.6, { ...WATAK_LALAI.P, baju: '#5a2a45', warnaKepala: '#f4f4f0', kulit: PILIHAN.kulit[1] }).rotation.y = -Math.PI / 2;
    }
    if (t === 'kereta') { b.k(1.8, 1, .8, -.6, 0, -4.6, '#ee5d4a'); b.k(1.6, .1, .7, -.6, 1, -4.6, '#8f979d'); hal(t, o - .6, -4.6, 1.9, .9); Z('syif', -.6, -3.2, 'Bengkel', 1.2); }
    if (t === 'masjid') { b.k(1.1, 1.1, .8, -5.6, 0, 3, '#3fae74'); b.k(.5, .06, .1, -5.6, 1.1, 3, '#25272c'); hal(t, o - 5.6, 3, 1.2, .9); const q = papan('TABUNG', 1.6, .46, '#3fae74'); q.position.set(o - 5.6, 1.75, 3.1); g.add(q); Z('infaq', -4.4, 3.6, 'Zakat dan sedekah', 1.4); }
    if (t === 'parents' || t === 'rumah' || t === 'hotel') { const q = { id: 'anak', x: o + .1, z: .9, r: 1.5, label: 'Bersama anak', mati: true }; zon[t].push(q); }
    if (t === 'rumah') { mejaTulis(-6.1, 4.3); Z('ulangkaji', -4.7, 4.3, 'Ulang kaji', 1.5); }
    if (t === 'kereta') {
      kaunter(-4, 4.4, '#2f6fde', 'JUALAN'); Z('kedaiKereta', -4, -1.2, 'Tengok kereta', 2.2); NPC(t, -4, -3.8, { ...WATAK_LALAI.L, baju: '#2f6fde', emosi: 'gembira' });
      [['kecil', '#ffc247', 1.4, -2.6], ['keluarga', '#4a8df0', 4.8, -2.4], ['sport', '#ee5d4a', 4.4, 2.6]].forEach(([q, w, x, z]) => { b.s(1.75, .12, x, 0, z, '#f4f7fa'); const m = binaKereta(q, w); m.scale.setScalar(.72); m.position.set(o + x, .12, z); m.rotation.y = .5; g.add(m); hal(t, o + x, z, 2.6, 2.6); });
    }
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
      b.k(4.4, .7, .8, -4.2, 0, -5, '#8a5a30'); b.k(2.6, 1.5, .12, -4.2, .85, -5, '#25272c'); c.k(2.4, 1.3, .02, -4.2, .95, -4.92, '#8fc6dc'); hal(t, o - 4.2, -5, 4.5, .9); b.k(1, 1.9, .5, -.9, 0, -5.1, '#a5713f'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.k(.2, .42, .3, -1.2 + j * .28, .15 + i * .58, -4.9, ['#ee5d4a', '#4a8df0', '#ffc247'][(i + j) % 3]); hal(t, o - .9, -5.1, 1.1, .7);
      b.k(5, 1.05, 1, 4.3, 0, -4.9, '#e9dcc2'); b.k(5.1, .1, 1.1, 4.3, 1.05, -4.9, '#6d7480'); b.s(.3, .3, 3, 1.15, -4.9, '#c2452d'); b.s(.26, .24, 4, 1.15, -4.9, '#8f979d'); hal(t, o + 4.3, -4.9, 5.2, 1.1);
      b.k(3.6, .12, 2, 3.2, .9, -.6, '#a5713f'); for (const a of [-1.5, 1.5]) b.k(.18, .9, 1.6, 3.2 + a, 0, -.6, '#8a5a30'); for (const [a, w] of [[-1, '#f6f4ec'], [0, '#e8b04a'], [1, '#4e9e48']]) b.s(.34, .1, 3.2 + a, 1.02, -.6, w); hal(t, o + 3.2, -.6, 3.7, 2.1); Z('keluarga', 3, 1.3, 'Makan dengan keluarga');
      tua.push(NPC(t, 2.4, -2.4, { ...WATAK_LALAI.P, emosi: 'gembira', baju: '#8a4f9e', warnaKepala: '#f4f4f0' })); tua.push(NPC(t, 4.1, -2.4, { ...WATAK_LALAI.L, gaya: 'melayu', kepala: 'kopiah', baju: '#2f6fde', rambut: 'pendek' }));
      b.k(4, .03, 3, -3.4, .01, 1.8, '#3f7a5a'); b.k(3.5, .01, 2.5, -3.4, .04, 1.8, '#f2d9a4'); b.k(1.2, .5, 3, -6.2, 0, 1.8, '#2b7a78'); b.k(.4, 1.1, 3, -6.8, 0, 1.8, '#236563'); hal(t, o - 6.3, 1.8, 1.4, 3.1); Z('bakti', -4.6, 1.8, 'Bagi mak ayah'); b.s(.62, .36, 5.9, 0, 3, '#c98d4f'); b.s(.5, .05, 5.9, .34, 3, '#f2d9a4'); hal(t, o + 5.9, 3, 1.2, 1.2); 
      seru = papan('!', .7, .7, '#ffc93c', '#20343a'); seru.position.set(o + 2.4, 2.75, -2.35); g.add(seru); Z('hadiahPet', 4.8, 3, 'Tengok bakul', 1.3); bakul = binaPet('kucing'); bakul.scale.setScalar(.8); bakul.position.set(o + 5.9, .3, 3); bakul.rotation.y = -.9; g.add(bakul);
      const f = papan('KELUARGA KAMI', 2.6, .6, '#8a5a30', '#fff7df'); f.position.set(o + 3.2, 3.1, -5.4); g.add(f);
    }
    if (t === 'hotel') {
      kaunter(3.4, 5, '#2b3a55', 'DAFTAR MASUK'); Z('jenis', 3.4, -1.2, 'Tanya bilik'); NPC(t, 3.4, -3.8, { ...WATAK_LALAI.P, baju: '#2b3a55', warnaKepala: '#ffd877' });
      b.k(.2, 2.2, 4.6, -1.6, 0, -3.2, '#c79a3b'); hal(t, o - 1.6, -3.2, .3, 4.7); b.k(2.8, .5, 3.8, -5.3, 0, -3.4, '#2b3a55'); b.k(2.6, .36, 3.6, -5.3, .5, -3.4, '#fffdf6'); b.k(2.62, .4, 1.4, -5.3, .5, -2.3, '#c79a3b'); for (const a of [-.6, .6]) b.k(1, .24, .7, -5.3 + a, .86, -4.8, '#ffffff'); hal(t, o - 5.3, -3.4, 2.9, 3.9); Z('tidur', -3.2, -2.8, 'Tidur'); pancur(-6, .1); Z('mandi', -4.5, .2, 'Mandi', 1.1);
      b.k(1.5, 2.8, .8, -2.7, 0, -5, '#6f4826'); hal(t, o - 2.7, -5, 1.6, .9); Z('almari', -2.7, -4, 'Tukar baju', 1);
      b.k(1.2, .95, 3, 6.2, 0, 1.6, '#fffdf6'); b.k(1.3, .08, 3.1, 6.2, .95, 1.6, '#c79a3b'); for (const [a, w] of [[-1, '#e8b04a'], [0, '#c2452d'], [1, '#4e9e48']]) b.s(.3, .2, 6.2, 1.03, 1.6 + a, w); hal(t, o + 6.2, 1.6, 1.3, 3.1); Z('sarapan', 4.7, 1.6, 'Sarapan hotel');
      b.k(4, .5, 1.2, -4, 0, 2.4, '#b8322a'); b.k(4, 1.1, .4, -4, 0, 3, '#96261f'); hal(t, o - 4, 2.5, 4.1, 1.5);
    }
    if (t === 'rumah') {
      if (sayap[0][0] === 'utama') { b.k(4.2, .7, .8, -4.4, 0, -5, rp[3]); b.k(2.6, 1.5, .12, -4.4, .85, -5, '#25272c'); c.k(2.4, 1.3, .02, -4.4, .95, -4.92, '#8fc6dc'); hal(t, o - 4.4, -5, 4.3, .9); b.k(3.4, .5, 1.2, -4.4, 0, -2.4, rp[4]); b.k(3.4, 1, .35, -4.4, 0, -1.95, gelap(rp[4], .85)); hal(t, o - 4.4, -2.3, 3.5, 1.4); } else { b.k(2.6, .5, 4, -5, 0, -3, '#8a5a30'); b.k(2.4, .3, 3.8, -5, .5, -3, '#fffdf6'); b.k(2.42, .34, 2.4, -5, .5, -2.3, '#2f6fde'); b.k(1.5, .22, .8, -5, .8, -4.4, '#ffffff'); hal(t, o - 5, -3, 2.7, 4.1); Z('tidur', -3, -2.4, 'Tidur');
      b.k(2.2, 3, .9, -1.6, 0, -4.9, '#a5713f'); b.k(.05, 2.6, .02, -1.6, .2, -4.43, '#6f4826'); hal(t, o - 1.6, -4.9, 2.3, 1); Z('almari', -1.4, -3.5, 'Tukar baju', 1.3); }
      b.k(4.4, 1.05, 1, 3.6, 0, -4.9, '#e9dcc2'); b.k(4.5, .1, 1.1, 3.6, 1.05, -4.9, '#6d7480'); b.k(1, .06, .7, 2.6, 1.15, -4.9, '#25272c'); b.s(.3, .3, 2.6, 1.2, -4.9, '#c2452d'); b.k(1.2, 2.5, 1, 6.3, 0, -4.9, '#dfe6ea'); hal(t, o + 4.1, -4.9, 5.6, 1.1); Z('dapur', 3.4, -3.4, 'Masak');
      b.s(1, .1, 3.8, .8, .8, '#a5713f'); b.k(.2, .8, .2, 3.8, 0, .8, '#8a5a30'); hal(t, o + 3.8, .8, 1.8, 1.8); for (const a of [-1.5, 1.5]) b.k(.7, .5, .7, 3.8 + a, 0, .8, '#e4572e'); b.k(4, .03, 3, -2.4, .01, 1.8, bina ? alas : '#0d9488'); b.k(3.5, .01, 2.5, -2.4, .04, 1.8, '#f2d9a4');
      Z('jenis', 5.7, 2.9, 'Pilih rumah'); b.k(1.2, .9, .6, 6.4, 0, 3, '#a5713f'); b.k(.5, .02, .4, 6.4, .9, 3, '#ffffff'); hal(t, o + 6.4, 3, 1.3, .8);
    }
    if (TUA[t]) zon[t].push({ id: 'khidmat', x: o + TUA[t].z[0], z: TUA[t].z[1], r: 1.4, label: 'Tolong mak ayah', mati: t !== 'parents' });
    if (dulu) for (const q of zon[t]) if (keadaan[q.id]) { q.mati = keadaan[q.id][0]; q.label = keadaan[q.id][1]; } if (dulu && tuaKini === t) { tua.forEach(m => g.add(m)); g.add(seru); }
    Z('keluar', 0, 4.5, 'Keluar', 1.5); g.add(b.jadi(matBina)); if (c.p.length) g.add(c.jadi(matCermin));
  }
  for (const q of HIAS) binaDalam(q[0]);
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
  let pets = []; function setPet(a, rumah) { pets.forEach(m => { S.remove(m); m.geometry.dispose(); }); pets = a.map((p, i) => { const m = binaPet(p.jenis, p.asal === 'jumpa' ? '#a9adb5' : ''); m.userData.rumah = p.duduk && BILIK[rumah] ? rumah : ''; if (m.userData.rumah) { m.position.set(BILIK[rumah] - 1.6 + i * .9, 0, 3.3); m.rotation.y = .4 - i * .3; } else m.position.set(pos.x + .8 * (i + 1), 0, pos.z + 1); S.add(m); return m; }); }
  function gerakPet(dt) {
    let ax = pos.x, az = pos.z, n = 0; pets.forEach((m, i) => {
      const jenis = m.userData.jenis; if (akt && akt.jenis === 'pet' && akt.m === m) return lakonPet(m); if (akt && akt.jenis === 'pet') { m.visible = false; return; } m.rotation.x = m.rotation.z = 0;
      if (m.userData.rumah) { m.visible = tempat === m.userData.rumah && mod !== 'mula'; m.scale.y = 1 + Math.sin(t * 2.4 + i) * .03; m.position.y = 0; const h = Math.atan2(pos.x - m.position.x, pos.z - m.position.z); if (m.visible) m.rotation.y += Math.atan2(Math.sin(h - m.rotation.y), Math.cos(h - m.rotation.y)) * Math.min(1, dt * 3); return; }
      m.visible = (mod === 'main' || mod === 'solat' || mod === 'aktiviti') && !JEMAAH(tempat) && !pandu; const dx = ax - m.position.x, dz = az - m.position.z, d = Math.hypot(dx, dz), jr = n++ ? 1 : 1.5; let l = 0;
      if (d > 9) m.position.set(ax + .6, 0, az + 1); else if (d > jr) { l = Math.min((d - jr) * 5, 12.5); m.position.x += dx / d * l * dt; m.position.z += dz / d * l * dt; const h = Math.atan2(dx, dz); m.rotation.y += Math.atan2(Math.sin(h - m.rotation.y), Math.cos(h - m.rotation.y)) * Math.min(1, dt * 10); }
      m.position.y = l > .4 ? Math.abs(Math.sin(t * 11 + i)) * (jenis === 'arnab' ? .4 : .14) : 0; m.scale.y = 1 + Math.sin(t * 3 + i) * .02; ax = m.position.x; az = m.position.z; });
  }
  const LAMA = { lompat: .75, pusing: .7, guling: .95, duduk: 1.2, belai: 1.1 };
  function lakonPet(m) {
    const a = akt.aksi, u = a ? Math.min(1, (t - a.mula) / LAMA[a.k]) : 0; let y = 0, dx = 0, ry = 0, rz = 0, rx = 0, sy = 1 + Math.sin(t * 3) * .02;
    if (a) { if (a.k === 'lompat') { y = Math.sin(u * Math.PI) * 1.05; rx = -Math.cos(u * Math.PI) * .25; } if (a.k === 'pusing') ry = u * Math.PI * 2; if (a.k === 'guling') { rz = -u * Math.PI * 2; dx = Math.sin(rz) * .42; y = .42 - Math.cos(rz) * .42; } if (a.k === 'duduk') { const q = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (u > .85 ? (1 - u) / .15 : 1); rx = -.3 * q; sy = 1 - .12 * q; } if (a.k === 'belai') { rz = Math.sin(u * 22) * .09; sy = 1 + Math.sin(u * 16) * .05; } if (u >= 1) akt.aksi = null; }
    m.visible = true; m.position.set(akt.x + dx, y, akt.z); m.rotation.set(rx, ry, rz); m.scale.y = sy;
  }
  function mulaPet(i) { const m = pets[i]; if (!m) return false; akt = { jenis: 'pet', t: 0, m, x: pos.x + 1.25, z: pos.z + .5, aksi: null }; mod = 'aktiviti'; hadap = .5; watak.visible = true; return true; }
  function aksiPet(k) { if (!akt || akt.jenis !== 'pet' || akt.aksi) return false; akt.aksi = { k, mula: t }; if (k === 'belai') kataOrang({ o: akt.m }, '♥', 1.6); return true; }
  // --- penghasut: muncul di sebelah pemain ---
  let hasutG = null, hasutPergi = 0; function hasut(w) { if (hasutG) { S.remove(hasutG); hasutG.userData.buang(); hasutG = null; } if (!w) return; hasutG = binaWatak(w); hasutG.scale.setScalar(.84); const X = tempat === 'bandar' ? 0 : BILIK[tempat], sb = tempat !== 'bandar' && pos.x - X > 4.8 ? -1 : 1; hasutG.position.set(pos.x + 1.35 * sb, 0, pos.z + .1); hasutG.rotation.y = -.45 * sb; hasutPergi = 0; S.add(hasutG); }

  // --- keluarga: pasangan dan anak di rumah, atau anak ikut berjalan ---
  let kel = { p: null, a: null, tempat: '', ikut: false, skala: .4 };
  function setKeluarga(k) { // { pasangan, anak, umur, tempat, ikut }
    for (const x of ['p', 'a']) if (kel[x]) { S.remove(kel[x]); kel[x].userData.buang(); kel[x] = null; } for (const q of ['parents', 'rumah', 'hotel']) zon[q].find(z => z.id === 'anak').mati = true; kel = { p: null, a: null, tempat: '', ikut: false }; if (!k) return;
    Object.assign(kel, { tempat: k.tempat, ikut: !!k.ikut }); const o = BILIK[k.tempat]; if (k.pasangan) { kel.p = binaWatak({ ...k.pasangan, emosi: 'gembira' }); kel.p.scale.setScalar(.8); kel.p.position.set(o + .3, 0, -2.4); S.add(kel.p); }
    if (k.anak) { kel.a = binaWatak({ ...k.anak, emosi: 'gembira' }); kel.a.scale.setScalar(.34 + Math.min(17, k.umur) * .026); kel.a.position.set(k.ikut ? pos.x + 1 : o + .1, 0, k.ikut ? pos.z + 1 : -.6); S.add(kel.a); const z = zon[k.tempat].find(q => q.id === 'anak'); if (z) z.mati = false; }
  }
  function gerakKeluarga(dt) {
    if (kel.p) { kel.p.visible = tempat === kel.tempat || !!kel.sanding; if (kel.p.visible) kel.p.userData.gerak(dt, 0, false); } if (!kel.a) return; const m = kel.a; if (!kel.ikut) { m.visible = tempat === kel.tempat; if (m.visible) m.userData.gerak(dt, 0, false); return; }
    m.visible = (mod === 'main' || mod === 'aktiviti') && !pandu; const dx = pos.x - m.position.x, dz = pos.z - m.position.z, d = Math.hypot(dx, dz); if (d > 9) m.position.set(pos.x - .8, 0, pos.z + .8); let l = 0; if (d > 1.7 && d <= 9) { l = Math.min((d - 1.7) * 5, 12); m.position.x += dx / d * l * dt; m.position.z += dz / d * l * dt; const h = Math.atan2(dx, dz); m.rotation.y += Math.atan2(Math.sin(h - m.rotation.y), Math.cos(h - m.rotation.y)) * Math.min(1, dt * 10); } m.userData.gerak(dt, Math.min(1, l / 5), false);
  }
  // --- titik kerja: habuk untuk disapu, pasu untuk disiram. Pemain lalu di atasnya ---
  let kerja = null;
  function setKerja(k) { // { jenis, tempat, titik: [[x, z]], ambil(baki) }
    if (kerja) kerja.titik.forEach(q => { S.remove(q.m); q.m.geometry.dispose(); }); kerja = null; if (!k) return; const ox = BILIK[k.tempat] || 0;
    kerja = { ...k, titik: k.titik.map(([x, z]) => { const b = new Bina();
      if (k.jenis === 'habuk') { for (const [a, c, r] of [[0, 0, .34], [.3, .12, .22], [-.28, .1, .24], [.06, -.26, .2]]) b.g(BOLA_K, r, r * .5, r, a, r * .3, c, '#8d8478'); b.g(BOLA_K, .1, .1, .1, .2, .2, -.1, '#b9b0a2'); }
      else if (k.jenis === 'sampah') { b.g(PAIP, .2, .5, .2, .14, .22, 0, '#d9472b', 0, 1.35); b.g(BOLA_K, .28, .21, .25, -.33, .19, .16, '#f4f1e6'); b.g(KOTAK, .42, .07, .34, 0, .09, -.38, '#4a8df0', .5); }
      else { b.g(new T.CylinderGeometry(1, .72, 1, 12).toNonIndexed(), .36, .5, .36, 0, .25, 0, '#c2643c'); b.g(BOLA_K, .3, .1, .3, 0, .5, 0, '#5b4636'); b.g(PAIP, .04, .5, .04, 0, .75, 0, '#6f9a4a'); b.g(BOLA_K, .2, .07, .1, .16, .7, 0, '#8fae5a'); b.g(BOLA_K, .16, .1, .16, .05, 1, 0, '#c9a15a'); }
      const m = b.jadi(matWatak); m.position.set(ox + x, 0, z); S.add(m); return { m, x: ox + x, z, siap: 0 }; }) };
  }
  function gerakKerja(dt) {
    if (!kerja) return; for (const q of kerja.titik) { q.m.visible = tempat === kerja.tempat && mod === 'main'; if (q.siap) { q.siap += dt; if (kerja.jenis !== 'bunga') q.m.scale.setScalar(Math.max(.001, 1 - q.siap * 3)); continue; }
      if (tempat === kerja.tempat && mod === 'main' && !pandu && Math.hypot(q.x - pos.x, q.z - pos.z) < 1.15) { q.siap = .001;
        if (kerja.jenis === 'bunga') { const b = new Bina(); b.g(new T.CylinderGeometry(1, .72, 1, 12).toNonIndexed(), .36, .5, .36, 0, .25, 0, '#c2643c'); b.g(PAIP, .05, .7, .05, 0, .8, 0, '#4a9d47'); for (const a of [-1, 1]) b.g(BOLA_K, .24, .08, .12, a * .2, .75, 0, '#58ad50'); for (let i = 0; i < 5; i++) b.g(BOLA_K, .16, .16, .12, Math.sin(i * 1.257) * .2, 1.25 + Math.cos(i * 1.257) * .2, 0, '#ee6f9a'); b.g(BOLA_K, .13, .13, .14, 0, 1.25, .03, '#ffc93c'); const m = b.jadi(matWatak); m.position.copy(q.m.position); S.remove(q.m); q.m.geometry.dispose(); S.add(m); q.m = m; }
        const f = kerja.ambil; f(kerja.titik.filter(z => !z.siap).length); if (!kerja) return; } }
  }
  // --- adik-beradik dari peranti lain ---
  const kawan = new Map(), LEBAR = t => Math.min(4.4, .7 + Math.max(...t.split('\n').map(q => q.length)) * .19);
  function tag(t, latar, warna, y, h = .46) { const p = papan(t, h === .46 ? Math.min(2.6, .5 + t.length * .2) : LEBAR(t), h, latar, warna); p.material.depthTest = false; p.renderOrder = 5; p.position.y = y; return p; }
  const buangTag = p => { if (!p) return; p.removeFromParent(); p.material.map.dispose(); p.material.dispose(); p.geometry.dispose(); };
  function buangKawan(k) { S.remove(k.g); k.o.userData.buang(); if (k.kr) k.kr.geometry.dispose(); buangTag(k.nm); buangTag(k.kt); }
  function setKawan(a) {
    for (const [i, k] of kawan) if (!a.some(d => d.id === i)) { buangKawan(k); kawan.delete(i); }
    for (const d of a) {
      const kunci = JSON.stringify([d.w, d.tl, d.nama]); let k = kawan.get(d.id);
      if (!k || k.kunci !== kunci) { const lama = k; if (k) buangKawan(k); const g = new T.Group(), o = binaWatak(d.tl ? { ...d.w, ...TELEKUNG } : d.w), b = new T.Mesh(gBayang, mBayang); o.scale.setScalar(.82); b.position.y = .1; k = { g, o, kunci, x: lama ? lama.x : d.x, z: lama ? lama.z : d.z, h: d.h, l: 0, v: 0, t: d.t, masa: 0, po: null, nm: tag(d.nama, '#0f766e', '#ffffff', 2.75), kt: null, kr: null, kk: '' }; g.add(o, b, k.nm); S.add(g); kawan.set(d.id, k); }
      if (k.masa !== d.masa) { k.masa = d.masa; const j = Math.hypot(d.x - k.x, d.z - k.z); if (k.t !== d.t || j > 16) { k.x = d.x; k.z = d.z; k.h = d.h; k.v = 0; } else k.v = Math.max(d.g ? 4 : 2.5, j / .95); k.t = d.t; }
      const kk = d.k ? d.k.join() : ''; if (kk !== k.kk) { if (k.kr) { k.kr.removeFromParent(); k.kr.geometry.dispose(); k.kr = null; } k.kk = kk; if (d.k) { k.kr = binaKereta(d.k[0], d.k[1]); k.g.add(k.kr); } }
      const po = d.po || (d.k ? 'pandu' : null); if (po !== k.po) { k.po = po; k.o.userData.pose(po); } k.d = d;
    }
  }
  // Ayat panjang (ditaip) dipecah kepada beberapa baris, paling banyak 22 huruf sebaris
  function pecah(t) { if (t.length <= 24) return t; const L = ['']; for (let w of t.split(' ')) { while (w.length > 22) { L.push(w.slice(0, 22)); w = w.slice(22); } const a = L[L.length - 1]; if (!a) L[L.length - 1] = w; else if ((a + ' ' + w).length <= 22) L[L.length - 1] = a + ' ' + w; else L.push(w); } return L.filter(Boolean).join('\n'); }
  function kataKawan(i, teks) { const k = i ? kawan.get(i) : diri; if (!k) return; buangTag(k.kt); const q = pecah(teks), n = q.split('\n').length, h = n > 1 ? .16 + .44 * n : .6; k.naik = (h - .6) / 2; k.kt = tag(q, '#fffaf0', '#20343a', 3.4 + k.naik, h); k.had = t + (teks.length > 24 ? 9 : 5); (i ? k.g : S).add(k.kt); }
  const diri = { kt: null, had: 0 };
  // Orang paling dekat (pekerja, mak ayah, orang lalu, adik-beradik) dan balasan mereka
  function orangDekat() {
    const dl = tempat !== 'bandar', a = dl ? penjaga.filter(o => o.visible && o.parent === dalam[tempat]).map(o => ({ o, id: tempat, had: 7 })) : orang.map((p, i) => ({ o: p.o, id: 'orang' + i, had: 4.5 })); for (const [i, k] of kawan) if (k.g.visible) a.push({ o: k.g, id: 'kawan' + i, had: 4.5, kawan: true });
    for (const q of a) q.d = Math.hypot(q.o.position.x - pos.x, q.o.position.z - pos.z); return a.filter(q => q.d < q.had).sort((x, y) => x.d - y.d)[0] || null;
  }
  let katas = []; function kataOrang(q, teks, y = 2.85) { const p = tag(teks, '#fffaf0', y < 2 ? '#d1477a' : '#20343a', 3.1, .6); S.add(p); katas.push({ p, y, o: q.o, tp: tempat, had: t + (y < 2 ? 1.1 : 3.5) }); }
  const sampah = []; function setSampah(a) { for (const q of sampah) { bandar.remove(q.m); q.m.geometry.dispose(); zon.bandar.splice(zon.bandar.indexOf(q.z), 1); } sampah.length = 0; for (const { x, z, id } of a) { const b = new Bina(); b.g(PAIP, .13, .36, .13, .1, .15, 0, '#d9472b', 0, 1.35); b.g(BOLA_K, .2, .15, .18, -.25, .13, .12, '#f4f1e6'); b.g(KOTAK, .3, .05, .24, 0, .06, -.28, '#4a8df0', .5); const m = b.jadi(matWatak); m.position.set(x, .08, z); bandar.add(m); const zn = { id: 'sampah', kunci: id, x, z, r: 1.7, label: 'Kutip sampah' }; zon.bandar.push(zn); sampah.push({ m, z: zn }); } }
  function gerakKawan(dt) {
    katas = katas.filter(k => { if (t > k.had || k.tp !== tempat || (mod !== 'main' && k.y > 2)) { buangTag(k.p); return false; } k.p.position.set(k.o.position.x, k.y, k.o.position.z); k.p.quaternion.copy(cam.quaternion); return true; });
    if (diri.kt) { if (t > diri.had || mod !== 'main') { buangTag(diri.kt); diri.kt = null; } else { diri.kt.position.set(pos.x, 2.95 + (diri.naik || 0) + pos.y, pos.z); diri.kt.quaternion.copy(cam.quaternion); } }
    let saf = 0, safD = 0;
    for (const k of kawan.values()) {
      const d = k.d, ada = d.t === tempat && tempat !== 'rumah' && (mod === 'main' || mod === 'solat' || mod === 'aktiviti') && !d.sorok && !(tayang && Math.hypot(d.x - pos.x, d.z - pos.z) < 5); k.g.visible = ada; if (k.kt && t > k.had) { buangTag(k.kt); k.kt = null; }
      const dx = d.x - k.x, dz = d.z - k.z, j = Math.hypot(dx, dz), s = Math.min(j, k.v * dt); if (j > .02) { k.x += dx / j * s; k.z += dz / j * s; } const arahK = j > .25 ? Math.atan2(dx, dz) : d.h; k.h += Math.atan2(Math.sin(arahK - k.h), Math.cos(arahK - k.h)) * Math.min(1, dt * 9);
      if (!ada) continue; let x = k.x, z = k.z; const ex = x - pos.x, ez = z - pos.z, e = Math.hypot(ex, ez), sl = d.po && d.po !== 'urut', r = d.po === 'urut' ? 0 : sl ? 1.35 : d.k ? 0 : .85; if (e < r) { if (sl && wKini && d.w.jantina !== wKini.jantina) { x = pos.x + [0, 1.35, -1.35][safD++ % 3]; z = pos.z + (d.w.jantina === 'P' ? 1.9 : -1.9); } else if (sl) { const n = saf++; x = pos.x + (d.id > (d.saya || '') === n % 2 < 1 ? r : -r) * (1 + (n >> 1)); } else if (e < .05) x = pos.x + (d.id > (d.saya || '') ? r : -r); else { x = pos.x + ex / e * r; z = pos.z + ez / e * r; } }   // jangan bertindih dengan pemain
      k.g.position.set(x, 0, z); k.o.rotation.y = k.h; k.l += ((j > .25 ? Math.min(1.35, k.v / 7) : 0) - k.l) * Math.min(1, dt * 10); if (k.kr) { k.kr.rotation.y = k.h; k.o.position.set(-Math.sin(k.h) * .35, .62, -Math.cos(k.h) * .35); k.o.scale.setScalar(.66); } else { k.o.position.set(0, 0, 0); k.o.scale.setScalar(.82); }
      k.o.userData.gerak(dt, k.kr ? 0 : k.l, false); if (k.kt) { k.o.userData.lambai(t); k.kt.quaternion.copy(cam.quaternion); } else k.o.userData.diam(); k.nm.visible = !sl || d.po === 'pandu'; k.nm.quaternion.copy(cam.quaternion);
    }
  }
  // --- bayang bulat, penanda ---
  const cBayang = document.createElement('canvas'); cBayang.width = cBayang.height = 64; { const x = cBayang.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(20,30,20,.45)'); g.addColorStop(1, 'rgba(20,30,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const mBayang = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cBayang), transparent: true, depthWrite: false }), gBayang = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const bayang = new T.Mesh(gBayang, mBayang); S.add(bayang); orang.forEach(p => { const b = new T.Mesh(gBayang, mBayang); b.position.y = .1; b.scale.setScalar(1.1); p.o.add(b); });
  const penanda = new T.Group(); { const a = new T.Mesh(new T.ConeGeometry(.55, 1.1, 4), new T.MeshBasicMaterial({ color: '#ffc93c' })); a.rotation.x = Math.PI; const c = new T.Mesh(new T.RingGeometry(1, 1.25, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc93c', transparent: true, opacity: .85 })); penanda.add(a, c); penanda.userData = { a, c }; S.add(penanda); }

  // ---------------- keadaan ----------------
  const apit = (x, a, b) => Math.max(a, Math.min(b, x)); let asal = null;
  let lari = false, akt = null, watak = null, tempat = 'bandar', mod = 'mula', t = 0, vy = 0, yaw = 0, jarak = 9, sasaran = null, laju = 0, kelabu = [0, 0];
  const pos = new T.Vector3(0, 0, 11), arah = { x: 0, y: 0 }, lihat = new T.Vector3(0, 1.6, 11); let hadap = Math.PI;
  const pandang = new T.Vector3();
  let wKini = null, pandangan = 0, condong = 0, pusingSolat = 0, tayang = false, emosiKini = 'biasa', poseKini = '';
  function setWatak(w) { wKini = w; if (watak) { S.remove(watak); watak.userData.buang(); } watak = binaWatak(w); emosiKini = 'biasa'; watak.scale.setScalar(.82); S.add(watak); watak.position.copy(pos); watak.rotation.y = hadap; }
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

  function langgar(r = .5) {
    for (const k of kolaid[tempat]) { if (k.h && pos.y >= k.h) continue; const nx = Math.max(k.x0, Math.min(pos.x, k.x1)), nz = Math.max(k.z0, Math.min(pos.z, k.z1)), dx = pos.x - nx, dz = pos.z - nz, d = dx * dx + dz * dz; if (d >= r * r) continue; if (d > 1e-6) { const q = Math.sqrt(d); pos.x = nx + dx / q * r; pos.z = nz + dz / q * r; } else { const e = [[pos.x - k.x0, -1, 0], [k.x1 - pos.x, 1, 0], [pos.z - k.z0, 0, -1], [k.z1 - pos.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; pos.x += e[1] * (e[0] + r); pos.z += e[2] * (e[0] + r); } }
    if (tempat === 'bandar') { pos.x = Math.max(-HADX, Math.min(HADX, pos.x)); pos.z = Math.max(-HAD, Math.min(HADS, pos.z)); }
  }
  function zonDekat() { let z = null, m = 1e9; for (const q of zon[tempat]) { if (q.mati) continue; const d = Math.hypot(q.x - pos.x, q.z - pos.z); if (d < q.r && d < m) { m = d; z = q; } } return z; }
  function titikSasaran() {
    if (kerja && !sasaran) { if (tempat === kerja.tempat) return kerja.titik.filter(q => !q.siap).sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0] || null; return tempat === 'bandar' ? zon.bandar.find(q => q.id === 'masuk:' + kerja.tempat) : zon[tempat].find(q => q.id === 'keluar'); }
    if (!sasaran) return null; const [b, z] = sasaran; if (b === 'kawan') { const k = kawan.get(z); return tempat !== 'bandar' ? zon[tempat].find(q => q.id === 'keluar') : k && k.t === 'bandar' ? k : null; } if (b === 'stesen' || b === 'keretaku' || b === 'taman' || b === 'padang' || b === 'badminton') return tempat === 'bandar' ? (b === 'stesen' ? zMinyak : b === 'taman' ? zTaman : b === 'padang' ? zSenam : b === 'badminton' ? zBadm : zKereta) : zon[tempat].find(q => q.id === 'keluar');
    if (tempat === 'bandar') return zon.bandar.find(q => q.id === (b === 'papan' ? b : 'masuk:' + b));
    return zon[tempat].find(q => q.id === (tempat === b ? z : 'keluar'));
  }
  function arahSasaran() { const q = titikSasaran(); if (!q) return null; const dx = q.x - pos.x, dz = q.z - pos.z, V = PANDANG[pandangan], y = V.ikut ? hadap + (V.id === 'mata' ? Math.PI : 0) : tempat === 'bandar' ? yaw : 0; return Math.atan2(dx * Math.cos(y) - dz * Math.sin(y), -dx * Math.sin(y) - dz * Math.cos(y)); }

  // --- kereta pemain ---
  let kereta = null, pandu = false, vK = 0, hadLaju = 12, jarakPandu = 0; const kK = { x0: 1e5, x1: 1e5, z0: 1e5, z1: 1e5, h: 1.5 }; kolaid.bandar.push(kK);
  function parkir() { const r = 1.35, p = kereta.position; Object.assign(kK, { x0: p.x - r, x1: p.x + r, z0: p.z - r, z1: p.z + r }); Object.assign(zKereta, { x: p.x, z: p.z, mati: false }); }
  function setKereta(k) { if (kereta) { bandar.remove(kereta); kereta.geometry.dispose(); kereta = null; } Object.assign(kK, { x0: 1e5, x1: 1e5, z0: 1e5, z1: 1e5 }); zKereta.mati = true; if (!k) return; kereta = binaKereta(k.jenis, k.warna); kereta.position.set(k.x, 0, k.z); kereta.rotation.y = k.h; bandar.add(kereta); parkir(); }
  function naikKereta() { pandu = true; vK = 0; pos.copy(kereta.position); hadap = kereta.rotation.y; yaw = hadap + Math.PI; Object.assign(kK, { x0: 1e5, x1: 1e5, z0: 1e5, z1: 1e5 }); zKereta.mati = true; zMinyak.mati = false; watak.userData.pose('pandu'); watak.scale.setScalar(.66); }
  function turunKereta() { if (!pandu) return null; pandu = false; vK = 0; zMinyak.mati = true; kereta.rotation.x = kereta.rotation.z = 0; watak.userData.pose(null); watak.scale.setScalar(.82); parkir(); const h = kereta.rotation.y; pos.set(kereta.position.x + Math.cos(h) * 2.3, 0, kereta.position.z - Math.sin(h) * 2.3); langgar(); langgar(); return { x: kereta.position.x, z: kereta.position.z, h }; }
  function gerakKereta(dt, jalan) {
    const gas = jalan ? arah.y : 0, st = jalan ? arah.x * (PANDANG[pandangan].id === 'depan' ? -1 : 1) : 0; let mahu = gas > .1 ? gas * hadLaju : gas < -.1 ? gas * 5 : 0;
    // brek sendiri bila ada orang di depan
    const sx = Math.sin(hadap), sz = Math.cos(hadap); if (vK > .2 || gas > .1) for (const p of orang) { const dx = p.o.position.x - pos.x, dz = p.o.position.z - pos.z, f = dx * sx + dz * sz, l = Math.abs(dx * sz - dz * sx); if (f > 0 && f < 3 + vK * .45 && l < 1.8) { mahu = Math.min(mahu, 0); if (f < 3.4) vK = Math.min(vK, 0); } }
    vK += (mahu - vK) * Math.min(1, dt * (Math.abs(mahu) < Math.abs(vK) ? 3.2 : 1.5)); if (!jalan) vK = 0; if (Math.abs(vK) < .05 && !gas) vK = 0;
    hadap -= st * 2.1 * dt * Math.max(-1, Math.min(1, vK / 5)); const x0 = pos.x, z0 = pos.z; pos.x += Math.sin(hadap) * vK * dt; pos.z += Math.cos(hadap) * vK * dt; const ax = pos.x, az = pos.z; langgar(1.25); const kena = Math.hypot(pos.x - ax, pos.z - az); if (kena > .01) vK *= Math.max(0, 1 - dt * 9);
    jarakPandu += Math.hypot(pos.x - x0, pos.z - z0); pos.y = 0;
    kereta.position.set(pos.x, Math.abs(Math.sin(t * 16)) * .02 * Math.min(1, Math.abs(vK)), pos.z); kereta.rotation.y = hadap; kereta.rotation.z = st * vK * .004; kereta.rotation.x = -(mahu - vK) * .004;
    const bl = kereta.userData.panjang * .1; watak.position.set(pos.x - Math.sin(hadap) * bl, .62, pos.z - Math.cos(hadap) * bl); watak.rotation.y = hadap; watak.userData.gerak(dt, 0, false); yaw += Math.atan2(Math.sin(hadap + Math.PI - yaw), Math.cos(hadap + Math.PI - yaw)) * Math.min(1, dt * 3.5);
  }

  // --- mandi: langsir tertutup, buih dan air ---
  const tiraiM = new T.Group(); { const b = new Bina(); for (let i = 0; i < 8; i++) b.k(.235, 1, .1, -.82 + i * .235, 0, (i % 2) * .05, i % 2 ? '#ffffff' : '#7cc7d6'); tiraiM.add(b.jadi(matWatak)); } tiraiM.visible = false; S.add(tiraiM);
  const matBuih = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .85 }), buih = Array.from({ length: 14 }, () => { const m = new T.Mesh(BOLA_K, matBuih); m.visible = false; S.add(m); return m; });
  function mulaMandi() { const q = PANCUR[tempat]; if (!q) return false; akt = { jenis: 'mandi', t: 0, q, x: pos.x, z: pos.z, k: '' }; mod = 'aktiviti'; pos.set(q.x, 0, q.z); hadap = 0; watak.visible = true; tiraiM.visible = true; tiraiM.position.set(q.x, .16, q.z + .82); tiraiM.scale.y = wKini.kepala === 'tudung' ? 2.4 : 1.56; return true; }   // bertudung: langsir penuh
  function gerakMandi(dt) { const a = akt, air = a.k === 'basah' || a.k === 'bilas'; watak.position.set(a.q.x, .16, a.q.z); watak.rotation.set(0, Math.sin(akt.t * 2) * .15, 0); watak.userData.gerak(dt, 0, false); buih.forEach((m, i) => { const u = (akt.t * (air ? 1.6 : .45) + i * .137) % 1, x = Math.sin(i * 7.3) * .75; m.visible = !!a.k && a.k !== 'gigi'; if (air) { m.position.set(a.q.x + x * .7, 2.6 - u * 2.2, a.q.z + .35 + (i % 3) * .2); m.scale.set(.035, .11, .035); } else { m.position.set(a.q.x + x, 1 + u * 1.7, a.q.z + .7 + (i % 3) * .12); m.scale.setScalar(.07 + (i % 4) * .035); } }); }
  function tamatMandi() { if (!akt || akt.jenis !== 'mandi') return; const a = akt; tiraiM.visible = false; buih.forEach(m => m.visible = false); tamatAktiviti(); pos.set(a.x, 0, a.z); lihat.set(a.x, 1.6, a.z); }
  // --- lalat atas kepala bila lama tak mandi ---
  const lalat = Array.from({ length: 5 }, () => { const b = new Bina(); b.g(BOLA_K, .07, .06, .1, 0, 0, 0, '#25272c'); b.g(BOLA_K, .05, .05, .05, 0, .01, .1, '#8a2f2a'); for (const a of [-1, 1]) b.g(BOLA_K, .1, .015, .06, a * .1, .05, -.02, '#dfeaf0'); const m = b.jadi(matWatak); m.scale.setScalar(1.75); m.visible = false; S.add(m); return m; }); let adaLalat = false;
  function gerakLalat() { const on = adaLalat && watak && watak.visible && (mod === 'main' || mod === 'aktiviti' && akt.jenis !== 'mandi'); lalat.forEach((m, i) => { m.visible = on; if (!on) return; const a = t * (2.6 + i * .5) + i * 1.7, r = .72 + Math.sin(t * 1.7 + i) * .16; m.position.set(watak.position.x + Math.cos(a) * r, watak.position.y + 2.7 + Math.sin(t * 3.1 + i * 2) * .22, watak.position.z + Math.sin(a) * r); m.rotation.set(0, -a, Math.sin(t * 40 + i) * .5); }); }
  // --- main buaian, gelongsor dan lompat bintang ---
  function gerakAktiviti(dt) {
    akt.t += dt; const w = watak; let y = 0, z = pos.z, rx = 0;
    if (akt.jenis === 'buaian') { const a = Math.sin(akt.t * 2.3) * .62 * Math.min(1, akt.t / 1.5), L = 2.78; ayun.rotation.x = a; y = 3.3 - L * Math.cos(a); z = 49 - L * Math.sin(a); rx = a; }
    if (akt.jenis === 'gelongsor') { const u = akt.t % 2.7, k = apit((u - .7) / 1.1, 0, 1), f = k * k; y = 1.75 - 1.66 * f; z = 50 + 3.1 * f; rx = -.22; }
    if (akt.jenis === 'bintang') { akt.k = Math.max(0, akt.k - dt / .55); y = Math.sin(akt.k * Math.PI) * .55; w.userData.pose(akt.k > .25 ? 'bintang' : 'berdiri'); }
    if (akt.jenis === 'mandi') return gerakMandi(dt);
    if (akt.jenis === 'badminton') { gerakBadm(dt); pos.x = w.position.x; pos.z = w.position.z; return; }
    if (akt.jenis === 'bola') { gerakBola(dt); pos.x = w.position.x; pos.z = w.position.z; return; }
    w.position.set(pos.x, y, z); w.rotation.set(rx, akt.jenis === 'pet' ? .5 : 0, 0); w.userData.gerak(dt * 1.8, 0, false);
  }
  // --- sepakan penalti: gol utara padang. jaga = pemain jadi penjaga gol ---
  let lawan = null; const GX = -41, GZ = -.35, KX = jaga => jaga ? .5 : 1.5;
  function mulaBola(w) { if (lawan) { bandar.remove(lawan); lawan.userData.buang(); } lawan = binaWatak({ ...w, emosi: 'biasa' }); lawan.scale.setScalar(.8); bandar.add(lawan); mod = 'aktiviti'; watak.visible = true; akt = { jenis: 'bola', t: 0 }; giliranBola(false); }
  function giliranBola(jaga) { Object.assign(akt, { jaga, t: 0, main: null, lihat: 0 }); const p = jaga ? watak : lawan, k = jaga ? lawan : watak; pos.set(GX, 0, jaga ? GZ : 6.4); p.position.set(GX, 0, GZ); p.rotation.set(0, 0, 0); p.userData.pose('berdiri'); k.position.set(GX - KX(jaga), 0, 6.4); k.rotation.set(0, Math.PI, 0); k.userData.pose(null); bolaG.position.set(GX, .31, 4.4); bolaG.rotation.set(0, 0, 0); lawan.userData.emosi('biasa'); }
  function gerakBola(dt) {
    const p = akt.jaga ? watak : lawan, k = akt.jaga ? lawan : watak, m = akt.main; if (!m) { p.position.x = GX + Math.sin(akt.t * 2.4) * .3; p.userData.gerak(dt, 0, false); k.rotation.y += (Math.PI - akt.lihat * .75 - k.rotation.y) * Math.min(1, dt * 8); k.userData.gerak(dt, 0, false); return; }
    m.t += dt; const lari = apit(m.t / .45, 0, 1), f = apit((m.t - .45) / .5, 0, 1), j = apit((m.t - .5) / .4, 0, 1), jj = 1 - (1 - j) ** 2;
    k.position.z = 6.4 - 1.4 * lari; k.position.x = GX - KX(akt.jaga) * (1 - .6 * lari); k.userData.gerak(dt, lari < 1 ? 1.2 : 0, false);
    if (j > 0 && !m.lompat) { m.lompat = true; p.userData.pose('bintang'); } p.position.set(m.px + (GX + m.jaga * 1.15 - m.px) * jj, Math.sin(j * Math.PI) * .35 + (m.jaga ? .12 * jj : 0), GZ); p.rotation.z = -m.jaga * .95 * jj; p.userData.gerak(dt, 0, false);
    const ax = GX + (m.hasil === 'selamat' ? m.jaga * 1.75 : m.arah * 1.9), ay = m.hasil === 'terlepas' ? 4.2 : m.hasil === 'selamat' ? 1.1 : m.arah ? 1 : 1.9, az = m.hasil === 'gol' ? -1.05 : m.hasil === 'selamat' ? .35 : -3.5;
    if (f < 1) bolaG.position.set(GX + (ax - GX) * f, .31 + (ay - .31) * f + Math.sin(f * Math.PI) * .35, 4.4 + (az - 4.4) * f); else { const q = m.t - .95; bolaG.position.y = Math.max(.31, ay - 6 * q * q); if (m.hasil === 'selamat') bolaG.position.z = az + Math.min(2.4, q * 3); if (m.hasil === 'terlepas') bolaG.position.z = az - Math.min(1.6, q * 4); }
    if (f > 0) bolaG.rotation.x -= dt * 12 * (f < 1 ? 1 : .2);
    if (m.t > 1.15 && !m.siap) { m.siap = true; const baik = akt.jaga ? m.hasil !== 'gol' : m.hasil === 'gol'; watak.userData.emosi(baik ? 'gembira' : 'sedih'); lawan.userData.emosi(baik ? 'sedih' : 'gembira'); m.habis(); }
  }
  // --- badminton: kedudukan dikira daripada rali (bandar-badminton.js), 3D hanya melukis ---
  const [BX, BZ] = PETA.badminton, LR = 1.8, ZP = 3.7; let raketS = null, raketL = null;
  const binaRaket = warna => { const b = new Bina(); b.g(PAIP, .045, .5, .045, 0, -.98, .02, '#33363c').g(PAIP, .028, .45, .028, 0, -1.4, .02, '#e9eef0'); b.g(new T.TorusGeometry(.33, .04, 6, 18).toNonIndexed(), 1, 1.2, 1, 0, -2, .02, warna); for (let i = -2; i <= 2; i++) { b.k(.014, .66, .014, i * .11, -2.33, .02, '#ffffff'); b.k(.56, .014, .014, 0, -2 + i * .13, .02, '#ffffff'); } return b.jadi(matWatak); };
  const bulu = new T.Group(); { const b = new Bina(); b.g(BOLA_K, .13, .13, .13, 0, 0, 0, '#ee5d4a'); b.g(new T.CylinderGeometry(.27, .1, .42, 10, 1, false).toNonIndexed(), 1, 1, 1, 0, .26, 0, '#ffffff'); b.g(PAIP, .16, .04, .16, 0, .14, 0, '#2f6fde'); bulu.add(b.jadi(matWatak)); bulu.visible = false; bandar.add(bulu); }
  const cincin = (r1, r2, warna, op) => { const m = new T.Mesh(new T.RingGeometry(r1, r2, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: warna, transparent: true, opacity: op, depthWrite: false })); m.visible = false; bandar.add(m); return m; }, cSasar = cincin(.62, .78, '#ffffff', .95), cMasa = cincin(.9, 1, '#ffc93c', 1);
  function mulaBadminton(w, r) {
    lawan = binaWatak({ ...w, emosi: 'biasa' }); lawan.scale.setScalar(.8); bandar.add(lawan); mod = 'aktiviti'; watak.visible = true; akt = { jenis: 'badminton', t: 0, r, hs: 9, hl: 9 }; raketS = binaRaket('#ee5d4a'); raketL = binaRaket('#4a8df0');
    watak.position.set(BX, 0, BZ + ZP); lawan.position.set(BX, 0, BZ - ZP); watak.rotation.set(0, Math.PI, 0); lawan.rotation.set(0, 0, 0); bulu.visible = true; pos.set(BX, 0, BZ + ZP);
  }
  function gerakBadm(dt) {
    const r = akt.r, q = r.u, A = akt; A.hs += dt; A.hl += dt;
    for (const [w, k, s, h] of [[watak, 'saya', 1, A.hs], [lawan, 'dia', -1, A.hl]]) { // tubuh berdiri sedikit ke kiri bulu supaya raket di kanan kena
      const tx = BX + r.di[k] * LR - s * 1.02, gx = tx - w.position.x, m = Math.sign(gx) * Math.min(Math.abs(gx), dt * 5.2), lari = Math.abs(gx) > .06; w.position.x += m; w.position.z = BZ + s * ZP; w.position.y = h < .3 && A.smash === k ? Math.sin(h / .3 * Math.PI) * .45 : 0;
      w.rotation.y += ((s > 0 ? Math.PI : 0) + (lari ? (s > 0 ? -1 : 1) * Math.sign(gx) * .55 : 0) - w.rotation.y) * Math.min(1, dt * 12); w.userData.gerak(dt, lari ? 1 : 0, false);
      const y = h < .1 ? h / .1 : 1 - apit((h - .16) / .25, 0, 1); w.userData.raket(k === 'saya' ? raketS : raketL, h < .16 ? -.3 - y * 1.1 : -.55 - y * .8, h < .16 ? -2.75 + y * 1.1 : -2.1 + (1 - y) * -.15); }
    let x, y, z, vy = 0, vz = 1; const tuju = q && q.dari === 'dia' && r.f === 'terbang';
    if (!q) { const s = r.servis === 'saya' ? 1 : -1; x = BX + s * .2; y = 1.5 + Math.sin(A.t * 3) * .08; z = BZ + s * (ZP - .7); vz = -s; }
    else { const s = q.dari === 'saya' ? 1 : -1, f = q.t / q.T, g = Math.min(1, f), Z0 = s * (ZP - .45), h1 = 2.15, sm = q.jenis === 'smash'; vz = -s;
      if (q.jenis === 'jaring') { const k = Math.min(1, f); x = BX + (q.x0 + (q.x1 - q.x0) * .45 * k) * LR; z = BZ + Z0 * (1 - k) + s * .22 * k; y = f < 1 ? 2.5 - 1.2 * k : Math.max(.15, 1.3 - 5 * (q.t - q.T + r.t * (r.f === 'jatuh' ? 1 : 0)) ** 2); vy = -1; }
      else { x = BX + (q.x0 + (q.x1 - q.x0) * g) * LR; z = BZ + Z0 * (1 - 2 * g); y = sm ? 2.75 + (1.65 - 2.75) * g : h1 + Math.sin(g * Math.PI) * 2.1; vy = sm ? -.5 : Math.cos(g * Math.PI) * 1.6;
        if (f > 1) { const lebih = q.t - q.T + (r.f === 'jatuh' ? r.t : 0); y = Math.max(.15, (sm ? 1.65 : h1) - 5.5 * lebih - 4 * lebih * lebih); z -= s * Math.min(1.1, lebih * 2.6); vy = -2; } } }
    bulu.position.set(x, y, z); bulu.rotation.set(y < .2 ? 1.3 : Math.atan2(-vz, -vy) , 0, 0);
    cSasar.visible = cMasa.visible = !!tuju; if (tuju) { const cx = BX + q.x1 * LR, sisa = (q.T - q.t) / q.T, boleh = Math.abs(q.t - q.T) <= A.had; cSasar.position.set(cx, .08, BZ + ZP); cMasa.position.set(cx, .09, BZ + ZP); cMasa.scale.setScalar(.7 + Math.max(0, sisa) * 1.7); cMasa.material.color.set(boleh ? '#38e07b' : '#ffc93c'); cSasar.material.color.set(boleh ? '#38e07b' : '#ffffff'); }
  }
  const hayunBadm = (k, smash) => { if (!akt || akt.jenis !== 'badminton') return; akt[k === 'saya' ? 'hs' : 'hl'] = 0; akt.smash = smash ? k : ''; };
  function tamatBadm() { for (const m of [raketS, raketL]) if (m) { m.removeFromParent(); m.geometry.dispose(); } raketS = raketL = null; bulu.visible = cSasar.visible = cMasa.visible = false; bandar.remove(lawan); lawan.userData.buang(); lawan = null; emosiKini = ''; watak.userData.raket(null, 0, 0); watak.rotation.set(0, Math.PI, 0); watak.position.y = 0; pos.set(BX, 0, BZ + 5.8); hadap = Math.PI; akt = null; mod = 'main'; lihat.set(pos.x, 1.6, pos.z); }
  function mulaAktiviti(jenis) { akt = { jenis, t: 0, k: 0 }; mod = 'aktiviti'; hadap = 0; if (jenis === 'buaian') pos.set(22.05, 0, 49); if (jenis === 'gelongsor') pos.set(17, 0, 51.5); watak.visible = true; watak.userData.pose(jenis === 'bintang' ? 'berdiri' : 'pandu'); }
  function tamatAktiviti() { if (akt.jenis === 'badminton') return tamatBadm(); ayun.rotation.x = 0; if (akt.jenis === 'bola') { bandar.remove(lawan); lawan.userData.buang(); lawan = null; bolaG.position.set(-39.8, .31, 7); emosiKini = ''; pos.set(-42, 0, 8); watak.userData.pose(null); watak.rotation.set(0, 0, 0); akt = null; mod = 'main'; lihat.set(pos.x, 1.6, pos.z); return; } watak.userData.pose(null); watak.rotation.set(0, 0, 0); if (!['bintang', 'pet', 'mandi'].includes(akt.jenis)) pos.set(20, 0, 54); akt = null; mod = 'main'; lihat.set(pos.x, 1.6, pos.z); }

  function update(dt, jalan = true) {
    t += dt;
    if (mod === 'aktiviti') gerakAktiviti(dt); else if (mod === 'main' && watak && pandu) gerakKereta(dt, jalan);
    else if (mod === 'main' && watak) {
      const cepat = lari && tempat === 'bandar' ? 1.6 : 1; let ix = jalan ? arah.x : 0, iy = jalan ? arah.y : 0; const m = Math.min(1, Math.hypot(ix, iy));
      const ikut = PANDANG[pandangan].ikut;
      if (ikut && m > .12) { // kamera ikut muka watak: kiri/kanan pusing, atas/bawah jalan
        hadap += ix * ikut * 2.6 * dt; pos.x += Math.sin(hadap) * iy * 6 * cepat * dt; pos.z += Math.cos(hadap) * iy * 6 * cepat * dt; laju += (Math.abs(iy) - laju) * Math.min(1, dt * 12);
      } else if (m > .12) { const vx = ix * Math.cos(yaw) - iy * Math.sin(yaw), vz = -ix * Math.sin(yaw) - iy * Math.cos(yaw), n = Math.hypot(vx, vz); pos.x += vx / n * 7 * cepat * m * dt; pos.z += vz / n * 7 * cepat * m * dt; const h = Math.atan2(vx, vz); hadap += Math.atan2(Math.sin(h - hadap), Math.cos(h - hadap)) * Math.min(1, dt * 12); laju += (m - laju) * Math.min(1, dt * 12); } else laju += (0 - laju) * Math.min(1, dt * 12);
      vy -= 22 * dt; pos.y += vy * dt; if (pos.y <= 0) { pos.y = 0; vy = 0; } langgar();
      watak.position.copy(pos); watak.rotation.y = hadap; watak.userData.diam(); watak.userData.gerak(dt, laju * (cepat > 1 ? 1.35 : 1), pos.y > .15);
    } else if (watak) { watak.position.copy(pos); watak.userData.gerak(dt, 0, false); if (mod === 'cipta') { watak.rotation.y = hadap + Math.sin(t * .8) * .35; if (t % 6 < 1.6) watak.userData.lambai(t); else watak.userData.diam(); } }
    if (watak) { bayang.visible = mod !== 'mula'; watak.visible = mod !== 'mula'; bayang.position.set(pos.x, .1, pos.z); bayang.scale.setScalar(1 - Math.min(.5, pos.y * .2)); }
    if (tempat === 'bandar') for (const p of orang) { p.o.visible = mod === 'mula' || Math.hypot(p.o.position.x - pos.x, p.o.position.z - pos.z) < (PANDANG[pandangan].id === 'atas' ? 40 : 28); const q = p.laluan[p.n], dx = q[0] - p.o.position.x, dz = q[1] - p.o.position.z, d = Math.hypot(dx, dz); if (d < .2) p.n = (p.n + 1) % p.laluan.length; else { p.o.position.x += dx / d * p.laju * dt; p.o.position.z += dz / d * p.laju * dt; p.o.rotation.y = Math.atan2(dx, dz); } p.o.userData.gerak(dt, .5, false); }
    else penjaga.forEach(p => { if (p.parent.visible) p.userData.gerak(dt, 0, false); });
    if (mod === 'solat' && watak) watak.rotation.y = Math.PI;
    const q = mod === 'main' ? titikSasaran() : null; penanda.visible = !!q; if (q) { penanda.position.set(q.x, 0, q.z); const dl = tempat !== 'bandar'; penanda.userData.a.scale.setScalar(dl ? .6 : 1); penanda.userData.a.position.y = (dl ? 2.9 : 3.6) + Math.sin(t * 4) * .25; penanda.userData.a.rotation.y = t * 2; penanda.userData.a.visible = Math.hypot(q.x - pos.x, q.z - pos.z) > 2.2; penanda.userData.c.position.y = .12; }
    if (awan) awan.position.x = Math.sin(t * .02) * 9; gerakPet(dt); if (hasutG) { if (hasutPergi) { hasutG.rotation.y = Math.PI; hasutG.position.z -= 2.4 * dt; } hasutG.userData.gerak(dt, hasutPergi ? .5 : 0, false); } gerakKeluarga(dt); gerakLalat(); gerakKerja(dt); gerakKawan(dt); if (seru.visible) seru.position.y = 2.75 + Math.sin(t * 4) * .1; if (sesat.visible) { sesat.rotation.y = Math.sin(t * .7) * .8; sesat.position.y = Math.max(0, Math.sin(t * 3)) * .12; }
    kamera(dt);
  }
  function kamera(dt) {
    const tegak = cam.aspect < 1, V = PANDANG[pandangan]; if (watak && mod === 'main') watak.visible = V.id !== 'mata' || tayang;
    if (mod === 'aktiviti') { const r = tegak ? 1.35 : 1; if (akt.jenis === 'buaian') { cam.position.set(pos.x + 1.6, 2.9, 49 + 7.4 * r); cam.lookAt(pos.x, 1.7, 49.4); } else if (akt.jenis === 'mandi') { cam.position.set(akt.q.x, 2.3, Math.min(9, akt.q.z + 4.4 * r)); cam.lookAt(akt.q.x, 1.35, akt.q.z); } else if (akt.jenis === 'pet') { const z = tempat === 'bandar' ? pos.z + 4.8 * r : Math.min(9, pos.z + 4.8 * r); cam.position.set(pos.x + .7, 2.2, z); cam.lookAt(pos.x + .7, 1, pos.z); } else if (akt.jenis === 'gelongsor') { cam.position.set(20.4, 3, 51 + 7 * r); cam.lookAt(17.2, 1.4, 51.2); } else if (akt.jenis === 'badminton') { cam.position.set(BX, tegak ? 6.6 : 5.6, BZ + (tegak ? 14.2 : 11.6)); cam.lookAt(BX, 1.2, BZ - .6); } else if (akt.jenis === 'bola') { if (akt.jaga) { cam.position.set(GX, tegak ? 5.6 : 4.6, tegak ? -10.4 : -8); cam.lookAt(GX, 1.1, 1.5); } else { cam.position.set(GX, tegak ? 6 : 5, tegak ? 13.6 : 12); cam.lookAt(GX, 1, 1.2); } } else { cam.position.set(pos.x, 2.4, pos.z + 6 * r); cam.lookAt(pos.x, 1.45, pos.z); } return; }
    if (mod === 'solat') { const y = pusingSolat, r = tegak ? 7.4 : 5.6, X = BILIK[tempat]; cam.position.set(apit(pos.x + Math.sin(y) * r, X - 6.7, X + 6.7 + (lebar[tempat] || 0)), 2.5, apit(pos.z + Math.cos(y) * r, -5, 7.5)); cam.lookAt(pos.x, 1.2, pos.z - .3); return; }
    if (mod === 'main' && tayang && !pandu) { const dl = tempat !== 'bandar', X = dl ? BILIK[tempat] : 0, r = (tegak ? 5.4 : 4.6) + (hasutG ? tegak ? 1.5 : .8 : 0), hx = hasutG ? (hasutG.position.x > pos.x ? .66 : -.66) : 0; watak.visible = true; cam.position.set(pos.x + hx, 2.1, dl ? Math.min(pos.z + r, 9) : pos.z + r); cam.lookAt(pos.x + hx, 1.45, pos.z); return; }
    if (mod === 'main' && V.ikut) {
      const dl = tempat !== 'bandar', X = dl ? BILIK[tempat] : 0, sx = Math.sin(hadap), sz = Math.cos(hadap);
      if (V.id === 'mata' && pandu) { cam.position.set(pos.x - sx * .4, 2.3, pos.z - sz * .4); cam.lookAt(pos.x + sx * 8, 1.5 - condong * 6, pos.z + sz * 8); return; }
      if (V.id === 'mata') { cam.position.set(pos.x + sx * .1, 1.98 + pos.y, pos.z + sz * .1); cam.lookAt(pos.x + sx * 6, 1.98 + pos.y + (-.9 - condong * 6), pos.z + sz * 6); return; }
      let r = dl ? 4.6 : (tegak ? 6.2 : 5.4) + (pandu ? 3 : 0); if (!dl) for (let s = 1; s <= r; s += .4) { const x = pos.x + sx * s, z = pos.z + sz * s; if (kolaid.bandar.some(k => k.h > 2 && x > k.x0 - .3 && x < k.x1 + .3 && z > k.z0 - .3 && z < k.z1 + .3)) { r = Math.max(3, s - .5); break; } }
      const x = pos.x + sx * r, z = pos.z + sz * r; cam.position.set(dl ? apit(x, X - 6.7, X + 6.7 + (lebar[tempat] || 0)) : x, (dl ? 2.5 : 3.4) + condong * 4, dl ? apit(z, -5, 7) : z); cam.lookAt(pos.x, 1.4 + pos.y * .5, pos.z); return;
    }
    if (mod === 'mula') { const a = t * .06; cam.position.set(Math.sin(a) * 34, 19, Math.cos(a) * 34 + 3); pandang.set(0, 1, 0); cam.lookAt(pandang); return; }
    if (mod === 'cipta') { const h = hadap; cam.position.set(pos.x + Math.sin(h) * 6.4, 2.4, pos.z + Math.cos(h) * 6.4); cam.lookAt(pos.x, 1.35, pos.z); return; }
    lihat.lerp(_v.set(pos.x, 1.6 + pos.y * .4, pos.z), Math.min(1, dt * 10));
    const d = tempat !== 'bandar', atas = V.id === 'atas', sudut = atas ? 1.4 : d ? .78 : apit((V.id === 'jauh' ? .62 : .5) + condong, .2, 1.2); let mahu = d ? (tegak ? 13 : 9.5) : (tegak ? 11.5 : 9.5); if (pandu) mahu += 3; if (V.id === 'jauh') mahu *= d ? 1.15 : 1.75; if (atas) mahu = d ? mahu * 1.15 : tegak ? 30 : 24; const y = d ? 0 : yaw;
    if (d) { const dx = lihat.x - BILIK[tempat], f = tegak ? .85 : .5; pandang.set(BILIK[tempat] + (lebar[tempat] && dx > 3.5 ? 3.5 * f + (dx - 3.5) * (tegak ? 1 : .96) : dx * f), 1, lihat.z * .5 - .8); } else pandang.copy(lihat);
    const ax = Math.sin(y) * Math.cos(sudut), ay = Math.sin(sudut), az = Math.cos(y) * Math.cos(sudut);
    if (!d && !atas) for (let s = 1; s <= mahu; s += .5) { const x = pandang.x + ax * s, yy = pandang.y + ay * s, z = pandang.z + az * s; if (kolaid.bandar.some(k => k.h >= 2 && yy < k.h + 1 && x > k.x0 - .5 && x < k.x1 + .5 && z > k.z0 - .5 && z < k.z1 + .5)) { mahu = Math.max(3.5, s - .5); break; } }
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
    render: () => R.render(S, cam), lompat() { if (!pandu && pos.y <= .01 && mod === 'main') { vy = 8; return true; } }, pusing(d, e = 0) { if (mod === 'solat') { pusingSolat += d; return; } const V = PANDANG[pandangan]; if (pandu) return; if (V.ikut) hadap += V.id === 'mata' ? d : -d; else if (tempat === 'bandar') yaw += d; condong = apit(condong + e, -.3, .6); },
    // --- solat: letak watak di sejadah, tukar ke telekung jika perempuan, jemaah masjid ikut sekali ---
    mulaSolat(j) { const [x, z] = TITIK_SOLAT[JEMAAH(tempat) ? tempat + j : tempat]; pos.set(BILIK[tempat] + x, 0, z); hadap = Math.PI; pusingSolat = 1.85; asal = wKini; if (j === 'P') setWatak({ ...wKini, ...TELEKUNG }); watak.visible = true; mod = 'solat'; this.poseSolat('berdiri'); },
    poseSolat(n) { poseKini = n || ''; watak.userData.pose(n); if (JEMAAH(tempat)) penjaga.forEach(p => { if (p.parent.visible) p.userData.pose(n); }); },
    tamatSolat() { this.poseSolat(null); setWatak(asal); mod = 'main'; lihat.set(pos.x, 1.6, pos.z); },
    emosi(e) { if (watak && e !== emosiKini) { emosiKini = e; watak.userData.emosi(e); } }, tayang(on) { if (on === tayang) return; tayang = on; if (on) { hadap = 0; yaw = 0; } },
    setKereta, naikKereta, turunKereta, get pandu() { return pandu; }, get laju() { return vK; }, setHadLaju(v) { hadLaju = v; }, ambilJarak() { const j = jarakPandu; jarakPandu = 0; return j; },
    setKeluarga, sanding(w) { setKeluarga({ pasangan: w, tempat: 'dewan' }); kel.sanding = true; kel.p.position.set(pos.x + 1.2, 0, pos.z); kel.p.rotation.y = 0; },
    mulaBadminton, hayunBadm, hadBadm(v) { if (akt) akt.had = v; }, emosiLawan(e) { if (lawan) lawan.userData.emosi(e); }, mulaBola, giliranBola, isyaratBola(a) { if (akt) akt.lihat = a; }, tendangBola(o, habis) { const p = akt.jaga ? watak : lawan; akt.main = { ...o, t: 0, px: p.position.x, habis }; },
    mulaAktiviti, tamatAktiviti, lompatBintang() { if (akt && akt.k < .3) { akt.k = 1; return true; } }, get lari() { return lari; }, setLari(v) { lari = v; },
    setInduk, urut(id, i) { const k = kawan.get(id), o = tua[i]; let x, z, h; if (k && k.d.t === tempat) ({ x, z, h } = k); else if (o.visible && o.parent === dalam[tempat]) { x = o.position.x; z = o.position.z; h = o.rotation.y; } else return false; pos.set(x - Math.sin(h) * .95, 0, z - Math.cos(h) * .95); hadap = h; poseKini = 'urut'; watak.userData.pose('urut'); return true; },
    tamatUrut() { if (poseKini !== 'urut') return; poseKini = ''; watak.userData.pose(null); },
    kataTua(i, teks) { if (tua[i].visible && tua[i].parent === dalam[tempat]) kataOrang({ o: tua[i] }, teks); }, orangDekat, kataOrang, setSampah, setKerja, setKawan, kataKawan, setSeru(v) { seru.visible = v; }, get keadaan() { const b = v => Math.round(v * 100) / 100; return { t: tempat, x: b(pos.x), z: b(pos.z), h: b(Math.atan2(Math.sin(hadap), Math.cos(hadap))), g: laju > .1 || Math.abs(vK) > .3 ? 1 : 0, po: poseKini, tl: mod === 'solat' && wKini.telekung ? 1 : 0 }; },
    mulaMandi, aksiMandi(k) { if (akt && akt.jenis === 'mandi') { akt.k = k; akt.t = 0; } }, tamatMandi, setLalat(v) { adaLalat = v; }, sejadahBertindan(q) { const p = TITIK_SOLAT[q]; if (!p) return null; const x = BILIK[q] + p[0], z = p[1] - .3; return kolaid[q].filter(k => k.x0 < x + .65 && k.x1 > x - .65 && k.z0 < z + 1.15 && k.z1 > z - 1.15).length; }, zonPos: id => zon[tempat].find(q => q.id === id && !q.mati), setTua, hasut, pergiHasut() { hasutPergi = 1; }, mulaPet, aksiPet, tamatPet() { if (akt && akt.jenis === 'pet') { const m = akt.m; m.rotation.set(0, 0, 0); tamatAktiviti(); } },
    setPet, setJumpa(ada, bakulAda) { sesat.visible = ada; zSesat.mati = !ada; bakul.visible = bakulAda; const q = zon.parents.find(x => x.id === 'hadiahPet'); q.mati = !bakulAda; },
    get pandangan() { return PANDANG[pandangan].nama; }, tukarPandangan() { pandangan = (pandangan + 1) % PANDANG.length; condong = 0; if (watak) watak.visible = true; if (PANDANG[pandangan].id === 'belakang') yaw = hadap + Math.PI; return PANDANG[pandangan].nama; }, get hadap() { return hadap; },
    setMod(m) { mod = m; if (m === 'cipta') hadap = 0; if (watak) watak.visible = true; }, setSasaran(s) { sasaran = s; }, get tempat() { return tempat; }, get pos() { return pos; }, info: () => R.info.render,
    teleport(x, z) { pos.set(x, 0, z); }
  };
}
