/* bandar-bersama.js - adik-beradik dalam akaun FP yang sama main serentak di peranti masing-masing.
 * Setiap anak tulis SATU dokumen sahaja: mle_bandar/{uid}_{anak}. Yang lain dengar melalui onSnapshot.
 * Duit, kerja dan hari kekal masing-masing; yang dikongsi hanya tempat berdiri, ayat siap dan pilihan sepakan penalti.
 * Kawan dan keluarga besar: tiada chat bebas, ayat dihantar sebagai nombor dalam senarai AYAT (tambah di hujung sahaja, nombor lama jangan berubah).
 * Serumah sahaja boleh menaip: medan `taip`, tidak pernah dihantar ke saluran lain (PERIBADI dalam bandar-kota.js), dan dipadam selepas beberapa saat.
 */
export const AYAT = ['Assalamualaikum!', 'Waalaikumussalam!', 'Jom main bola!', 'Jom ke taman!', 'Jom solat!', 'Jom balik rumah!', 'Tunggu saya!', 'Hebatnya!', 'Terima kasih!', 'Maaf ya!', 'Bismillah!', 'Alhamdulillah!', 'Tolong ya!', 'Bagus, teruskan!', 'Bangga dengan kamu!', 'Hati-hati ya!', 'Dah makan belum?',
  'Jom lawan kuiz!', 'Jom belajar sama-sama!', 'Jom main badminton!', 'Jom gotong-royong!', 'Jom solat sama-sama!', 'Jom ikut saya!', 'Jom makan!',
  'Okey!', 'Ya, jom!', 'Kejap ya', 'Tak boleh sekarang', 'Nanti kita main', 'Saya tak tahu', 'Betul tu!', 'Saya kena keluar dulu', 'Jumpa lagi!',
  'Pandainya kamu!', 'Terbaik!', 'Tahniah!', 'Cantiknya baju kamu!', 'Jangan putus asa!',
  'Kamu kat mana?', 'Apa khabar?', 'Dah siap kerja sekolah?', 'Dah solat?', 'Nak main apa?', 'Nak saya tolong?',
  '😂', '👍', '❤️', '🎉', '😢', '😮', '🤲', '👋'];
export const HAD_TAIP = 60, bersihTaip = t => String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, HAD_TAIP);
const no = a => a.map(t => AYAT.indexOf(t));
export const KUMPULAN = [
  ['Adab', no(['Assalamualaikum!', 'Waalaikumussalam!', 'Terima kasih!', 'Maaf ya!', 'Bismillah!', 'Alhamdulillah!', 'Tolong ya!', 'Hati-hati ya!'])],
  ['Ajak', no(['Jom lawan kuiz!', 'Jom belajar sama-sama!', 'Jom main bola!', 'Jom main badminton!', 'Jom solat sama-sama!', 'Jom gotong-royong!', 'Jom ke taman!', 'Jom makan!', 'Jom ikut saya!', 'Jom balik rumah!'])],
  ['Balas', no(['Okey!', 'Ya, jom!', 'Kejap ya', 'Tunggu saya!', 'Tak boleh sekarang', 'Nanti kita main', 'Betul tu!', 'Saya tak tahu', 'Saya kena keluar dulu', 'Jumpa lagi!'])],
  ['Puji', no(['Hebatnya!', 'Pandainya kamu!', 'Terbaik!', 'Tahniah!', 'Bagus, teruskan!', 'Jangan putus asa!', 'Bangga dengan kamu!', 'Cantiknya baju kamu!'])],
  ['Tanya', no(['Apa khabar?', 'Kamu kat mana?', 'Nak main apa?', 'Dah makan belum?', 'Dah solat?', 'Dah siap kerja sekolah?', 'Nak saya tolong?'])],
  ['Emoji', no(['😂', '👍', '❤️', '🎉', '😢', '😮', '🤲', '👋'])]
];
const DEKAT = 900, JAUH = 4000, DENYUT = 20000, HILANG = 50000, SELA = 250;   // milisaat

// ambil() -> keadaan anak ini sekarang; ubah(jenis, kawan) dipanggil bila ada yang masuk, keluar, atau hantar ayat
// koleksi, syarat, kunci, tambah: untuk saluran keluarga besar (bandar-kota.js). awasSendiri: berhenti jika dokumen sendiri dipadam ibu bapa
export function ciptaBersama({ FP, uid, id, ambil, ubah = () => {}, jam = Date.now, koleksi = 'mle_bandar', syarat = [['owner_uid', '==', uid]], kunci = d => d.owner_uid === uid && d.anak_id !== id ? d.anak_id : '', tambah = {}, awasSendiri = false }) {
  const fs = FP.fs, ref = fs.doc(FP.db, koleksi, uid + '_' + id), kawan = new Map(); let khas = {}, akhirK = '', akhirP = '', masa = 0, sibuk = false, henti = null, ralat = '', hidup = true, mula = true, kotor = true, wujud = false;
  const adaHidup = k => !!k && k.on === 1 && jam() - k.dilihat < HILANG;
  const senarai = () => [...kawan.values()].filter(adaHidup);
  function terima(a) {
    if (!hidup) return;
    if (awasSendiri) { const ada = a.some(d => d && d.owner_uid === uid && d.anak_id === id); if (wujud && !ada) { hidup = false; if (henti) henti(); kawan.clear(); return ubah('dibuang'); } wujud = ada; const kini = new Set(a.map(d => d ? kunci(d) : '')); for (const [i, l] of kawan) if (!kini.has(i)) { const dulu = adaHidup(l); kawan.delete(i); if (dulu) ubah('keluar', l); } }   // dipadam atau pindah bandar
    for (const d of a) {
      const ki = d && d.w ? kunci(d) : ''; if (!ki) continue; const l = kawan.get(ki), dulu = adaHidup(l);
      if (l && l.masa === d.masa) continue; const segar = !mula || Math.abs(jam() - d.masa) < HILANG;   // rekod lama dari sesi lepas tidak dikira sedang main
      const k = { ...d, id: ki, dilihat: segar ? jam() : 0 }; kawan.set(k.id, k); const kini = adaHidup(k);
      if (kini && !dulu) { kotor = true; ubah('masuk', k); } if (!kini && dulu) ubah('keluar', k);
      if (kini && k.kata && (!l || !l.kata || l.kata.n !== k.kata.n) && (dulu || segar && !mula)) ubah('kata', k);
      if (kini && k.taip && (!l || !l.taip || l.taip.n !== k.taip.n) && (dulu || segar && !mula)) ubah('taip', k);
    }
    mula = false; ubah('data');
  }
  try { henti = fs.onSnapshot(fs.query(fs.collection(FP.db, koleksi), ...syarat.map(q => fs.where(...q))), q => { const a = []; q.forEach(d => a.push(d.data())); terima(a); }, e => { ralat = e.code || 'ralat'; console.warn('Main bersama', e.message); ubah('data'); }); } catch (e) { ralat = 'ralat'; console.warn('Main bersama', e.message); }
  function tulis(d) { sibuk = true; masa = jam(); return Promise.resolve(fs.setDoc(ref, { ...d, ...tambah, owner_uid: uid, anak_id: id, masa })).catch(e => { ralat = e.code || 'ralat'; console.warn('Main bersama', e.message); }).finally(() => { sibuk = false; }); }
  return {
    senarai, semua: () => [...kawan.values()], get ralat() { return ralat; }, kawan: i => { const k = kawan.get(i); return adaHidup(k) ? k : null; },
    // Data khas (ayat, penalti) dihantar serta-merta dan kekal dalam dokumen sehingga ditukar
    khas(o) { khas = { ...khas, ...o }; kotor = true; },
    tik() {
      if (!hidup || ralat || sibuk) return; const t = jam() - masa; if (t < SELA) return;
      for (const k of kawan.values()) if (k.on === 1 && k.dilihat && jam() - k.dilihat >= HILANG) { k.on = 0; ubah('keluar', k); }
      const { x, z, h, g, ...tetap } = ambil(), K = JSON.stringify([tetap, khas]), P = [x, z, h, g].join(), a = senarai();
      const perlu = kotor || K !== akhirK || t > DENYUT || (a.length && P !== akhirP && t > (a.some(k => k.t === tetap.t) ? DEKAT : JAUH)); if (!perlu) return;
      kotor = false; akhirK = K; akhirP = P; tulis({ ...tetap, ...khas, x, z, h, g, on: 1 });
    },
    rehat() { if (hidup && !ralat) { kotor = true; tulis({ ...ambil(), ...khas, main: null, on: 0 }); } },   // skrin ditutup
    tamat() { if (!hidup) return; this.rehat(); hidup = false; if (henti) henti(); kawan.clear(); }
  };
}

// ---------------- PENALTI DUA PERANTI ----------------
// Sepakan ke-n (0..9): tuan (yang mengajak) menendang pada n genap. Setiap pihak simpan pilihan sendiri: p[n] = { a: arah, q: kuasa } atau { a: arah lompat }.
export const penendang = (n, tuan) => (n % 2 === 0) === !!tuan;
// Rawak yang sama di kedua-dua peranti supaya keputusan tidak bercanggah
export function rawak(id, n) { let h = 2166136261 ^ n; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
