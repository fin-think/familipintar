/* bandar-ekonomi.js - peraturan duit & hidup untuk game app/bandar.html
 * Tiada DOM dan tiada Firebase di sini, supaya boleh diuji terus: node ujian/bandar-ekonomi.test.mjs
 * Semua nilai dalam token (nombor bulat). Tukar harga/gaji di bahagian TETAPAN sahaja.
 */

// ---------------- TETAPAN ----------------
export const MODAL = { ibubapa: 2000, bilik: 5000, hotel: 5000 };   // diberi sekali sahaja, ikut pilihan mula
export const JAM_MULA = 6, JAM_TAMAT = 22;
export const RUMAH = {
  ibubapa: { nama: 'Rumah mak ayah', sewa: 0, rehat: 16, bil: 0 },
  hotel:   { nama: 'Hotel',         sewa: 120, rehat: 20, bil: 0 },
  asrama:  { nama: 'Asrama uni', sewa: 0, rehat: 14, bil: 0 },
  bilik:   { nama: 'Bilik sewa',    sewa: 40, rehat: 12, bil: 70 },
  sewa:    { nama: 'Rumah sewa',    sewa: 75, rehat: 18, bil: 110 },
  kampung: { nama: 'Rumah kampung', harga: 6000,  rehat: 20, bil: 120, naik: 5 },
  teres:   { nama: 'Rumah teres',   harga: 15000, rehat: 24, bil: 170, naik: 12 }
};
export const BIAYA = { deposit: 0.20, untung: 0.10, hari: 60 };
export const MAKANAN = {
  nasi:   { nama: 'Nasi, ikan dan sayur', ikon: '🍛', harga: 15, kenyang: 35, sihat: 6 },
  lemak:  { nama: 'Nasi lemak',           ikon: '🍚', harga: 10, kenyang: 30, sihat: 1 },
  segera: { nama: 'Ayam goreng segera',   ikon: '🍗', harga: 20, kenyang: 35, sihat: -6 },
  buah:   { nama: 'Buah potong',          ikon: '🍉', harga: 8,  kenyang: 12, sihat: 5 },
  manis:  { nama: 'Air manis',            ikon: '🥤', harga: 6,  kenyang: 6,  sihat: -4 },
  kosong: { nama: 'Air kosong',           ikon: '💧', harga: 1,  kenyang: 3,  sihat: 2 }
};
export const MASAK = { harga: 6, kenyang: 32, sihat: 5, jam: 1 };
export const HAD_SIHAT_MAKAN = 12;            // makanan sihat menambah paling banyak 12 sihat sehari
// Kerja: kunci = bangunan tempat kerja. Syif hanya antara jam buka dan tutup.
export const KERJA = {
  kerja: { nama: 'Pasar Mini',  jawatan: 'Juruwang', asas: 60, betul: 10, buka: 8, tutup: 22, nota: 'Kira harga dan baki pelanggan.' },
  makan: { nama: 'Kedai Makan', jawatan: 'Pelayan',  asas: 50, betul: 12, buka: 8, tutup: 22, nota: 'Kira pesanan setiap meja.', bonus: 'Dapat makan percuma selepas syif' },
  bank:  { nama: 'Bank',        jawatan: 'Kerani',   asas: 75, betul: 13, buka: 9, tutup: 18, nota: 'Kira simpanan pelanggan. Soalan lebih susah.' }
};
export const PANGKAT = [
  { nama: 'Pelatih', perlu: 0, asas: 0, betul: 0 }, { nama: 'Pekerja', perlu: 4, asas: 12, betul: 2 },
  { nama: 'Penyelia', perlu: 10, asas: 28, betul: 5 }, { nama: 'Pengurus', perlu: 18, asas: 48, betul: 8 }
];
export const TEMUDUGA = { soalan: 3, lulus: 2 };
export const WAKTU = {   // terlepas satu waktu makan: sihat -8
  sarapan: { nama: 'Sarapan', pendek: 'Sarapan', dari: 6, hingga: 10 },
  tengah:  { nama: 'Makan tengah hari', pendek: 'Tgh hari', dari: 12, hingga: 15 },
  malam:   { nama: 'Makan malam', pendek: 'Malam', dari: 19, hingga: 22 }
};
// Waktu solat: anggaran untuk game sahaja, bukan waktu sebenar. Tiada hukuman jika terlepas.
export const SOLAT = {
  subuh:   { nama: 'Subuh',   rakaat: 2, dari: 6,     hingga: 7 },
  zohor:   { nama: 'Zohor',   rakaat: 4, dari: 13.25, hingga: 16.5 },
  asar:    { nama: 'Asar',    rakaat: 4, dari: 16.5,  hingga: 19.25 },
  maghrib: { nama: 'Maghrib', rakaat: 3, dari: 19.25, hingga: 20.5 },
  isyak:   { nama: 'Isyak',   rakaat: 4, dari: 20.5,  hingga: 22 }
};
export const HADIAH_SOLAT = { rumah: 5, masjid: 10, cukup5: 10 };   // token, sekali bagi setiap waktu
export const TERLEPAS = 8, CUKUP_MAKAN = 25;   // hidangan dengan kenyang 25 ke atas dikira satu waktu makan
export const SYIF = { jam: 4, soalan: 5, had: 2, lulus: 3 };
export const LABUR = {
  emas:  { nama: 'Emas',         risiko: 'Rendah',    mu: 0.0015, sigma: 0.010, nota: 'Naik turun perlahan.' },
  roti:  { nama: 'Kedai Roti',   risiko: 'Sederhana', mu: 0.003,  sigma: 0.030, nota: 'Untung bila kedai laku, rugi bila sepi.' },
  robot: { nama: 'Kilang Robot', risiko: 'Tinggi',    mu: 0.004,  sigma: 0.065, nota: 'Boleh naik banyak, boleh jatuh banyak.' }
};
export const KOS_PENGSAN = 250;
// Haiwan peliharaan. asal: hadiah (mak ayah), beli (Kedai Haiwan), jumpa (di padang). Tiada haiwan mati: jika diabaikan, Kedai Haiwan jaga.
export const PET = {
  kucing:  { nama: 'Kucing',  harga: 300, cadang: 'Boyen' }, arnab: { nama: 'Arnab', harga: 150, cadang: 'Gebu' },
  hamster: { nama: 'Hamster', harga: 80,  cadang: 'Koko' },  burung: { nama: 'Burung', harga: 100, cadang: 'Ciko' }
};
export const JAGA = { had: 3, pek: 12, hidangan: 5, mula: 3, sehari: 60, sekali: 45, hadiah: 4, ambilSemula: 50 };   // hadiah = token bagi setiap markah (3 markah sehari)
// Kereta: satu sahaja. minyak = token bagi 1%, guna = % minyak bagi 100 unit jalan, cukai = cukai jalan + insurans setiap 7 hari
export const KERETA = {
  kecil:    { nama: 'Kereta kecil',    harga: 3000,  laju: 12, minyak: .6,  guna: 5,  cukai: 30,  servis: 50 },
  keluarga: { nama: 'Kereta keluarga', harga: 7000,  laju: 14, minyak: 1,   guna: 7,  cukai: 60,  servis: 90 },
  sport:    { nama: 'Kereta sport',    harga: 14000, laju: 18, minyak: 1.6, guna: 11, cukai: 130, servis: 180 }
};
export const SUSUT = { beli: .10, minggu: .06 };   // nilai turun 10% sebaik dibeli, kemudian 6% setiap 7 hari
// Soalan kerja ikut umur: bawah 9 turun satu tahap, 13-15 naik satu tahap, 16-18 naik dua tahap
export const tahapSoalan = (s, p) => Math.min(3, p + ((s.umur || 12) >= 16 ? 2 : (s.umur || 12) >= 13 ? 1 : (s.umur || 12) < 9 ? -1 : 0));

// ---------------- ASAS ----------------
const bulat = Math.round;
const apit = (x, a, b) => Math.max(a, Math.min(b, x));

export function baru(watak, tinggal = 'bilik') {   // hari pertama bermula pukul 7 pagi, selepas Subuh
  const modal = MODAL[tinggal];
  const labur = {};
  Object.keys(LABUR).forEach(k => { labur[k] = { harga: 100, unit: 0, kos: 0, sejarah: [100] }; });
  return {
    v: 2, watak, hari: 1, jam: 7, tunai: modal, simpan: 0, kenyang: 80, sihat: 100,
    rumah: tinggal, nilaiRumah: 0, baki: 0, ansuran: 0, tunggakan: 0,
    labur, syif: 0, kerja: '', mohon: '', lulus: { kerja: 0, makan: 0, bank: 0 }, mkn: {}, solat: {}, hariSimpan: 0, simpanAkhir: 0, hariLabur: 0, lawat: 0, bakti: 0, baktiHari: 0, sihatMakan: 0, jiran: 0, pengsan: 0,
    log: [], minggu: mingguBaru(modal), siap: {}
  };
}
export const bekerja = s => !s.fasa || s.fasa === 'kerja' || s.fasa === 'ibubapa';   // fasa yang boleh kerja penuh, beli rumah dan kereta
export function mingguBaru(mula) { return { mula, masuk: {}, keluar: {}, untungBank: 0, solat: 0 }; }

export function nilaiLabur(s, k) {
  if (k) return Math.floor(s.labur[k].unit * s.labur[k].harga);
  return Object.keys(s.labur).reduce((j, x) => j + nilaiLabur(s, x), 0);
}
export const nilaiKereta = s => s.kereta ? s.kereta.nilai : 0;
export function harta(s) { return s.tunai + s.simpan + nilaiLabur(s) + s.nilaiRumah + nilaiKereta(s) + (s.tabungAnak || 0); }
export function hutang(s) { return s.baki + s.tunggakan + (s.hutangBelajar || 0) + (s.riba || 0); }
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
export function wajib(s, jumlah, kat, nota) {
  const t = Math.min(s.tunai, jumlah), p = Math.min(s.simpan, jumlah - t), kurang = jumlah - t - p;
  s.tunai -= t; s.simpan -= p; s.tunggakan += kurang;
  catat(s, -jumlah, kat, nota);
  return { nota, jumlah, simpan: p, kurang };
}

// ---------------- MASA, MAKAN ----------------
export function waktuKini(s) { return Object.keys(WAKTU).find(k => s.jam >= WAKTU[k].dari && s.jam < WAKTU[k].hingga) || ''; }
export function tandaMakan(s) { const w = waktuKini(s); if (w) s.mkn[w] = 1; return w; }
// Pulangkan senarai waktu makan yang baru terlepas
export function lalu(s, jam) {
  const dulu = s.jam, lepas = []; s.jam += jam;
  for (const k in WAKTU) if (dulu < WAKTU[k].hingga && s.jam >= WAKTU[k].hingga && !s.mkn[k]) { s.mkn[k] = -1; s.sihat -= TERLEPAS; lepas.push(k); }
  s.solat = s.solat || {}; for (const k in SOLAT) if (dulu < SOLAT[k].hingga && s.jam >= SOLAT[k].hingga && !s.solat[k]) s.solat[k] = -1;
  s.kenyang = apit(s.kenyang - 4.5 * jam, 0, 100);
  if (s.kenyang <= 0) s.sihat -= 4 * jam; else if (s.kenyang < 25) s.sihat -= jam;
  s.sihat = apit(s.sihat, 0, 100); return lepas;
}
function kesanMakan(s, m) {
  if (m.kenyang >= CUKUP_MAKAN) tandaMakan(s);
  s.kenyang = apit(s.kenyang + m.kenyang, 0, 100);
  let d = m.sihat;
  if (d > 0) { d = Math.min(d, HAD_SIHAT_MAKAN - s.sihatMakan); s.sihatMakan += d; }
  s.sihat = apit(s.sihat + d, 0, 100);
}
export function perluMakan(s) { const w = waktuKini(s); return !!w && !s.mkn[w]; }
export function makan(s, k) {
  const m = MAKANAN[k];
  if (s.kenyang >= 97 && m.kenyang > 10 && !perluMakan(s)) return 'Kamu masih kenyang. Simpan duit dulu.';
  if (!belanja(s, m.harga, 'Makan', m.nama)) return 'Tunai tak cukup.';
  kesanMakan(s, m); s.siap.makan = true; return '';
}
export function masak(s) {
  if (s.kenyang >= 97 && !perluMakan(s)) return 'Kamu masih kenyang.';
  if (s.jam + MASAK.jam > JAM_TAMAT) return 'Dah lewat untuk masak.';
  if (!belanja(s, MASAK.harga, 'Makan', 'Masak di rumah')) return 'Tunai tak cukup.';
  if (perluMakan(s)) tandaMakan(s); lalu(s, MASAK.jam); kesanMakan(s, MASAK); s.siap.makan = true; return '';
}
export function bolehJiran(s) { return s.tunai < 10 && s.simpan < 10 && !s.jiran; }
export function makanJiran(s) { if (!bolehJiran(s)) return 'Jiran dah bantu hari ni.'; s.jiran = 1; kesanMakan(s, { kenyang: 40, sihat: 3 }); return ''; }

// Makan percuma: di rumah mak ayah (sarapan dan malam; pelawat seminggu sekali) dan sarapan hotel
export function halangPercuma(s, di) {
  const w = waktuKini(s);
  if (di === 'hotel') { if (s.rumah !== 'hotel') return 'Sarapan percuma untuk tetamu hotel sahaja.'; if (w !== 'sarapan') return 'Sarapan hotel dari 6 hingga 10 pagi.'; }
  else { if (w !== 'sarapan' && w !== 'malam') return 'Mak masak untuk sarapan (6 hingga 10 pagi) dan makan malam (7 hingga 10 malam).'; if (s.rumah !== 'ibubapa' && s.lawat && s.hari - s.lawat < 7) return `Mak ayah jemput makan lagi pada hari ${s.lawat + 7}.`; }
  return s.mkn[w] ? 'Kamu dah makan untuk waktu ini.' : '';
}
export function makanPercuma(s, di) { const h = halangPercuma(s, di); if (h) return h; if (di !== 'hotel' && s.rumah !== 'ibubapa') s.lawat = s.hari; kesanMakan(s, { kenyang: 35, sihat: 6 }); s.siap.makan = true; return ''; }
export function bagiMakAyah(s, a) {   // sekali sehari menambah sedikit kesihatan (hati gembira)
  if (!belanja(s, a, 'Mak ayah', 'Bagi mak ayah')) return 'Tunai tak cukup.';
  s.bakti += a; if (s.baktiHari !== s.hari) { s.baktiHari = s.hari; s.sihat = apit(s.sihat + 3, 0, 100); } return '';
}

// ---------------- SENAMAN DAN TAMAN: percuma, setiap jenis sekali sehari tambah sihat ----------------
export const SENAMAN = {
  jalan:   { nama: 'Brisk walk', nota: 'Jalan pantas 150 meter keliling bandar.', jarak: 150, sihat: 6, kenyang: 3 },
  jog:     { nama: 'Jogging', nota: 'Lari 300 meter keliling bandar. Tekan Lari.', jarak: 300, sihat: 10, kenyang: 6 },
  bintang: { nama: 'Lompat bintang', nota: 'Lompat 10 kali di padang.', kali: 10, sihat: 6, kenyang: 3 }
};
export const TAMAN = { sihat: 5, jam: .25 };
export function halangSenam(s, j) { if ((s.senam || {})[j]) return `Dah buat ${SENAMAN[j].nama.toLowerCase()} hari ini. Esok sambung lagi.`; if (s.kenyang < 20) return 'Perut lapar. Makan dulu sebelum bersenam.'; if (s.sihat < 20) return 'Badan tak sihat. Rehat dulu.'; return ''; }
export function tamatSenam(s, j) { const S = SENAMAN[j]; (s.senam = s.senam || {})[j] = 1; s.sihat = apit(s.sihat + S.sihat, 0, 100); s.kenyang = apit(s.kenyang - S.kenyang, 0, 100); }
// Bola: hadiah duit poket daripada mak ayah, perlawanan pertama setiap hari sahaja
export function tamatBola(s, hasil, B) {
  const baru = !s.bola; s.bola = 1; if (hasil === 'menang') s.bolaMenang = (s.bolaMenang || 0) + 1; const hadiah = baru ? B.hadiah[hasil] : 0;
  if (baru) { terima(s, hadiah, 'Duit poket', 'Main bola'); s.sihat = apit(s.sihat + B.sihat, 0, 100); s.kenyang = apit(s.kenyang - B.kenyang, 0, 100); }
  return { hadiah, sihat: baru ? B.sihat : 0, lepas: lalu(s, B.jam) };
}
export function mainTaman(s) { const baru = !s.taman; s.taman = 1; if (baru) s.sihat = apit(s.sihat + TAMAN.sihat, 0, 100); return { baru, lepas: lalu(s, TAMAN.jam) }; }

// ---------------- SOLAT ----------------
export const waktuSolat = s => Object.keys(SOLAT).find(k => s.jam >= SOLAT[k].dari && s.jam < SOLAT[k].hingga) || '';
export const bilSolat = s => Object.values(s.solat || {}).filter(v => v === 1).length;
export function halangSolat(s) {
  const w = waktuSolat(s); if (w) return s.solat[w] === 1 ? `Kamu dah solat ${SOLAT[w].nama}.` : '';
  const k = Object.keys(SOLAT).find(x => SOLAT[x].dari > s.jam); return `Belum masuk waktu ${SOLAT[k || 'subuh'].nama}.`;
}
export function selesaiSolat(s, w, diMasjid) {
  if (!SOLAT[w] || s.solat[w] === 1) return null;
  s.solat[w] = 1; s.minggu.solat = (s.minggu.solat || 0) + 1;
  const hadiah = diMasjid ? HADIAH_SOLAT.masjid : HADIAH_SOLAT.rumah, penuh = bilSolat(s) === 5 ? HADIAH_SOLAT.cukup5 : 0;
  terima(s, hadiah + penuh, 'Hadiah', 'Hadiah mak ayah');
  return { hadiah, penuh, bil: bilSolat(s), lepas: lalu(s, .25) };
}
// Waktu solat yang akan habis sepenuhnya semasa syif
export const solatDalamSyif = s => Object.keys(SOLAT).find(k => SOLAT[k].hingga > s.jam && SOLAT[k].hingga <= s.jam + SYIF.jam && !s.solat[k]) || '';

// ---------------- KERETA ----------------
export function beliKereta(s, k, warna) {
  const K = KERETA[k]; if (s.kereta) return 'Kamu dah ada kereta. Jual dulu jika mahu tukar.'; if (s.tunai < K.harga) return 'Tunai tak cukup.';
  s.tunai -= K.harga; const susut = bulat(K.harga * SUSUT.beli); s.kereta = { jenis: k, warna, nilai: K.harga - susut, minyak: 50, keadaan: 100, hari: s.hari };
  s.minggu.keluar['Susut nilai'] = (s.minggu.keluar['Susut nilai'] || 0) + susut; s.log.unshift({ h: s.hari, a: -K.harga, k: 'Kereta', n: 'Beli ' + K.nama.toLowerCase() }); return '';
}
export function jualKereta(s) { if (!s.kereta) return 'Kamu tiada kereta.'; const n = s.kereta.nilai; s.tunai += n; s.log.unshift({ h: s.hari, a: n, k: 'Kereta', n: 'Jual kereta' }); s.kereta = null; return ''; }
export const kosMinyak = (s, p) => Math.ceil(Math.min(p, 100 - s.kereta.minyak) * KERETA[s.kereta.jenis].minyak);
export function isiMinyak(s, p) { const t = Math.min(p, 100 - s.kereta.minyak); if (t < 1) return 'Tangki dah penuh.'; if (!belanja(s, kosMinyak(s, p), 'Kereta', 'Minyak')) return 'Tunai tak cukup.'; s.kereta.minyak += t; return ''; }
export function servisKereta(s) { const K = KERETA[s.kereta.jenis]; if (s.kereta.keadaan > 95) return 'Kereta masih elok.'; if (!belanja(s, K.servis, 'Kereta', 'Servis kereta')) return 'Tunai tak cukup.'; s.kereta.keadaan = 100; return ''; }
export function gunaKereta(s, jarak) { const c = s.kereta, K = KERETA[c.jenis]; c.minyak = apit(c.minyak - jarak * K.guna / 100, 0, 100); c.keadaan = apit(c.keadaan - jarak / 60, 0, 100); }
export const lajuKereta = s => s.kereta.minyak <= 0 ? 3 : KERETA[s.kereta.jenis].laju * (s.kereta.keadaan < 20 ? .5 : 1);

// ---------------- HAIWAN ----------------
export function ambilPet(s, jenis, nama, asal) {
  s.pet = s.pet || []; const P = PET[jenis]; if (!P) return 'Haiwan tidak dijumpai.';
  if (s.pet.length >= JAGA.had) return `Kamu dah jaga ${JAGA.had} haiwan. Cukup dulu.`;
  if (asal === 'beli' && !belanja(s, P.harga, 'Haiwan', 'Beli ' + P.nama.toLowerCase())) return 'Tunai tak cukup.';
  s.pet.push({ jenis, nama: String(nama || P.cadang).slice(0, 12), asal, sejak: s.hari, kenyang: 70, kasih: 50, mkn: 0, main: 0, bersih: 0 });
  s.stokPet = (s.stokPet || 0) + JAGA.mula; if (asal !== 'beli') s[asal + 'Pet'] = 1; return '';
}
export function beliMakananPet(s) { if (!belanja(s, JAGA.pek, 'Haiwan', 'Makanan haiwan')) return 'Tunai tak cukup.'; s.stokPet = (s.stokPet || 0) + JAGA.hidangan; return ''; }
export function beriPet(s, i) {
  const p = s.pet[i]; if (p.kenyang >= 95) return `${p.nama} masih kenyang.`; if (!s.stokPet) return 'Makanan haiwan habis. Beli di Kedai Haiwan.';
  s.stokPet--; p.kenyang = apit(p.kenyang + JAGA.sekali, 0, 100); p.mkn++; p.kasih = apit(p.kasih + 3, 0, 100); return '';
}
export function layanPet(s, i, apa) {   // apa: main | bersih, sekali sehari, 15 minit
  const p = s.pet[i]; if (p[apa]) return { ralat: apa === 'main' ? 'Dah main hari ini.' : 'Dah bersih hari ini.' };
  p[apa] = 1; p.kasih = apit(p.kasih + (apa === 'main' ? 6 : 3), 0, 100); return { lepas: lalu(s, .25) };
}
export const markahPet = p => (p.mkn ? 1 : 0) + (p.main ? 1 : 0) + (p.bersih ? 1 : 0);
export function ambilSemula(s, i) {   // s.titip: haiwan yang sedang dijaga Kedai Haiwan
  const p = (s.titip || [])[i]; if (!p) return 'Haiwan tidak dijumpai.'; if (s.pet.length >= JAGA.had) return 'Kamu dah jaga cukup haiwan.';
  if (!belanja(s, JAGA.ambilSemula, 'Haiwan', 'Ambil semula ' + p.nama)) return 'Tunai tak cukup.';
  s.titip.splice(i, 1); s.pet.push({ ...p, kenyang: 70, kasih: 40, mkn: 0, main: 0, bersih: 0 }); return '';
}
function malamPet(s, L) {
  L.pet = []; L.titip = []; s.pet = (s.pet || []).filter(p => {
    const m = markahPet(p), d = m * JAGA.hadiah; if (d) terima(s, d, 'Hadiah', 'Jaga ' + p.nama);
    s.minggu.pet = (s.minggu.pet || 0) + m; L.pet.push({ nama: p.nama, markah: m, duit: d });
    if (!p.mkn) p.kasih -= 15; p.kenyang = apit(p.kenyang - JAGA.sehari, 0, 100); p.mkn = p.main = p.bersih = 0;
    if (p.kasih > 0) return true; (s.titip = s.titip || []).push(p); L.titip.push(p.nama); return false;
  });
}

// ---------------- KERJA ----------------
export function pangkat(s, k = s.kerja) { let p = 0; PANGKAT.forEach((x, i) => { if ((s.lulus[k] || 0) >= x.perlu) p = i; }); return p; }
export function gaji(s, k = s.kerja) { const p = PANGKAT[pangkat(s, k)], K = KERJA[k]; const f = K.kerjaya && s.layak === 'diploma' ? .85 : 1; return { asas: bulat((K.asas + p.asas) * f) + (K.kerjaya ? 0 : s.gajiLayak || 0), betul: K.betul + p.betul }; }
export const hadSyif = s => s.fasa === 'uni' ? 1 : SYIF.had;
export function halangMohon(s, k) {   // sekolah: tiada kerja; uni: sambilan; bank: perlu diploma atau ijazah
  if (s.fasa === 'sekolah') return 'Kamu masih sekolah. Fokus SPM dulu.'; if (k === 'bank' && s.fasa === 'uni') return 'Bank tiada kerja sambilan.'; if (k === 'bank' && bekerja(s) && s.fasa && !['diploma', 'ijazah'].includes(s.layak)) return 'Bank perlukan diploma atau ijazah.'; return '';
}
export function mulaKerja(s, k) { s.kerja = k; s.mohon = ''; s.siap.kerja = true; }
export function halangKerja(s) {
  const K = KERJA[s.kerja]; if (!K) return 'Kamu belum ada kerja.';
  if (s.jam < K.buka) return `Syif mula pukul ${K.buka} pagi.`;
  if (s.syif >= hadSyif(s)) return s.fasa === 'uni' ? 'Kerja sambilan satu syif sehari sahaja.' : 'Dah cukup 2 syif hari ni. Esok datang lagi.';
  if (s.jam + SYIF.jam > K.tutup) return `Dah lewat. Syif 4 jam mesti habis sebelum pukul ${K.tutup - 12} ${K.tutup >= 19 ? 'malam' : 'petang'}.`;
  if (s.kenyang < 15) return 'Perut kosong. Makan dulu sebelum kerja.';
  if (s.sihat < 20) return 'Badan tak sihat. Makan elok dan tidur dulu.';
  return '';
}
export function tamatSyif(s, betul) {
  const lama = pangkat(s), g = gaji(s), K = KERJA[s.kerja], jum = g.asas + g.betul * betul;
  terima(s, jum, 'Gaji', 'Syif ' + K.nama);
  const lepas = lalu(s, SYIF.jam); s.kenyang = apit(s.kenyang - 6, 0, 100);
  s.syif++; if (betul >= SYIF.lulus) s.lulus[s.kerja] = (s.lulus[s.kerja] || 0) + 1;
  let percuma = ''; if (K.bonus) { percuma = perluMakan(s) ? waktuKini(s) : ''; kesanMakan(s, { kenyang: 30, sihat: 2 }); }
  const kini = pangkat(s);
  return { gaji: jum, lepas, percuma, makan: !!K.bonus, naik: kini > lama ? PANGKAT[kini].nama : '' };
}
const BARANG = ['roti', 'susu', 'telur', 'beras', 'sabun', 'epal', 'biskut', 'pensel', 'buku', 'ikan'];
export function soalan(tahap, r = Math.random, kerja = 'kerja') {
  const n = (a, b) => a + Math.floor(r() * (b - a + 1));
  const i = n(0, BARANG.length - 1), b1 = BARANG[i], b2 = BARANG[(i + n(1, BARANG.length - 1)) % BARANG.length];
  let t, j, c;
  const baki = (min, maks, nota) => { const h = n(min, maks); t = `Pelanggan beli ${b1} ${h} token dan bayar ${nota} token. Berapa baki?`; j = nota - h; c = `${nota} − ${h} = ${j}`; };
  const jumlah = (min, maks) => { const x = n(min, maks), y = n(min, maks); t = `${cap(b1)} ${x} token dan ${b2} ${y} token. Berapa jumlah?`; j = x + y; c = `${x} + ${y} = ${j}`; };
  const darab = (q, h) => { t = `Satu ${b1} ${h} token. Pelanggan beli ${q}. Berapa jumlah?`; j = q * h; c = `${q} × ${h} = ${j}`; };
  const jenis = r();
  if (tahap < 0) jenis < .6 ? jumlah(2, 9) : baki(2, 9, 10);   // 7-8 tahun: tambah dan tolak kecil
  else if (kerja === 'makan') {
    const meja = n(1, 9), M = ['nasi lemak', 'mi goreng', 'roti canai', 'sup ayam'], A = ['teh', 'air kosong', 'jus oren', 'milo'], m = M[n(0, 3)], a = A[n(0, 3)];
    const T = [[1, 2, 3, 9, 1, 2, 1, 4], [2, 3, 4, 9, 1, 3, 2, 5], [2, 5, 6, 12, 2, 4, 2, 6], [3, 7, 7, 14, 3, 6, 3, 8]][Math.min(3, Math.max(0, tahap))];
    const q1 = n(T[0], T[1]), h1 = n(T[2], T[3]), q2 = n(T[4], T[5]), h2 = n(T[6], T[7]);
    j = q1 * h1 + q2 * h2; t = `Meja ${meja} pesan ${q1} ${m} (${h1} token satu) dan ${q2} ${a} (${h2} token satu). Berapa jumlah?`; c = `${q1} × ${h1} = ${q1 * h1}. ${q2} × ${h2} = ${q2 * h2}. Jumlah ${j}`;
  } else if (kerja === 'bank') {
    const k = [10, 50, 100, 200][Math.min(3, Math.max(0, tahap))];
    if (jenis < .35) { const x = n(5, 12) * k, y = n(1, 4) * k + (tahap ? n(1, 9) : 5); j = x - y; t = `Simpanan pelanggan ${x} token. Dia keluarkan ${y}. Berapa baki?`; c = `${x} − ${y} = ${j}`; }
    else if (jenis < .7) { const x = n(2, 6) * (tahap > 1 ? 15 : 10), h = n(3, 9); j = x * h; t = `Pelanggan simpan ${x} token sehari selama ${h} hari. Berapa jumlah?`; c = `${x} × ${h} = ${j}`; }
    else if (tahap < 1) { const x = n(3, 9) * 10, y = n(2, 9) * 5; j = x + y; t = `Pelanggan ada ${x} token dan simpan lagi ${y}. Berapa jumlah?`; c = `${x} + ${y} = ${j}`; }
    else { const p = [10, 20, 50][n(0, 2)], x = n(2, 9) * (tahap > 1 ? 100 : 20); j = x * p / 100; t = `Berapa ${p}% daripada ${x} token?`; c = `${x} × ${p} ÷ 100 = ${j}`; }
  }
  else if (tahap <= 0) jenis < .55 ? jumlah(2, 15) : baki(3, 18, 20);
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
export function simpanMasuk(s, a) { a = Math.min(a, s.tunai); if (a <= 0) return 'Tiada tunai untuk disimpan.'; s.tunai -= a; s.simpan += a; if (a >= 50 && s.simpanAkhir !== s.hari) { s.simpanAkhir = s.hari; s.hariSimpan++; } return ''; }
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
export const tempatTidur = s => s.rumah === 'ibubapa' ? 'parents' : s.rumah === 'hotel' ? 'hotel' : s.rumah === 'asrama' ? 'uni' : 'rumah';   // bangunan tempat pemain tidur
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
  const duit = bulat(apit(15 + beza / (s.fasa ? 14 : 40), 0, 50)), badan = bulat(s.sihat * .3), bil = s.tunggakan ? 0 : 20;
  return { beza, duit, badan, bil, jumlah: duit + badan + bil };
}
// diRumah=false: tertidur di luar, rehat separuh. Pulangkan laporan untuk dipaparkan.
export function tidur(s, diRumah = true, r = Math.random) {
  const R = RUMAH[s.rumah], L = { hari: s.hari, bayar: [], hibah: 0, pengsan: false, minggu: null, lewat: !diRumah };
  if (s.jam < JAM_TAMAT) lalu(s, JAM_TAMAT - s.jam);
  L.lepas = Object.keys(WAKTU).filter(k => s.mkn[k] === -1);
  if (nilaiLabur(s)) s.hariLabur++;
  L.solat = bilSolat(s); malamPet(s, L);   // baki hari tetap berlalu: tidur awal tanpa makan tidak menjimatkan
  if (s.tunggakan && s.tunai) L.jelas = bayarTunggakan(s);
  if (R.sewa && bekerja(s)) L.bayar.push(wajib(s, R.sewa, 'Rumah', { bilik: 'Sewa bilik', hotel: 'Bilik hotel' }[s.rumah] || 'Sewa rumah'));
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
  const hk = s.hari - (s.hariKerja || 1) + 1;   // minggu dikira dari hari pertama fasa pekerja
  const kala = s.fasa ? 2 : 7;   // laporan dan bil: setiap 2 malam dalam fasa kehidupan
  if (bekerja(s) && hk % kala === 0) {
    if (R.bil) L.bayar.push(wajib(s, R.bil + Math.floor(r() * 30), 'Bil', 'Bil air dan elektrik'));
    if (s.kereta) { L.bayar.push(wajib(s, KERETA[s.kereta.jenis].cukai, 'Kereta', 'Cukai jalan dan insurans')); L.susut = bulat(s.kereta.nilai * SUSUT.minggu); s.kereta.nilai -= L.susut; s.minggu.keluar['Susut nilai'] = (s.minggu.keluar['Susut nilai'] || 0) + L.susut; }
    L.hibah = Math.floor(s.simpan * (.005 + r() * .01));
    if (L.hibah) { s.simpan += L.hibah; catat(s, L.hibah, 'Hibah', 'Hibah bank'); }
    const k = skorMinggu(s);
    L.minggu = { no: hk / kala, ...k, nilai: nilaiBersih(s), solat: s.minggu.solat || 0, pet: s.minggu.pet || 0, masuk: { ...s.minggu.masuk }, keluar: { ...s.minggu.keluar } };
    s.minggu = mingguBaru(nilaiBersih(s));
  }
  s.hari++; s.jam = JAM_MULA; s.syif = 0; s.mkn = {}; s.solat = {}; s.senam = {}; s.taman = 0; s.bola = 0; s.sihatMakan = 0; s.jiran = 0; s.siap.tidur = true;
  return L;
}

// ---------------- MISI ----------------
// teks & ke boleh berubah ikut kemajuan. ke = [bangunan, zon di dalam]; ['papan'] = papan kerja di plaza
const pergiKerja = s => s.kerja ? [s.kerja, 'syif'] : ['papan'];
export const MISI = [
  { id: 'kerja',  nama: 'Dapat kerja', teks: s => s.mohon ? `Pergi temu duga di ${KERJA[s.mohon].nama}` : 'Cari kerja di Papan Kerja', ke: s => s.mohon ? [s.mohon, 'syif'] : ['papan'], ok: s => !!s.kerja },
  { id: 'simpan', nama: 'Menyimpan', teks: s => s.hariSimpan >= 3 ? 'Cukupkan simpanan 1,000 token' : s.simpanAkhir === s.hari ? `Esok simpan lagi (${s.hariSimpan}/3 hari)` : `Simpan 50 atau lebih di Bank (${s.hariSimpan}/3 hari)`, ke: s => s.hariSimpan < 3 && s.simpanAkhir === s.hari ? pergiKerja(s) : ['bank', 'simpan'], ok: s => s.hariSimpan >= 3 && s.simpan >= 1000 },
  { id: 'labur',  nama: 'Melabur', teks: s => nilaiLabur(s) ? `Pegang pelaburan 3 malam (${s.hariLabur}/3)` : 'Beli pelaburan pertama di Bank', ke: s => nilaiLabur(s) ? pergiKerja(s) : ['bank', 'labur'], ok: s => s.hariLabur >= 3 },
  { id: 'rumah',  nama: 'Beli rumah', teks: () => 'Beli rumah sendiri di Bank', ke: () => ['bank', 'biaya'], ok: s => s.siap.rumah },
  { id: 'langsai',nama: 'Bebas hutang', teks: s => s.baki ? `Habiskan hutang rumah (${s.baki.toLocaleString('en-US')} lagi)` : 'Miliki rumah tanpa hutang', ke: () => ['bank', 'biaya'], ok: s => s.siap.rumah && milik(s) && hutang(s) === 0 },
  { id: 'kaya',   nama: 'Harta 20,000', teks: () => 'Capai nilai bersih 20,000 token', ke: pergiKerja, ok: s => nilaiBersih(s) >= 20000 }
];
export function semakMisi(s, MISI_ = MISI) {   // tanda misi yang siap mengikut turutan; pulangkan misi yang baru siap
  s.misi = s.misi || 0; const baru = [];
  while (s.misi < MISI_.length && MISI_[s.misi].ok(s)) { baru.push(MISI_[s.misi]); s.misi++; }
  return baru;
}
