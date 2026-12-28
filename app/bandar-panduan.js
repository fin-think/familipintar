/* bandar-panduan.js - Cara main: teks panduan (panel) dan penunjuk langkah kali pertama main.
 * Ayat pendek supaya anak kecil boleh ikut. Bila peraturan game berubah, kemas kini teks di sini juga. */
export const TAJUK = {
  asas: { ikon: '🎮', nama: 'Cara gerak', isi: [
    ['Jalan', 'Gerakkan bulatan di kiri bawah. Tekan Lari atau Lompat di kanan.'], ['Pilih', 'Pergi dekat orang atau tempat. Butang kuning akan keluar, tekan.'],
    ['Misi', 'Baca kotak gelap di atas. Ikut anak panah kuning.'], ['Peta', 'Tekan Peta, kemudian tekan tempat yang kamu nak pergi.'], ['Kamera', 'Leret skrin untuk tengok keliling. Tekan Kamera untuk tukar pandangan.']],
    komputer: ['Papan kekunci', 'WASD jalan, E pilih, Shift lari, Space lompat, M peta.'] },
  diri: { ikon: '🍛', nama: 'Jaga diri', isi: [
    ['Kenyang', 'Makan 3 kali: sarapan, tengah hari dan malam. Kalau lapar, Sihat akan turun.'], ['Bersih', 'Mandi di rumah. Kalau lama tak mandi, lalat datang!'], ['Sihat', 'Pilih makanan yang baik, bersenam dan cukup tidur.'],
    ['Solat', 'Solat di rumah, surau atau masjid bila masuk waktu. Ikut gerakan satu demi satu.'], ['Tidur', 'Balik rumah sebelum pukul 10 malam. Lepas tidur, masuk hari baru.']] },
  hidup: { ikon: '🎓', nama: 'Jalan hidup', isi: [
    ['1. Pelajar Form 5', '4 hari. Pergi kelas dan ulang kaji, kemudian ambil SPM.'], ['2. Student uni', 'Satu hari = satu semester. Pergi kuliah dan ambil peperiksaan.'], ['3. Pekerja', 'Satu hari = 6 bulan. Cari kerja, simpan duit, beli kereta dan rumah.'], ['4. Ibu bapa', 'Satu hari = setahun. Besarkan anak sampai 17 tahun.']],
    nota: 'Umur bawah 18 mula di Form 5. Umur 18 hingga 24 mula di uni. Umur 25 ke atas terus bekerja.' },
  duit: { ikon: '💰', nama: 'Urus duit', isi: [
    ['Dapat duit', 'Tolong mak ayah, solat, jaga haiwan dan kerja.'], ['Kerja', 'Cari kerja di Papan Kerja. Kena lulus temu duga dulu.'], ['Simpan', 'Pergi Bank Islam untuk simpan dan melabur.'], ['Beli', 'Kereta dan rumah perlu deposit, kemudian bayar setiap bulan. Beli ikut bajet.'], ['Haji', 'Menabung di Tabung Haji, di dalam masjid.'], ['Dompet', 'Tekan duit di kiri atas untuk tengok ke mana duit pergi.']] },
  keluarga: { ikon: '👨‍👩‍👧', nama: 'Main dengan keluarga', isi: [
    ['Siapa ada?', 'Tekan Main Bersama. Titik hijau bermaksud ada orang sedang main.'], ['Adik-beradik', 'Setiap orang guna peranti sendiri dan pilih nama sendiri.'], ['Keluarga besar', 'Sepupu, pak cik dan mak cik yang bersambung dalam myNasab pun boleh jumpa kamu.'], ['Aktiviti', 'Lawan kuiz, belajar, bola, badminton, solat berjemaah dan gotong-royong. Pilih satu, ajak orang, tekan Mula.'], ['Bersembang', 'Tekan Cakap untuk pilih ayat atau emoji. Dengan keluarga serumah, boleh taip sendiri.'], ['Mesej', 'Tekan Mesej untuk berbual dengan adik-beradik, sepupu dan kawan. Mak ayah boleh baca. Kalau ada yang tak elok, tekan Lapor.'], ['Tolong kawan', 'Dalam Kuiz pasukan dan Kumpulan belajar, kawan boleh minta pembayang. Kalau betul, kamu pun dapat hadiah.'], ['Tabung hadiah', 'Adik-beradik menabung sama-sama untuk hadiah mak ayah.'], ['Kawan', 'Beri kod kamu kepada kawan yang kamu kenal, atau masukkan kod dia. Mak ayah kedua-dua pihak perlu luluskan di Anakku Hartaku.'], ['Ayah dan Ibu', 'Boleh masuk sebagai Ayah atau Ibu, beri arahan dan upah.']],
    nota: 'Kongsi satu telefon? Main ikut giliran. Tekan Keluar, Ke skrin mula, kemudian pilih nama lain.' },
  bantuan: { ikon: '🤝', nama: 'Minta bantuan', isi: [
    ['Bila boleh minta?', 'Bila duit tak cukup untuk konvokesyen, persediaan kerja, kereta, rumah atau kahwin.'], ['Siapa bayar?', 'Mak ayah, guna kredit Famili Pintar. Kredit ialah duit sebenar, jadi cuba usaha dulu.'], ['Untuk mak ayah', 'Buka Anakku Hartaku, tab Dunia, untuk luluskan atau tolak. 1 kredit = RM1,000 dalam game, paling banyak 20 kredit sebulan.']],
    nota: 'Setiap perkara boleh diminta sekali sahaja. Pemain 18 tahun ke atas perlu usaha sendiri.' }
};
export const PEMBAYANG = 'Pembayang: jadi orang yang baik dan sopan. Mungkin ada yang nampak… 😉';
const sentuh = () => !(globalThis.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
export const menu = () => Object.entries(TAJUK).map(([k, t]) => `<button class="pilih" data-a="buka:${k}" style="display:flex;align-items:center;gap:12px"><span style="font-size:26px;width:34px;text-align:center" aria-hidden="true">${t.ikon}</span><b>${t.nama}</b></button>`).join('') + `<div class="info">${PEMBAYANG}</div>`;
export const isiTajuk = k => { const t = TAJUK[k]; return [...t.isi, ...(t.komputer && !sentuh() ? [t.komputer] : [])].map(([a, b]) => `<div class="baris"><span><b>${a}</b><small style="font-size:15.5px;line-height:1.35">${b}</small></span></div>`).join('') + (t.nota ? `<div class="info">${t.nota}</div>` : ''); };

// ---- Penunjuk kali pertama: sorot butang sebenar, satu demi satu ----
export const LANGKAH = [
  ['#kayu', 'Gerakkan bulatan ini untuk berjalan.', 'Tekan W, A, S, D untuk berjalan.'], ['#misi', 'Ini misi kamu. Ikut anak panah kuning.'], ['#badan', 'Jaga tiga bar ini. Makan, mandi dan rehat bila rendah.'],
  ['.gerakan', 'Pergi dekat orang atau tempat. Butang kuning akan keluar di atas butang ini. Tekan!', 'Pergi dekat orang atau tempat. Butang kuning akan keluar di sini. Tekan E atau klik.'], ['#masa', 'Balik tidur sebelum pukul 10 malam. Tekan jam ini untuk menu dan Cara main.']];
export function tunjuk(siap) {
  let i = 0; const g = document.createElement('style'); g.textContent = '#ajar{position:fixed;inset:0;z-index:8;touch-action:none}#ajar .lubang{position:absolute;border-radius:22px;box-shadow:0 0 0 4px #ffc93c,0 0 0 200vmax rgba(20,44,52,.72);transition:all .25s;pointer-events:none}#ajar .kotak{position:absolute;left:50%;transform:translateX(-50%);width:min(340px,calc(100% - 28px));background:var(--kertas);border-radius:20px;padding:14px 16px 16px;box-shadow:0 10px 30px rgba(0,0,0,.3)}#ajar p{margin:0 0 12px;font-size:18px;font-weight:700;line-height:1.3}#ajar .kaki{display:flex;justify-content:space-between;align-items:center;gap:10px}#ajar .langkau{min-height:44px;padding:0 6px;font-weight:700;font-size:15px;color:var(--lembut);background:none}#ajar .no{font-size:14px;font-weight:700;color:var(--lembut)}';
  const e = document.createElement('div'); e.id = 'ajar'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Cara main'); e.innerHTML = '<div class="lubang"></div><div class="kotak"><p aria-live="polite"></p><div class="kaki"><button class="langkau">Langkau</button><span class="no"></span><button class="b k">Seterusnya</button></div></div>'; document.body.append(g, e);
  const q = x => e.querySelector(x), tamat = () => { removeEventListener('resize', lukis); e.remove(); g.remove(); siap(); };
  const lukis = () => {
    const [sel, t, tk] = LANGKAH[i], el = document.querySelector(sel), r0 = el && el.getBoundingClientRect(), r = r0 && r0.width ? r0 : document.querySelector('.kekunci').getBoundingClientRect(), L = q('.lubang').style, p = 7;
    L.left = r.left - p + 'px'; L.top = r.top - p + 'px'; L.width = r.width + p * 2 + 'px'; L.height = r.height + p * 2 + 'px'; q('p').textContent = !sentuh() && tk || t; q('.no').textContent = `${i + 1} / ${LANGKAH.length}`; q('.b').textContent = i === LANGKAH.length - 1 ? 'Mula main' : 'Seterusnya';
    const K = q('.kotak'), h = K.offsetHeight, bawah = r.top + r.height / 2 < innerHeight / 2; K.style.top = Math.max(10, Math.min(innerHeight - h - 10, bawah ? r.bottom + 22 : r.top - h - 22)) + 'px';
  };
  q('.b').onclick = () => { if (++i >= LANGKAH.length) return tamat(); lukis(); }; q('.langkau').onclick = tamat; addEventListener('resize', lukis); lukis(); q('.b').focus({ preventScroll: true });
}
