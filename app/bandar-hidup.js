/* bandar-hidup.js - Fasa 3 (kerjaya, zakat, peristiwa) dan Fasa 4 (kahwin, anak, generasi baru)
 * Fasa pekerja: 1 hari = 6 bulan. Fasa ibu bapa: 1 hari = 1 tahun, sampai anak berumur 17.
 */
import * as E from './bandar-ekonomi.js?v=11';
import * as F from './bandar-fasa.js?v=11';
const apit = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------------- KERJAYA (kunci kj_<kursus>) ----------------
const KJ = (jawatan, tempat, asas, betul, soal, nota, tutup = 18) => ({ kerjaya: true, jawatan, tempat, nama: { pejabat: 'Pejabat', klinik: 'Klinik', sekolah: 'Sekolah', bank: 'Bank', kereta: 'Bengkel Kedai Kereta', makan: 'Dapur Kedai Makan' }[tempat], asas, betul, soal, nota, buka: 8, tutup });
export const KERJAYA = {
  perubatan: KJ('Doktor', 'klinik', 185, 16, ['med', 'med', 'sn'], 'Rawat pesakit.', 22), undang: KJ('Peguam', 'pejabat', 160, 15, ['uu', 'uu', 'bm'], 'Bantu klien faham undang-undang.'),
  jurutera: KJ('Jurutera', 'pejabat', 160, 15, ['teknik', 'mt', 'sn'], 'Reka bentuk dan kira struktur.'), akaun: KJ('Akauntan', 'pejabat', 150, 14, ['wang', 'mt'], 'Semak akaun syarikat.'),
  guru: KJ('Cikgu', 'sekolah', 140, 14, ['bm', 'bi', 'sj'], 'Mengajar di sekolah.'), syariah: KJ('Penasihat syariah', 'bank', 145, 14, ['pi', 'wang', 'uu'], 'Pastikan produk bank patuh syariah.'),
  it: KJ('Pembangun perisian', 'pejabat', 155, 15, ['it', 'it', 'mt'], 'Bina aplikasi.'), niaga: KJ('Eksekutif pemasaran', 'pejabat', 135, 14, ['wang', 'wang', 'bi'], 'Jual produk syarikat.'),
  seni: KJ('Pereka grafik', 'pejabat', 130, 14, ['seni', 'seni', 'bi'], 'Reka poster dan logo.'), automotif: KJ('Mekanik', 'kereta', 125, 13, ['teknik', 'mt'], 'Baiki kereta pelanggan.', 20),
  elektrik: KJ('Juruelektrik', 'pejabat', 125, 13, ['teknik', 'sn'], 'Pasang dan baiki pendawaian.'), masakan: KJ('Cef', 'makan', 125, 13, ['masak', 'masak', 'wang'], 'Masak hidangan pelanggan.', 22), web: KJ('Juruteknik digital', 'pejabat', 125, 13, ['it', 'seni'], 'Urus laman web pelanggan.')
};
for (const k in KERJAYA) E.KERJA['kj_' + k] = KERJAYA[k];
export const kerjayaKu = s => E.bekerja(s) && s.uni && s.layak !== 'spm' ? 'kj_' + s.uni.kursus : '';
export const TEMUDUGA = { soalan: 4 };
export const perluBetul = s => F.pngk(s.uni) >= 3 ? 2 : 3;   // pointer 3.00 ke atas: lebih mudah diterima
// Kerja apa di bangunan ini? Kerja sekarang > yang dimohon > kerjaya sendiri > kerja asas
export function kerjaDi(s, tempat) {
  const di = k => k && (E.KERJA[k].tempat || k) === tempat; if (di(s.kerja)) return s.kerja; if (di(s.mohon)) return s.mohon; const k = kerjayaKu(s); if (di(k)) return k; return E.KERJA[tempat] ? tempat : '';
}

// ---------------- ZAKAT, SEDEKAH, KLINIK, PINJAMAN SEGERA ----------------
export const NISAB = 2000, KADAR_ZAKAT = .025;   // nisab game sahaja, bukan nisab sebenar
export const wangZakat = s => s.tunai + s.simpan + E.nilaiLabur(s, 'emas');
export function semakZakat(s) {   // dipanggil setiap tahun: cukup nisab dua laporan berturut (haul) = wajib
  const w = wangZakat(s) - (s.zakat || 0), cukup = w >= NISAB; if (cukup && s.nisab) s.zakat = (s.zakat || 0) + Math.round(w * KADAR_ZAKAT); s.nisab = cukup ? 1 : 0;
}
export function bayarZakat(s) { const a = s.zakat || 0; if (!a) return 'Tiada zakat perlu dibayar.'; if (!E.belanja(s, a, 'Zakat', 'Zakat simpanan')) return 'Tunai tak cukup. Keluarkan simpanan di bank dulu.'; s.zakat = 0; s.jumZakat = (s.jumZakat || 0) + a; return ''; }
export function sedekah(s, a) { if (!E.belanja(s, a, 'Sedekah', 'Sedekah')) return 'Tunai tak cukup.'; s.jumSedekah = (s.jumSedekah || 0) + a; return ''; }
export const RAWAT = 40;
export function rawat(s) { if (s.sihat >= 90) return 'Kamu sihat, tak perlu rawatan.'; const kos = s.takaful ? 0 : RAWAT; if (kos && !E.belanja(s, kos, 'Klinik', 'Rawatan klinik')) return 'Tunai tak cukup.'; s.sihat = apit(s.sihat + 45, 0, 100); return ''; }
export const SEGERA = { jumlah: 500, naik: .2 };
export function ambilSegera(s) { s.riba = (s.riba || 0) + SEGERA.jumlah; E.terima(s, SEGERA.jumlah, 'Pinjaman', 'Pinjaman segera (riba)'); }
export function bayarSegera(s, a) { a = Math.min(a, s.riba || 0, s.tunai); if (a <= 0) return 'Tunai tak cukup.'; s.tunai -= a; s.riba -= a; return ''; }

// ---------------- TAKAFUL, TABUNG ANAK ----------------
export const TAKAFUL = 35;   // caruman setiap malam
export function tabung(s, a) { if (s.tunai < a) return 'Tunai tak cukup.'; s.tunai -= a; s.tabungAnak = (s.tabungAnak || 0) + a; return ''; }

// ---------------- KAHWIN ----------------
export const KAHWIN = { hari: 4, soalan: 4, lulus: 2, majlis: { kecil: { nama: 'Majlis sederhana', kos: 600, nota: 'Akad nikah di masjid, jamuan keluarga.' }, dewan: { nama: 'Kenduri di dewan', kos: 1500, nota: 'Jemput saudara dan kawan.' }, besar: { nama: 'Majlis besar', kos: 4000, nota: 'Pelamin mewah dan 1,000 tetamu.' } } };
export function halangKahwin(s) {
  if (s.fasa === 'ibubapa' || s.kahwin) return 'Kamu dah berkahwin.'; if (s.fasa !== 'kerja') return 'Dewan ini untuk majlis perkahwinan. Kamu masih belajar.';
  if (!s.kerja) return 'Dapatkan kerja dulu supaya boleh menyara keluarga.'; if (s.hariFasa < KAHWIN.hari) return `Kumpul duit dan pengalaman dulu. Datang semula pada hari kerja ke-${KAHWIN.hari}.`; return '';
}
export function kahwin(s, m, pasangan) { const M = KAHWIN.majlis[m]; if (!E.belanja(s, M.kos, 'Kahwin', M.nama)) return 'Tunai tak cukup. Pilih majlis ikut kemampuan.'; s.kahwin = { majlis: m, ...pasangan }; return ''; }

// ---------------- ANAK ----------------
export const TAMAT_ANAK = 17;
export const kosAnak = u => u < 4 ? 60 : u < 7 ? 80 : u < 13 ? 100 : 130;
export const PASANGAN = 90;   // sumbangan pasangan setiap tahun
export function lahir(s, nama, jantina, watak) { s.anak = { nama: nama || 'Adik', jantina, watak, umur: 0, sayang: 60, ilmu: 10, main: 0, ajar: 0 }; s.fasa = 'ibubapa'; s.hariFasa = 1; s.misi = 0; }
export function mainAnak(s, taman) { const a = s.anak; if (a.main) return { ralat: 'Dah main bersama hari ini.' }; a.main = 1; a.sayang = apit(a.sayang + (taman ? 28 : 18), 0, 100); return { lepas: E.lalu(s, taman ? 1 : .5) }; }
export function ajarAnak(s, betul) { const a = s.anak; a.ajar = 1; a.ilmu = apit(a.ilmu + 2 + betul * 3, 0, 100); a.sayang = apit(a.sayang + 6, 0, 100); return E.lalu(s, 1); }

// ---------------- PERISTIWA RAWAK ----------------
const PERISTIWA = [
  { j: 150, n: 'Bonus raya', t: 'Majikan beri bonus raya. Simpan sebahagian dulu.', bila: s => !!s.kerja },
  { j: -60, n: 'Demam panas', t: 'Kamu demam dan perlu ke klinik.', takaful: true, bila: () => true },
  { j: -80, n: 'Telefon rosak', t: 'Telefon jatuh dan perlu dibaiki.', bila: () => true },
  { j: -130, n: 'Kereta rosak', t: 'Bateri dan tayar kereta perlu ditukar.', bila: s => !!s.kereta },
  { j: -150, n: 'Paip rumah bocor', t: 'Rumah sendiri, jadi kamu yang bayar pembaikan.', bila: s => E.milik(s) },
  { j: -350, n: 'Anak masuk hospital', t: 'Anak jatuh basikal dan dirawat. Alhamdulillah, dia dah sihat.', takaful: true, bila: s => s.anak && s.anak.umur >= 3 },
  { j: 100, n: 'Anugerah pekerja', t: 'Kerja kamu dipuji dan dapat ganjaran.', bila: s => !!s.kerja && s.sihat > 70 },
  { tanya: 'kawan', bila: s => !s.pinjamKawan && s.tunai >= 100 }, { tanya: 'segera', bila: s => !s.riba && s.tunai < 700 }
];
export function pinjamKawan(s) { if (!E.belanja(s, 100, 'Pinjam kawan', 'Pinjamkan kepada kawan')) return 'Tunai tak cukup.'; s.pinjamKawan = 100; return ''; }

// Dipanggil selepas F.lompat bila fasa kerja atau ibubapa. X ditambah: baris, bulan, peristiwa, lahir, tamatAnak
export function lompatHidup(s, X, L, r = Math.random) {
  const tambah = (nota, j, kat) => { if (j >= 0) E.terima(s, j, kat, nota); else E.wajib(s, -j, kat, nota); X.baris.push({ nota, jumlah: j }); };
  if (L.minggu) semakZakat(s);
  if (s.riba) { const naik = Math.ceil(s.riba * SEGERA.naik); s.riba += naik; X.baris.push({ nota: 'Hutang pinjaman segera naik', jumlah: -naik }); }
  if (s.takaful) tambah('Caruman takaful', -TAKAFUL, 'Takaful');
  if (s.pinjamKawan && r() < .7) { E.terima(s, s.pinjamKawan, 'Pinjam kawan', 'Kawan bayar balik'); X.baris.push({ nota: 'Kawan bayar balik', jumlah: s.pinjamKawan }); s.pinjamKawan = 0; }
  if (s.fasa === 'ibubapa') {
    X.bulan = 12; s.umurW += 1; const a = s.anak; if (s.kerja) tambah('Sumbangan pasangan', PASANGAN, 'Keluarga'); if (a.umur < 18) tambah(`Belanja ${a.nama}`, -kosAnak(a.umur), 'Anak');
    X.anak = { main: a.main, ajar: a.ajar }; a.sayang = apit(a.sayang - 14, 0, 100); if (a.umur >= 7) a.ilmu = apit(a.ilmu + 2, 0, 100); a.umur++; a.main = a.ajar = 0; if (a.umur === TAMAT_ANAK) X.tamatAnak = true;
    if (s.tabungAnak) { const h = Math.floor(s.tabungAnak * .03); if (h) { s.tabungAnak += h; X.baris.push({ nota: 'Hibah tabung anak', jumlah: h }); } }
  } else { X.bulan = s.kahwin ? 12 : 6; s.umurW += X.bulan / 12; if (s.kahwin) X.lahir = true; }
  if (!X.lahir && !X.tamatAnak && r() < .5) {
    const a = PERISTIWA.filter(p => p.bila(s)), p = a[Math.floor(r() * a.length)]; if (p.tanya) s.tanya = p.tanya; else { const lindung = p.takaful && s.takaful; X.peristiwa = { nama: p.n, teks: p.t, jumlah: lindung ? 0 : p.j, lindung: lindung ? -p.j : 0 }; if (!lindung) tambah(p.n, p.j, p.j > 0 ? 'Bonus' : 'Kecemasan'); else X.baris.push({ nota: p.n + ' (dilindungi takaful)', jumlah: 0 }); }
  }
  return X;
}
// Anak jadi pemain baru: tabung pendidikan jadi simpanan, ilmu dan kasih sayang beri permulaan lebih baik
export function generasiBaru(s) {
  const a = s.anak, b = F.mulaHidup({ ...a.watak, nama: a.nama }, s.umur); b.simpan = s.tabungAnak || 0; b.minggu.mula += b.simpan; b.generasi = (s.generasi || 1) + 1;
  const mula = Math.round(F.MULA.ilmu + a.ilmu * .2 + a.sayang * .05); for (const k in b.ilmu) b.ilmu[k] = mula; return b;
}

// ---------------- MISI ----------------
const kerjaKu = s => s.kerja ? [E.KERJA[s.kerja].tempat || s.kerja, 'syif'] : ['papan'];
const cari = E.MISI.reduce((o, m) => (o[m.id] = m, o), {});
const mKerja = { ...cari.kerja, teks: s => s.mohon ? `Pergi temu duga di ${E.KERJA[s.mohon].nama}` : 'Cari kerja di Papan Kerja', ke: s => s.mohon ? [E.KERJA[s.mohon].tempat || s.mohon, 'syif'] : ['papan'] };
const ikutKerja = m => ({ ...m, ke: s => { const k = m.ke(s); return k[1] === 'syif' ? kerjaKu(s) : k; }, teks: s => m.teks(s).replace(/hari\)/, 'kali)') });
F.MISI_FASA.kerja = [mKerja, ikutKerja(cari.simpan), ikutKerja(cari.labur),
  { id: 'kahwin', nama: 'Berkahwin', teks: s => s.kahwin ? 'Tidur di rumah, atau jalani harian seperti biasa' : s.hariFasa < KAHWIN.hari ? 'Kumpul duit untuk kahwin' : 'Pergi ke Dewan bila bersedia', ke: s => s.kahwin ? [E.tempatTidur(s), 'tidur'] : s.hariFasa < KAHWIN.hari ? kerjaKu(s) : ['dewan', 'kahwin'], ok: () => false }];
F.MISI_FASA.ibubapa = [
  { id: 'anak', nama: 'Masa bersama anak', teks: s => 'Main dan ajar anak di rumah', ke: s => [E.tempatTidur(s), 'anak'], ok: s => s.anak && s.anak.main && s.anak.ajar },
  { id: 'takaful', nama: 'Lindungi keluarga', teks: () => 'Ambil takaful di Bank', ke: () => ['bank', 'simpan'], ok: s => !!s.takaful },
  { id: 'tabung', nama: 'Tabung pendidikan', teks: s => `Tabung anak di Bank (${(s.tabungAnak || 0).toLocaleString('en-US')}/500)`, ke: () => ['bank', 'simpan'], ok: s => (s.tabungAnak || 0) >= 500 },
  cari.rumah, ikutKerja(cari.langsai),
  { id: 'besar', nama: 'Besarkan anak sampai 17 tahun', teks: s => s.anak.ajar && s.anak.main ? `${s.anak.nama} ${s.anak.umur} tahun. Kerja, solat, kemudian tidur` : `Luangkan masa dengan ${s.anak.nama} (${s.anak.umur} tahun)`, ke: s => s.anak.ajar && s.anak.main ? (s.syif < 2 && s.jam < 14 ? kerjaKu(s) : [E.tempatTidur(s), 'tidur']) : [E.tempatTidur(s), 'anak'], ok: () => false }
];
