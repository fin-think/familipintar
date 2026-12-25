/* bandar-fasa.js - fasa kehidupan: pelajar Form 5 -> uni -> pekerja -> ibu bapa (fasa 3 penuh & 4 akan datang)
 * Tidur = lompat masa: sekolah 1 hari = 3 bulan, uni 1 hari = 1 semester. Fasa pekerja dan ibu bapa: bandar-hidup.js.
 * Syarat dan kos di sini ringkas untuk game, bukan syarat kemasukan sebenar.
 */
import * as E from './bandar-ekonomi.js?v=27';
const apit = (x, a, b) => Math.max(a, Math.min(b, x));

export const MULA = { tunai: 500, umur: 17, ilmu: 30 };
export const FASA = { sekolah: { nama: 'Pelajar', hari: 4 }, uni: { nama: 'Student uni' }, kerja: { nama: 'Pekerja' }, ibubapa: { nama: 'Ibu bapa' } };
export const SUBJEK = { bm: 'Bahasa Melayu', bi: 'Bahasa Inggeris', mt: 'Matematik', sn: 'Sains', sj: 'Sejarah', pi: 'Pendidikan Islam' };
export const BELAJAR = { // soalan setiap sesi, had sehari, tempoh jam, mata bagi setiap jawapan betul
  kelas: { soalan: 5, had: 3, jam: 1.5, mata: 5 }, ulang: { soalan: 5, had: 2, jam: 1, mata: 4 }, tuisyen: { soalan: 5, had: 1, jam: 2, mata: 6.4, kos: 100 }, asas: 4
};
export const SEKOLAH = { mula: 7.5, tamat: 13.5, tuisyenMula: 14, tuisyenTamat: 18, spmTutup: 11, dutiSaku: 450, belanja: 300 };
export const GRED = [[90, 'A+'], [80, 'A'], [70, 'A−'], [65, 'B+'], [60, 'B'], [55, 'C+'], [50, 'C'], [45, 'D'], [40, 'E'], [0, 'G']];
export const gred = m => GRED.find(g => m >= g[0])[1];

export const LALUAN = {
  asasi:   { nama: 'Asasi atau Matrikulasi', kredit: 5, pra: 1,   kos: 600, tahap: 'ijazah', nota: '1 tahun, kemudian ijazah.' },
  ipg:     { nama: 'IPG, jadi cikgu',        kredit: 3, pra: 1,   kos: 0,  tahap: 'ijazah', nota: 'Laluan terus jadi cikgu. Yuran ditanggung dan dapat elaun.' },
  stpm:    { nama: 'STPM',                   kredit: 3, pra: 1.5, kos: 200, tahap: 'ijazah', nota: '1 tahun setengah, kos rendah, kemudian ijazah.' },
  diploma: { nama: 'Diploma',                kredit: 3, pra: 0,   kos: 0,  tahap: 'diploma', nota: '2 tahun setengah, terus belajar bidang pilihan.' },
  tvet:    { nama: 'TVET dan kemahiran',     kredit: 0, pra: 0,   kos: 0,  tahap: 'tvet', nota: '2 tahun, belajar sambil buat.' },
  kerja:   { nama: 'Terus bekerja',          kredit: 0, pra: 0,   kos: 0,  tahap: '', nota: 'Mula cari gaji pada umur 18.' }
};
export const TEMPOH = { ijazah: { sem: 6 }, diploma: { sem: 5, tahun: 2.5 }, tvet: { sem: 4, tahun: 2 }, master: { sem: 3, tahun: 1.5 }, phd: { sem: 4, tahun: 3 } };
// syarat = markah minimum SPM. soal = bank soalan kuliah
export const KURSUS = {
  perubatan: { nama: 'Perubatan',          tahun: 5, yuran: 2,   syarat: { sn: 80, mt: 80, bi: 70 }, soal: ['med', 'med', 'sn'], untuk: ['ijazah'] },
  undang:    { nama: 'Undang-undang',      tahun: 4, yuran: 1.3, syarat: { bm: 70, bi: 70 }, soal: ['uu', 'uu', 'bm'], untuk: ['ijazah'] },
  jurutera:  { nama: 'Kejuruteraan',       tahun: 4, yuran: 1.3, syarat: { mt: 70, sn: 60 }, soal: ['teknik', 'mt', 'sn'], untuk: ['ijazah', 'diploma'] },
  akaun:     { nama: 'Perakaunan',         tahun: 4, yuran: 1,   syarat: { mt: 70 }, soal: ['wang', 'mt'], untuk: ['ijazah', 'diploma'] },
  guru:      { nama: 'Pendidikan',         tahun: 4, yuran: 1,   syarat: { bm: 65, bi: 50 }, soal: ['bm', 'bi', 'sj'], untuk: ['ijazah'] },
  syariah:   { nama: 'Pengajian Islam',    tahun: 4, yuran: 1,   syarat: { pi: 65 }, soal: ['pi', 'pi', 'uu'], untuk: ['ijazah', 'diploma'] },
  it:        { nama: 'Sains Komputer',     tahun: 3, yuran: 1.1, syarat: { mt: 55 }, soal: ['it', 'it', 'mt'], untuk: ['ijazah', 'diploma'] },
  niaga:     { nama: 'Perniagaan',         tahun: 3, yuran: 1,   syarat: { mt: 50 }, soal: ['wang', 'wang', 'bi'], untuk: ['ijazah', 'diploma'] },
  seni:      { nama: 'Seni dan Reka Bentuk', tahun: 3, yuran: 1, syarat: { bm: 50 }, soal: ['seni', 'seni', 'bi'], untuk: ['ijazah', 'diploma'] },
  automotif: { nama: 'Automotif',          yuran: .7, syarat: {}, soal: ['teknik', 'mt'], untuk: ['tvet'] },
  elektrik:  { nama: 'Elektrik',           yuran: .7, syarat: {}, soal: ['teknik', 'sn'], untuk: ['tvet'] },
  masakan:   { nama: 'Kulinari',           yuran: .7, syarat: {}, soal: ['masak', 'masak', 'wang'], untuk: ['tvet'] },
  web:       { nama: 'Teknologi Digital',  yuran: .7, syarat: {}, soal: ['it', 'seni'], untuk: ['tvet'] }
};
// yuran, elaun dan tempat tinggal: sebulan
export const UNI = { awam: { nama: 'Universiti atau institut awam', yuran: 200, purata: { ijazah: 60, diploma: 50, tvet: 0 } }, swasta: { nama: 'Universiti atau institut swasta', yuran: 1500, purata: { ijazah: 0, diploma: 0, tvet: 0 } } };
export const BIAYA = {
  biasiswa:   { nama: 'Biasiswa', purata: 85, elaun: 900, nota: 'Yuran dibayar dan dapat elaun RM900 sebulan. Pointer mesti 3.00 ke atas.' },
  pembiayaan: { nama: 'Pembiayaan pendidikan', elaun: 750, nota: 'Yuran dibayar dan dapat duit belanja RM750 sebulan. Semua ini hutang yang perlu dibayar balik.' },
  sendiri:    { nama: 'Bayar sendiri', elaun: 700, nota: 'Mak ayah bantu RM700 sebulan. Tiada hutang, tapi kena jimat atau kerja sambilan.' }
};
// Institut Pendidikan Guru (PISMP lepasan SPM, ambilan 2026): kepujian BM, BI dan Sejarah, 5 cemerlang, ujian kelayakan, temu duga.
// Setahun persediaan + 4 tahun ijazah. Elaun RM530 sebulan (KPM, 2026). Semak semula setiap tahun.
export const IPG = { wajib: ['bm', 'bi', 'sj'], cemerlang: 5, elaun: 530, ujian: { soalan: 5, lulus: 3 }, temuduga: { soalan: 4, lulus: 3 }, praktikum: 5 };
export const bilA = s => Object.values(s.spm).filter(m => m >= 70).length;
export const layakIPG = s => IPG.wajib.every(k => s.spm[k] >= 50) && bilA(s) >= IPG.cemerlang;
export const mohonIPG = { laluan: 'ipg', kursus: 'guru', uni: 'awam', biaya: 'ipg', tinggal: 'asrama' };
export const diIPG = s => !!s.uni && s.uni.laluan === 'ipg';
export const praktikum = s => s.fasa === 'uni' && diIPG(s) && !s.uni.konvo && s.hariFasa >= IPG.praktikum;   // semester akhir: mengajar di sekolah
export const TINGGAL = { asrama: { nama: 'Asrama', kos: 120, rumah: 'asrama', nota: 'Sebelah uni, dekat surau.' }, bilik: { nama: 'Sewa bilik luar', kos: 400, rumah: 'bilik', nota: 'Ada dapur, boleh masak sendiri.' }, ibubapa: { nama: 'Rumah mak ayah', kos: 80, rumah: 'ibubapa', nota: 'Tambang bas sahaja. Makan pagi dan malam percuma.' } };
export const KULIAH = { soalan: 5, had: 2, jam: 2, mula: 8, tamat: 17, cukup: 15, periksaMula: 14, periksaTamat: 19, periksaSoalan: 5, periksaJam: 2 };
export const LULUS_PNGK = 2;
export const KONVO = 5000;   // pintu fasa pekerja: yuran konvokesyen, jubah dan urusan tamat belajar
export const PERSEDIAAN = 2000;   // baju kerja, resume, tambang temu duga
export const ansurBelajar = h => Math.max(150, Math.ceil(h / 180));   // hutang belajar dibayar sebulan, kira-kira 15 tahun

// ---------------- MULA ----------------
export function mulaHidup(watak, umur) {
  const s = E.baru(watak, 'ibubapa'); s.v = 4; s.tunai = MULA.tunai; s.minggu.mula = MULA.tunai; s.umur = umur;
  s.fasa = 'sekolah'; s.hariFasa = 1; s.umurW = MULA.umur; s.belajar = { kelas: 0, ulang: 0, tuisyen: 0 }; s.ilmu = {}; for (const k in SUBJEK) s.ilmu[k] = MULA.ilmu; return s;
}
// ---------------- MULA IKUT UMUR ----------------
// Umur sebenar daripada myNasab. Bawah 18: Form 5. 18-24: pilih uni. 25 ke atas: pilih kelayakan, terus kerja. Tanpa umur: Form 5
export const peringkatUmur = u => !u || u < 18 ? 'sekolah' : u < 25 ? 'uni' : 'kerja';
export function mulaIkutUmur(watak, umur) {
  const s = mulaHidup(watak, umur), p = peringkatUmur(umur); if (p === 'sekolah') return s;
  s.umurW = s.mulaU = umur; s.pilih = 1; s.hariFasa = FASA.sekolah.hari; s.hantarSPM = 1; s.spm = {}; for (const k in SUBJEK) s.spm[k] = 80;   // SPM dikira lulus, semua kursus terbuka
  if (p === 'kerja') { s.tunai = MODAL_DEWASA; s.minggu.mula = MODAL_DEWASA; } return s;
}
export const MODAL_DEWASA = 2000, LAYAK_MULA = ['spm', 'tvet', 'diploma', 'ijazah'];
export function mulaKerjaDewasa(s, tahap, kursus) {   // kelayakan sedia ada: tiada bayaran konvokesyen atau persediaan kerja
  if (!s.pilih || !LAYAK_MULA.includes(tahap) || (tahap !== 'spm' && !senaraiKursus(tahap).includes(kursus))) return 'Pilihan tidak sah.'; const T = TEMPOH[tahap];
  if (tahap !== 'spm') s.uni = { laluan: tahap === 'ijazah' ? 'asasi' : tahap, kursus, uni: 'awam', biaya: 'sendiri', tinggal: 'ibubapa', tahap, sem: T.sem, tahun: T.tahun || KURSUS[kursus].tahun, yuran: 0, kuliah: 0, titik: 0, periksa: null, png: Array(T.sem).fill(3.2), konvo: 1 };
  s.pilih = 0; s.umurW = s.mulaU; s.sedia = 1; mulaKerjaya(s, tahap); return '';
}
const badan = s => s.kenyang < 15 ? 'Perut kosong, susah nak fokus. Makan dulu.' : s.sihat < 15 ? 'Badan tak sihat. Rehat dulu.' : '';

// ---------------- SEKOLAH ----------------
export const hariSPM = s => s.fasa === 'sekolah' && s.hariFasa >= FASA.sekolah.hari;
export function halangKelas(s) {
  if (s.fasa !== 'sekolah') return 'Kamu dah habis sekolah.'; if (hariSPM(s)) return s.spm ? 'SPM dah selesai.' : 'Hari ini hari SPM, tiada kelas.';
  if (s.jam < SEKOLAH.mula) return 'Kelas mula pukul 7:30 pagi.'; if (s.belajar.kelas >= BELAJAR.kelas.had) return 'Kelas hari ini dah habis.';
  if (s.jam + BELAJAR.kelas.jam > SEKOLAH.tamat + .01) return 'Waktu sekolah dah tamat.'; return badan(s);
}
export function halangUlang(s) {
  if (s.fasa !== 'sekolah' && s.fasa !== 'uni') return 'Kamu dah habis belajar.'; if (s.belajar.ulang >= BELAJAR.ulang.had) return 'Dah cukup ulang kaji hari ini. Otak pun perlu rehat.';
  if (s.fasa === 'uni' && s.uni.konvo) return 'Pengajian dah tamat. Tinggal konvokesyen sahaja.'; if (s.fasa === 'uni' && s.uni.periksa !== null) return 'Peperiksaan semester ini dah selesai.'; if (s.spm && s.fasa === 'sekolah') return 'SPM dah selesai. Rehatlah.';
  if (s.jam + 1 > E.JAM_TAMAT) return 'Dah lewat malam.'; return badan(s);
}
export function halangTuisyen(s) {
  if (s.fasa !== 'sekolah') return 'Kelas tuisyen untuk pelajar SPM.'; if (hariSPM(s)) return 'Tiada tuisyen hari ini.'; if (s.belajar.tuisyen) return 'Dah pergi tuisyen hari ini.';
  if (s.jam < SEKOLAH.tuisyenMula || s.jam + 2 > SEKOLAH.tuisyenTamat) return 'Tuisyen dari pukul 2 hingga 6 petang. Datang sebelum pukul 4.'; if (s.tunai < BELAJAR.tuisyen.kos) return 'Tunai tak cukup.'; return badan(s);
}
export function tamatBelajar(s, jenis, subjek, betul) {
  const B = BELAJAR[jenis]; if (B.kos) E.belanja(s, B.kos, 'Belajar', 'Kelas tuisyen'); s.belajar[jenis]++;
  let naik = 0; if (s.fasa === 'sekolah') { const l = s.ilmu[subjek]; s.ilmu[subjek] = apit(l + Math.round(BELAJAR.asas + betul * B.mata), 0, 100); naik = s.ilmu[subjek] - l; } else s.uni.titik += betul;
  return { naik, lepas: E.lalu(s, B.jam) };
}
export function halangSPM(s) { if (!hariSPM(s)) return 'SPM belum tiba.'; if (s.spm) return 'Kamu dah ambil SPM.'; if (s.jam < SEKOLAH.mula) return 'Dewan peperiksaan buka pukul 7:30 pagi.'; if (s.jam > SEKOLAH.spmTutup) return 'Dewan dah tutup. Datang esok sebelum pukul 11 pagi.'; return badan(s); }
export const SPM_SOALAN = 3;
export function tamatSPM(s, betul) {   // betul = { bm: 0..3, ... }. 60% persediaan, 40% jawapan di dewan
  s.spm = {}; for (const k in SUBJEK) s.spm[k] = Math.round(s.ilmu[k] * .6 + (betul[k] || 0) / SPM_SOALAN * 40);
  return E.lalu(s, 4);
}
export const purata = s => Math.round(Object.values(s.spm).reduce((a, b) => a + b, 0) / Object.keys(SUBJEK).length);
export const kredit = s => Object.values(s.spm).filter(m => m >= 50).length;

// ---------------- PILIH HALA TUJU ----------------
export const bolehLaluan = (s, k) => kredit(s) >= LALUAN[k].kredit;
export function kurangKursus(s, k, tahap) {   // subjek yang belum cukup; diploma lebih longgar
  const K = KURSUS[k], a = []; for (const x in K.syarat) { const perlu = tahap === 'diploma' ? 50 : K.syarat[x]; if (s.spm[x] < perlu) a.push(`${SUBJEK[x]} ${gred(perlu)}`); } return a;
}
export const senaraiKursus = tahap => Object.keys(KURSUS).filter(k => KURSUS[k].untuk.includes(tahap));
export const bulanSem = (k, tahap) => { const T = TEMPOH[tahap]; return Math.round((T.tahun || KURSUS[k].tahun) * 12 / T.sem); };
export const yuranSem = (k, u, tahap) => Math.round(UNI[u].yuran * KURSUS[k].yuran * bulanSem(k, tahap) / 10) * 10;
export const boleSendiri = u => u === 'awam';   // yuran swasta terlalu tinggi untuk duit belanja mak ayah
export function masukUni(s, p) {   // p = { laluan, kursus, uni, biaya, tinggal }
  const L = LALUAN[p.laluan], T = TEMPOH[L.tahap], tahun = T.tahun || KURSUS[p.kursus].tahun;
  s.pilih = 0; s.umurW = (s.mulaU || 18) + L.pra; if (L.kos) E.wajib(s, L.kos, 'Belajar', L.nama);
  s.fasa = 'uni'; s.hariFasa = 1; s.misi = 0; s.rumah = TINGGAL[p.tinggal].rumah; s.belajar = { kelas: 0, ulang: 0, tuisyen: 0 };
  s.uni = { ...p, tahap: L.tahap, sem: T.sem, tahun, yuran: p.laluan === 'ipg' ? 0 : yuranSem(p.kursus, p.uni, L.tahap), kuliah: 0, titik: 0, periksa: null, png: [] };
  return mulaSem(s);
}
export function terusKerja(s) { s.pilih = 0; s.umurW = s.mulaU || 18; mulaKerjaya(s, 'spm'); }
// Awal semester: yuran, tempat tinggal dan bantuan. Pulangkan baris untuk dipaparkan
export function mulaSem(s) {
  const U = s.uni, B = BIAYA[U.biaya] || IPG, bln = E.bulan(s), elaun = B.elaun * bln, a = [], tambah = (n, j) => a.push({ nota: n, jumlah: j });
  U.kuliah = 0; U.titik = 0; U.periksa = null; s.belajar.ulang = 0;
  if (U.biaya === 'pembiayaan') { const j = U.yuran + elaun; s.hutangBelajar = (s.hutangBelajar || 0) + j; E.terima(s, j, 'Pembiayaan', 'Pembiayaan pendidikan'); tambah('Pembiayaan (hutang)', j); }
  else if (U.biaya === 'biasiswa') { E.terima(s, U.yuran + elaun, 'Biasiswa', 'Biasiswa'); tambah('Biasiswa', U.yuran + elaun); }
  else if (U.biaya === 'ipg') { E.terima(s, elaun, 'Elaun', 'Elaun IPG'); tambah('Elaun IPG', elaun); }
  else { E.terima(s, elaun, 'Hadiah', 'Bantuan mak ayah'); tambah('Bantuan mak ayah', elaun); }
  if (U.yuran) { E.wajib(s, U.yuran, 'Belajar', 'Yuran semester'); tambah('Yuran semester', -U.yuran); }
  const t = TINGGAL[U.tinggal]; E.wajib(s, t.kos * bln, U.tinggal === 'ibubapa' ? 'Pengangkutan' : 'Rumah', U.tinggal === 'ibubapa' ? 'Tambang bas' : t.nama); tambah(U.tinggal === 'ibubapa' ? 'Tambang bas' : t.nama, -t.kos * bln);
  return a;
}

// ---------------- UNI ----------------
export function halangKuliah(s) {
  if (s.fasa !== 'uni') return s.fasa === 'sekolah' ? 'Kamu masih di sekolah. Uni selepas SPM.' : 'Kamu dah tamat belajar.'; if (s.fasa === 'uni' && s.uni.konvo) return 'Pengajian dah tamat. Tinggal konvokesyen sahaja.'; if (s.uni.periksa !== null) return 'Semester ini dah selesai. Balik dan rehat.';
  if (s.jam < KULIAH.mula) return 'Kuliah mula pukul 8 pagi.'; if (s.uni.kuliah >= KULIAH.had) return 'Kuliah hari ini dah habis.'; if (s.jam + KULIAH.jam > KULIAH.tamat) return 'Kuliah hari ini dah tamat.'; return badan(s);
}
export function tamatKuliah(s, betul) { s.uni.kuliah++; s.uni.titik += betul; return E.lalu(s, KULIAH.jam); }
export function halangPeriksa(s) {
  if (s.fasa !== 'uni') return 'Dewan peperiksaan untuk student uni.'; if (s.fasa === 'uni' && s.uni.konvo) return 'Pengajian dah tamat. Tinggal konvokesyen sahaja.'; if (s.uni.periksa !== null) return 'Kamu dah ambil peperiksaan semester ini.';
  if (s.jam < KULIAH.periksaMula) return 'Peperiksaan mula pukul 2 petang.'; if (s.jam + KULIAH.periksaJam > KULIAH.periksaTamat) return 'Dewan peperiksaan dah tutup.'; return badan(s);
}
export function tamatPeriksa(s, betul) { s.uni.periksa = betul; return E.lalu(s, KULIAH.periksaJam); }
export const pointer = U => U.periksa === null ? 0 : +(1.3 + 2.7 * (.5 * Math.min(1, U.titik / KULIAH.cukup) + .5 * U.periksa / KULIAH.periksaSoalan)).toFixed(2);
export const pngk = U => U.png.length ? +(U.png.reduce((a, b) => a + b, 0) / U.png.length).toFixed(2) : 0;
export const kelasIjazah = p => p >= 3.67 ? 'Cemerlang' : p >= 3 ? 'Kepujian' : 'Lulus';
export function pilihSoal(s, r = Math.random) { const a = diIPG(s) ? ['didik', 'didik', ...KURSUS.guru.soal] : KURSUS[s.uni.kursus].soal; return r() < .2 ? 'wang' : a[Math.floor(r() * a.length)]; }   // 1 dalam 5 soalan tentang kewangan

// ---------------- KERJAYA ----------------
export const KELAYAKAN = { spm: { nama: 'SPM', gaji: 0 }, tvet: { nama: 'Sijil kemahiran', gaji: 200 }, diploma: { nama: 'Diploma', gaji: 300 }, ijazah: { nama: 'Ijazah', gaji: 500 }, master: { nama: 'Master', gaji: 700 }, phd: { nama: 'PhD', gaji: 900 } };
function mulaKerjaya(s, k) {
  s.fasa = 'kerja'; s.hariFasa = 1; s.hariKerja = s.hari; s.misi = 0; s.kerja = ''; s.mohon = ''; s.layak = k; s.hariSimpan = 0; s.simpanAkhir = 0; s.hariLabur = 0; s.siap = {};
  s.ansurBelajar = s.hutangBelajar ? ansurBelajar(s.hutangBelajar) : 0; if (!E.milik(s)) s.rumah = 'ibubapa'; s.gajiLayak = KELAYAKAN[k].gaji + (s.uni && pngk(s.uni) >= 3.5 ? 100 : 0); s.minggu = E.mingguBaru(E.nilaiBersih(s));
}

// ---------------- SAMBUNG BELAJAR: MASTER DAN PhD ----------------
// lipat = gaji kerjaya berbanding ijazah (anggaran untuk game). Syarat dan yuran diringkaskan
export const PASCA = {
  master: { nama: 'Master', penuh: 'Ijazah Sarjana', dari: 'ijazah', pointer: 3, lipat: 1.2, soalan: 5, lulus: 3, tempoh: '1 tahun setengah' },
  phd:    { nama: 'PhD', penuh: 'Doktor Falsafah', dari: 'master', pointer: 3, lipat: 1.4, soalan: 6, lulus: 4, tempoh: '3 tahun' }
};
export const KONVO_PASCA = 1000, YURAN_PASCA = 1.5, PURATA_BIASISWA = 3.67;
export const pascaSeterusnya = s => Object.keys(PASCA).find(k => PASCA[k].dari === s.layak) || '';
export function halangPasca(s, k = pascaSeterusnya(s)) {
  if (!k) return s.layak === 'phd' ? 'Kamu dah ada PhD, kelulusan paling tinggi.' : 'Master memerlukan ijazah dulu.'; if (s.fasa !== 'kerja') return s.fasa === 'ibubapa' ? 'Sekarang masa untuk keluarga.' : 'Habiskan pengajian sekarang dulu.';
  if (pngk(s.uni) < PASCA[k].pointer) return `Perlu PNGK ${PASCA[k].pointer.toFixed(2)}. Kamu ${pngk(s.uni).toFixed(2)}.`; if (s.kahwin) return 'Kamu dah berkahwin. Fokus pada keluarga dulu.';
  if (s.baki || (s.kereta && s.kereta.baki)) return 'Kamu masih bayar ansuran rumah atau kereta. Tanpa gaji penuh, susah nak bayar.'; if (s.riba || s.tunggakan) return 'Jelaskan hutang tertunggak dulu.'; if (s.ujiPasca === s.hari) return 'Dah cuba ujian hari ini. Datang lagi esok.'; return '';
}
export function mulaPasca(s, k, biaya, tinggal) {
  const T = TEMPOH[k], kursus = s.uni.kursus; (s.uniLama = s.uniLama || []).push({ tahap: s.uni.tahap, pngk: pngk(s.uni) }); const lama = s.kerja; s.fasa = 'uni'; s.hariFasa = 1; s.misi = 0; s.kerja = ''; s.mohon = ''; s.rumah = TINGGAL[tinggal].rumah; s.belajar = { kelas: 0, ulang: 0, tuisyen: 0 };
  s.uni = { laluan: 'pasca', kursus, uni: 'awam', biaya, tinggal, tahap: k, sem: T.sem, tahun: T.tahun, yuran: Math.round(yuranSem(kursus, 'awam', k) * YURAN_PASCA / 10) * 10, kuliah: 0, titik: 0, periksa: null, png: [], kerjaLama: lama }; return mulaSem(s);
}
export const kosKonvo = s => s.uni && s.uni.laluan === 'pasca' ? KONVO_PASCA : KONVO;

// Konvokesyen: dibayar sebelum masuk alam pekerjaan. Pulangkan teks ralat atau ''
export const duitKonvo = s => s.tunai + s.simpan;
export function bayarKonvo(s) { if (s.fasa !== 'uni' || !s.uni.konvo) return 'Belum tiba masa konvokesyen.'; const kos = kosKonvo(s), lama = s.uni.kerjaLama; if (duitKonvo(s) < kos) return `Perlu RM${(kos - duitKonvo(s)).toLocaleString('en-US')} lagi.`; E.wajib(s, kos, 'Belajar', 'Konvokesyen'); mulaKerjaya(s, s.uni.tahap); if (diIPG(s)) { s.sedia = 1; E.mulaKerja(s, 'kj_guru'); } if (lama) E.mulaKerja(s, lama); return ''; }   // IPG: terus ditempatkan di sekolah
export function buatPersediaan(s) { if (s.sedia) return 'Persediaan dah siap.'; if (!E.belanja(s, PERSEDIAAN, 'Kerja', 'Persediaan kerja')) return 'Tunai tak cukup. Kerja di Pasar Mini atau Kedai Makan dulu.'; s.sedia = 1; return ''; }

// Bantuan parents (kredit FP) yang dah diluluskan: sekali bagi setiap pintu dalam satu kehidupan
export const BAYAR_PARENTS = 200;   // sebulan, tanpa faedah
export const bolehBantu = s => (s.fasa === 'uni' || s.fasa === 'kerja');   // ibu bapa: tiada bantuan lagi
export function terimaBantuan(s, d) {   // d = dokumen mle_bantuan. Pulangkan senarai bantuan yang baru masuk
  const baru = []; if (!d || !s.idHidup || d.hidup !== s.idHidup) return baru; s.bantu = s.bantu || {};
  for (const [k, m] of Object.entries(d.minta || {})) if (m.status === 'lulus' && m.rm > 0 && !s.bantu[k]) { s.bantu[k] = 1; E.terima(s, m.rm, 'Mak ayah', m.cara === 'pinjam' ? 'Pinjaman mak ayah' : 'Hadiah mak ayah'); if (m.cara === 'pinjam') s.hutangParents = (s.hutangParents || 0) + m.rm; baru.push({ pintu: k, ...m }); }
  return baru;
}

// ---------------- MALAM: lompat masa ----------------
// Dipanggil selepas E.tidur. Pulangkan { bulan, baris, png, tamat, ulang, hilangBiasiswa, spmBelum, keputusan }
export function lompat(s) {
  const X = { bulan: 0, baris: [] };
  const hibah = m => { const h = Math.floor(s.simpan * .002 * m); if (h) { s.simpan += h; X.baris.push({ nota: 'Hibah bank', jumlah: h }); } };
  if (s.fasa === 'sekolah') {
    s.belajar = { kelas: 0, ulang: 0, tuisyen: 0 };
    if (hariSPM(s)) { if (!s.spm) { X.spmBelum = true; return X; } X.bulan = 3; X.keputusan = true; s.pilih = 1; hibah(3); return X; }
    s.hariFasa++; X.bulan = 3; E.terima(s, SEKOLAH.dutiSaku, 'Duit saku', 'Duit saku 3 bulan'); E.wajib(s, SEKOLAH.belanja, 'Sekolah', 'Belanja sekolah 3 bulan');
    X.baris.push({ nota: 'Duit saku', jumlah: SEKOLAH.dutiSaku }, { nota: 'Buku, tambang dan kantin', jumlah: -SEKOLAH.belanja }); hibah(3);
  } else if (s.fasa === 'uni') {
    const U = s.uni; if (U.konvo) { X.bulan = 3; s.umurW = +(s.umurW + .25).toFixed(2); hibah(3); return X; }
    X.bulan = Math.round(U.tahun * 12 / U.sem); X.png = pointer(U); U.png.push(X.png); X.sem = U.png.length; s.umurW = +(s.umurW + U.tahun / U.sem).toFixed(2); hibah(X.bulan);
    if (U.biaya === 'biasiswa' && X.png < 3) { U.biaya = 'pembiayaan'; X.hilangBiasiswa = true; }
    if (s.hariFasa >= U.sem) { X.pngk = pngk(U); if (X.pngk >= LULUS_PNGK || U.ulang) {   // ulang semester paling banyak sekali
        X.tamat = true; U.konvo = 1; s.rumah = 'ibubapa'; return X; } X.ulang = true; U.ulang = 1; U.sem++; }
    s.hariFasa++; X.baris.push(...mulaSem(s));
  } else {
    s.hariFasa++; if (s.hutangParents) { const a = Math.min(BAYAR_PARENTS * (s.fasa === 'ibubapa' ? 12 : 6), s.hutangParents); s.hutangParents -= a; E.wajib(s, a, 'Mak ayah', 'Bayar balik mak ayah'); X.baris.push({ nota: 'Bayar balik mak ayah', jumlah: -a }); }
    if (s.hutangBelajar) { const a = Math.min((s.ansurBelajar || 150) * (s.fasa === 'ibubapa' ? 12 : 6), s.hutangBelajar); s.hutangBelajar -= a; E.wajib(s, a, 'Belajar', 'Bayar pembiayaan belajar'); X.baris.push({ nota: 'Bayar pembiayaan belajar', jumlah: -a }); }
  }
  return X;
}

// ---------------- MISI ----------------
const rumahKu = (s, z) => [E.tempatTidur(s), z];
const langkahSekolah = s => {
  if (s.pilih) return ['Pilih hala tuju kamu', null];
  if (hariSPM(s)) return s.spm ? ['Balik dan rehat, tunggu keputusan', rumahKu(s, 'tidur')] : s.jam <= SEKOLAH.spmTutup ? ['Hari SPM! Pergi ke sekolah', ['sekolah', 'kelas']] : ['Terlepas SPM. Tidur dan cuba esok', rumahKu(s, 'tidur')];
  if (s.belajar.kelas < 3 && s.jam + BELAJAR.kelas.jam <= SEKOLAH.tamat + .01) return [`Pergi kelas (${s.belajar.kelas}/3)`, ['sekolah', 'kelas']];
  if (s.jam >= 12 && s.jam < 15 && !s.mkn.tengah) return ['Makan tengah hari', ['makan', 'pesan']];
  if (s.belajar.ulang < 2 && s.jam < 21) return [`Ulang kaji di rumah (${s.belajar.ulang}/2)`, rumahKu(s, 'ulangkaji')];
  return ['Tidur (lompat 3 bulan), atau jalani harian seperti biasa', rumahKu(s, 'tidur')];
};
const langkahUni = s => {
  const U = s.uni; if (U.konvo) return duitKonvo(s) >= kosKonvo(s) ? ['Bayar konvokesyen di Universiti', ['uni', 'periksa']] : [`Kumpul duit konvokesyen (RM${duitKonvo(s).toLocaleString('en-US')}/${kosKonvo(s).toLocaleString('en-US')})`, s.kerja ? [s.kerja, 'syif'] : ['papan']];
  if (U.periksa !== null) return ['Tidur dan tunggu pointer, atau jalani harian seperti biasa', rumahKu(s, 'tidur')];
  if (praktikum(s) && U.kuliah === 1 && s.jam < 15) return ['Praktikum: mengajar di Sekolah (1/2)', ['sekolah', 'syif']];
  if (U.kuliah < 2 && s.jam + 2 <= KULIAH.tamat && !(s.jam >= 15)) return [`Pergi kuliah (${U.kuliah}/2)`, ['uni', 'kuliah']];
  if (s.jam >= 12 && s.jam < 15 && !s.mkn.tengah) return ['Makan tengah hari', ['uni', 'pesan']];
  if (s.belajar.ulang < 2 && s.jam < 16) return [`Ulang kaji sebelum peperiksaan (${s.belajar.ulang}/2)`, rumahKu(s, 'ulangkaji')];
  if (s.jam + 2 <= KULIAH.periksaTamat) return ['Ambil peperiksaan akhir', ['uni', 'periksa']]; return ['Terlepas peperiksaan. Tidur dulu', rumahKu(s, 'tidur')];
};
export const MISI_FASA = {
  sekolah: [{ id: 'spm', nama: 'Lulus SPM', teks: s => langkahSekolah(s)[0], ke: s => langkahSekolah(s)[1], ok: () => false }],
  uni: [{ id: 'uni', nama: 'Tamat pengajian', teks: s => langkahUni(s)[0], ke: s => langkahUni(s)[1], ok: () => false }]
};
export const senaraiMisi = s => MISI_FASA[s.fasa] || E.MISI;
