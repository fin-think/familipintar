/*! soalan-kafa.js - set soalan tambahan myKAFA (Set 2 & Set 3 bagi setiap subjek).
 *  Set 1 kekal dalam mykafa.html. Format: { question, options:[4], answer: indeks, exp: penjelasan }
 *  PERLU SEMAKAN USTAZ sebelum dianggap muktamad.
 */
window.SET_KAFA = {
  aqidah: [
    [
      { question: "Sifat wajib bagi Allah ada sebanyak...", options: ["13 sifat", "20 sifat", "25 sifat", "99 sifat"], answer: 1, exp: "Sifat wajib bagi Allah ada 20, dan sifat mustahil juga ada 20." },
      { question: "Sifat 'Qidam' bermaksud Allah...", options: ["Kekal", "Sedia ada tanpa permulaan", "Esa", "Berdiri sendiri"], answer: 1, exp: "Qidam bermaksud Allah sedia ada tanpa permulaan. Lawannya ialah Huduth (baharu)." },
      { question: "Lawan bagi sifat 'Baqa'' (kekal) ialah...", options: ["Fana' (binasa)", "'Adam (tiada)", "Huduth (baharu)", "Ta'addud (berbilang)"], answer: 0, exp: "Baqa' bermaksud Allah kekal selama-lamanya. Lawannya Fana', iaitu binasa." },
      { question: "Malaikat yang bertugas menyampaikan wahyu ialah...", options: ["Mikail", "Israfil", "Jibril", "Izrail"], answer: 2, exp: "Malaikat Jibril menyampaikan wahyu daripada Allah kepada para nabi dan rasul." },
      { question: "Malaikat yang mencabut nyawa ialah...", options: ["Izrail", "Ridwan", "Malik", "Mikail"], answer: 0, exp: "Malaikat Izrail (Malakul Maut) bertugas mencabut nyawa." },
      { question: "Kitab Zabur diturunkan kepada Nabi...", options: ["Musa AS", "Isa AS", "Daud AS", "Ibrahim AS"], answer: 2, exp: "Zabur kepada Nabi Daud AS, Taurat kepada Nabi Musa AS, Injil kepada Nabi Isa AS." },
      { question: "Rasul yang terakhir ialah...", options: ["Nabi Isa AS", "Nabi Muhammad SAW", "Nabi Musa AS", "Nabi Adam AS"], answer: 1, exp: "Nabi Muhammad SAW ialah penutup segala nabi dan rasul (Khatamun Nabiyyin)." },
      { question: "Rukun Iman yang keenam ialah beriman kepada...", options: ["Hari Akhirat", "Rasul", "Qada' dan Qadar", "Kitab"], answer: 2, exp: "Rukun Iman keenam ialah beriman kepada qada' dan qadar (ketentuan Allah)." },
      { question: "Lawan bagi sifat Rasul 'Siddiq' (benar) ialah...", options: ["Khianat", "Kizib (dusta)", "Kitman", "Baladah"], answer: 1, exp: "Siddiq bermaksud benar. Lawannya Kizib, iaitu dusta. Mustahil rasul berdusta." },
      { question: "Asma' Allah 'Ar-Razzaq' bermaksud Allah Maha...", options: ["Pengampun", "Pemberi Rezeki", "Mendengar", "Melihat"], answer: 1, exp: "Ar-Razzaq bermaksud Allah Maha Pemberi Rezeki kepada semua makhluk." }
    ],
    [
      { question: "Sifat 'Wahdaniyah' bermaksud Allah...", options: ["Maha Esa", "Maha Kuasa", "Maha Hidup", "Maha Mendengar"], answer: 0, exp: "Wahdaniyah bermaksud Allah Esa pada zat, sifat dan perbuatan-Nya. Lawannya Ta'addud (berbilang)." },
      { question: "Allah tidak sama dengan makhluk. Ini sifat...", options: ["Qiyamuhu binafsihi", "Mukhalafatuhu lil hawadith", "Baqa'", "Wujud"], answer: 1, exp: "Mukhalafatuhu lil hawadith bermaksud Allah bersalahan (berbeza) dengan segala makhluk." },
      { question: "Malaikat yang bertugas menurunkan hujan dan membahagikan rezeki ialah...", options: ["Jibril", "Mikail", "Israfil", "Raqib"], answer: 1, exp: "Malaikat Mikail bertugas menurunkan hujan dan mengagihkan rezeki." },
      { question: "Malaikat yang mencatat amalan baik dan buruk ialah...", options: ["Munkar dan Nakir", "Raqib dan Atid", "Malik dan Ridwan", "Jibril dan Mikail"], answer: 1, exp: "Raqib mencatat amalan baik dan Atid mencatat amalan buruk." },
      { question: "Malaikat yang menyoal manusia di alam kubur ialah...", options: ["Munkar dan Nakir", "Raqib dan Atid", "Israfil", "Ridwan"], answer: 0, exp: "Munkar dan Nakir menyoal manusia di alam kubur (alam barzakh)." },
      { question: "Kitab Injil diturunkan kepada Nabi...", options: ["Daud AS", "Musa AS", "Isa AS", "Muhammad SAW"], answer: 2, exp: "Kitab Injil diturunkan kepada Nabi Isa AS." },
      { question: "Rasul Ulul Azmi ada seramai...", options: ["3 orang", "5 orang", "7 orang", "25 orang"], answer: 1, exp: "Ulul Azmi: Nabi Nuh, Ibrahim, Musa, Isa dan Muhammad. Mereka sangat tabah menghadapi ujian." },
      { question: "Mukjizat terbesar Nabi Muhammad SAW ialah...", options: ["Membelah bulan", "Al-Quran", "Air keluar dari jari", "Israk Mikraj"], answer: 1, exp: "Al-Quran ialah mukjizat terbesar yang kekal hingga hari kiamat." },
      { question: "Alam selepas mati sebelum hari kebangkitan dipanggil...", options: ["Alam roh", "Alam rahim", "Alam barzakh", "Alam dunia"], answer: 2, exp: "Alam barzakh (alam kubur) ialah alam selepas mati hingga hari kebangkitan." },
      { question: "Asma' Allah 'As-Sami'' bermaksud Allah Maha...", options: ["Melihat", "Mendengar", "Mengetahui", "Bijaksana"], answer: 1, exp: "As-Sami' bermaksud Allah Maha Mendengar. Al-Basir pula Maha Melihat." }
    ]
  ],
  ibadah: [
    [
      { question: "Rukun wuduk ada sebanyak...", options: ["4 perkara", "6 perkara", "8 perkara", "13 perkara"], answer: 1, exp: "Rukun wuduk: niat, basuh muka, basuh tangan hingga siku, sapu sebahagian kepala, basuh kaki hingga buku lali, dan tertib." },
      { question: "Antara berikut, yang manakah RUKUN wuduk?", options: ["Berkumur", "Membasuh muka", "Membasuh telinga", "Memberus gigi"], answer: 1, exp: "Membasuh muka ialah rukun wuduk. Berkumur dan membasuh telinga ialah perkara sunat." },
      { question: "Solat Maghrib mempunyai berapa rakaat?", options: ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"], answer: 1, exp: "Solat Maghrib ialah satu-satunya solat fardu yang mempunyai 3 rakaat." },
      { question: "Waktu solat Maghrib bermula apabila...", options: ["Terbit fajar", "Matahari tergelincir", "Matahari terbenam", "Hilang mega merah"], answer: 2, exp: "Waktu Maghrib bermula sebaik sahaja matahari terbenam." },
      { question: "Najis anjing dan babi disucikan dengan cara...", options: ["Lap dengan kain", "Sertu: basuh 7 kali, salah satunya dengan air bercampur tanah", "Basuh sekali", "Jemur di bawah matahari"], answer: 1, exp: "Najis mughallazah mesti disertu: dibasuh 7 kali, salah satunya dengan air bercampur tanah." },
      { question: "Air hujan termasuk dalam jenis air...", options: ["Mutlak (suci lagi menyucikan)", "Musta'mal", "Mutanajjis", "Makruh"], answer: 0, exp: "Air hujan ialah air mutlak: suci dan boleh digunakan untuk bersuci." },
      { question: "Antara perkara yang membatalkan puasa ialah...", options: ["Mandi", "Makan dengan sengaja", "Tidur", "Menggosok gigi tanpa menelan"], answer: 1, exp: "Makan atau minum dengan sengaja membatalkan puasa. Jika terlupa, puasa tidak batal." },
      { question: "Sunat berbuka puasa dengan...", options: ["Kek", "Tamar (kurma)", "Mi goreng", "Air bergas"], answer: 1, exp: "Nabi SAW berbuka dengan tamar (kurma). Jika tiada, dengan air." },
      { question: "Solat Jumaat wajib ke atas...", options: ["Semua orang", "Lelaki Muslim yang mukalaf dan bermukim", "Kanak-kanak", "Wanita sahaja"], answer: 1, exp: "Solat Jumaat wajib atas lelaki Muslim yang baligh, berakal dan bermukim." },
      { question: "Solat jenazah mempunyai...", options: ["4 takbir tanpa rukuk dan sujud", "2 rakaat", "4 rakaat", "Rukuk dan sujud"], answer: 0, exp: "Solat jenazah dilakukan secara berdiri dengan 4 kali takbir, tanpa rukuk dan sujud." }
    ],
    [
      { question: "Rukun solat ada sebanyak...", options: ["6 perkara", "10 perkara", "13 perkara", "17 perkara"], answer: 2, exp: "Rukun solat ada 13, bermula dengan niat dan diakhiri dengan tertib." },
      { question: "Rukun wuduk yang pertama ialah...", options: ["Membasuh muka", "Niat", "Membasuh tangan", "Tertib"], answer: 1, exp: "Niat ialah rukun wuduk yang pertama. Ia dilakukan ketika air mula terkena muka." },
      { question: "Solat Subuh mempunyai berapa rakaat?", options: ["2 rakaat", "3 rakaat", "4 rakaat", "1 rakaat"], answer: 0, exp: "Solat Subuh ialah 2 rakaat." },
      { question: "Sujud sahwi dilakukan kerana...", options: ["Bersyukur", "Terlupa sesuatu dalam solat", "Membaca ayat sajdah", "Selepas solat"], answer: 1, exp: "Sujud sahwi dilakukan apabila terlupa atau ragu-ragu dalam solat, seperti terlupa tahiyat awal." },
      { question: "Air yang sudah digunakan untuk wuduk wajib dipanggil...", options: ["Air mutlak", "Air musta'mal", "Air mutanajjis", "Air musyammas"], answer: 1, exp: "Air musta'mal suci tetapi tidak boleh digunakan lagi untuk bersuci." },
      { question: "Rukun mandi wajib ialah niat dan...", options: ["Berkumur", "Meratakan air ke seluruh badan", "Membasuh kaki sahaja", "Membaca doa"], answer: 1, exp: "Rukun mandi wajib ada dua: niat dan meratakan air ke seluruh anggota badan." },
      { question: "Tayammum dilakukan dengan menyapu debu ke...", options: ["Seluruh badan", "Muka dan dua tangan hingga siku", "Kepala dan kaki", "Kaki sahaja"], answer: 1, exp: "Tayammum: sapu debu tanah yang suci ke muka, kemudian ke kedua-dua tangan hingga siku." },
      { question: "Solat yang boleh diqasarkan (dipendekkan) ialah solat...", options: ["Subuh", "Maghrib", "Zohor, Asar dan Isyak", "Semua solat"], answer: 2, exp: "Qasar hanya untuk solat 4 rakaat (Zohor, Asar, Isyak) yang dipendekkan menjadi 2 rakaat." },
      { question: "Ibadah haji ialah Rukun Islam yang ke...", options: ["Tiga", "Empat", "Lima", "Dua"], answer: 2, exp: "Haji ialah Rukun Islam kelima, wajib sekali seumur hidup bagi yang mampu." },
      { question: "Istinjak menggunakan batu memerlukan sekurang-kurangnya...", options: ["1 biji", "2 biji", "3 biji", "7 biji"], answer: 2, exp: "Istinjak dengan batu memerlukan sekurang-kurangnya 3 kali sapuan (3 biji batu atau 3 penjuru) sehingga bersih." }
    ]
  ],
  sirah: [
    [
      { question: "Nabi Muhammad SAW dilahirkan pada 12...", options: ["Ramadan", "Rabiulawal", "Syawal", "Muharam"], answer: 1, exp: "Menurut pendapat masyhur, Nabi SAW lahir pada 12 Rabiulawal Tahun Gajah di Makkah." },
      { question: "Nama ibu Nabi Muhammad SAW ialah...", options: ["Halimatus Saadiah", "Aminah binti Wahab", "Khadijah", "Fatimah"], answer: 1, exp: "Ibu kandung Nabi SAW ialah Aminah binti Wahab." },
      { question: "Nabi Muhammad SAW diangkat menjadi rasul ketika berumur...", options: ["25 tahun", "30 tahun", "40 tahun", "53 tahun"], answer: 2, exp: "Nabi SAW menerima wahyu pertama dan diangkat menjadi rasul pada umur 40 tahun." },
      { question: "Lelaki dewasa pertama yang memeluk Islam ialah...", options: ["Umar al-Khattab", "Abu Bakar as-Siddiq", "Uthman bin Affan", "Hamzah"], answer: 1, exp: "Abu Bakar as-Siddiq ialah lelaki dewasa pertama memeluk Islam. Kanak-kanak pertama ialah Ali." },
      { question: "Muazzin pertama dalam Islam ialah...", options: ["Bilal bin Rabah", "Zaid bin Harithah", "Ammar bin Yasir", "Abu Hurairah"], answer: 0, exp: "Bilal bin Rabah dilantik oleh Nabi SAW sebagai muazzin kerana suaranya yang merdu." },
      { question: "Tahun Dukacita ialah tahun wafatnya...", options: ["Aminah dan Abdullah", "Khadijah dan Abu Talib", "Hamzah dan Ali", "Abu Bakar dan Umar"], answer: 1, exp: "Nabi SAW sangat sedih apabila isteri baginda Khadijah dan bapa saudara baginda Abu Talib wafat pada tahun yang sama." },
      { question: "Perintah solat fardu lima waktu diterima ketika peristiwa...", options: ["Hijrah", "Israk Mikraj", "Perang Badar", "Fathu Makkah"], answer: 1, exp: "Perintah solat fardu lima waktu diterima ketika Israk Mikraj." },
      { question: "Semasa hijrah, Nabi SAW bersembunyi di Gua Thur bersama...", options: ["Ali bin Abi Talib", "Abu Bakar as-Siddiq", "Umar al-Khattab", "Bilal"], answer: 1, exp: "Abu Bakar as-Siddiq menemani Nabi SAW semasa hijrah dan bersembunyi di Gua Thur." },
      { question: "Cadangan menggali parit dalam Perang Khandak diberikan oleh...", options: ["Salman al-Farisi", "Khalid al-Walid", "Abu Bakar", "Hamzah"], answer: 0, exp: "Salman al-Farisi mencadangkan parit digali untuk mempertahankan Madinah." },
      { question: "Nabi Muhammad SAW wafat ketika berumur...", options: ["40 tahun", "53 tahun", "60 tahun", "63 tahun"], answer: 3, exp: "Nabi SAW wafat di Madinah pada umur 63 tahun." }
    ],
    [
      { question: "Selepas ibunya wafat, Nabi SAW dipelihara oleh datuknya...", options: ["Abu Talib", "Abdul Muttalib", "Abu Lahab", "Abbas"], answer: 1, exp: "Abdul Muttalib memelihara Nabi SAW. Selepas datuknya wafat, Abu Talib pula menjaga baginda." },
      { question: "Ibu Nabi SAW wafat ketika baginda berumur...", options: ["2 tahun", "6 tahun", "8 tahun", "12 tahun"], answer: 1, exp: "Aminah wafat ketika Nabi SAW berumur 6 tahun, dalam perjalanan pulang dari Madinah." },
      { question: "Gelaran 'Al-Amin' bagi Nabi SAW bermaksud...", options: ["Yang pemurah", "Yang dipercayai", "Yang berani", "Yang bijak"], answer: 1, exp: "Penduduk Makkah menggelar Nabi SAW Al-Amin kerana baginda sangat jujur dan amanah." },
      { question: "Penduduk Madinah yang membantu Nabi SAW dipanggil...", options: ["Muhajirin", "Ansar", "Quraisy", "Badwi"], answer: 1, exp: "Ansar bermaksud penolong. Muhajirin pula ialah orang yang berhijrah dari Makkah." },
      { question: "Khalifah Islam yang kedua ialah...", options: ["Abu Bakar", "Umar al-Khattab", "Uthman bin Affan", "Ali bin Abi Talib"], answer: 1, exp: "Umar al-Khattab ialah khalifah kedua, digelar al-Faruq (pembeza antara hak dan batil)." },
      { question: "Saidina Uthman digelar 'Zun Nurain' kerana...", options: ["Berkahwin dengan dua puteri Nabi SAW", "Mempunyai dua mata", "Membina dua masjid", "Kaya raya"], answer: 0, exp: "Zun Nurain bermaksud 'yang memiliki dua cahaya'. Beliau berkahwin dengan Ruqayyah dan Ummu Kalthum." },
      { question: "Bapa saudara Nabi SAW yang digelar 'Singa Allah' ialah...", options: ["Abu Talib", "Hamzah bin Abdul Muttalib", "Abbas", "Abu Lahab"], answer: 1, exp: "Hamzah digelar Asadullah (Singa Allah) kerana keberaniannya. Beliau syahid dalam Perang Uhud." },
      { question: "Perjanjian Hudaibiyah dimeterai pada tahun...", options: ["2 Hijrah", "6 Hijrah", "8 Hijrah", "10 Hijrah"], answer: 1, exp: "Perjanjian Hudaibiyah antara umat Islam dan Quraisy berlaku pada tahun 6 Hijrah." },
      { question: "Pembukaan kota Makkah (Fathu Makkah) berlaku pada tahun...", options: ["2 Hijrah", "5 Hijrah", "8 Hijrah", "11 Hijrah"], answer: 2, exp: "Fathu Makkah berlaku pada tahun 8 Hijrah tanpa pertumpahan darah yang besar." },
      { question: "Dalam Perang Uhud, tentera Islam tewas kerana...", options: ["Bilangan sedikit", "Pasukan pemanah meninggalkan bukit", "Tiada senjata", "Hujan lebat"], answer: 1, exp: "Pasukan pemanah turun dari bukit untuk mengambil harta rampasan, melanggar arahan Nabi SAW." }
    ]
  ],
  adab: [
    [
      { question: "Apabila mula makan, kita hendaklah membaca...", options: ["Alhamdulillah", "Bismillah", "Astaghfirullah", "Subhanallah"], answer: 1, exp: "Mulakan makan dengan Bismillah dan akhiri dengan Alhamdulillah." },
      { question: "Adab ketika minum ialah...", options: ["Minum sambil berdiri dan berlari", "Duduk dan minum dengan tangan kanan", "Minum sekali teguk", "Bernafas dalam gelas"], answer: 1, exp: "Sunnah minum ialah duduk, guna tangan kanan dan minum dengan beberapa teguk." },
      { question: "Ketika menguap, kita hendaklah...", options: ["Membuka mulut luas", "Menutup mulut dengan tangan", "Bersuara kuat", "Ketawa"], answer: 1, exp: "Tutup mulut dengan tangan ketika menguap. Menguap datang daripada syaitan, jadi tahanlah sedaya mungkin." },
      { question: "Sebelum masuk ke rumah orang, kita hendaklah...", options: ["Terus masuk", "Memberi salam dan meminta izin", "Mengetuk tingkap kuat-kuat", "Menjerit nama tuan rumah"], answer: 1, exp: "Beri salam dan minta izin sehingga tiga kali. Jika tiada jawapan, kita pulang." },
      { question: "Apabila masuk masjid, disunatkan solat...", options: ["Dhuha", "Tahiyatul masjid", "Tahajjud", "Witir"], answer: 1, exp: "Solat sunat tahiyatul masjid (2 rakaat) dilakukan sebelum duduk sebagai penghormatan kepada masjid." },
      { question: "Sunnah ketika tidur ialah mengiring ke sebelah...", options: ["Kiri", "Kanan", "Meniarap", "Terlentang"], answer: 1, exp: "Nabi SAW tidur mengiring ke kanan." },
      { question: "Ketika memakai kasut, kita mulakan dengan kaki...", options: ["Kiri", "Kanan", "Mana-mana", "Serentak"], answer: 1, exp: "Pakai kasut dengan kaki kanan dahulu, dan tanggalkan dengan kaki kiri dahulu." },
      { question: "Kita dilarang berkata 'ah' kepada...", options: ["Kawan", "Ibu bapa", "Haiwan", "Diri sendiri"], answer: 1, exp: "Allah melarang kita berkata 'ah' atau meninggikan suara kepada ibu bapa (Surah al-Isra' ayat 23)." },
      { question: "Jawapan bagi ucapan 'Assalamualaikum' ialah...", options: ["Alhamdulillah", "Waalaikumussalam", "Insya-Allah", "Masya-Allah"], answer: 1, exp: "Menjawab salam dengan 'Waalaikumussalam' hukumnya wajib." },
      { question: "Sebelum membaca al-Quran, kita disunatkan membaca...", options: ["Ta'awuz (A'uzubillah...)", "Doa makan", "Doa tidur", "Doa naik kenderaan"], answer: 0, exp: "Baca ta'awuz untuk berlindung daripada syaitan, kemudian basmalah." }
    ],
    [
      { question: "Apabila makan bersama, kita hendaklah mengambil makanan yang...", options: ["Paling jauh", "Paling dekat dengan kita", "Paling sedap sahaja", "Di pinggan orang lain"], answer: 1, exp: "Nabi SAW mengajar kita makan makanan yang dekat dengan kita." },
      { question: "Ketika bercakap dengan orang tua, kita hendaklah...", options: ["Bercakap dengan lemah lembut", "Menengking", "Membelakangkan mereka", "Bermain telefon"], answer: 0, exp: "Hormati orang tua dengan bercakap sopan dan lemah lembut." },
      { question: "Antara adab berjiran ialah...", options: ["Membuat bising pada waktu malam", "Tidak menyakiti jiran", "Membuang sampah di depan rumah jiran", "Tidak bertegur sapa"], answer: 1, exp: "Nabi SAW berpesan supaya memuliakan jiran dan tidak menyakiti mereka." },
      { question: "Apabila menyikat rambut, sunat dimulakan dari sebelah...", options: ["Kiri", "Kanan", "Belakang", "Hadapan sahaja"], answer: 1, exp: "Nabi SAW suka memulakan perkara yang baik dengan sebelah kanan." },
      { question: "Ketika memakai baju, kita mulakan dengan tangan...", options: ["Kiri", "Kanan", "Serentak", "Mana-mana"], answer: 1, exp: "Pakai pakaian dengan anggota kanan dahulu, dan tanggalkan dengan anggota kiri dahulu." },
      { question: "Adab menerima tetamu ialah...", options: ["Memuliakan dan menjamu tetamu", "Membiarkan tetamu di luar", "Bermasam muka", "Menyuruh tetamu pulang cepat"], answer: 0, exp: "Memuliakan tetamu ialah tanda beriman kepada Allah dan hari akhirat." },
      { question: "Apabila sakit, kita hendaklah...", options: ["Mengeluh dan marah", "Bersabar dan berdoa", "Menyalahkan orang lain", "Enggan makan ubat"], answer: 1, exp: "Sakit ialah ujian. Bersabar, berdoa dan berubat, insya-Allah dosa diampunkan." },
      { question: "Niat yang betul ketika menuntut ilmu ialah...", options: ["Untuk menunjuk-nunjuk", "Ikhlas kerana Allah", "Supaya dipuji", "Untuk bergaduh"], answer: 1, exp: "Tuntutlah ilmu dengan ikhlas kerana Allah supaya ilmu itu berkat." },
      { question: "Ketika keluar rumah, kita disunatkan...", options: ["Membaca doa keluar rumah", "Berlari", "Menghempas pintu", "Diam sahaja"], answer: 0, exp: "Bacalah doa keluar rumah: 'Bismillahi tawakkaltu 'alallah...' untuk memohon perlindungan Allah." },
      { question: "Apabila mendengar azan, kita hendaklah...", options: ["Terus bermain", "Berhenti bercakap dan menjawab azan", "Menutup telinga", "Menguatkan radio"], answer: 1, exp: "Sunat diam dan menjawab azan, kemudian membaca doa selepas azan." }
    ]
  ],
  tajwid: [
    [
      { question: "Huruf Izhar Halqi ada sebanyak...", options: ["4 huruf", "6 huruf", "15 huruf", "2 huruf"], answer: 1, exp: "Huruf Izhar Halqi ada 6, iaitu huruf halkum: ء ه ع ح غ خ." },
      { question: "Hukum nun mati dan tanwin ada sebanyak...", options: ["2", "3", "4", "6"], answer: 2, exp: "Hukum nun mati dan tanwin ada 4: Izhar, Idgham, Iqlab dan Ikhfa'." },
      { question: "Hukum mim mati ada sebanyak...", options: ["2", "3", "4", "5"], answer: 1, exp: "Hukum mim mati ada 3: Ikhfa' Syafawi, Idgham Mithlain dan Izhar Syafawi." },
      { question: "Mim mati bertemu huruf Ba (ب) dibaca...", options: ["Izhar Syafawi", "Ikhfa' Syafawi", "Idgham Mithlain", "Iqlab"], answer: 1, exp: "Mim mati bertemu Ba dibaca Ikhfa' Syafawi: samar-samar dengan dengung." },
      { question: "Mim mati bertemu Mim dibaca...", options: ["Idgham Mithlain", "Izhar Syafawi", "Ikhfa' Haqiqi", "Qalqalah"], answer: 0, exp: "Mim mati bertemu mim dimasukkan (Idgham Mithlain) dengan dengung." },
      { question: "Alif Lam Syamsiah dibaca secara...", options: ["Jelas (Izhar)", "Dimasukkan (Idgham)", "Dengung panjang", "Lantunan"], answer: 1, exp: "Alif Lam Syamsiah dimasukkan ke huruf selepasnya, contohnya اَلشَّمْسُ (asy-syamsu)." },
      { question: "Mad Wajib Muttasil ialah huruf mad bertemu hamzah dalam...", options: ["Satu kalimah", "Dua kalimah", "Akhir ayat", "Awal surah"], answer: 0, exp: "Mad Wajib Muttasil: huruf mad dan hamzah dalam satu kalimah, dibaca 4 atau 5 harakat." },
      { question: "Mad Lazim dibaca panjang...", options: ["2 harakat", "4 harakat", "6 harakat", "1 harakat"], answer: 2, exp: "Mad Lazim wajib dibaca 6 harakat." },
      { question: "Tanda waqaf 'لا' bermaksud...", options: ["Wajib berhenti", "Dilarang berhenti", "Harus berhenti atau terus", "Lebih baik berhenti"], answer: 1, exp: "لا bermaksud dilarang berhenti di situ kerana boleh mengubah makna." },
      { question: "Huruf Qalqalah ada sebanyak...", options: ["3 huruf", "5 huruf", "6 huruf", "15 huruf"], answer: 1, exp: "Huruf Qalqalah ada 5: ق ط ب ج د (قُطْبُ جَدٍّ)." }
    ],
    [
      { question: "Nun mati bertemu huruf Ya (ي) dibaca...", options: ["Idgham Maal Ghunnah", "Idgham Bila Ghunnah", "Izhar", "Iqlab"], answer: 0, exp: "Ya ialah salah satu huruf يَنْمُو, jadi dibaca Idgham Maal Ghunnah (dengan dengung)." },
      { question: "Tanwin bertemu huruf Lam (ل) dibaca...", options: ["Idgham Maal Ghunnah", "Idgham Bila Ghunnah", "Ikhfa'", "Izhar"], answer: 1, exp: "Lam dan Ra ialah huruf Idgham Bila Ghunnah: dimasukkan tanpa dengung." },
      { question: "Mim mati bertemu huruf selain Mim dan Ba dibaca...", options: ["Izhar Syafawi", "Ikhfa' Syafawi", "Idgham Mithlain", "Iqlab"], answer: 0, exp: "Izhar Syafawi: mim mati dibaca jelas di bibir tanpa dengung." },
      { question: "Huruf Alif Lam Qamariah ada sebanyak...", options: ["6 huruf", "14 huruf", "15 huruf", "28 huruf"], answer: 1, exp: "Huruf Qamariah ada 14 dan huruf Syamsiah juga ada 14." },
      { question: "Mad Jaiz Munfasil ialah huruf mad bertemu hamzah dalam...", options: ["Satu kalimah", "Dua kalimah", "Huruf bersabdu", "Waqaf"], answer: 1, exp: "Mad Jaiz Munfasil: huruf mad di hujung kalimah, hamzah di awal kalimah berikutnya. Dibaca 2, 4 atau 5 harakat." },
      { question: "Mad 'Aridh Lissukun berlaku apabila...", options: ["Berhenti (waqaf) pada huruf selepas mad", "Bertemu hamzah", "Ada sabdu", "Awal ayat"], answer: 0, exp: "Apabila waqaf pada huruf selepas huruf mad, dibaca 2, 4 atau 6 harakat." },
      { question: "Qalqalah Kubra berlaku apabila huruf qalqalah...", options: ["Di tengah kalimah", "Diwaqafkan di hujung bacaan", "Berbaris atas", "Bersabdu di awal"], answer: 1, exp: "Qalqalah Kubra (besar) berlaku apabila berhenti pada huruf qalqalah di hujung bacaan." },
      { question: "Lafaz Allah dibaca tebal (tafkhim) apabila huruf sebelumnya berbaris...", options: ["Bawah", "Atas atau hadapan", "Mati", "Tanwin bawah"], answer: 1, exp: "Lam Jalalah dibaca tebal jika sebelumnya baris atas atau hadapan, dan nipis jika baris bawah." },
      { question: "Dengung (ghunnah) dibaca selama...", options: ["1 harakat", "2 harakat", "4 harakat", "6 harakat"], answer: 1, exp: "Kadar dengung ialah 2 harakat." },
      { question: "Tanda waqaf 'ج' bermaksud...", options: ["Wajib berhenti", "Dilarang berhenti", "Harus berhenti atau terus", "Wajib terus"], answer: 2, exp: "ج (jaiz) bermaksud harus: boleh berhenti atau terus membaca." }
    ]
  ],
  arab: [
    [
      { question: "<span class='arabic-text'>قَلَمٌ</span> bermaksud...", options: ["Buku", "Pen", "Beg", "Meja"], answer: 1, exp: "قَلَمٌ (qalamun) bermaksud pen." },
      { question: "<span class='arabic-text'>كِتَابٌ</span> bermaksud...", options: ["Buku", "Pintu", "Kerusi", "Rumah"], answer: 0, exp: "كِتَابٌ (kitaabun) bermaksud buku." },
      { question: "<span class='arabic-text'>بَيْتٌ</span> bermaksud...", options: ["Sekolah", "Masjid", "Rumah", "Kedai"], answer: 2, exp: "بَيْتٌ (baitun) bermaksud rumah." },
      { question: "Erti bagi <span class='arabic-text'>أُمٌّ</span> ialah...", options: ["Bapa", "Ibu", "Kakak", "Datuk"], answer: 1, exp: "أُمٌّ (ummun) bermaksud ibu." },
      { question: "<span class='arabic-text'>شَمْسٌ</span> bermaksud...", options: ["Bulan", "Bintang", "Matahari", "Langit"], answer: 2, exp: "شَمْسٌ (syamsun) bermaksud matahari. Bulan ialah قَمَرٌ." },
      { question: "Nombor <span class='arabic-text'>خَمْسَةٌ</span> ialah...", options: ["3", "5", "7", "9"], answer: 1, exp: "خَمْسَةٌ (khamsatun) ialah 5." },
      { question: "<span class='arabic-text'>يَدٌ</span> bermaksud...", options: ["Kaki", "Kepala", "Tangan", "Mata"], answer: 2, exp: "يَدٌ (yadun) bermaksud tangan. Kaki ialah رِجْلٌ." },
      { question: "<span class='arabic-text'>هُوَ</span> bermaksud...", options: ["Dia (lelaki)", "Dia (perempuan)", "Saya", "Kami"], answer: 0, exp: "هُوَ (huwa) untuk lelaki dan هِيَ (hiya) untuk perempuan." },
      { question: "<span class='arabic-text'>يَوْمُ الْجُمُعَةِ</span> ialah hari...", options: ["Khamis", "Jumaat", "Sabtu", "Ahad"], answer: 1, exp: "يَوْمُ الْجُمُعَةِ ialah hari Jumaat." },
      { question: "Warna <span class='arabic-text'>أَحْمَرُ</span> ialah...", options: ["Merah", "Hijau", "Putih", "Hitam"], answer: 0, exp: "أَحْمَرُ (ahmaru) bermaksud merah." }
    ],
    [
      { question: "<span class='arabic-text'>بَابٌ</span> bermaksud...", options: ["Tingkap", "Pintu", "Dinding", "Lantai"], answer: 1, exp: "بَابٌ (baabun) bermaksud pintu." },
      { question: "<span class='arabic-text'>مَدْرَسَةٌ</span> bermaksud...", options: ["Sekolah", "Guru", "Murid", "Kelas"], answer: 0, exp: "مَدْرَسَةٌ (madrasatun) bermaksud sekolah." },
      { question: "<span class='arabic-text'>قَمَرٌ</span> bermaksud...", options: ["Matahari", "Bulan", "Awan", "Hujan"], answer: 1, exp: "قَمَرٌ (qamarun) bermaksud bulan." },
      { question: "Erti bagi <span class='arabic-text'>أَخٌ</span> ialah...", options: ["Saudara lelaki", "Saudara perempuan", "Ibu", "Bapa"], answer: 0, exp: "أَخٌ (akhun) bermaksud saudara lelaki. Saudara perempuan ialah أُخْتٌ." },
      { question: "Nombor <span class='arabic-text'>ثَلَاثَةٌ</span> ialah...", options: ["2", "3", "6", "8"], answer: 1, exp: "ثَلَاثَةٌ (thalaathatun) ialah 3." },
      { question: "Nombor <span class='arabic-text'>عَشَرَةٌ</span> ialah...", options: ["8", "9", "10", "11"], answer: 2, exp: "عَشَرَةٌ ('asyaratun) ialah 10." },
      { question: "<span class='arabic-text'>رَأْسٌ</span> bermaksud...", options: ["Kepala", "Hidung", "Mulut", "Perut"], answer: 0, exp: "رَأْسٌ (ra'sun) bermaksud kepala." },
      { question: "<span class='arabic-text'>نَحْنُ</span> bermaksud...", options: ["Saya", "Kami / Kita", "Mereka", "Kamu"], answer: 1, exp: "نَحْنُ (nahnu) bermaksud kami atau kita." },
      { question: "<span class='arabic-text'>كَبِيرٌ</span> bermaksud...", options: ["Kecil", "Besar", "Panjang", "Pendek"], answer: 1, exp: "كَبِيرٌ (kabiirun) bermaksud besar. Kecil ialah صَغِيرٌ." },
      { question: "Warna <span class='arabic-text'>أَبْيَضُ</span> ialah...", options: ["Hitam", "Kuning", "Putih", "Biru"], answer: 2, exp: "أَبْيَضُ (abyadhu) bermaksud putih. Hitam ialah أَسْوَدُ." }
    ]
  ],
  jawi: [
    [
      { question: "Ejaan 'Ibu' dalam Jawi ialah...", options: ["ايبو", "ابو", "ايبوه", "عيبو"], answer: 0, exp: "Ibu dieja ايبو. Bunyi 'i' di awal ditulis alif + ya, dan 'u' di hujung ditulis wau." },
      { question: "Ejaan 'Bapa' ialah...", options: ["باڤا", "باڤ", "بڤ", "بافا"], answer: 1, exp: "Bapa dieja باڤ. Bunyi 'p' ditulis dengan huruf pa (ڤ)." },
      { question: "Ejaan 'Saya' ialah...", options: ["ساي", "سايا", "سيا", "صاي"], answer: 0, exp: "Saya dieja ساي." },
      { question: "Ejaan 'Ikan' ialah...", options: ["ايكن", "يكن", "ايكان", "عيكن"], answer: 0, exp: "Ikan dieja ايكن." },
      { question: "Ejaan 'Guru' ialah...", options: ["ݢورو", "غورو", "كورو", "ݢرو"], answer: 0, exp: "Guru dieja ݢورو. Bunyi 'g' ditulis dengan huruf ga (ݢ), bukan ghain (غ)." },
      { question: "Ejaan 'Mata' ialah...", options: ["ماتا", "مات", "مت", "ماته"], answer: 1, exp: "Mata dieja مات." },
      { question: "Ejaan 'Hari' ialah...", options: ["هاري", "حاري", "هري", "هارى"], answer: 0, exp: "Hari dieja هاري dengan huruf ha (ه)." },
      { question: "Ejaan 'Sekolah' ialah...", options: ["سكوله", "سكولا", "سيكوله", "سکول"], answer: 0, exp: "Sekolah dieja سكوله. Bunyi 'ah' di hujung ditulis dengan ha (ه)." },
      { question: "Ejaan 'Doa' mengikut istilah asal Arab ialah...", options: ["دوا", "دعا", "دوءا", "ضعا"], answer: 1, exp: "Doa ialah perkataan Arab, jadi dieja ikut ejaan asal: دعا." },
      { question: "Ejaan 'Iman' ialah...", options: ["ايمان", "يمان", "إيمن", "عيمان"], answer: 0, exp: "Iman ialah perkataan Arab, dieja ايمان." }
    ],
    [
      { question: "Ejaan 'Nasi' ialah...", options: ["ناسي", "نسي", "ناسى", "ناصي"], answer: 0, exp: "Nasi dieja ناسي." },
      { question: "Ejaan 'Kaki' ialah...", options: ["كاكي", "ككي", "قاقي", "كاكى"], answer: 0, exp: "Kaki dieja كاكي. Bunyi 'k' dalam perkataan Melayu ditulis dengan kaf (ك)." },
      { question: "Ejaan 'Bulan' ialah...", options: ["بولن", "بولان", "بلن", "بولنا"], answer: 0, exp: "Bulan dieja بولن." },
      { question: "Ejaan 'Padi' ialah...", options: ["ڤادي", "فادي", "ڤدي", "بادي"], answer: 0, exp: "Padi dieja ڤادي. Bunyi 'p' ditulis dengan pa (ڤ), bukan fa (ف)." },
      { question: "Ejaan 'Bintang' ialah...", options: ["بينتڠ", "بنتڠ", "بينتاڠ", "بينتغ"], answer: 0, exp: "Bintang dieja بينتڠ. Bunyi 'ng' ditulis dengan nga (ڠ)." },
      { question: "Ejaan 'Gajah' ialah...", options: ["ݢاجه", "غاجه", "ݢجه", "ݢاجا"], answer: 0, exp: "Gajah dieja ݢاجه: ga (ݢ) untuk 'g' dan ha (ه) untuk 'ah' di hujung." },
      { question: "Ejaan 'Kita' ialah...", options: ["كيت", "كيتا", "قيت", "كت"], answer: 0, exp: "Kita dieja كيت." },
      { question: "Ejaan 'Sabar' mengikut istilah asal Arab ialah...", options: ["سبر", "صبر", "سابر", "صابر"], answer: 1, exp: "Sabar ialah perkataan Arab, jadi dieja ikut ejaan asal: صبر." },
      { question: "Ejaan 'Sedekah' ialah...", options: ["سديقه", "صدقه", "سدقه", "صديقة"], answer: 1, exp: "Sedekah berasal daripada perkataan Arab صدقة, dan dalam Jawi dieja صدقه." },
      { question: "Ejaan 'Air' ialah...", options: ["اءير", "اير", "عير", "ائير"], answer: 0, exp: "Air dieja اءير. Hamzah (ء) ditulis selepas alif kerana dua vokal 'a' dan 'i' berturutan." }
    ]
  ]
};
