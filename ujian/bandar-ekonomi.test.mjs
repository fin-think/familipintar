// node ujian/bandar-ekonomi.test.mjs
import assert from 'node:assert/strict';
import * as E from '../app/bandar-ekonomi.js';
let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// soalan setiap kerja: jawapan ada dalam 3 pilihan berbeza, nombor bulat, tidak negatif
for (const k in E.KERJA) for (let t = 0; t < 4; t++) for (let i = 0; i < 4000; i++) {
  const q = E.soalan(t, r, k);
  assert.equal(new Set(q.pilihan).size, 3); assert(q.pilihan.includes(q.jawapan)); assert(q.pilihan.every(x => x >= 0 && Number.isInteger(x)), q.teks + q.pilihan);
}
// nilai bersih hanya berubah melalui masuk/keluar
let s = E.baru({}); E.simpanMasuk(s, 1000); E.beliLabur(s, 'emas', 500); assert.equal(E.nilaiBersih(s), 5000);
E.jualLabur(s, 'emas'); E.simpanKeluar(s, 9999); assert.equal(s.tunai, 5000);
// pembiayaan rumah: deposit 10%, ansuran bulanan, habis dalam 360 bulan; bank tolak jika gaji tak cukup
const RB = E.kiraBiaya('teres'); assert.equal(RB.deposit, 35000); assert(RB.ansuran > 1450 && RB.ansuran < 1550, RB.ansuran); assert.equal(RB.jumlah, RB.ansuran * 360);
const pekerja = (gaji, tunai = 90000) => { const s = E.baru({}); s.fasa = 'kerja'; s.kerja = 'kerja'; s.gajiLayak = gaji - 1700; s.tunai = tunai; s.sihat = 100; return s; };
s = pekerja(1700); assert.match(E.beliRumah(s, 'teres', 'biaya'), /tidak luluskan/); s = pekerja(4200); assert.equal(E.beliRumah(s, 'teres', 'biaya'), ''); assert.equal(s.tunai, 55000); assert.equal(E.nilaiBersih(s), 90000); assert.equal(s.baki, 315000);
let h = 0; while (s.baki) { s.tunai = 1e6; s.sihat = 100; s.mkn = { sarapan: 1, tengah: 1, malam: 1 }; E.tidur(s, true, r); h++; } assert.equal(h, 60); assert.equal(s.ansuran, 0);   // 60 malam x 6 bulan
// kereta dengan ansuran; komitmen dikira sekali; jual tolak hutang
s = pekerja(3000); assert.equal(E.beliKereta(s, 'kecil', '#fff', 'biaya'), ''); assert.equal(s.tunai, 85500); assert(s.kereta.ansuran > 460 && s.kereta.ansuran < 500, s.kereta.ansuran); assert.equal(E.nilaiBersih(s), 85500); assert.match(E.beliRumah(s, 'teres', 'biaya'), /tidak luluskan/);
let KL = E.tidur(s, true, r); assert(KL.bayar.some(b => b.nota === 'Ansuran kereta' && b.jumlah === s.kereta.ansuran * 6)); assert(E.jualKereta(s) === '' && !s.kereta);
s = pekerja(2000); s.kerja = ''; assert.match(E.beliKereta(s, 'kecil', '#fff', 'biaya'), /slip gaji/);
// tabiat makan dikira untuk 6 bulan
s = pekerja(2000, 5000); s.rumah = 'ibubapa'; s.jam = 7; E.makan(s, 'segera'); s.mkn = { sarapan: 1, tengah: 1, malam: 1 }; KL = E.tidur(s, true, r); assert.equal(KL.bayar.find(b => b.kat === 'Makan' || b.nota === 'Makan dan minum').jumlah, 18 * 179);
assert.equal(E.cukai(20000), 0); assert.equal(E.cukai(36000), 110); assert.equal(E.cukai(108000), 7120);
s = pekerja(3000, 0); s.jam = 8; const GJ = E.tamatSyif(s, 5); assert.equal(GJ.kasar, 9000); assert.equal(GJ.potong, 990); assert.equal(s.tunai, 8010); assert.equal(s.kwsp, 2160);
// gaji: dua syif sempurna = gaji 6 bulan
s = pekerja(3000); assert.equal(E.gaji(s).asas + E.gaji(s).betul * 5, 9000); s.fasa = 'uni'; s.uni = { tahun: 3, sem: 6 }; assert.equal(E.gaji(s).penuh, 3000);
// waktu makan: terlepas ditolak sekali; makan menanda waktu; makanan ringan tidak dikira
s = E.baru({}); assert.deepEqual(E.lalu(s, 3.5), ['sarapan']); assert.deepEqual(E.lalu(s, 1), []); assert(s.sihat > 91.9 && s.sihat < 92.1);
s.jam = 12.5; E.makan(s, 'buah'); assert(!s.mkn.tengah); E.makan(s, 'nasi'); assert.equal(s.mkn.tengah, 1); assert.deepEqual(E.lalu(s, 4), []);
s = E.baru({}); s.jam = 9.5; E.masak(s); assert.equal(s.mkn.sarapan, 1); // masak bermula dalam waktu sarapan dikira
s = E.baru({}, 'ibubapa'); assert.equal(E.makanPercuma(s, 'parents'), ''); assert(E.makanPercuma(s, 'parents')); s.jam = 13; assert(E.makanPercuma(s, 'parents'));
s = E.baru({}); assert.equal(E.makanPercuma(s, 'parents'), ''); s.jam = 19.5; assert(E.makanPercuma(s, 'parents'), 'pelawat seminggu sekali'); assert(E.makanPercuma(s, 'hotel'));
// jam kerja
s = E.baru({}); assert(E.halangKerja(s)); E.mulaKerja(s, 'bank'); assert(E.halangKerja(s)); s.jam = 9; assert.equal(E.halangKerja(s), ''); s.jam = 14.1; assert(E.halangKerja(s));
// cuai: tiada nilai negatif, ada tunggakan
s = E.baru({}); s.tunai = 10; for (let i = 0; i < 14; i++) { E.lalu(s, 15); E.tidur(s, false, r); assert(s.tunai >= 0 && s.simpan >= 0 && s.sihat >= 0); } assert(s.tunggakan > 0 && s.pengsan > 0);
s = E.baru({}); for (let i = 0; i < 4; i++) E.tidur(s, true, r); assert(s.pengsan > 0 || s.sihat < 50);
// misi utama ikut turutan
s = E.baru({}, 'ibubapa'); assert.equal(E.semakMisi(s).length, 0); E.mulaKerja(s, 'kerja'); assert.equal(E.semakMisi(s)[0].id, 'kerja');
for (let i = 0; i < 3; i++) { s.tunai = 5000; E.simpanMasuk(s, 2000); assert.equal(E.semakMisi(s).length, i === 2 ? 1 : 0); E.tidur(s, true, r); s.sihat = 100; }
E.beliLabur(s, 'emas', 100); for (let i = 0; i < 3; i++) E.tidur(s, true, r); assert.equal(E.semakMisi(s)[0].id, 'labur');
for (const m of E.MISI) { assert(m.teks(s)); assert(m.ke(s)); }

console.log('LULUS');
// solat: sekali bagi setiap waktu, hadiah masjid lebih, bonus cukup 5, terlepas tiada hukuman
s = E.baru({}); s.jam = 13; assert(E.halangSolat(s)); s.jam = 13.3; assert.equal(E.halangSolat(s), ''); assert.equal(E.selesaiSolat(s, 'zohor', true).hadiah, 10); assert.equal(E.selesaiSolat(s, 'zohor', true), null); assert.equal(s.tunai, 5010);
E.tidur(s, true, r); assert.equal(s.jam, 6); let jum = 0; for (const [w, j] of [['subuh', 6.1], ['zohor', 13.5], ['asar', 17], ['maghrib', 19.5], ['isyak', 21]]) { s.jam = j; const x = E.selesaiSolat(s, w, false); jum += x.hadiah + x.penuh; } assert.equal(jum, 35);
s = E.baru({}); s.jam = 16.4; s.mkn = { sarapan: 1, tengah: 1 }; const sebelum = s.sihat; E.lalu(s, .2); assert.equal(s.solat.zohor, -1); assert.equal(s.sihat, sebelum);
console.log('LULUS solat');
// haiwan: had 3, markah harian, diabaikan dijaga kedai, boleh diambil semula
s = E.baru({}); assert.equal(E.ambilPet(s, 'kucing', '', 'jumpa'), ''); assert.equal(s.pet[0].nama, 'Boyen'); assert.equal(E.ambilPet(s, 'burung', 'A', 'beli'), ''); assert.equal(s.tunai, 4900); E.ambilPet(s, 'arnab', 'B', 'hadiah'); assert(E.ambilPet(s, 'hamster', 'C', 'beli')); assert.equal(s.stokPet, 9);
E.beriPet(s, 0); E.layanPet(s, 0, 'main'); E.layanPet(s, 0, 'bersih'); assert(E.layanPet(s, 0, 'main').ralat); let T = E.tidur(s, true, r); assert.equal(T.pet[0].duit, 12); assert.equal(T.pet[1].duit, 0);
for (let i = 0; i < 6; i++) { s.sihat = 100; E.tidur(s, true, r); } assert.equal(s.pet.length, 0); assert.equal(s.titip.length, 3); s.tunai = 500; assert.equal(E.ambilSemula(s, 1), ''); assert.equal(s.titip.length, 2); assert.equal(s.pet.length, 1);
s = E.baru({}); s.umur = 8; assert.equal(E.tahapSoalan(s, 0), -1); s.umur = 10; assert.equal(E.tahapSoalan(s, 0), 0); s.umur = 14; assert.equal(E.tahapSoalan(s, 0), 1); s.umur = 18; assert.equal(E.tahapSoalan(s, 3), 3);
console.log('LULUS haiwan');
// kereta tunai: susut 10% terus, minyak, servis, cukai ikut bulan
s = E.baru({}); assert(E.beliKereta(s, 'kecil', '#fff')); s = pekerja(3000); assert.equal(E.beliKereta(s, 'kecil', '#fff'), ''); assert.equal(s.tunai, 45000); assert.equal(E.nilaiBersih(s), 85500); assert(E.beliKereta(s, 'kecil', '#fff'));
assert.equal(E.kosMinyak(s, 100), 40); E.isiMinyak(s, 100); assert.equal(s.kereta.minyak, 100); E.gunaKereta(s, 1000); assert.equal(s.kereta.minyak, 50); E.gunaKereta(s, 5000); assert.equal(E.lajuKereta(s), 3); assert.equal(E.servisKereta(s), ''); assert.equal(s.kereta.keadaan, 100);
s.sihat = 100; T = E.tidur(s, true, r); assert.equal(T.susut, 2025); assert(T.bayar.some(b => b.nota.startsWith('Cukai') && b.jumlah === 600)); assert(!T.bayar.some(b => b.nota === 'Ansuran kereta'));
console.log('LULUS kereta');
