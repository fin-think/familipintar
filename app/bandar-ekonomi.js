/* bandar-ekonomi.js - peraturan duit & hidup untuk game app/bandar.html
 * Tiada DOM dan tiada Firebase di sini, supaya boleh diuji terus: node ujian/bandar-ekonomi.test.mjs
 * Semua nilai dalam token (nombor bulat). Tukar harga/gaji di bahagian TETAPAN sahaja.
 */

// ---------------- TETAPAN ----------------
export const MODAL = 5000;
export const JAM_MULA = 7, JAM_TAMAT = 22;
export const RUMAH = {
  bilik:   { nama: 'Bilik sewa',    sewa: 40, rehat: 12, bil: 70 },
  sewa:    { nama: 'Rumah sewa',    sewa: 75, rehat: 18, bil: 110 },
  kampung: { nama: 'Rumah kampung', harga: 6000,  rehat: 20, bil: 120, naik: 5 },
  teres:   { nama: 'Rumah teres',   harga: 15000, rehat: 24, bil: 170, naik: 12 }
};
export const BIAYA = { deposit: 0.20, untung: 0.10, hari: 60 };
export const MAKANAN = {
  nasi:   { nama: 'Nasi, ikan dan sayur', ikon: '🍛', harga: 15, kenyang: 42, sihat: 6 },
  lemak:  { nama: 'Nasi lemak',           ikon: '🍚', harga: 10, kenyang: 35, sihat: 1 },
  segera: { nama: 'Ayam goreng segera',   ikon: '🍗', harga: 20, kenyang: 42, sihat: -6 },
  buah:   { nama: 'Buah potong',          ikon: '🍉', harga: 8,  kenyang: 12, sihat: 5 },
  manis:  { nama: 'Air manis',            ikon: '🥤', harga: 6,  kenyang: 6,  sihat: -4 },
  kosong: { nama: 'Air kosong',           ikon: '💧', harga: 1,  kenyang: 3,  sihat: 2 }
};
export const MASAK = { harga: 6, kenyang: 36, sihat: 5, jam: 1 };
export const HAD_SIHAT_MAKAN = 12;            // makanan sihat menambah paling banyak 12 sihat sehari
export const PANGKAT = [
  { nama: 'Pembantu kedai', perlu: 0,  asas: 60,  betul: 10 },
  { nama: 'Juruwang',       perlu: 4,  asas: 75,  betul: 12 },
  { nama: 'Penyelia',       perlu: 10, asas: 90,  betul: 15 },
  { nama: 'Pengurus',       perlu: 18, asas: 110, betul: 18 }
];
export const SYIF = { jam: 4, soalan: 5, had: 2, lulus: 3 };
export const LABUR = {
  emas:  { nama: 'Emas',         risiko: 'Rendah',    mu: 0.0015, sigma: 0.010, nota: 'Naik turun perlahan.' },
  roti:  { nama: 'Kedai Roti',   risiko: 'Sederhana', mu: 0.003,  sigma: 0.030, nota: 'Untung bila kedai laku, rugi bila sepi.' },
  robot: { nama: 'Kilang Robot', risiko: 'Tinggi',    mu: 0.004,  sigma: 0.065, nota: 'Boleh naik banyak, boleh jatuh banyak.' }
};
export const KOS_PENGSAN = 250;

// ---------------- ASAS ----------------
const bulat = Math.round;
const apit = (x, a, b) => Math.max(a, Math.min(b, x));

export function baru(watak) {
  const labur = {};
  Object.keys(LABUR).forEach(k => { labur[k] = { harga: 100, unit: 0, kos: 0, sejarah: [100] }; });
  return {
    v: 1, watak, hari: 1, jam: JAM_MULA, tunai: MODAL, simpan: 0, kenyang: 80, sihat: 100,
    rumah: 'bilik', nilaiRumah: 0, baki: 0, ansuran: 0, tunggakan: 0,
    labur, syif: 0, lulus: 0, sihatMakan: 0, jiran: 0, pengsan: 0,
    log: [], minggu: mingguBaru(MODAL), siap: {}
  };
}
function mingguBaru(mula) { return { mula, masuk: {}, keluar: {}, untungBank: 0 }; }

export function nilaiLabur(s, k) {
  if (k) return Math.floor(s.labur[k].unit * s.labur[k].harga);
  return Object.keys(s.labur).reduce((j, x) => j + nilaiLabur(s, x), 0);
}
export function harta(s) { return s.tunai + s.simpan + nilaiLabur(s) + s.nilaiRumah; }
export function hutang(s) { return s.baki + s.tunggakan; }
export function nilaiBersih(s) { return harta(s) - hutang(s); }
export function milik(s) { return !!RUMAH[s.rumah].harga; }

function catat(s, jumlah, kat, nota) {
  const g = jumlah >= 0 ? s.minggu.masuk : s.minggu.keluar;
  g[kat] = (g[kat] || 0) + Math.abs(jumlah);
  s.log.unshift({ h: s.hari, a: jumlah, k: kat, n: nota });
  s.log.length = Math.min(s.log.length, 40);
}
export function terima(s, jumlah, kat, nota) { s.tunai += jumlah; catat(s, jumlah, kat, nota); }
export function belanja(s, jumlah, kat, nota) {
  if (s.tunai < jumlah) return false;
  s.tunai -= jumlah; catat(s, -jumlah, kat, nota); return true;
}
// Bayaran wajib: tunai dulu, kemudian simpanan, selebihnya jadi tunggakan (hutang tanpa caj)
function wajib(s, jumlah, kat, nota) {
  const t = Math.min(s.tunai, jumlah), p = Math.min(s.simpan, jumlah - t), kurang = jumlah - t - p;
  s.tunai -= t; s.simpan -= p; s.tunggakan += kurang;
  catat(s, -jumlah, kat, nota);
  return { nota, jumlah, simpan: p, kurang };
}

// ---------------- MASA, MAKAN ----------------
export function lalu(s, jam) {
  s.jam += jam;
  s.kenyang = apit(s.kenyang - 4.5 * jam, 0, 100);
  if (s.kenyang <= 0) s.sihat -= 4 * jam; else if (s.kenyang < 25) s.sihat -= jam;
  s.sihat = apit(s.sihat, 0, 100);
}
function kesanMakan(s, m) {
  s.kenyang = apit(s.kenyang + m.kenyang, 0, 100);
  let d = m.sihat;
  if (d > 0) { d = Math.min(d, HAD_SIHAT_MAKAN - s.sihatMakan); s.sihatMakan += d; }
  s.sihat = apit(s.sihat + d, 0, 100);
}
export function makan(s, k) {
  const m = MAKANAN[k];
  if (s.kenyang >= 97 && m.kenyang > 10) return 'Kamu masih kenyang. Simpan duit dulu.';
  if (!belanja(s, m.harga, 'Makan', m.nama)) return 'Tunai tak cukup.';
  kesanMakan(s, m); s.siap.makan = true; return '';
}
export function masak(s) {
  if (s.kenyang >= 97) return 'Kamu masih kenyang.';
  if (s.jam + MASAK.jam > JAM_TAMAT) return 'Dah lewat untuk masak.';
  if (!belanja(s, MASAK.harga, 'Makan', 'Masak di rumah')) return 'Tunai tak cukup.';
  lalu(s, MASAK.jam); kesanMakan(s, MASAK); s.siap.makan = true; return '';
}
export function bolehJiran(s) { return s.tunai < 10 && s.simpan < 10 && !s.jiran; }
export function makanJiran(s) { if (!bolehJiran(s)) return 'Jiran dah bantu hari ni.'; s.jiran = 1; kesanMakan(s, { kenyang: 40, sihat: 3 }); return ''; }

// ---------------- KERJA ----------------
export function pangkat(s) { let p = 0; PANGKAT.forEach((x, i) => { if (s.lulus >= x.perlu) p = i; }); return p; }
export function halangKerja(s) {
  if (s.syif >= SYIF.had) return 'Dah cukup 2 syif hari ni. Esok datang lagi.';
  if (s.jam + SYIF.jam > JAM_TAMAT) return 'Dah lewat. Syif perlu 4 jam.';
  if (s.kenyang < 15) return 'Perut kosong. Makan dulu sebelum kerja.';
  if (s.sihat < 20) return 'Badan tak sihat. Makan elok dan tidur dulu.';
  return '';
}
export function tamatSyif(s, betul) {
  const lama = pangkat(s), p = PANGKAT[lama], gaji = p.asas + p.betul * betul;
  terima(s, gaji, 'Gaji', 'Syif ' + p.nama.toLowerCase());
  lalu(s, SYIF.jam); s.kenyang = apit(s.kenyang - 6, 0, 100);
  s.syif++; if (betul >= SYIF.lulus) s.lulus++;
  s.siap.kerja = true;
  const kini = pangkat(s);
  return { gaji, naik: kini > lama ? PANGKAT[kini].nama : '' };
}
const BARANG = ['roti', 'susu', 'telur', 'beras', 'sabun', 'epal', 'biskut', 'pensel', 'buku', 'ikan'];
export function soalan(tahap, r = Math.random) {
  const n = (a, b) => a + Math.floor(r() * (b - a + 1));
  const i = n(0, BARANG.length - 1), b1 = BARANG[i], b2 = BARANG[(i + n(1, BARANG.length - 1)) % BARANG.length];
  let t, j, c;
  const baki = (min, maks, nota) => { const h = n(min, maks); t = `Pelanggan beli ${b1} ${h} token dan bayar ${nota} token. Berapa baki?`; j = nota - h; c = `${nota} − ${h} = ${j}`; };
  const jumlah = (min, maks) => { const x = n(min, maks), y = n(min, maks); t = `${cap(b1)} ${x} token dan ${b2} ${y} token. Berapa jumlah?`; j = x + y; c = `${x} + ${y} = ${j}`; };
  const darab = (q, h) => { t = `Satu ${b1} ${h} token. Pelanggan beli ${q}. Berapa jumlah?`; j = q * h; c = `${q} × ${h} = ${j}`; };
  const jenis = r();
  if (tahap <= 0) jenis < .55 ? jumlah(2, 15) : baki(3, 18, 20);
  else if (tahap === 1) jenis < .4 ? jumlah(12, 48) : jenis < .7 ? baki(11, 47, 50) : darab(n(2, 5), n(2, 9));
  else if (tahap === 2) jenis < .4 ? baki(23, 94, 100) : darab(n(3, 9), n(4, 12));
  else if (jenis < .6) { const d = [10, 20, 25, 50][n(0, 3)], h = n(2, 10) * 20; j = h - h * d / 100; t = `Harga asal ${b1} ${h} token, diskaun ${d}%. Berapa harga baru?`; c = `${d}% daripada ${h} ialah ${h * d / 100}. ${h} − ${h * d / 100} = ${j}`; }
  else { const q = n(2, 6), h = n(5, 15); t = `Beli ${q} ${b1}, satu ${h} token. Bayar 100 token. Berapa baki?`; j = 100 - q * h; c = `${q} × ${h} = ${q * h}. 100 − ${q * h} = ${j}`; }
  const pilih = new Set([j]);
  const beza = [1, 2, 10, 5, 3, 4];
  while (pilih.size < 3) { const p = j + beza[n(0, beza.length - 1)] * (r() < .5 ? -1 : 1); if (p >= 0) pilih.add(p); }
  const arr = [...pilih];
  for (let x = arr.length - 1; x > 0; x--) { const y = n(0, x);[arr[x], arr[y]] = [arr[y], arr[x]]; }
  return { teks: t, jawapan: j, cara: c, pilihan: arr };
}
const cap = x => x[0].toUpperCase() + x.slice(1);

// ---------------- BANK ----------------
export function simpanMasuk(s, a) { a = Math.min(a, s.tunai); if (a <= 0) return 'Tiada tunai untuk disimpan.'; s.tunai -= a; s.simpan += a; if (s.simpan >= 500) s.siap.simpan = true; return ''; }
export function simpanKeluar(s, a) { a = Math.min(a, s.simpan); if (a <= 0) return 'Tiada simpanan.'; s.simpan -= a; s.tunai += a; return ''; }
export function beliLabur(s, k, a) {
  a = Math.floor(a);
  if (a <= 0 || s.tunai < a) return 'Tunai tak cukup.';
  const L = s.labur[k]; s.tunai -= a; L.unit += a / L.harga; L.kos += a; return '';
}
export function jualLabur(s, k) {
  const L = s.labur[k], n = nilaiLabur(s, k);
  if (L.unit <= 0) return { ralat: 'Tiada pelaburan untuk dijual.' };
  const beza = n - L.kos; s.tunai += n; L.unit = 0; L.kos = 0;
  if (beza) { const g = beza > 0 ? s.minggu.masuk : s.minggu.keluar, kat = beza > 0 ? 'Untung labur' : 'Rugi labur'; g[kat] = (g[kat] || 0) + Math.abs(beza); s.log.unshift({ h: s.hari, a: beza, k: kat, n: 'Jual ' + LABUR[k].nama }); }
  return { dapat: n, beza };
}
export function bayarTunggakan(s) { const a = Math.min(s.tunai, s.tunggakan); s.tunai -= a; s.tunggakan -= a; return a; }

// ---------------- RUMAH ----------------
export function kiraBiaya(k) {
  const h = RUMAH[k].harga, deposit = bulat(h * BIAYA.deposit), pokok = h - deposit, untung = bulat(pokok * BIAYA.untung), jumlah = pokok + untung;
  return { harga: h, deposit, pokok, untung, jumlah, ansuran: Math.ceil(jumlah / BIAYA.hari), hari: BIAYA.hari };
}
export function sewa(s, k) {
  if (milik(s)) return 'Jual rumah kamu dulu.';
  if (s.rumah === k) return 'Kamu memang tinggal di sini.';
  s.rumah = k; return '';
}
export function beliRumah(s, k, cara) {
  if (milik(s)) return 'Kamu dah ada rumah. Jual dulu jika mahu tukar.';
  if (s.tunggakan > 0) return 'Jelaskan bil tertunggak dulu.';
  const b = kiraBiaya(k);
  if (cara === 'tunai') { if (s.tunai < b.harga) return 'Tunai tak cukup.'; s.tunai -= b.harga; }
  else {
    if (s.tunai < b.deposit) return 'Tunai tak cukup untuk deposit.';
    s.tunai -= b.deposit; s.baki = b.jumlah; s.ansuran = b.ansuran; s.minggu.untungBank += b.untung;
  }
  s.rumah = k; s.nilaiRumah = b.harga; s.siap.rumah = true; return '';
}
export function bayarBaki(s, a) { a = Math.min(a, s.tunai, s.baki); if (a <= 0) return 'Tunai tak cukup.'; s.tunai -= a; s.baki -= a; if (!s.baki) s.ansuran = 0; return ''; }
export function jualRumah(s) {
  if (!milik(s)) return 'Kamu tiada rumah untuk dijual.';
  const bersih = s.nilaiRumah - s.baki;
  if (bersih < 0) return 'Hutang rumah lebih besar daripada nilainya.';
  s.tunai += bersih; s.nilaiRumah = 0; s.baki = 0; s.ansuran = 0; s.rumah = 'bilik'; return '';
}

// ---------------- MALAM ----------------
function gauss(r) { return apit(Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r()), -2.5, 2.5); }
export function skorMinggu(s) {
  const beza = nilaiBersih(s) + s.minggu.untungBank - s.minggu.mula;
  const duit = bulat(apit(15 + beza / 40, 0, 50)), badan = bulat(s.sihat * .3), bil = s.tunggakan ? 0 : 20;
  return { beza, duit, badan, bil, jumlah: duit + badan + bil };
}
// diRumah=false: tertidur di luar, rehat separuh. Pulangkan laporan untuk dipaparkan.
export function tidur(s, diRumah = true, r = Math.random) {
  const R = RUMAH[s.rumah], L = { hari: s.hari, bayar: [], hibah: 0, pengsan: false, minggu: null, lewat: !diRumah };
  if (s.jam < JAM_TAMAT) lalu(s, JAM_TAMAT - s.jam);   // baki hari tetap berlalu: tidur awal tanpa makan tidak menjimatkan
  if (s.tunggakan && s.tunai) L.jelas = bayarTunggakan(s);
  if (R.sewa) L.bayar.push(wajib(s, R.sewa, 'Rumah', s.rumah === 'bilik' ? 'Sewa bilik' : 'Sewa rumah'));
  if (s.baki) { const a = Math.min(s.ansuran, s.baki); s.baki -= a; L.bayar.push(wajib(s, a, 'Rumah', 'Ansuran rumah')); if (!s.baki) { s.ansuran = 0; L.langsai = true; } }
  if (s.nilaiRumah) s.nilaiRumah += R.naik;
  const pengsan = s.sihat <= 0;
  if (pengsan) { L.pengsan = true; s.pengsan++; L.bayar.push(wajib(s, KOS_PENGSAN, 'Klinik', 'Rawatan klinik')); s.sihat = 45; s.kenyang = 60; }
  else {
    let q = R.rehat * (diRumah ? 1 : .5); if (s.kenyang <= 0) q = 0; else if (s.kenyang < 25) q *= .3;
    s.sihat = apit(s.sihat + q, 0, 100); s.kenyang = apit(s.kenyang - 15, 0, 100);
  }
  Object.keys(LABUR).forEach(k => {
    const x = s.labur[k], a = LABUR[k];
    x.harga = Math.max(15, +(x.harga * (1 + a.mu + a.sigma * gauss(r))).toFixed(2));
    x.sejarah.push(x.harga); if (x.sejarah.length > 14) x.sejarah.shift();
  });
  if (s.hari % 7 === 0) {
    L.bayar.push(wajib(s, R.bil + Math.floor(r() * 30), 'Bil', 'Bil air dan elektrik'));
    L.hibah = Math.floor(s.simpan * (.005 + r() * .01));
    if (L.hibah) { s.simpan += L.hibah; catat(s, L.hibah, 'Hibah', 'Hibah bank'); }
    const k = skorMinggu(s);
    L.minggu = { no: s.hari / 7, ...k, nilai: nilaiBersih(s), masuk: { ...s.minggu.masuk }, keluar: { ...s.minggu.keluar } };
    s.minggu = mingguBaru(nilaiBersih(s));
  }
  s.hari++; s.jam = JAM_MULA; s.syif = 0; s.sihatMakan = 0; s.jiran = 0; s.siap.tidur = true;
  return L;
}

// ---------------- MISI ----------------
export const MISI = [
  { id: 'makan',  teks: 'Beli makanan di Kedai Makan',       ke: ['makan', 'pesan'],  ok: s => s.siap.makan },
  { id: 'kerja',  teks: 'Kerja satu syif di Pasar Mini',     ke: ['kerja', 'syif'],   ok: s => s.siap.kerja },
  { id: 'simpan', teks: 'Simpan 500 token di Bank',          ke: ['bank', 'simpan'],  ok: s => s.siap.simpan },
  { id: 'tidur',  teks: 'Balik rumah dan tidur',             ke: ['rumah', 'tidur'],  ok: s => s.siap.tidur },
  { id: 'nilai',  teks: 'Capai nilai bersih 5,500 token',    ke: ['kerja', 'syif'],   ok: s => nilaiBersih(s) >= 5500 },
  { id: 'rumah',  teks: 'Beli rumah sendiri',                ke: ['bank', 'biaya'],   ok: s => s.siap.rumah },
  { id: 'langsai',teks: 'Habis bayar rumah, tiada hutang',   ke: ['bank', 'biaya'],   ok: s => s.siap.rumah && milik(s) && hutang(s) === 0 },
  { id: 'kaya',   teks: 'Capai nilai bersih 20,000 token',   ke: ['kerja', 'syif'],   ok: s => nilaiBersih(s) >= 20000 }
];
export function semakMisi(s) {   // tanda misi yang siap mengikut turutan; pulangkan misi yang baru siap
  s.misi = s.misi || 0; const baru = [];
  while (s.misi < MISI.length && MISI[s.misi].ok(s)) { baru.push(MISI[s.misi]); s.misi++; }
  return baru;
}
