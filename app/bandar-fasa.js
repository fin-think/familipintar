/* bandar-fasa.js - fasa kehidupan: pelajar Form 5 -> uni -> pekerja -> ibu bapa (fasa 3 penuh & 4 akan datang)
 * Tidur = lompat masa: sekolah 1 hari = 3 bulan, uni 1 hari = 1 semester. Fasa pekerja dan ibu bapa: bandar-hidup.js.
 * Syarat dan kos di sini ringkas untuk game, bukan syarat kemasukan sebenar.
 */
import * as E from './bandar-ekonomi.js?v=12';
const apit = (x, a, b) => Math.max(a, Math.min(b, x));

export const MULA = { tunai: 500, umur: 17, ilmu: 30 };
export const FASA = { sekolah: { nama: 'Pelajar', hari: 4 }, uni: { nama: 'Student uni' }, kerja: { nama: 'Pekerja' }, ibubapa: { nama: 'Ibu bapa' } };
export const SUBJEK = { bm: 'Bahasa Melayu', bi: 'Bahasa Inggeris', mt: 'Matematik', sn: 'Sains', sj: 'Sejarah', pi: 'Pendidikan Islam' };
export const BELAJAR = { // soalan setiap sesi, had sehari, tempoh jam, mata bagi setiap jawapan betul
  kelas: { soalan: 5, had: 3, jam: 1.5, mata: 5 }, ulang: { soalan: 5, had: 2, jam: 1, mata: 4 }, tuisyen: { soalan: 5, had: 1, jam: 2, mata: 6.4, kos: 25 }, asas: 4
};
export const SEKOLAH = { mula: 7.5, tamat: 13.5, tuisyenMula: 14, tuisyenTamat: 18, spmTutup: 11, dutiSaku: 90, belanja: 60 };
export const GRED = [[90, 'A+'], [80, 'A'], [70, 'A−'], [65, 'B+'], [60, 'B'], [55, 'C+'], [50, 'C'], [45, 'D'], [40, 'E'], [0, 'G']];
export const gred = m => GRED.find(g => m >= g[0])[1];

export const LALUAN = {
  asasi:   { nama: 'Asasi atau Matrikulasi', kredit: 5, pra: 1,   kos: 60, tahap: 'ijazah', nota: '1 tahun, kemudian ijazah.' },
  stpm:    { nama: 'STPM',                   kredit: 3, pra: 1.5, kos: 20, tahap: 'ijazah', nota: '1 tahun setengah, kos rendah, kemudian ijazah.' },
  diploma: { nama: 'Diploma',                kredit: 3, pra: 0,   kos: 0,  tahap: 'diploma', nota: '2 tahun setengah, terus belajar bidang pilihan.' },
  tvet:    { nama: 'TVET dan kemahiran',     kredit: 0, pra: 0,   kos: 0,  tahap: 'tvet', nota: '2 tahun, belajar sambil buat.' },
  kerja:   { nama: 'Terus bekerja',          kredit: 0, pra: 0,   kos: 0,  tahap: '', nota: 'Mula cari gaji pada umur 18.' }
};
export const TEMPOH = { ijazah: { sem: 6 }, diploma: { sem: 5, tahun: 2.5 }, tvet: { sem: 4, tahun: 2 } };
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
export const UNI = { awam: { nama: 'Universiti atau institut awam', yuran: 120, purata: { ijazah: 60, diploma: 50, tvet: 0 } }, swasta: { nama: 'Universiti atau institut swasta', yuran: 350, purata: { ijazah: 0, diploma: 0, tvet: 0 } } };
export const BIAYA = {
  biasiswa:   { nama: 'Biasiswa', purata: 85, elaun: 80, nota: 'Yuran dibayar dan dapat elaun 80 sesemester. Pointer mesti 3.00 ke atas.' },
  pembiayaan: { nama: 'Pembiayaan pendidikan', elaun: 120, nota: 'Yuran dibayar dan dapat duit belanja 120 sesemester. Semua ini hutang yang perlu dibayar balik.' },
  sendiri:    { nama: 'Bayar sendiri', elaun: 60, nota: 'Mak ayah bantu 60 sesemester. Tiada hutang.' }
};
export const TINGGAL = { asrama: { nama: 'Asrama', kos: 60, rumah: 'asrama', nota: 'Dalam kampus.' }, bilik: { nama: 'Sewa bilik luar', kos: 130, rumah: 'bilik', nota: 'Ada dapur, boleh masak sendiri.' }, ibubapa: { nama: 'Rumah mak ayah', kos: 30, rumah: 'ibubapa', nota: 'Tambang bas sahaja. Makan pagi dan malam percuma.' } };
export const KULIAH = { soalan: 5, had: 2, jam: 2, mula: 8, tamat: 17, cukup: 15, periksaMula: 14, periksaTamat: 19, periksaSoalan: 5, periksaJam: 2 };
export const LULUS_PNGK = 2, BAYAR_BALIK = 50;   // hutang belajar dibayar setiap malam dalam fasa pekerja

// ---------------- MULA ----------------
export function mulaHidup(watak, umur) {
  const s = E.baru(watak, 'ibubapa'); s.v = 3; s.tunai = MULA.tunai; s.minggu.mula = MULA.tunai; s.umur = umur;
  s.fasa = 'sekolah'; s.hariFasa = 1; s.umurW = MULA.umur; s.belajar = { kelas: 0, ulang: 0, tuisyen: 0 }; s.ilmu = {}; for (const k in SUBJEK) s.ilmu[k] = MULA.ilmu; return s;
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
  if (s.fasa === 'uni' && s.uni.periksa !== null) return 'Peperiksaan semester ini dah selesai.'; if (s.spm && s.fasa === 'sekolah') return 'SPM dah selesai. Rehatlah.';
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
export const yuranSem = (k, u) => Math.round(UNI[u].yuran * KURSUS[k].yuran / 5) * 5;
export function masukUni(s, p) {   // p = { laluan, kursus, uni, biaya, tinggal }
  const L = LALUAN[p.laluan], T = TEMPOH[L.tahap], tahun = T.tahun || KURSUS[p.kursus].tahun;
  s.pilih = 0; s.umurW = 18 + L.pra; if (L.kos) E.wajib(s, L.kos, 'Belajar', L.nama);
  s.fasa = 'uni'; s.hariFasa = 1; s.misi = 0; s.rumah = TINGGAL[p.tinggal].rumah; s.belajar = { kelas: 0, ulang: 0, tuisyen: 0 };
  s.uni = { ...p, tahap: L.tahap, sem: T.sem, tahun, yuran: yuranSem(p.kursus, p.uni), kuliah: 0, titik: 0, periksa: null, png: [] };
  return mulaSem(s);
}
export function terusKerja(s) { s.pilih = 0; s.umurW = 18; mulaKerjaya(s, 'spm'); }
// Awal semester: yuran, tempat tinggal dan bantuan. Pulangkan baris untuk dipaparkan
export function mulaSem(s) {
  const U = s.uni, B = BIAYA[U.biaya], a = [], tambah = (n, j) => a.push({ nota: n, jumlah: j });
  U.kuliah = 0; U.titik = 0; U.periksa = null; s.belajar.ulang = 0;
  if (U.biaya === 'pembiayaan') { const j = U.yuran + B.elaun; s.hutangBelajar = (s.hutangBelajar || 0) + j; E.terima(s, j, 'Pembiayaan', 'Pembiayaan pendidikan'); tambah('Pembiayaan (hutang)', j); }
  else if (U.biaya === 'biasiswa') { E.terima(s, U.yuran + B.elaun, 'Biasiswa', 'Biasiswa'); tambah('Biasiswa', U.yuran + B.elaun); }
  else { E.terima(s, B.elaun, 'Hadiah', 'Bantuan mak ayah'); tambah('Bantuan mak ayah', B.elaun); }
  E.wajib(s, U.yuran, 'Belajar', 'Yuran semester'); tambah('Yuran semester', -U.yuran);
  const t = TINGGAL[U.tinggal]; E.wajib(s, t.kos, U.tinggal === 'ibubapa' ? 'Pengangkutan' : 'Rumah', U.tinggal === 'ibubapa' ? 'Tambang bas' : t.nama); tambah(U.tinggal === 'ibubapa' ? 'Tambang bas' : t.nama, -t.kos);
  return a;
}

// ---------------- UNI ----------------
export function halangKuliah(s) {
  if (s.fasa !== 'uni') return s.fasa === 'sekolah' ? 'Kamu masih di sekolah. Uni selepas SPM.' : 'Kamu dah tamat belajar.'; if (s.uni.periksa !== null) return 'Semester ini dah selesai. Balik dan rehat.';
  if (s.jam < KULIAH.mula) return 'Kuliah mula pukul 8 pagi.'; if (s.uni.kuliah >= KULIAH.had) return 'Kuliah hari ini dah habis.'; if (s.jam + KULIAH.jam > KULIAH.tamat) return 'Kuliah hari ini dah tamat.'; return badan(s);
}
export function tamatKuliah(s, betul) { s.uni.kuliah++; s.uni.titik += betul; return E.lalu(s, KULIAH.jam); }
export function halangPeriksa(s) {
  if (s.fasa !== 'uni') return 'Dewan peperiksaan untuk student uni.'; if (s.uni.periksa !== null) return 'Kamu dah ambil peperiksaan semester ini.';
  if (s.jam < KULIAH.periksaMula) return 'Peperiksaan mula pukul 2 petang.'; if (s.jam + KULIAH.periksaJam > KULIAH.periksaTamat) return 'Dewan peperiksaan dah tutup.'; return badan(s);
}
export function tamatPeriksa(s, betul) { s.uni.periksa = betul; return E.lalu(s, KULIAH.periksaJam); }
export const pointer = U => U.periksa === null ? 0 : +(1.3 + 2.7 * (.5 * Math.min(1, U.titik / KULIAH.cukup) + .5 * U.periksa / KULIAH.periksaSoalan)).toFixed(2);
export const pngk = U => U.png.length ? +(U.png.reduce((a, b) => a + b, 0) / U.png.length).toFixed(2) : 0;
export const kelasIjazah = p => p >= 3.67 ? 'Cemerlang' : p >= 3 ? 'Kepujian' : 'Lulus';
export function pilihSoal(s, r = Math.random) { const a = KURSUS[s.uni.kursus].soal; return r() < .2 ? 'wang' : a[Math.floor(r() * a.length)]; }   // 1 dalam 5 soalan tentang kewangan

// ---------------- KERJAYA ----------------
export const KELAYAKAN = { spm: { nama: 'SPM', gaji: 0 }, tvet: { nama: 'Sijil kemahiran', gaji: 25 }, diploma: { nama: 'Diploma', gaji: 25 }, ijazah: { nama: 'Ijazah', gaji: 45 } };
function mulaKerjaya(s, k) {
  s.fasa = 'kerja'; s.hariFasa = 1; s.hariKerja = s.hari; s.misi = 0; s.kerja = ''; s.mohon = ''; s.layak = k; s.hariSimpan = 0; s.simpanAkhir = 0; s.hariLabur = 0; s.siap = {};
  if (!E.milik(s)) s.rumah = 'ibubapa'; s.gajiLayak = KELAYAKAN[k].gaji + (s.uni && pngk(s.uni) >= 3.5 ? 15 : 0); s.minggu = E.mingguBaru(E.nilaiBersih(s));
}

// ---------------- MALAM: lompat masa ----------------
// Dipanggil selepas E.tidur. Pulangkan { bulan, baris, png, tamat, ulang, hilangBiasiswa, spmBelum, keputusan }
export function lompat(s) {
  const X = { bulan: 0, baris: [] };
  const hibah = m => { const h = Math.floor(s.simpan * .003 * m); if (h) { s.simpan += h; X.baris.push({ nota: 'Hibah bank', jumlah: h }); } };
  if (s.fasa === 'sekolah') {
    s.belajar = { kelas: 0, ulang: 0, tuisyen: 0 };
    if (hariSPM(s)) { if (!s.spm) { X.spmBelum = true; return X; } X.bulan = 3; X.keputusan = true; s.pilih = 1; hibah(3); return X; }
    s.hariFasa++; X.bulan = 3; E.terima(s, SEKOLAH.dutiSaku, 'Duit saku', 'Duit saku 3 bulan'); E.wajib(s, SEKOLAH.belanja, 'Sekolah', 'Belanja sekolah 3 bulan');
    X.baris.push({ nota: 'Duit saku', jumlah: SEKOLAH.dutiSaku }, { nota: 'Buku, tambang dan kantin', jumlah: -SEKOLAH.belanja }); hibah(3);
  } else if (s.fasa === 'uni') {
    const U = s.uni; X.bulan = Math.round(U.tahun * 12 / U.sem); X.png = pointer(U); U.png.push(X.png); X.sem = U.png.length; s.umurW = +(s.umurW + U.tahun / U.sem).toFixed(2); hibah(X.bulan);
    if (U.biaya === 'biasiswa' && X.png < 3) { U.biaya = 'pembiayaan'; X.hilangBiasiswa = true; }
    if (s.hariFasa >= U.sem) { X.pngk = pngk(U); if (X.pngk >= LULUS_PNGK || U.ulang) {   // ulang semester paling banyak sekali
        X.tamat = true; mulaKerjaya(s, U.tahap); return X; } X.ulang = true; U.ulang = 1; U.sem++; }
    s.hariFasa++; X.baris.push(...mulaSem(s));
  } else {
    s.hariFasa++; if (s.hutangBelajar) { const a = Math.min(BAYAR_BALIK, s.hutangBelajar); s.hutangBelajar -= a; E.wajib(s, a, 'Belajar', 'Bayar pembiayaan belajar'); X.baris.push({ nota: 'Bayar pembiayaan belajar', jumlah: -a }); }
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
  const U = s.uni; if (U.periksa !== null) return ['Tidur dan tunggu pointer, atau jalani harian seperti biasa', rumahKu(s, 'tidur')];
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
