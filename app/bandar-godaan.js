/* bandar-godaan.js - watak yang menghasut (Roki dan Mona) ajak buat perkara tak baik, sekali sehari.
 * Tolak = markah teguh + duit. Ikut = ada akibat dan penjelasan, permainan tetap diteruskan.
 * min = umur sebenar anak paling muda untuk situasi itu.
 */
import * as E from './bandar-ekonomi.js?v=30';
const apit = (x, a, b) => Math.max(a, Math.min(b, x));
export const HASUT = { L: { nama: 'Roki', baju: '#2b2b33', warnaKepala: '#b3261e', kepala: 'topi' }, P: { nama: 'Mona', baju: '#2b2b33', warnaKepala: '#b3261e', kepala: 'topi', gaya: 'kasual' } };
export const MARKAH = { tolak: 10, ajak: 15 }, HADIAH = { sekolah: 10, uni: 20, kerja: 100, ibubapa: 200 };
const DARI = { sekolah: 'Duit poket daripada mak ayah', uni: 'Hadiah daripada mak ayah', kerja: 'Bonus amanah daripada majikan', ibubapa: 'Rezeki keluarga' };
// kata = hasutan, ikut/tolak/ajak = pilihan, kesan = akibat jika ikut, baik = kenapa betul, fx = kesan pada pemain, lain = watak berlainan jantina
export const GODAAN = {
  sekolah: [
    { id: 'ponteng', kata: 'Jom ponteng! Kita lepak, cikgu bukan tahu pun.', ikut: 'Okey, jom', tolak: 'Tak nak, aku nak masuk kelas', ajak: 'Tak nak. Jom masuk kelas sama-sama', kesan: 'Cikgu telefon mak ayah. Kamu ketinggalan pelajaran hari ini.', baik: 'Sehari ponteng, banyak yang tertinggal. Mak ayah pun percaya pada kamu.', fx: { ilmu: -6 } },
    { id: 'solat', kata: 'Tak payah solat la. Main dulu, nanti-nanti boleh.', ikut: 'Yalah, nanti saja', tolak: 'Solat dulu, baru main', ajak: 'Jom solat dulu, lepas tu main sama', kesan: 'Main sampai lupa, waktu solat pun habis. Hati jadi tak tenang.', baik: 'Solat cuma beberapa minit. Main selepas itu lebih tenang.', fx: { sihat: -5 } },
    { id: 'ulang', kata: 'Ulang kaji buat apa? SPM lambat lagi. Main game la!', ikut: 'Betul juga', tolak: 'Aku nak ulang kaji dulu', ajak: 'Jom ulang kaji sama, lepas tu main', kesan: 'Malam dah habis dengan game. Yang dibaca semalam pun dah lupa.', baik: 'Ulang kaji sikit setiap hari lebih senang daripada menghafal malam terakhir.', fx: { ilmu: -5 } },
    { id: 'tiru', kata: 'Nah, tiru je kerja aku. Cepat siap.', ikut: 'Bagi sini', tolak: 'Terima kasih, aku buat sendiri', ajak: 'Aku buat sendiri. Kalau kau tak faham, aku ajar', kesan: 'Jawapan sama, salah pun sama. Cikgu suruh dua-dua buat semula.', baik: 'Markah hasil sendiri lebih bermakna, dan kamu betul-betul faham.', fx: { ilmu: -4 } },
    { id: 'vape', min: 13, kata: 'Cuba la vape ni. Semua orang buat.', ikut: 'Cuba sekali', tolak: 'Tak nak. Aku sayang paru-paru aku', ajak: 'Tak nak. Kau pun berhentilah, aku teman jumpa kaunselor', kesan: 'Kamu batuk dan pening. Benda ini buat orang ketagih.', baik: 'Tak semua orang buat pun. Berkata tidak pada kali pertama paling mudah.', fx: { sihat: -15, duit: -30 } }
  ],
  uni: [
    { id: 'kuliah', kata: 'Kuliah pagi? Tidur la. Nanti kita minta nota orang.', ikut: 'Sambung tidur', tolak: 'Aku tetap nak pergi', ajak: 'Bangun, jom pergi sama', kesan: 'Pensyarah bagi klu peperiksaan hari ini, dan kamu tiada.', baik: 'Datang kuliah ialah cara paling murah untuk faham.', fx: { titik: -3 } },
    { id: 'tugasan', kata: 'Assignment tu upah je orang buat. Siapa tahu?', ikut: 'Berapa ringgit?', tolak: 'Aku buat sendiri', ajak: 'Jom buat sama-sama di perpustakaan', kesan: 'Pensyarah kesan tugasan itu bukan kerja kamu. Markah kosong, duit pun hilang.', baik: 'Ijazah yang jujur, ilmunya melekat sampai bekerja.', fx: { titik: -3, duit: -150 } },
    { id: 'couple', min: 13, lain: true, kata: 'Jom couple. Tak payah beritahu keluarga.', ikut: 'Okey, rahsia', tolak: 'Maaf, aku nak fokus belajar dan jaga batas', ajak: 'Kita berkawan elok-elok dalam kumpulan belajar saja', kesan: 'Fikiran selalu terganggu, pelajaran merosot, dan kamu terpaksa berbohong kepada mak ayah.', baik: 'Kalau sesuatu perlu dirahsiakan daripada keluarga, itu tanda bahaya. Perkahwinan ada masanya.', fx: { titik: -3, sihat: -5 } },
    { id: 'gaya', kata: 'Beli telefon baru la, ansuran je. Malu guna telefon lama.', ikut: 'Beli terus', tolak: 'Telefon aku elok lagi', ajak: 'Simpan duit tu. Jom buat tabung konvo', kesan: 'Bayaran ansuran makan duit belanja kamu.', baik: 'Beli sebab perlu, bukan sebab malu.', fx: { duit: -300 } },
    { id: 'tangguh', kata: 'Peperiksaan lambat lagi. Jom layan drama sampai subuh!', ikut: 'Jom!', tolak: 'Tak, aku nak tidur awal', ajak: 'Satu episod, lepas tu kita solat dan tidur', kesan: 'Mengantuk dalam kuliah, Subuh pun hampir terlepas.', baik: 'Badan yang cukup tidur lebih cepat faham.', fx: { sihat: -10, titik: -1 } }
  ],
  kerja: [
    { id: 'mc', kata: 'Hari ni ambil cuti sakit tipu la. Jom jalan-jalan.', ikut: 'Bagus juga', tolak: 'Aku tak sakit, aku pergi kerja', ajak: 'Mohon cuti betul-betul, nanti kita jalan', kesan: 'Bos nampak gambar kamu di media sosial. Gaji dipotong.', baik: 'Gaji yang berkat datang daripada kerja yang jujur.', fx: { duit: -300 } },
    { id: 'songlap', kata: 'Ambil sikit duit syarikat. Bos tak perasan pun.', ikut: 'Ambil sikit', tolak: 'Itu mencuri. Aku tak nak', ajak: 'Pulangkan. Kalau kau susah, kita minta bantuan cara betul', kesan: 'Audit jumpa. Kamu pulangkan duit, didenda dan hilang kepercayaan.', baik: 'Amanah lebih mahal daripada duit. Sekali hilang, susah nak dapat balik.', fx: { duit: -1000, lulus: -1 } },
    { id: 'malas', kata: 'Buat kerja lambat-lambat je. Gaji sama.', ikut: 'Rehat dulu', tolak: 'Aku nak siapkan kerja aku', ajak: 'Jom siapkan cepat, boleh balik awal', kesan: 'Kerja bertimbun, pelanggan marah.', baik: 'Kita dibayar untuk masa kita. Kerja elok membuka jalan naik pangkat.', fx: { lulus: -1 } },
    { id: 'umpat', kata: 'Eh, kau tahu tak pasal si anu tu? Meh aku cerita.', ikut: 'Cerita, cerita!', tolak: 'Aku tak nak dengar, dia tiada di sini', ajak: 'Kalau dia ada masalah, jom kita tolong dia', kesan: 'Cerita itu sampai ke telinga dia. Dia sedih, dan orang mula tak percaya kamu.', baik: 'Mengumpat menyakitkan orang yang tak dapat membela diri.', fx: { sihat: -8 } },
    { id: 'jatuh', kata: 'Dia pesaing kau naik pangkat. Kita rosakkan kerja dia.', ikut: 'Boleh juga', tolak: 'Aku nak menang cara betul', ajak: 'Jom bantu dia sekali, satu pasukan sama-sama naik', kesan: 'Projek gagal dan seluruh pasukan ditegur, termasuk kamu.', baik: 'Rezeki orang lain tidak mengurangkan rezeki kamu.', fx: { lulus: -1 } },
    { id: 'bodek', kata: 'Puji je bos tu melambung, tak payah kerja kuat. Cepat naik!', ikut: 'Bos paling hebat!', tolak: 'Biar hasil kerja aku yang bercakap', ajak: 'Kita tunjuk hasil kerja, dan hormat bos dengan ikhlas', kesan: 'Bos perasan pujian itu kosong, dan kerja kamu tak siap.', baik: 'Hormat itu baik. Membodek itu tidak jujur.', fx: { lulus: -1 } }
  ],
  ibubapa: [
    { id: 'rahsia', min: 13, lain: true, kata: 'Jom keluar berdua. Tak payah beritahu pasangan kau.', ikut: 'Sekejap je', tolak: 'Tidak. Aku setia pada keluarga aku', ajak: 'Tidak. Kau pun jagalah maruah diri dan keluarga', kesan: 'Pasangan kamu tahu dan sangat sedih. Anak pun terasa suasana rumah tak tenang.', baik: 'Perkara yang perlu disorok daripada pasangan boleh meruntuhkan keluarga.', fx: { sayang: -20, sihat: -10 } },
    { id: 'nafkah', kata: 'Duit gaji tu guna untuk diri sendiri la. Anak boleh tunggu.', ikut: 'Beli barang aku dulu', tolak: 'Nafkah keluarga didahulukan', ajak: 'Kita buat bajet. Keluarga dulu, hobi kemudian', kesan: 'Belanja sekolah anak tak cukup, dan duit habis.', baik: 'Nafkah ialah tanggungjawab, bukan pilihan.', fx: { duit: -800, sayang: -12 } },
    { id: 'solatAnak', kata: 'Budak lagi, tak payah suruh solat. Kesian dia.', ikut: 'Biar dulu', tolak: 'Aku ajar dia sikit-sikit dengan sayang', ajak: 'Jom kita solat berjemaah, bawa anak masing-masing', kesan: 'Anak tak biasa solat, dan makin susah diajak bila besar.', baik: 'Anak belajar daripada apa yang dia lihat setiap hari.', fx: { ilmuAnak: -6, sayang: -5 } },
    { id: 'baikAnak', kata: 'Buat apa ajar anak tolong orang? Rugi masa.', ikut: 'Betul juga', tolak: 'Aku nak dia jadi orang yang baik', ajak: 'Hujung minggu ini jom bawa anak kita gotong-royong', kesan: 'Anak mula pentingkan diri sendiri.', baik: 'Adab yang dilatih sejak kecil jadi bekal seumur hidup.', fx: { ilmuAnak: -6 } },
    { id: 'gajet', kata: 'Bagi je telefon sepanjang hari, senang kau rehat.', ikut: 'Ambil telefon ni', tolak: 'Ada had masa skrin di rumah aku', ajak: 'Jom bawa anak kita main di taman', kesan: 'Anak susah tidur dan jarang bercakap dengan kamu.', baik: 'Masa bersama kamu lebih berharga daripada skrin.', fx: { sayang: -12 } }
  ]
};
export const senarai = s => (GODAAN[s.fasa] || []).filter(g => (s.umur || 12) >= (g.min || 0));
// Jadual hari ini: satu godaan pada waktu rawak antara 9 pagi dan 5 petang. Tak berulang sehingga semua keluar
export function hariIni(s, r = Math.random) {
  const g = s.goda = s.goda || { dah: [], tolak: 0, markah: 0 }; if (g.hari === s.hari && g.fasa === s.fasa) return g; const a = senarai(s); if (!a.length) return g;
  let baru = a.filter(x => !g.dah.includes(x.id)); if (!baru.length) { g.dah = g.dah.filter(i => !a.some(x => x.id === i)); baru = a; } const x = baru[Math.floor(r() * baru.length)];
  return Object.assign(g, { hari: s.hari, fasa: s.fasa, jam: 9 + r() * 8, id: x.id, siap: 0 });
}
export function tunggu(s, r) { if (s.pilih || (s.uni && s.fasa === 'uni' && s.uni.konvo)) return null; const g = hariIni(s, r); return !g.siap && g.id && s.jam >= g.jam && s.jam < 21 ? senarai(s).find(x => x.id === g.id) || null : null; }
export function jawab(s, x, pilihan) {   // 'ikut' | 'tolak' | 'ajak'
  const g = s.goda; if (!g || g.siap) return null; g.siap = 1; g.dah.push(x.id);
  if (pilihan !== 'ikut') { const m = MARKAH[pilihan], d = HADIAH[s.fasa]; g.tolak++; g.markah += m; E.terima(s, d, 'Hadiah', DARI[s.fasa]); return { baik: true, markah: m, duit: d, dari: DARI[s.fasa] }; }
  const F = x.fx, R = { baik: false, baris: [] }, tambah = (n, v) => R.baris.push([n, v]);
  if (F.duit) { const d = Math.min(-F.duit, s.tunai); if (d) { E.belanja(s, d, 'Kecemasan', 'Akibat ikut hasutan'); tambah('Duit', '−RM' + d.toLocaleString('en-US')); } }
  if (F.sihat) { s.sihat = apit(s.sihat + F.sihat, 5, 100); tambah('Sihat', '−' + -F.sihat); }
  if (F.ilmu && s.ilmu) { for (const k in s.ilmu) s.ilmu[k] = apit(s.ilmu[k] + F.ilmu, 0, 100); tambah('Ilmu setiap subjek', '−' + -F.ilmu); }
  if (F.titik && s.uni) { s.uni.titik = Math.max(0, s.uni.titik + F.titik); tambah('Persediaan semester', '−' + -F.titik); }
  if (F.lulus && s.kerja && s.lulus[s.kerja]) { s.lulus[s.kerja] = Math.max(0, s.lulus[s.kerja] + F.lulus); tambah('Prestasi kerja', '−1'); }
  if (s.anak && F.sayang) { s.anak.sayang = apit(s.anak.sayang + F.sayang, 5, 100); tambah('Sayang ' + s.anak.nama, '−' + -F.sayang); }
  if (s.anak && F.ilmuAnak) { s.anak.ilmu = apit(s.anak.ilmu + F.ilmuAnak, 0, 100); tambah('Ilmu ' + s.anak.nama, '−' + -F.ilmuAnak); }
  return R;
}
