/* bandar-bacaan.js - bacaan dalam solat (Arab, rumi, maksud), susunan lazim mazhab Syafi'i di Malaysia.
 * Setiap baris: [arab, rumi, maksud, ulang]. Kunci = nombor gerakan dalam LANGKAH (bandar.html).
 * Untuk betulkan teks, ubah di sini sahaja. Perlu disemak ustaz sebelum dibuka kepada semua.
 */
const BACAAN = {
  1: [['اللهُ أَكْبَرُ', 'Allahu akbar', 'Allah Maha Besar.']],
  2: [
    { tajuk: 'Doa iftitah', nota: 'Sunat, pada rakaat pertama' },
    ['اللهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللهِ بُكْرَةً وَأَصِيلًا', 'Allahu akbar kabira, walhamdu lillahi kathira, wa subhanallahi bukratan wa asila', 'Allah Maha Besar sebesar-besarnya, segala puji yang banyak bagi Allah, dan Maha Suci Allah pagi dan petang.'],
    ['وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ', "Wajjahtu wajhiya lillazi fataras samawati wal arda hanifan musliman wa ma ana minal musyrikin", 'Aku hadapkan wajahku kepada Yang mencipta langit dan bumi, dengan lurus dan berserah diri, dan aku bukan daripada golongan yang menyekutukan Allah.'],
    ['إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ', "Inna solati wa nusuki wa mahyaya wa mamati lillahi rabbil 'alamin", 'Sesungguhnya solatku, ibadahku, hidupku dan matiku hanya untuk Allah, Tuhan sekalian alam.'],
    ['لَا شَرِيكَ لَهُ وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ', 'La syarika lahu wa bizalika umirtu wa ana minal muslimin', 'Tiada sekutu bagi-Nya. Itulah yang diperintahkan kepadaku, dan aku daripada kalangan orang Islam.'],
    { tajuk: 'Al-Fatihah', nota: 'Wajib setiap rakaat' },
    ['بِسْمِ اللهِ الرَّحْمَٰنِ الرَّحِيمِ', 'Bismillahir rahmanir rahim', 'Dengan nama Allah, Yang Maha Pemurah, lagi Maha Penyayang.'],
    ['الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', "Alhamdu lillahi rabbil 'alamin", 'Segala puji bagi Allah, Tuhan sekalian alam.'],
    ['الرَّحْمَٰنِ الرَّحِيمِ', 'Ar-rahmanir rahim', 'Yang Maha Pemurah, lagi Maha Penyayang.'],
    ['مَالِكِ يَوْمِ الدِّينِ', 'Maliki yaumid din', 'Yang menguasai hari pembalasan.'],
    ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', "Iyyaka na'budu wa iyyaka nasta'in", 'Hanya Engkau yang kami sembah, dan hanya kepada Engkau kami minta pertolongan.'],
    ['اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', 'Ihdinas siratal mustaqim', 'Tunjukkanlah kami jalan yang lurus.'],
    ['صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', "Siratal lazina an'amta 'alaihim ghairil maghdubi 'alaihim wa lad dallin", 'Jalan orang yang Engkau beri nikmat, bukan jalan orang yang dimurkai, dan bukan jalan orang yang sesat.'],
    ['آمِينَ', 'Amin', 'Ya Allah, perkenankanlah.']
  ],
  3: [['سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ', "Subhana rabbiyal 'azimi wa bihamdih", 'Maha Suci Tuhanku Yang Maha Agung, dan dengan memuji-Nya.', 3]],
  4: [
    ['سَمِعَ اللهُ لِمَنْ حَمِدَهُ', "Sami'allahu liman hamidah", 'Allah mendengar orang yang memuji-Nya.'],
    ['رَبَّنَا لَكَ الْحَمْدُ', 'Rabbana lakal hamd', 'Wahai Tuhan kami, bagi Engkau segala puji.']
  ],
  5: [['سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ', "Subhana rabbiyal a'la wa bihamdih", 'Maha Suci Tuhanku Yang Maha Tinggi, dan dengan memuji-Nya.', 3]],
  6: [['رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي', "Rabbighfir li warhamni wajburni warfa'ni warzuqni wahdini wa 'afini wa'fu 'anni", 'Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, angkatlah darjatku, berilah aku rezeki, tunjukkanlah aku jalan, sihatkanlah aku dan maafkanlah aku.']],
  8: [
    { tajuk: 'Tahiyat', nota: 'Bacaan duduk akhir' },
    ['التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ', 'At-tahiyyatul mubarakatus solawatut tayyibatu lillah', 'Segala penghormatan yang berkat, serta segala solat dan kebaikan adalah bagi Allah.'],
    ['السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ', "Assalamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh", 'Salam sejahtera ke atasmu wahai Nabi, serta rahmat Allah dan keberkatan-Nya.'],
    ['السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللهِ الصَّالِحِينَ', "Assalamu 'alaina wa 'ala 'ibadillahis solihin", 'Salam sejahtera ke atas kami dan hamba-hamba Allah yang soleh.'],
    ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ', 'Asyhadu alla ilaha illallah, wa asyhadu anna Muhammadar rasulullah', 'Aku bersaksi tiada Tuhan melainkan Allah, dan aku bersaksi Nabi Muhammad ialah pesuruh Allah.'],
    { tajuk: 'Selawat', nota: '' },
    ['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', "Allahumma solli 'ala Muhammad wa 'ala ali Muhammad", 'Ya Allah, berilah rahmat ke atas Nabi Muhammad dan keluarganya.'],
    ['كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ', "Kama sollaita 'ala Ibrahim wa 'ala ali Ibrahim", 'Seperti Engkau beri rahmat ke atas Nabi Ibrahim dan keluarganya.'],
    ['وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', "Wa barik 'ala Muhammad wa 'ala ali Muhammad", 'Dan berkatilah Nabi Muhammad dan keluarganya.'],
    ['كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ', "Kama barakta 'ala Ibrahim wa 'ala ali Ibrahim", 'Seperti Engkau berkati Nabi Ibrahim dan keluarganya.'],
    ['فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ', "Fil 'alamina innaka hamidun majid", 'Di seluruh alam. Sesungguhnya Engkau Maha Terpuji, lagi Maha Mulia.']
  ],
  9: [['السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ', "Assalamu 'alaikum wa rahmatullah", 'Salam sejahtera ke atas kamu, serta rahmat Allah.', 2]],
  // Doa qunut (solat Subuh, rakaat kedua). Lafaz untuk solat sendiri
  10: [
    { tajuk: 'Doa qunut', nota: 'Sunat, rakaat kedua Subuh' },
    ['اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ', 'Allahummahdini fiman hadait', 'Ya Allah, berilah aku petunjuk bersama orang yang Engkau beri petunjuk.'],
    ['وَعَافِنِي فِيمَنْ عَافَيْتَ', "Wa 'afini fiman 'afait", 'Sihat dan selamatkanlah aku bersama orang yang Engkau selamatkan.'],
    ['وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ', 'Wa tawallani fiman tawallait', 'Peliharalah aku bersama orang yang Engkau pelihara.'],
    ['وَبَارِكْ لِي فِيمَا أَعْطَيْتَ', "Wa barik li fima a'tait", 'Berkatilah apa yang Engkau beri kepadaku.'],
    ['وَقِنِي شَرَّ مَا قَضَيْتَ', 'Wa qini syarra ma qadait', 'Lindungilah aku daripada keburukan apa yang Engkau tetapkan.'],
    ['فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ', "Fa innaka taqdi wa la yuqda 'alaik", 'Sesungguhnya Engkau yang menetapkan, dan tiada siapa menetapkan ke atas-Mu.'],
    ['وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ', 'Wa innahu la yazillu man walait', 'Tidak akan hina orang yang Engkau lindungi.'],
    ['وَلَا يَعِزُّ مَنْ عَادَيْتَ', "Wa la ya'izzu man 'adait", 'Tidak akan mulia orang yang Engkau musuhi.'],
    ['تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ', "Tabarakta rabbana wa ta'alait", 'Maha Berkat Engkau wahai Tuhan kami, dan Maha Tinggi.'],
    ['فَلَكَ الْحَمْدُ عَلَى مَا قَضَيْتَ', "Falakal hamdu 'ala ma qadait", 'Bagi-Mu segala puji atas apa yang Engkau tetapkan.'],
    ['أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ', 'Astaghfiruka wa atubu ilaik', 'Aku memohon ampun dan bertaubat kepada-Mu.'],
    ['وَصَلَّى اللهُ عَلَى سَيِّدِنَا مُحَمَّدٍ النَّبِيِّ الْأُمِّيِّ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلَّمَ', "Wa sallallahu 'ala sayyidina Muhammadinin nabiyyil ummiyyi wa 'ala alihi wa sahbihi wa sallam", 'Semoga Allah memberi rahmat dan sejahtera ke atas penghulu kami Nabi Muhammad, Nabi yang ummi, serta keluarga dan sahabatnya.']
  ]
};
BACAAN[7] = BACAAN[5];
const BIL = { 2: 'dua', 3: 'tiga', 4: 'empat' };
// Niat dalam hati: maksud sahaja
export const niat = (nama, rakaat, makmum) => `Sahaja aku solat fardu ${nama} ${BIL[rakaat]} rakaat${makmum ? ', sebagai makmum,' : ''} kerana Allah Taala.`;
export const bacaan = i => BACAAN[i] || [];
export function kotakBacaan(i) {
  const a = bacaan(i); if (!a.length) return '';
  return `<div class="bacaan" tabindex="0">${a.map(x => x.tajuk ? `<h4>${x.tajuk}${x.nota ? `<small>${x.nota}</small>` : ''}</h4>` : `<div class="ayat"><p class="arab" lang="ar" dir="rtl">${x[0]}</p><p class="rumi">${x[1]}${x[3] ? ` <b>(${x[3]} kali)</b>` : ''}</p><p class="mak">${x[2]}</p></div>`).join('')}</div>`;
}
