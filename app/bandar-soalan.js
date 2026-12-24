/* bandar-soalan.js - bank soalan sekolah dan uni untuk game app/bandar.html
 * Setiap baris: [aras, soalan, jawapan betul, salah 1, salah 2, penerangan]. Aras 1 = bawah 13 tahun, aras 2 = 13 tahun ke atas.
 * Tambah soalan: salin satu baris, ubah teks. Matematik dijana automatik dalam bandar-ekonomi.js.
 */
import { soalan } from './bandar-ekonomi.js?v=8';
export const BANK = {
  bm: [
    [1, 'Pilih penjodoh bilangan: "se… kucing".', 'ekor', 'buah', 'orang', 'Haiwan guna penjodoh bilangan ekor.'],
    [1, 'Pilih penjodoh bilangan: "se… rumah".', 'buah', 'ekor', 'helai', 'Rumah guna penjodoh bilangan buah.'],
    [1, 'Pilih penjodoh bilangan: "se… baju".', 'helai', 'batang', 'biji', 'Kain, baju dan kertas guna helai.'],
    [1, 'Pilih penjodoh bilangan: "se… pensel".', 'batang', 'helai', 'ekor', 'Benda panjang seperti pensel guna batang.'],
    [1, 'Apakah lawan kata "rajin"?', 'malas', 'cergas', 'pandai', 'Lawan rajin ialah malas.'],
    [1, 'Apakah lawan kata "murah"?', 'mahal', 'besar', 'jauh', 'Lawan murah ialah mahal.'],
    [1, 'Apakah kata seerti "gembira"?', 'riang', 'sedih', 'marah', 'Gembira dan riang membawa maksud yang sama.'],
    [1, 'Kata tanya untuk bertanya tempat ialah…', 'di mana', 'siapa', 'berapa', '"Di mana" untuk tempat, "siapa" untuk orang.'],
    [2, 'Maksud "sediakan payung sebelum hujan"?', 'Bersedia lebih awal', 'Suka hari hujan', 'Selalu terlupa', 'Kita perlu bersedia sebelum sesuatu berlaku.'],
    [2, 'Maksud "sikit-sikit, lama-lama jadi bukit"?', 'Usaha sedikit demi sedikit ada hasilnya', 'Bukit itu sangat tinggi', 'Kerja perlu siap cepat', 'Contohnya menyimpan sedikit setiap hari.'],
    [2, 'Maksud "bagai aur dengan tebing"?', 'Saling membantu', 'Saling bergaduh', 'Hidup sendirian', 'Aur menguatkan tebing, tebing menahan aur.'],
    [2, 'Lengkapkan: "Dia … surat kepada ibunya."', 'menulis', 'ditulis', 'tertulis', 'Pelaku membuat kerja, jadi guna menulis.'],
    [2, 'Maksud "seperti kacang lupakan kulit"?', 'Lupa jasa atau asal usul', 'Suka makan kacang', 'Rajin bekerja', 'Peribahasa ini menegur orang yang lupa jasa.'],
    [2, 'Lengkapkan: "Dia letih … tetap menyiapkan kerja."', 'tetapi', 'kerana', 'supaya', '"Tetapi" menghubungkan dua perkara yang berlawanan.'],
    [2, 'Maksud simpulan bahasa "buah tangan"?', 'Hadiah atau ole-ole', 'Buah di pokok', 'Jari tangan', 'Buah tangan ialah pemberian semasa berkunjung.'],
    [2, 'Maksud "berat sama dipikul, ringan sama dijinjing"?', 'Bersama dalam susah dan senang', 'Mengangkat barang berat', 'Bekerja seorang diri', 'Peribahasa ini tentang kerjasama.']
  ],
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
  sj: [
    [1, 'Bilakah Tanah Melayu merdeka?', '31 Ogos 1957', '16 September 1963', '1 Januari 1950', 'Kemerdekaan diisytiharkan pada 31 Ogos 1957.'],
    [1, 'Siapakah Perdana Menteri pertama?', 'Tunku Abdul Rahman', 'Tun Abdul Razak', 'Tun Hussein Onn', 'Tunku Abdul Rahman digelar Bapa Kemerdekaan.'],
    [1, 'Hari Malaysia disambut pada…', '16 September', '31 Ogos', '1 Mei', 'Malaysia dibentuk pada 16 September 1963.'],
    [1, 'Siapakah pengasas Kesultanan Melayu Melaka?', 'Parameswara', 'Hang Tuah', 'Tun Perak', 'Parameswara mengasaskan Melaka.'],
    [1, 'Ibu negara Malaysia ialah…', 'Kuala Lumpur', 'Putrajaya', 'Johor Bahru', 'Putrajaya ialah pusat pentadbiran.'],
    [1, 'Berapakah negeri di Malaysia?', '13', '14', '9', 'Ada 13 negeri dan 3 wilayah persekutuan.'],
    [1, 'Bunga kebangsaan Malaysia ialah…', 'bunga raya', 'bunga matahari', 'orkid', 'Bunga raya dipilih sebagai bunga kebangsaan.'],
    [1, 'Lagu kebangsaan Malaysia ialah…', 'Negaraku', 'Rasa Sayang', 'Tanggal 31', 'Kita berdiri tegak semasa Negaraku.'],
    [2, 'Portugis menawan Melaka pada tahun…', '1511', '1641', '1824', 'Portugis menawan Melaka pada 1511.'],
    [2, 'Belanda mengambil Melaka daripada Portugis pada tahun…', '1641', '1511', '1874', 'Belanda berkuasa di Melaka mulai 1641.'],
    [2, 'Perjanjian Pangkor ditandatangani pada tahun…', '1874', '1824', '1909', 'Perjanjian ini membawa Residen British ke Perak.'],
    [2, 'Malayan Union ditubuhkan pada tahun…', '1946', '1948', '1957', 'Ia digantikan oleh Persekutuan Tanah Melayu pada 1948.'],
    [2, 'Malaysia dibentuk pada tahun…', '1963', '1957', '1965', 'Malaysia dibentuk pada 16 September 1963.'],
    [2, 'Residen British pertama di Perak ialah…', 'J.W.W. Birch', 'Frank Swettenham', 'Hugh Low', 'Birch dilantik selepas Perjanjian Pangkor.'],
    [2, 'Rukun Negara diisytiharkan pada tahun…', '1970', '1957', '1963', 'Rukun Negara diisytiharkan pada 31 Ogos 1970.'],
    [2, 'Pendudukan Jepun di Tanah Melayu berakhir pada tahun…', '1945', '1941', '1957', 'Jepun menyerah kalah pada 1945.']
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
    [2, 'Kos makanan 6 token, dijual 10. Untung kasar?', '4 token', '6 token', '16 token', '10 − 6 = 4.'],
    [2, 'Stok lama perlu digunakan…', 'dahulu', 'kemudian', 'dibuang terus', 'Prinsip masuk dahulu, keluar dahulu.']
  ]
};
const beg = {};   // elak soalan berulang: keluarkan semua sebelum ulang
export function ambil(subjek, umur = 12, r = Math.random) {
  if (subjek === 'mt') return { ...soalan(umur < 10 ? 0 : umur < 13 ? 1 : umur < 16 ? 2 : 3, r, r() < .7 ? 'kerja' : 'bank') };
  const tua = umur >= 13, kunci = subjek + (tua ? 2 : 1);
  if (!beg[kunci] || !beg[kunci].length) { const a = BANK[subjek].map((q, i) => [q, i]).filter(([q]) => tua ? q[0] === 2 : q[0] === 1).map(x => x[1]); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } beg[kunci] = a; }
  const [, teks, betul, s1, s2, cara] = BANK[subjek][beg[kunci].pop()], pilihan = [betul, s1, s2]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1));[pilihan[i], pilihan[j]] = [pilihan[j], pilihan[i]]; }
  return { teks, jawapan: betul, pilihan, cara };
}
