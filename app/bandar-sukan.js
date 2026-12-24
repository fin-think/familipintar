/* bandar-sukan.js - peraturan sepakan penalti. Tiada UI, tiada 3D.
 * Setiap pusingan ialah data ringkas { arah, kuasa } dan { jaga }, supaya nanti boleh dihantar antara dua akaun yang dipautkan.
 * arah / jaga: -1 kiri, 0 tengah, 1 kanan (ikut dunia, bukan skrin). Tiada pertaruhan: hadiah datang daripada mak ayah, bukan duit lawan.
 */
export const BOLA = { pusingan: 5, hijau: [.52, .8], tinggi: .9, lemah: .16, hadiah: { menang: 15, seri: 10, kalah: 5 }, sihat: 6, kenyang: 4, jam: .5 };
export const kuasaPada = (t, umur = 12) => .5 - .5 * Math.cos(t * (umur < 9 ? 2.1 : umur < 13 ? 2.8 : 3.6));   // penanda bergerak; lebih laju untuk anak lebih besar
// hasil: 'gol' | 'selamat' | 'terlepas'
export function tendang(arah, kuasa, jaga, r = Math.random) {
  if (kuasa > BOLA.tinggi) return 'terlepas'; if (jaga !== arah) return kuasa < BOLA.lemah && jaga !== -arah ? 'selamat' : 'gol';
  return kuasa >= BOLA.hijau[0] && kuasa <= BOLA.hijau[1] && r() < .45 ? 'gol' : 'selamat';
}
const pilih = r => Math.floor(r() * 3) - 1;
export const komputerJaga = (r = Math.random) => pilih(r);
// nampak = arah badan yang ditunjukkan sebelum menendang; kadang-kadang menipu
export function komputerTendang(umur = 12, r = Math.random) { const arah = pilih(r), tipu = umur < 9 ? .08 : umur < 13 ? .2 : .3; let nampak = arah; if (r() < tipu) nampak = pilih(r); return { arah, nampak, kuasa: r() < .1 ? .95 : .3 + r() * .3 }; }
export const baru = () => ({ saya: [], dia: [] });
export const kira = a => a.filter(x => x === 'gol').length;
export const tamat = p => p.saya.length >= BOLA.pusingan && p.dia.length >= BOLA.pusingan;
export const keputusan = p => { const a = kira(p.saya), b = kira(p.dia); return a > b ? 'menang' : a < b ? 'kalah' : 'seri'; };
