/* bandar-soalan.js - soalan ikut umur untuk game app/bandar.html
 * English, Sains dan Pendidikan Islam: guna bank myEnglish, mySAINS dan myKAFA. BM dan Sejarah: bandar-soalan-bmsj.js.
 * BANK di bawah untuk soalan kursus dan kerjaya, dan simpanan jika fail bank lain gagal dimuat.
 * Setiap baris: [aras, soalan, jawapan betul, salah 1, salah 2, penerangan]. Aras 1 = bawah 13 tahun, aras 2 = 13 tahun ke atas.
 * Tambah soalan: salin satu baris, ubah teks. Matematik dijana automatik dalam bandar-ekonomi.js.
 */
import { soalan } from './bandar-ekonomi.js?v=20';
import { BM, SJ, PI } from './bandar-soalan-bmsj.js?v=20';
export const BANK = {
  bi: [
    [1, 'What is the plural of "child"?', 'children', 'childs', 'childes', 'One child, two children.'],
    [1, 'What is the opposite of "hot"?', 'cold', 'warm', 'big', 'Hot dan cold ialah perkataan berlawanan.'],
    [1, 'She … to school every day.', 'goes', 'go', 'going', 'She, he dan it guna goes.'],
    [1, 'I … a student.', 'am', 'is', 'are', 'I sentiasa guna am.'],
    [1, 'They … playing football.', 'are', 'is', 'am', 'They guna are.'],
    [1, 'Which day comes after Monday?', 'Tuesday', 'Sunday', 'Friday', 'Monday, Tuesday, Wednesday.'],
    [1, 'What is "buku" in English?', 'book', 'bag', 'pen', 'Buku ialah book.'],
    [1, 'Which one is a fruit?', 'apple', 'chair', 'shoe', 'Apple ialah epal.'],
    [2, 'What is the past tense of "go"?', 'went', 'goed', 'gone', 'Go, went, gone.'],
    [2, 'He has lived here … 2010.', 'since', 'for', 'at', 'Since untuk titik masa, for untuk tempoh.'],
    [2, 'This book is … than that one.', 'better', 'good', 'best', 'Than menunjukkan perbandingan, jadi guna better.'],
    [2, 'If it rains, we … stay at home.', 'will', 'did', 'has', 'If + present, kemudian will.'],
    [2, 'Which word means the same as "purchase"?', 'buy', 'sell', 'borrow', 'Purchase bermaksud membeli.'],
    [2, 'What is the opposite of "generous"?', 'selfish', 'kind', 'rich', 'Generous pemurah, selfish pentingkan diri.'],
    [2, 'The letter was … by my father.', 'written', 'wrote', 'writing', 'Ayat pasif guna past participle: written.'],
    [2, 'To "save money" means to…', 'keep it for later', 'spend it now', 'lose it', 'Save money ialah menyimpan duit.']
  ],
  sn: [
    [1, 'Haiwan manakah makan tumbuhan sahaja?', 'lembu', 'harimau', 'helang', 'Lembu ialah herbivor.'],
    [1, 'Organ manakah mengepam darah?', 'jantung', 'perut', 'paru-paru', 'Jantung mengepam darah ke seluruh badan.'],
    [1, 'Ais yang cair menjadi…', 'air', 'wap', 'batu', 'Pepejal ais bertukar menjadi cecair.'],
    [1, 'Haiwan manakah bertelur?', 'ayam', 'kucing', 'lembu', 'Kucing dan lembu melahirkan anak.'],
    [1, 'Kita hidup di planet…', 'Bumi', 'Marikh', 'Musytari', 'Bumi ialah planet kita.'],
    [1, 'Deria bau menggunakan…', 'hidung', 'telinga', 'lidah', 'Hidung untuk menghidu.'],
    [1, 'Sumber cahaya semula jadi ialah…', 'Matahari', 'lampu', 'lampu suluh', 'Lampu dibuat oleh manusia.'],
    [1, 'Tumbuhan membuat makanan menggunakan…', 'cahaya matahari', 'cahaya bulan', 'angin', 'Proses ini dipanggil fotosintesis.'],
    [2, 'Takat didih air tulen pada tekanan biasa ialah…', '100 °C', '50 °C', '200 °C', 'Air mendidih pada 100 °C.'],
    [2, 'Gas yang diserap semasa fotosintesis ialah…', 'karbon dioksida', 'oksigen', 'nitrogen', 'Tumbuhan menyerap karbon dioksida dan membebaskan oksigen.'],
    [2, 'Unit bagi daya ialah…', 'newton', 'joule', 'watt', 'Joule untuk tenaga, watt untuk kuasa.'],
    [2, 'Larutan dengan pH 7 adalah…', 'neutral', 'berasid', 'beralkali', 'Bawah 7 berasid, atas 7 beralkali.'],
    [2, 'Planet paling dekat dengan Matahari ialah…', 'Utarid', 'Zuhrah', 'Marikh', 'Utarid, Zuhrah, Bumi, Marikh.'],
    [2, 'Bahagian yang mengawal aktiviti sel ialah…', 'nukleus', 'membran sel', 'sitoplasma', 'Nukleus mengandungi maklumat genetik.'],
    [2, 'Formula kimia bagi air ialah…', 'H₂O', 'CO₂', 'O₂', 'Dua hidrogen dan satu oksigen.'],
    [2, 'Bateri menyimpan tenaga…', 'kimia', 'bunyi', 'nuklear', 'Tenaga kimia ditukar kepada tenaga elektrik.']
  ],
  pi: [
    [1, 'Berapakah rukun Islam?', '5', '6', '4', 'Syahadah, solat, puasa, zakat dan haji.'],
    [1, 'Berapakah rukun iman?', '6', '5', '7', 'Beriman kepada Allah, malaikat, kitab, rasul, hari kiamat, qada dan qadar.'],
    [1, 'Berapa kali solat fardu sehari semalam?', '5', '3', '7', 'Subuh, Zohor, Asar, Maghrib dan Isyak.'],
    [1, 'Puasa wajib pada bulan…', 'Ramadan', 'Syawal', 'Rejab', 'Puasa Ramadan ialah rukun Islam.'],
    [1, 'Umat Islam menghadap ke mana semasa solat?', 'Kaabah', 'Masjid Nabawi', 'Masjid al-Aqsa', 'Kiblat kita ialah Kaabah di Makkah.'],
    [1, 'Berapa rakaat solat Subuh?', '2', '3', '4', 'Subuh 2 rakaat.'],
    [1, 'Kita mula makan dengan membaca…', 'Bismillah', 'Alhamdulillah', 'Subhanallah', 'Alhamdulillah dibaca selepas makan.'],
    [1, 'Kitab yang diturunkan kepada Nabi Muhammad SAW ialah…', 'al-Quran', 'Injil', 'Taurat', 'Injil kepada Nabi Isa, Taurat kepada Nabi Musa.'],
    [2, 'Berapakah surah dalam al-Quran?', '114', '100', '120', 'Al-Quran mengandungi 114 surah.'],
    [2, 'Nabi Muhammad SAW berhijrah dari Makkah ke…', 'Madinah', 'Taif', 'Mesir', 'Peristiwa ini menjadi permulaan kalendar Hijrah.'],
    [2, 'Berapa rakaat solat Maghrib?', '3', '2', '4', 'Maghrib 3 rakaat.'],
    [2, 'Ibadah haji dilakukan pada bulan…', 'Zulhijjah', 'Ramadan', 'Syaaban', 'Wukuf di Arafah pada 9 Zulhijjah.'],
    [2, 'Khalifah pertama selepas Rasulullah SAW ialah…', 'Abu Bakar', 'Umar', 'Ali', 'Sayidina Abu Bakar as-Siddiq RA.'],
    [2, 'Malaikat yang menyampaikan wahyu ialah…', 'Jibril', 'Mikail', 'Israfil', 'Jibril AS menyampaikan wahyu kepada para nabi.'],
    [2, 'Apakah hukum riba?', 'haram', 'harus', 'sunat', 'Al-Quran mengharamkan riba dan menghalalkan jual beli.'],
    [2, 'Surah pertama dalam susunan al-Quran ialah…', 'al-Fatihah', 'al-Baqarah', 'an-Nas', 'Al-Fatihah dibaca dalam setiap rakaat.']
  ],
  wang: [
    [1, 'Yang manakah keperluan?', 'makanan', 'permainan video', 'kasut berjenama', 'Keperluan ialah benda yang kita mesti ada.'],
    [1, 'Bajet ialah…', 'rancangan guna duit', 'nama bank', 'sejenis hutang', 'Bajet bantu kita tahu ke mana duit pergi.'],
    [1, 'Duit yang disimpan untuk masa susah dipanggil…', 'tabung kecemasan', 'hutang', 'sewa', 'Contohnya bila sakit atau kereta rosak.'],
    [1, 'Gaji 100, belanja 70. Berapa boleh disimpan?', '30', '70', '170', '100 − 70 = 30.'],
    [1, 'Hutang ialah duit yang…', 'perlu dibayar balik', 'diberi percuma', 'hilang', 'Kita wajib melunaskan hutang.'],
    [1, 'Untung ialah…', 'jualan tolak kos', 'jualan tambah kos', 'kos sahaja', 'Jual 50, kos 30, untung 20.'],
    [2, 'Nilai bersih seseorang ialah…', 'harta tolak hutang', 'gaji sebulan', 'jumlah hutang', 'Semua harta ditolak semua hutang.'],
    [2, 'Inflasi bermaksud harga barang secara umum…', 'naik', 'turun', 'tidak berubah', 'Duit yang sama dapat beli lebih sedikit.'],
    [2, 'Kenapa pelaburan perlu dipelbagaikan?', 'Untuk kurangkan risiko', 'Supaya pasti untung', 'Supaya cepat habis', 'Jika satu jatuh, yang lain boleh membantu.'],
    [2, 'Nilai kereta baru biasanya…', 'turun dengan masa', 'naik setiap tahun', 'sentiasa sama', 'Ini dipanggil susut nilai.'],
    [2, 'Yang manakah kos tetap bagi sebuah kedai?', 'sewa kedai', 'bahan mentah', 'plastik pembungkus', 'Sewa dibayar walaupun tiada jualan.'],
    [2, 'Hibah daripada bank Islam adalah…', 'tidak dijanjikan', 'dijamin tinggi', 'sejenis hutang', 'Hibah ialah hadiah atas budi bicara bank.'],
    [2, 'Dalam murabahah, harga jualan…', 'dipersetujui dari awal', 'berubah setiap hari', 'dirahsiakan', 'Kos dan untung diberitahu dan harga tetap.'],
    [2, 'Belanja lebih besar daripada pendapatan dipanggil…', 'defisit', 'lebihan', 'simpanan', 'Defisit perlu ditampung dengan simpanan atau hutang.']
  ],
  med: [
    [1, 'Organ untuk bernafas ialah…', 'paru-paru', 'hati', 'buah pinggang', 'Pertukaran gas berlaku di paru-paru.'],
    [1, 'Suhu badan normal lebih kurang…', '37 °C', '25 °C', '45 °C', 'Suhu lebih tinggi mungkin demam.'],
    [1, 'Sebelum merawat pesakit, doktor perlu…', 'cuci tangan', 'makan dulu', 'tutup lampu', 'Cuci tangan mengurangkan jangkitan.'],
    [2, 'Berapa ruang dalam jantung manusia?', '4', '2', '6', 'Dua atrium dan dua ventrikel.'],
    [2, 'Organ yang menapis darah dan menghasilkan air kencing ialah…', 'buah pinggang', 'perut', 'limpa', 'Kita ada sepasang buah pinggang.'],
    [2, 'Sel yang membawa oksigen ialah sel darah…', 'merah', 'putih', 'platelet', 'Hemoglobin mengikat oksigen.'],
    [2, 'Insulin dihasilkan oleh…', 'pankreas', 'paru-paru', 'jantung', 'Insulin mengawal gula dalam darah.'],
    [2, 'Antibiotik berkesan terhadap…', 'bakteria', 'virus', 'habuk', 'Antibiotik tidak merawat jangkitan virus.'],
    [2, 'Bilangan tulang orang dewasa lebih kurang…', '206', '106', '406', 'Bayi mempunyai lebih banyak tulang yang kemudian bercantum.']
  ],
  it: [
    [1, 'Bahagian komputer yang memproses arahan ialah…', 'CPU', 'tetikus', 'skrin', 'CPU sering digelar otak komputer.'],
    [1, 'Kata laluan yang lebih selamat ialah…', 'panjang dan bercampur', '123456', 'nama sendiri', 'Guna campuran huruf, nombor dan simbol.'],
    [1, 'Kesilapan dalam kod dipanggil…', 'pepijat', 'ikon', 'folder', 'Dalam bahasa Inggeris: bug.'],
    [1, 'Jika orang tak dikenali minta kata laluan kamu…', 'jangan beri', 'beri cepat', 'beri separuh', 'Kata laluan ialah rahsia.'],
    [2, '1 bait bersamaan…', '8 bit', '10 bit', '2 bit', '8 bit = 1 bait.'],
    [2, 'HTML digunakan untuk…', 'membina laman web', 'mencetak gambar', 'mengecas telefon', 'HTML menyusun kandungan laman web.'],
    [2, 'Arahan berulang dalam kod dipanggil…', 'gelung', 'pemboleh ubah', 'ulasan', 'Contohnya for dan while.'],
    [2, 'RAM ialah ingatan…', 'sementara', 'kekal', 'luaran', 'Isi RAM hilang bila komputer ditutup.'],
    [2, 'Sistem perduaan menggunakan angka…', '0 dan 1', '1 hingga 9', '0 hingga 9', 'Komputer memproses data dalam 0 dan 1.'],
    [2, 'Mesej palsu untuk mencuri maklumat dipanggil…', 'pancingan data', 'kemas kini', 'sandaran', 'Dalam bahasa Inggeris: phishing.']
  ],
  seni: [
    [1, 'Merah campur kuning menjadi…', 'jingga', 'hijau', 'ungu', 'Jingga ialah warna sekunder.'],
    [1, 'Biru campur kuning menjadi…', 'hijau', 'jingga', 'coklat', 'Hijau ialah warna sekunder.'],
    [1, 'Lukisan awal sebelum hasil akhir ialah…', 'lakaran', 'bingkai', 'galeri', 'Lakaran membantu merancang idea.'],
    [2, 'Warna primer dalam lukisan ialah…', 'merah, biru, kuning', 'hijau, ungu, jingga', 'hitam, putih, kelabu', 'Warna lain dicampur daripada warna primer.'],
    [2, 'Kumpulan hasil kerja untuk ditunjuk kepada klien ialah…', 'portfolio', 'invois', 'resit', 'Pereka menggunakan portfolio untuk mendapat kerja.'],
    [2, 'Simbol yang mewakili jenama ialah…', 'logo', 'fon', 'poster', 'Logo yang baik mudah diingati.'],
    [2, 'Warna sejuk ialah…', 'biru', 'merah', 'jingga', 'Merah dan jingga ialah warna panas.'],
    [2, 'Ruang kosong dalam reka bentuk membantu…', 'mata berehat dan fokus', 'menambah kos', 'menyembunyikan teks', 'Reka bentuk yang terlalu padat susah dibaca.']
  ],
  teknik: [
    [1, 'Sebelum membaiki alat elektrik, kita perlu…', 'tutup bekalan elektrik', 'basahkan tangan', 'pakai selipar', 'Keselamatan sentiasa didahulukan.'],
    [1, 'Alat untuk mengetatkan nat ialah…', 'spanar', 'gergaji', 'berus', 'Pilih saiz spanar yang sesuai.'],
    [1, '1 meter bersamaan…', '100 cm', '10 cm', '1,000 cm', '100 sentimeter = 1 meter.'],
    [2, 'Alat untuk mengukur voltan ialah…', 'multimeter', 'tukul', 'pembaris', 'Multimeter mengukur voltan, arus dan rintangan.'],
    [2, 'Fungsi utama minyak enjin ialah…', 'melincirkan bahagian bergerak', 'menambah bahan api', 'mengecas bateri', 'Ia mengurangkan geseran dan haba.'],
    [2, 'Fius putus apabila…', 'arus terlalu tinggi', 'lampu ditutup', 'cuaca sejuk', 'Fius melindungi litar.'],
    [2, 'Semasa memotong logam, pekerja mesti memakai…', 'pelindung mata', 'jam tangan', 'topi raya', 'Serpihan logam boleh mencederakan mata.'],
    [2, 'Unit bagi arus elektrik ialah…', 'ampere', 'volt', 'ohm', 'Volt untuk voltan, ohm untuk rintangan.'],
    [2, 'Tekanan tayar kereta perlu ikut…', 'panduan pengeluar', 'warna kereta', 'harga tayar', 'Tekanan yang betul lebih selamat dan jimat minyak.']
  ],
  uu: [
    [1, 'Orang yang membuat keputusan di mahkamah ialah…', 'hakim', 'saksi', 'jurutaip', 'Hakim mendengar kedua-dua pihak.'],
    [1, 'Sebelum menandatangani perjanjian, kita perlu…', 'baca sampai faham', 'terus tandatangan', 'koyakkan kertas', 'Tandatangan bermaksud kita bersetuju.'],
    [2, 'Undang-undang tertinggi Malaysia ialah…', 'Perlembagaan Persekutuan', 'peraturan sekolah', 'Rukun Tetangga', 'Undang-undang lain tidak boleh bercanggah dengannya.'],
    [2, 'Badan yang menggubal undang-undang persekutuan ialah…', 'Parlimen', 'polis', 'mahkamah', 'Parlimen terdiri daripada YDPA, Dewan Negara dan Dewan Rakyat.'],
    [2, 'Kontrak ialah…', 'perjanjian yang mengikat', 'sejenis cukai', 'surat jemputan', 'Kedua-dua pihak perlu menunaikan janji.'],
    [2, 'Orang yang memberi keterangan di mahkamah ialah…', 'saksi', 'penonton', 'pengawal', 'Saksi mesti bercakap benar.'],
    [2, 'Seseorang dianggap tidak bersalah sehingga…', 'dibuktikan bersalah', 'ditahan', 'dituduh', 'Ini prinsip asas keadilan jenayah.']
  ],
  didik: [
    [1, 'Murid kamu jawab salah. Apa yang cikgu patut buat?', 'terangkan dengan sabar', 'ketawakan dia', 'marah depan kelas', 'Murid yang rasa selamat lebih berani mencuba.'],
    [1, 'Sebelum masuk kelas, cikgu perlu…', 'sediakan pelajaran', 'tunggu murid ajar', 'balik rumah', 'Rancangan mengajar buat kelas lebih lancar.'],
    [1, 'Ada murid duduk seorang diri dan sedih. Cikgu patut…', 'tanya khabar dia', 'buat tak nampak', 'suruh dia balik', 'Cikgu bukan sahaja mengajar, tapi menjaga murid.'],
    [1, 'Kenapa kamu nak jadi cikgu? Jawapan yang paling baik ialah…', 'nak bantu murid berjaya', 'sebab cuti banyak', 'kawan suruh', 'Penemu duga nak tengok minat dan keikhlasan.'],
    [1, 'Dua murid bergaduh berebut pensel. Cikgu patut…', 'dengar kedua-duanya', 'pilih kawan sendiri', 'ambil pensel dan simpan', 'Adil bermaksud dengar dulu sebelum buat keputusan.'],
    [1, 'Murid belum faham tajuk hari ini. Cikgu patut…', 'cuba cara lain', 'terus ke tajuk baru', 'salahkan murid', 'Gambar, permainan atau contoh boleh membantu.'],
    [2, 'Murid lemah membaca dalam kelas kamu. Langkah pertama?', 'kenal pasti di mana dia tersekat', 'suruh dia ulang tahun', 'biarkan sahaja', 'Bantuan yang tepat bermula dengan mengenal masalah.'],
    [2, 'Cara paling baik memastikan semua murid faham ialah…', 'tanya dan beri latihan pendek', 'tanya murid pandai sahaja', 'tunggu peperiksaan akhir', 'Semakan kecil sepanjang kelas membantu cikgu membetulkan awal.'],
    [2, 'Ibu bapa tak puas hati dengan markah anaknya. Cikgu patut…', 'tunjuk hasil kerja dan bincang', 'tukar markah', 'elak daripada berjumpa', 'Cikgu perlu jujur dan bekerjasama dengan ibu bapa.'],
    [2, 'Praktikum bagi guru pelatih ialah…', 'latihan mengajar di sekolah', 'ujian memandu', 'kerja kantin', 'Guru pelatih mengajar murid sebenar dengan bimbingan.'],
    [2, 'Murid dalam satu kelas belajar pada kadar berbeza. Cikgu patut…', 'pelbagaikan aktiviti', 'ajar ikut yang terpantas', 'beri kerja sama sahaja', 'Aktiviti berbeza memberi peluang kepada semua.'],
    [2, 'Rahsia peribadi seorang murid patut…', 'dijaga, kecuali perlu untuk keselamatannya', 'dicerita di bilik guru', 'dikongsi di media sosial', 'Jika murid dalam bahaya, maklumkan kepada pihak sekolah.']
  ],
  keluarga: [
    [1, 'Suami isteri sebaiknya merancang duit…', 'bersama-sama', 'secara rahsia', 'bila dah berhutang', 'Berbincang mengelakkan salah faham.'],
    [1, 'Majlis kahwin yang baik ialah majlis yang…', 'ikut kemampuan', 'paling mahal', 'guna hutang besar', 'Hidup selepas majlis lebih penting.'],
    [1, 'Sebelum ada anak, keluarga elok ada…', 'tabung kecemasan', 'kereta sport', 'hutang baru', 'Anak perlukan susu, pakaian dan rawatan.'],
    [1, 'Bila marah dengan ahli keluarga, kita patut…', 'bertenang dan berbincang', 'menjerit', 'pecahkan barang', 'Bertenang dulu, kemudian cari jalan penyelesaian.'],
    [2, 'Takaful keluarga membantu apabila…', 'berlaku musibah', 'kita mahu bercuti', 'harga barang murah', 'Peserta saling membantu melalui tabarru\'.'],
    [2, 'Mas kahwin ialah hak…', 'isteri', 'suami', 'tetamu', 'Mahar diberikan kepada isteri.'],
    [2, 'Nafkah asas keluarga termasuk…', 'makanan, pakaian dan tempat tinggal', 'percutian mewah', 'telefon terbaru', 'Keperluan didahulukan daripada kehendak.'],
    [2, 'Tabung pendidikan anak sebaiknya bermula…', 'seawal mungkin', 'selepas anak masuk uni', 'bila ada hutang', 'Lebih awal bermula, lebih ringan simpanan setiap bulan.']
  ],
  masak: [
    [1, 'Sebelum memasak, kita perlu…', 'cuci tangan', 'tidur dulu', 'buka tingkap', 'Kebersihan mencegah keracunan makanan.'],
    [1, 'Papan pemotong daging mentah dan sayur sebaiknya…', 'diasingkan', 'dikongsi', 'tidak dicuci', 'Ini mengelakkan pencemaran silang.'],
    [1, 'Peti sejuk digunakan supaya makanan…', 'tahan lebih lama', 'lebih panas', 'cepat rosak', 'Suhu rendah melambatkan bakteria.'],
    [2, 'Cara memasak menggunakan wap air ialah…', 'mengukus', 'menggoreng', 'membakar', 'Mengukus tidak memerlukan minyak.'],
    [2, 'Bahan yang membuatkan roti naik ialah…', 'yis', 'garam', 'air sejuk', 'Yis menghasilkan gas karbon dioksida.'],
    [2, 'Kos makanan RM6, dijual RM10. Untung kasar?', 'RM4', 'RM6', 'RM16', '10 − 6 = 4.'],
    [2, 'Stok lama perlu digunakan…', 'dahulu', 'kemudian', 'dibuang terus', 'Prinsip masuk dahulu, keluar dahulu.']
  ]
};

// ---------------- LEVEL IKUT UMUR ----------------
// Umur 7 = level 1 (darjah 1) ... 12 = level 6, 13 = level 7 (Form 1) ... 17 ke atas = level 11 (Form 5)
export const level = umur => Math.min(11, Math.max(1, Math.floor(umur || 12) - 6));
export const namaLevel = umur => { const l = level(umur); return l < 7 ? `Darjah ${l}` : `Form ${l - 6}`; };
const BERLEVEL = { bm: 1, bi: 1, sn: 1, sj: 1, mt: 1 };
export const ikutLevel = k => !!BERLEVEL[k];

// ---------------- BANK GAME FP YANG SEDIA ADA ----------------
// soalan-english.js, soalan-sains.js, soalan-kafa.js dan penjelasan-*.js dimuat oleh bandar.html. Jika gagal dimuat, BANK di atas digunakan.
const G = globalThis, rata = a => (a || []).flat();
const baris = (a, i, cara, pj, t) => ({ teks: t, jawapan: a[i], pilihan: a, cara, sebab: (pj || {})[t + '|' + a[i]] });
const dariEn = l => rata(((G.SET_EN || {})[l < 7 ? 'primary' : 'secondary'] || {})['level' + (l < 7 ? l : l - 6)]).map(q => baris(q.a, q.c, q.r, G.PJ_EN, q.q));
const dariSn = l => rata((G.SET_SAINS || {})[l < 7 ? 't' + l : 'tg' + (l - 6)]).map(q => baris(q.opts, q.ans, q.exp, G.PJ_SAINS, q.q));
const dariKafa = topik => topik.flatMap(k => rata((G.SET_KAFA || {})[k])).map(q => baris(q.options, q.answer, q.exp, G.PJ_KAFA, q.question));
const dariBaris = a => (a || []).map(([teks, betul, s1, s2, cara]) => ({ teks, jawapan: betul, pilihan: [betul, s1, s2], cara }));
const dariBank = (k, umur) => dariBaris((BANK[k] || []).filter(q => q[0] === (umur >= 13 ? 2 : 1)).map(q => q.slice(1)));
export function kolam(k, umur) {   // level sendiri + satu level di bawah
  const l = level(umur), dua = f => [...f(l), ...(l > 1 ? f(l - 1) : [])]; let a = [];
  if (k === 'bm') a = dua(x => dariBaris(BM[x - 1])); if (k === 'sj') a = dua(x => dariBaris(SJ[x - 1]));
  if (k === 'bi') a = dua(dariEn); if (k === 'sn') a = dua(dariSn);
  if (k === 'pi' && l < 7) a = [...dariKafa(l < 4 ? ['adab', 'ibadah'] : ['adab', 'ibadah', 'aqidah', 'sirah', 'tajwid']), ...dariBank('pi', umur)];   // myKAFA untuk 12 tahun ke bawah
  if (k === 'pi' && l > 6) { a = [...dariBaris(PI[l - 7]), ...(l > 7 ? dariBaris(PI[l - 8]) : [])]; const ada = new Set(a.map(q => q.jawapan)); a.push(...dariBank('pi', umur).filter(q => !ada.has(q.jawapan))); }   // elak soalan serupa
  return a.length ? a : dariBank(k, umur);
}

// ---------------- MATEMATIK: peraturan level sama seperti myMath, bercampur soalan kedai ----------------
export function matematik(l, r = Math.random) {
  const n = (a, b) => a + Math.floor(r() * (b - a + 1)), satu = a => a[n(0, a.length - 1)], k = x => x < 0 ? `(−${-x})` : x, u = x => x < 0 ? `−${-x}` : String(x); let t, j, c;
  const kira = (a, o, b) => { if (o === '−' && l < 7 && a < b) [a, b] = [b, a]; j = o === '+' ? a + b : o === '−' ? a - b : a * b; t = `${u(a)} ${o} ${k(b)} = ?`; c = `${u(a)} ${o} ${k(b)} = ${u(j)}`; };
  if (l === 1) kira(n(2, 15), satu(['+', '−']), n(1, 9));
  else if (l === 2) kira(n(8, 45), satu(['+', '−']), n(1, 20));
  else if (l < 5) { const o = satu(['+', '−', '×']); o === '×' ? kira(n(2, l === 3 ? 10 : 25), o, n(2, 9)) : kira(n(10, l === 3 ? 60 : 200), o, n(5, l === 3 ? 49 : 99)); }
  else if (l < 7) { const o = satu(['+', '−', '×', '÷']); if (o === '÷') { const b = n(2, 12); j = n(2, 12); t = `${b * j} ÷ ${b} = ?`; c = `${b} × ${j} = ${b * j}, jadi jawapannya ${j}`; } else o === '×' ? kira(n(11, 60), o, n(3, 9)) : kira(n(50, 900), o, n(20, 400)); }
  else if (l < 9) kira(n(-15, 14), satu(['+', '−', '×']), satu([n(-12, -1), n(2, 14)]));
  else { const x = n(0, 2); if (!x) { const a = n(3, 16); j = a * a; t = `${a}² = ?`; c = `${a} × ${a} = ${j}`; } else if (x === 1) { j = n(3, 14); t = `√${j * j} = ?`; c = `${j} × ${j} = ${j * j}`; } else { const a = n(2, 9), b = l > 9 ? n(1, 15) : 0; j = n(2, 12); t = b ? `Selesaikan: ${a}x + ${b} = ${a * j + b}. x = ?` : `Selesaikan: ${a}x = ${a * j}. x = ?`; c = b ? `${a}x = ${a * j}, x = ${a * j} ÷ ${a} = ${j}` : `x = ${a * j} ÷ ${a} = ${j}`; } }
  const set = new Set([j]); for (const d of kocok([1, -1, 2, -2, 10, -10], r)) { const v = j + d; if (set.size < 3 && (v >= 0 || l > 6)) set.add(v); }
  return { teks: t, jawapan: u(j), pilihan: kocok([...set], r).map(u), cara: c };
}

function kocok(a, r) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Soalan yang sudah keluar disimpan di peranti ini, supaya semua soalan keluar dulu sebelum berulang
const KUNCI = 'fp_bandar_soalan'; let sudah = {}; try { sudah = JSON.parse(localStorage.getItem(KUNCI) || '{}') || {}; } catch (e) {}
const cap = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
export function ambil(subjek, umur = 12, r = Math.random) {
  const l = level(umur);
  if (subjek === 'mt') return r() < .5 && l > 1 ? { ...soalan(l < 4 ? 0 : l < 7 ? 1 : l < 10 ? 2 : 3, r, r() < .7 || l < 4 ? 'kerja' : 'bank') } : matematik(l, r);
  const a = kolam(subjek, umur), nama = subjek + (ikutLevel(subjek) || subjek === 'pi' ? l : umur >= 13 ? 'b' : 'a'), id = q => cap(q.teks + '|' + q.jawapan);
  let dah = sudah[nama] || [], baru = a.filter(q => !dah.includes(id(q)));
  if (!baru.length) { const akhir = dah.slice(-Math.min(5, a.length - 1)); dah = a.length > 1 ? akhir : []; baru = a.filter(q => !dah.includes(id(q))); }
  const q = baru[Math.floor(r() * baru.length)]; dah.push(id(q)); sudah[nama] = dah; try { localStorage.setItem(KUNCI, JSON.stringify(sudah)); } catch (e) {}
  return { ...q, pilihan: kocok(q.pilihan, r) };
}
