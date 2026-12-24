/* bandar-solat.js - soalan pendek sebelum solat dan turutan gerakan solat.
 * Rujukan: amalan lazim mazhab Syafi'i di Malaysia. Untuk betulkan soalan, ubah di sini sahaja. Perlu disemak ustaz.
 * Setiap soalan: [soalan, jawapan betul, salah, salah, penerangan]. Soalan pertama dalam setiap senarai keluar dahulu.
 */
export const SOALAN_SOLAT = {
  subuh: {
    fardu: [
      ['Berapa rakaat solat fardu Subuh?', '2 rakaat', '3 rakaat', '4 rakaat', 'Solat fardu Subuh 2 rakaat.'],
      ['Bila masuk waktu Subuh?', 'Bila terbit fajar sadik', 'Bila matahari dah tinggi', 'Tepat tengah malam', 'Waktu Subuh bermula bila terbit fajar sadik, iaitu cahaya putih yang melintang di ufuk timur.'],
      ['Bila waktu Subuh tamat?', 'Bila matahari terbit', 'Bila masuk waktu Zohor', 'Bila kita habis sarapan', 'Waktu Subuh tamat bila matahari terbit. Sebab itu kita kena bangun awal.'],
      ['Doa apa yang dibaca pada rakaat kedua solat Subuh?', 'Doa qunut', 'Doa makan', 'Doa naik kenderaan', 'Doa qunut sunat dibaca pada rakaat kedua Subuh.'],
      ['Bila doa qunut Subuh dibaca?', 'Semasa iktidal rakaat kedua', 'Semasa sujud rakaat pertama', 'Selepas memberi salam', 'Selepas rukuk rakaat kedua, kita berdiri iktidal dan baca doa qunut sebelum sujud.'],
      ['Kalau terlupa baca doa qunut Subuh, apa yang sunat dibuat?', 'Sujud sahwi sebelum salam', 'Tambah satu rakaat lagi', 'Baca doa makan', 'Sunat sujud sahwi sebelum salam. Solat Subuh itu tetap sah.']
    ],
    sunat: [
      ['Ada tak solat sunat sebelum solat fardu Subuh?', 'Ada, 2 rakaat', 'Ada, 3 rakaat', 'Tiada', 'Ada. Solat sunat qabliyah Subuh 2 rakaat, dan sangat dituntut.'],
      ['Ada tak solat sunat rawatib selepas solat fardu Subuh?', 'Tiada', 'Ada, 2 rakaat', 'Ada, 4 rakaat', 'Tiada solat sunat rawatib selepas Subuh.'],
      ['Solat sunat sebelum solat fardu dipanggil apa?', 'Qabliyah', "Ba'diyah", 'Tarawih', "Qabliyah maksudnya sebelum. Ba'diyah maksudnya selepas."]
    ]
  },
  zohor: {
    fardu: [
      ['Berapa rakaat solat fardu Zohor?', '4 rakaat', '2 rakaat', '3 rakaat', 'Solat fardu Zohor 4 rakaat.'],
      ['Bila masuk waktu Zohor?', 'Bila matahari tergelincir ke barat', 'Bila matahari terbit', 'Bila matahari terbenam', 'Waktu Zohor bermula bila matahari condong sedikit ke barat selepas berada di tengah langit.'],
      ['Imam baca al-Fatihah dalam solat Zohor dengan suara yang…', 'perlahan', 'kuat', 'kuat pada rakaat akhir sahaja', 'Zohor dan Asar dibaca perlahan.'],
      ['Solat Jumaat di masjid berapa rakaat?', '2 rakaat', '3 rakaat', '4 rakaat', 'Solat Jumaat 2 rakaat, selepas dua khutbah.']
    ],
    sunat: [
      ['Ada tak solat sunat sebelum solat fardu Zohor?', 'Ada', 'Tiada', 'Ada, pada bulan Ramadan sahaja', 'Ada. Solat sunat qabliyah Zohor, 2 atau 4 rakaat.'],
      ['Ada tak solat sunat rawatib selepas solat fardu Zohor?', 'Ada', 'Tiada', 'Ada, pada bulan Ramadan sahaja', "Ada. Solat sunat ba'diyah Zohor, sekurang-kurangnya 2 rakaat."],
      ['Solat sunat selepas solat fardu dipanggil apa?', "Ba'diyah", 'Qabliyah', 'Duha', "Ba'diyah maksudnya selepas. Qabliyah maksudnya sebelum."]
    ]
  },
  asar: {
    fardu: [
      ['Berapa rakaat solat fardu Asar?', '4 rakaat', '2 rakaat', '3 rakaat', 'Solat fardu Asar 4 rakaat.'],
      ['Bila waktu Asar tamat?', 'Bila matahari terbenam', 'Bila matahari terbit', 'Tepat tengah malam', 'Waktu Asar tamat bila matahari terbenam. Jangan tangguh sampai hujung waktu.'],
      ['Solat fardu apa sebelum solat Asar?', 'Zohor', 'Maghrib', 'Isyak', 'Susunannya: Subuh, Zohor, Asar, Maghrib, Isyak.'],
      ['Imam baca al-Fatihah dalam solat Asar dengan suara yang…', 'perlahan', 'kuat', 'kuat pada rakaat pertama sahaja', 'Zohor dan Asar dibaca perlahan.']
    ],
    sunat: [
      ['Ada tak solat sunat rawatib selepas solat fardu Asar?', 'Tiada', 'Ada, 2 rakaat', 'Ada, 4 rakaat', 'Tiada solat sunat rawatib selepas Asar.'],
      ['Ada tak solat sunat sebelum solat fardu Asar?', 'Ada', 'Tiada', 'Ada, pada bulan Ramadan sahaja', 'Ada. Solat sunat qabliyah Asar digalakkan.']
    ]
  },
  maghrib: {
    fardu: [
      ['Berapa rakaat solat fardu Maghrib?', '3 rakaat', '2 rakaat', '4 rakaat', 'Solat fardu Maghrib 3 rakaat.'],
      ['Bila masuk waktu Maghrib?', 'Bila matahari terbenam', 'Bila matahari terbit', 'Bila matahari di atas kepala', 'Waktu Maghrib bermula bila matahari terbenam. Waktu ini juga kita berbuka puasa.'],
      ['Berapa kali duduk tahiyat dalam solat Maghrib?', '2 kali', '1 kali', '4 kali', 'Tahiyat awal selepas rakaat kedua, dan tahiyat akhir pada rakaat ketiga.'],
      ['Imam baca al-Fatihah kuat pada rakaat mana dalam solat Maghrib?', 'Rakaat 1 dan 2', 'Rakaat 3 sahaja', 'Tiada langsung', 'Rakaat pertama dan kedua dibaca kuat, rakaat ketiga perlahan.']
    ],
    sunat: [
      ['Ada tak solat sunat rawatib selepas solat fardu Maghrib?', 'Ada, 2 rakaat', 'Ada, 3 rakaat', 'Tiada', "Ada. Solat sunat ba'diyah Maghrib 2 rakaat, dan sangat dituntut."],
      ['Solat sunat sebelum solat fardu dipanggil apa?', 'Qabliyah', "Ba'diyah", 'Witir', "Qabliyah maksudnya sebelum. Ba'diyah maksudnya selepas."]
    ]
  },
  isyak: {
    fardu: [
      ['Berapa rakaat solat fardu Isyak?', '4 rakaat', '2 rakaat', '3 rakaat', 'Solat fardu Isyak 4 rakaat.'],
      ['Berapa jumlah rakaat solat fardu dalam sehari?', '17 rakaat', '15 rakaat', '20 rakaat', '2 + 4 + 4 + 3 + 4 = 17 rakaat.'],
      ['Solat fardu apa yang terakhir dalam sehari?', 'Isyak', 'Asar', 'Subuh', 'Susunannya: Subuh, Zohor, Asar, Maghrib, Isyak.'],
      ['Imam baca al-Fatihah kuat pada rakaat mana dalam solat Isyak?', 'Rakaat 1 dan 2', 'Rakaat 3 dan 4', 'Tiada langsung', 'Rakaat pertama dan kedua dibaca kuat, dua rakaat akhir perlahan.']
    ],
    sunat: [
      ['Ada tak solat sunat rawatib selepas solat fardu Isyak?', 'Ada, 2 rakaat', 'Ada, 3 rakaat', 'Tiada', "Ada. Solat sunat ba'diyah Isyak 2 rakaat, dan sangat dituntut."],
      ['Solat sunat apa yang bilangan rakaatnya ganjil?', 'Witir', 'Duha', 'Tarawih', 'Witir maksudnya ganjil. Boleh 1, 3, 5 rakaat dan seterusnya, hingga 11.'],
      ['Solat sunat tarawih dibuat pada bulan apa?', 'Ramadan', 'Syawal', 'Muharam', 'Tarawih dibuat pada malam bulan Ramadan, selepas solat Isyak.']
    ]
  }
};
export const JENIS = ['fardu', 'sunat'];
// Soalan ke-n (0 atau 1) untuk waktu w; bertukar ikut hari
export function soalanSolat(w, n, hari, acak = Math.random) {
  const a = SOALAN_SOLAT[w][JENIS[n]], [teks, jawapan, x, y, cara] = a[(Math.max(1, hari) - 1) % a.length], p = [jawapan, x, y];
  for (let i = 2; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return { teks, jawapan, pilihan: p, cara };
}
// Turutan gerakan (nombor dalam LANGKAH). 10 = doa qunut, dalam solat Subuh sahaja
export const QUNUT = 10;
export const turutan = w => w === 'subuh' ? [0, 1, 2, 3, 4, QUNUT, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
