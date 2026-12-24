/* bandar-kebaikan.js - kebaikan kecil dikira senyap-senyap (tiada nombor ditunjukkan kepada anak).
 * Anak yang lupa dapat hint berbentuk soalan. Bila cukup kebaikan, datang satu kejutan dan sebabnya diterangkan.
 */
export const JENIS = {   // sebut = untuk ayat "Kamu selalu ..."
  salam: 'beri salam', terima: 'ucap terima kasih', bismillah: 'baca Bismillah sebelum makan', syukur: 'ucap Alhamdulillah selepas makan',
  sampah: 'kutip sampah', khidmat: 'tolong mak ayah', bakti: 'kongsi rezeki dengan mak ayah'
};
export const HAD_JENIS = 3, HAD_HARI = 8, CUKUP = 10, BIASA = 4;   // BIASA: selepas 4 kali buat sendiri, hint untuk jenis itu berhenti
function buku(s) {
  const b = s.baik = s.baik || { hari: s.hari, jum: 0, guna: 0, n: 0, kini: {}, kira: {}, turut: 0, hint: {} };
  if (b.hari !== s.hari) { b.turut = b.n >= 3 && s.hari === b.hari + 1 ? b.turut + 1 : 0; b.hari = s.hari; b.n = 0; b.kini = {}; b.hint = {}; } return b;
}
// di = tempat atau orang; kebaikan yang sama kepada orang yang sama dikira sekali sehari
export function catat(s, k, di = '') {
  const b = buku(s), kunci = k + ':' + di; if (!JENIS[k] || b.kini[kunci]) return false; const j = Object.keys(b.kini).filter(x => x.startsWith(k + ':')).length;
  b.kini[kunci] = 1; b.kira[k] = (b.kira[k] || 0) + 1; if (j < HAD_JENIS && b.n < HAD_HARI) { b.n++; b.jum++; } return true;
}
export const dahBuat = (s, k, di = '') => !!buku(s).kini[k + ':' + di];
export const bolehHint = (s, k) => { const b = buku(s); return !b.hint[k] && Object.keys(b.hint).length < 2 && (b.kira[k] || 0) < BIASA; };
export const adaKejutan = s => { const b = buku(s); return b.jum - b.guna >= CUKUP; };
export function ambilKejutan(s) {
  if (!adaKejutan(s)) return null; const b = buku(s); b.guna += CUKUP; b.kali = (b.kali || 0) + 1; const istiqamah = b.turut >= 3;
  return { ...KEJUTAN[(b.kali - 1) % KEJUTAN.length], hadiah: istiqamah ? 100 : 50, istiqamah, sebab: Object.entries(b.kira).sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => JENIS[x[0]]) };
}
const KEJUTAN = [
  { dari: 'Mak cik jiran', teks: 'Mak cik perasan perangai kamu. Senang hati mak cik tengok. Ini ada sedikit hadiah.' },
  { dari: 'Pak cik kedai', teks: 'Ramai orang cerita kamu budi bahasa. Pak cik nak belanja kamu hari ini.' },
  { dari: 'Imam masjid', teks: 'Kamu contoh yang baik untuk budak-budak lain. Ambil hadiah kecil ini.' },
  { dari: 'Cikgu', teks: 'Cikgu bangga dengan adab kamu. Teruskan ya.' }
];
export const CAKAP = [['salam', 'Assalamualaikum!'], ['terima', 'Terima kasih!'], ['bismillah', 'Bismillah!'], ['syukur', 'Alhamdulillah!'], ['maaf', 'Maaf ya!'], ['tolong', 'Tolong ya!']];
export const BALAS = { salam: 'Waalaikumussalam!', terima: 'Sama-sama!', maaf: 'Tak apa.', tolong: 'Boleh!' };
// [soalan, jawapan betul, salah, salah, penjelasan]
export const HINT = {
  salam: [
    ['Kamu baru masuk dan ada orang di dalam. Apa yang elok kamu buat dulu?', 'Beri salam', 'Diam sahaja', 'Terus minta barang', 'Salam ialah doa supaya orang itu selamat. Orang yang disapa pun rasa dihargai.'],
    ['Siapa yang lebih baik bila dua orang berjumpa?', 'Yang mula beri salam', 'Yang tunggu disapa', 'Yang buat tak nampak', 'Nabi SAW ajar kita, yang terbaik ialah yang mula memberi salam.'],
    ['Orang beri salam kepada kamu. Apa jawapannya?', 'Waalaikumussalam', 'Ya, ada apa?', 'Senyap', 'Menjawab salam itu wajib. Memulakan salam pula sunat dan besar ganjarannya.']
  ],
  terima: [
    ['Orang baru sahaja tolong kamu. Apa yang patut kamu ucap?', 'Terima kasih', 'Cepatlah sikit', 'Tak payah cakap apa-apa', 'Ucapan pendek ini buat orang yang penat rasa gembira.'],
    ['Pekerja kedai memang dibayar gaji. Perlu tak ucap terima kasih?', 'Perlu', 'Tak perlu', 'Bila mak suruh sahaja', 'Dia tetap berusaha untuk kamu. Nabi SAW ajar, orang yang tak berterima kasih kepada manusia tidak bersyukur kepada Allah.']
  ],
  syukur: [
    ['Perut dah kenyang. Apa yang elok disebut?', 'Alhamdulillah', 'Tak sedap', 'Nak lagi!', 'Alhamdulillah bermaksud segala puji bagi Allah. Makanan itu rezeki daripada-Nya.'],
    ['Apa yang kita baca sebelum makan, dan sebut selepas makan?', 'Bismillah, kemudian Alhamdulillah', 'Selamat pagi, kemudian selamat malam', 'Tiada apa-apa', 'Mula dengan nama Allah, habis dengan syukur.']
  ],
  sampah: [
    ['Ada sampah di tepi jalan, bukan kamu yang buang. Apa yang elok dibuat?', 'Kutip dan buang ke tong', 'Biar sahaja', 'Tolak ke tepi', 'Membuang benda yang mengganggu di jalan ialah sedekah. Lepas itu, basuh tangan.'],
    ['Siapa yang patut jaga kebersihan bandar?', 'Kita semua', 'Tukang sapu sahaja', 'Orang lain', 'Kalau setiap orang kutip satu, bandar kita bersih.']
  ]
};
export function ambilHint(s, k, r = Math.random) { const b = buku(s), a = HINT[k], i = ((b.kaliHint = b.kaliHint || {})[k] || 0) % a.length; b.kaliHint[k] = i + 1; b.hint[k] = 1; const [soal, betul, x, y, sebab] = a[i]; return { soal, betul, sebab, pilihan: [betul, x, y].map(v => [r(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]) }; }
export const PAGI = ['Siapa orang pertama yang kamu nak beri salam hari ini?', 'Hari ini, siapa yang patut dapat ucapan terima kasih daripada kamu?', 'Apa satu kebaikan yang boleh kamu buat tanpa disuruh?', 'Kalau nampak sampah hari ini, apa yang kamu nak buat?', 'Apa yang kamu sebut sebelum dan selepas makan?', 'Apa yang boleh kamu tolong mak ayah hari ini?'];
// 3 sampah sehari, tempat bertukar setiap hari
const SAMPAH = [[-4.5, 9], [13.5, 2], [-13.4, 24], [27, -12.6], [-25, 13.6], [5, 21.8], [34.4, 24], [-34.4, -4.4], [13.4, 45], [-6, 44.5], [-36, 13.4], [27, 44.4]];
export const sampahHari = s => [0, 5, 7].map(i => SAMPAH[(s.hari * 3 + i) % SAMPAH.length]).map(([x, z]) => ({ x, z, id: x + ',' + z })).filter(q => !dahBuat(s, 'sampah', q.id));
