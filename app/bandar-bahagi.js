/* bandar-bahagi.js - Bahagi duit (ala ourMoney): sekali tekan setiap kali dapat duit saku, elaun atau gaji.
 * Simpan masuk simpanan bank, Labur masuk pelaburan (bila dah bekerja), Sedekah direkod, bakinya Belanja (tunai).
 * Medan save baru (semua pilihan, save lama selamat): s.bahagi = jumlah menunggu, s.hariBagi = { jum, simpan, labur, sedekah }. */
import * as E from './bandar-ekonomi.js?v=34';
import * as F from './bandar-fasa.js?v=34';
import * as H from './bandar-hidup.js?v=34';
export const RUANG = { simpan: { ikon: '🏦', nama: 'Simpan', nota: 'Untuk sasaran dan kecemasan' }, labur: { ikon: '📈', nama: 'Labur', nota: 'Boleh untung, boleh rugi' }, sedekah: { ikon: '🤲', nama: 'Sedekah', nota: 'Bantu orang lain' }, belanja: { ikon: '🛍️', nama: 'Belanja', nota: 'Makan, bil dan ansuran' } };
export const bolehLabur = s => E.bekerja(s);
export const langkah = s => E.bekerja(s) ? 5 : 10;   // peratus setiap tekan
// Bil malam ini: jalankan peraturan malam sebenar pada salinan save, jadi sentiasa ikut peraturan game
export function bilMalam(s) {
  if (!E.bekerja(s)) return 0; const c = JSON.parse(JSON.stringify(s)), a = c.tunai + c.simpan - c.tunggakan, r = () => .9;
  try { const L = E.tidur(c, true, r), X = F.lompat(c); H.lompatHidup(c, X, L, r); } catch (e) { return 0; } return Math.max(0, Math.ceil((a - (c.tunai + c.simpan - c.tunggakan)) / 100) * 100);
}
export const kira = (jum, p) => { const f = x => Math.floor(jum * (x || 0) / 100), o = { simpan: f(p.simpan), labur: f(p.labur), sedekah: f(p.sedekah) }; o.belanja = jum - o.simpan - o.labur - o.sedekah; return o; };
export function cadang(s, jum, bil = bilMalam(s)) {
  if (!E.bekerja(s)) return { simpan: 30, labur: 0, sedekah: 10 };
  const p = { simpan: 20, labur: 0, sedekah: 5 }, lebih = s.tunai + s.simpan - bil; if (s.simpan >= bil && s.simpan > 0) p.labur = 10;   // dana kecemasan dulu, baru labur
  if (jum * (p.labur + p.sedekah) / 100 > lebih) p.labur = 0; if (jum * p.sedekah / 100 > lebih) p.sedekah = 0; return p;
}
// Labur dan sedekah tak boleh ditarik balik untuk bayar bil. Simpanan boleh
export const kurangBil = (s, jum, p, bil) => { const o = kira(jum, p); return Math.max(0, bil - (s.tunai + s.simpan - o.labur - o.sedekah)); };
export function buat(s, jum, p, aset = 'emas') {
  jum = Math.min(Math.floor(jum), Math.floor(s.tunai)); const o = kira(jum, bolehLabur(s) ? p : { ...p, labur: 0 }); if (jum <= 0 || o.belanja < 0 || Object.values(o).some(x => x < 0)) return null;
  if (o.simpan) E.simpanMasuk(s, o.simpan); if (o.labur) E.beliLabur(s, E.LABUR[aset] ? aset : 'emas', o.labur); if (o.sedekah) H.sedekah(s, o.sedekah);
  const h = s.hariBagi = s.hariBagi || { jum: 0, simpan: 0, labur: 0, sedekah: 0 }; h.jum += jum; h.simpan += o.simpan; h.labur += o.labur; h.sedekah += o.sedekah; s.bahagi = 0; return o;
}
// Duit saku atau elaun bersih selepas satu malam. Pinjaman belajar bukan pendapatan, jadi tak dibahagi
export const duitMasuk = (s, X) => X.keputusan || X.tamat || X.spmBelum || !['sekolah', 'uni'].includes(s.fasa) || (s.fasa === 'uni' && (s.uni.konvo || s.uni.biaya === 'pembiayaan')) ? 0 : Math.max(0, Math.min(Math.floor(s.tunai), X.baris.filter(b => b.nota !== 'Hibah bank').reduce((j, b) => j + b.jumlah, 0)));
export function sasaran(s) {
  const c = s.simpan; if (s.fasa === 'sekolah') return { nama: 'bekal masuk uni', perlu: 200, ada: c }; if (s.fasa === 'uni') return { nama: 'konvokesyen', perlu: F.kosKonvo(s), ada: c };
  if (!s.kereta) return { nama: 'deposit kereta kecil', perlu: E.kiraKereta('kecil').deposit, ada: c }; if (!E.milik(s)) return { nama: 'deposit rumah kampung', perlu: E.kiraBiaya('kampung').deposit, ada: c };
  if (!s.haji && E.bekerja(s)) return { nama: 'haji', perlu: H.kosHaji(s), ada: c + (s.tabungHaji || 0) }; return { nama: 'dana kecemasan', perlu: 20000, ada: c };
}
export const bintang = h => { const x = h.jum ? (h.simpan + h.labur) / h.jum : 0; return x >= .2 ? 3 : x >= .1 ? 2 : x > 0 ? 1 : 0; };
export function rumusan(s) { const h = s.hariBagi; if (!h || !h.jum) return null; const t = sasaran(s); return { ...h, bintang: bintang(h), sasaran: t, lagi: Math.max(0, Math.ceil(t.perlu - t.ada)) }; }
