/* mle-mesej.js - Mesej (live chat) antara dua pemain myWay. Dikongsi oleh app/bandar.html (anak) dan mykids.html (parents baca).
 * Berasingan daripada JomSalam, sebab JomSalam ikut akaun dan di sini setiap anak ada perbualan sendiri.
 *   mle_chat/{cid}            = { uids, a, b, jenis: rumah|keluarga|kawan, kump?, akhir: { s, dari, at }, belum: { a, b }, sekat: { a, b } }   cid = id pasangan (mle-kawan.js)
 *   mle_chat/{cid}/mesej/{id} = { dari: 'a'|'b', teks, at, luput_pada }                                                               dipadam selepas 30 hari (TTL Firestore)
 *   mle_lapor/{id}            = salinan mesej yang dilaporkan, admin sahaja boleh baca
 * Teks sahaja: tiada gambar, tiada pautan yang boleh ditekan.
 */
import { pasangan, satu } from './mle-kawan.js?v=2';
export const HAD_TEKS = 200, HARI = 30, SEBAB = ['Kata kasar', 'Buli atau ugut', 'Minta maklumat peribadi', 'Lain-lain'];
export const bersih = t => String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202f\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, HAD_TEKS);
// Dengan kawan bukan keluarga: nombor telefon, emel dan pautan tak dihantar
export const peribadi = t => /\d{7,}/.test(String(t).replace(/[\s\-.()+]/g, '')) || /(https?:|www\.|\S+@\S+\.\S+|\b[\w-]+\.(com|net|my|org|me|gg|io|ly)\b)/i.test(t);
export const sisi = (d, uid, anak) => d.a.uid === uid && d.a.anak === anak ? 'a' : d.b.uid === uid && d.b.anak === anak ? 'b' : '';
export function pandang(dok, uid, anak) {
  const r = []; for (const d of dok) { if (!d || !d.a || !d.b) continue; const s = sisi(d, uid, anak); if (!s) continue; const l = s === 'a' ? 'b' : 'a', B = d.belum || {}, K = d.sekat || {}; r.push({ cid: pasangan(d.a, d.b).id, sisi: s, uid: d[l].uid, anak: d[l].anak, nama: satu(d[l].nama) || 'Pemain', jenis: d.jenis, belum: +B[s] || 0, belumDia: +B[l] || 0, akhir: d.akhir || null, sekat: K[s] === true, disekat: K[l] === true }); }
  return r.sort((x, y) => (y.akhir ? y.akhir.at : 0) - (x.akhir ? x.akhir.at : 0));
}
const ruj = (C, cid) => C.fs.doc(C.db, 'mle_chat', cid), soal = (C, uid) => C.fs.query(C.fs.collection(C.db, 'mle_chat'), C.fs.where('uids', 'array-contains', uid));
const soalMesej = (C, cid) => C.fs.query(C.fs.collection(C.db, 'mle_chat', cid, 'mesej'), C.fs.orderBy('at', 'desc'), C.fs.limit(100));
const susun = q => { const a = [], had = Date.now() - HARI * 864e5; q.forEach(d => { const m = d.data(); if (m.at > had) a.push(m); }); return a.sort((x, y) => x.at - y.at); };
export const dengarSenarai = (C, uid, f, ralat) => C.fs.onSnapshot(soal(C, uid), q => { const a = []; q.forEach(d => a.push(d.data())); f(a); }, ralat);
export const dengarMesej = (C, cid, f, ralat) => C.fs.onSnapshot(soalMesej(C, cid), q => f(susun(q)), ralat);
export async function hantar(C, X, dia, sedia, teks) {   // sedia = hasil pandang(), atau null jika mesej pertama
  const kini = Date.now(), p = pasangan({ uid: X.uid, anak: X.anak, nama: satu(X.nama) }, { uid: dia.uid, anak: dia.anak, nama: satu(dia.nama) }), s = sisi(p, X.uid, X.anak), l = s === 'a' ? 'b' : 'a', { id, ...isi } = p;
  if (!sedia) await C.fs.setDoc(ruj(C, id), { ...isi, jenis: dia.jenis, ...(dia.jenis === 'keluarga' ? { kump: dia.kump } : {}), akhir: null, belum: { a: 0, b: 0 }, sekat: { a: false, b: false } });
  await C.fs.addDoc(C.fs.collection(C.db, 'mle_chat', id, 'mesej'), { dari: s, teks, at: kini, luput_pada: new Date(kini + HARI * 864e5) });
  await C.fs.updateDoc(ruj(C, id), { akhir: { s: teks.slice(0, 60), dari: s, at: kini }, ['belum.' + l]: (sedia ? sedia.belumDia : 0) + 1 }); return id;
}
export const dahBaca = (C, k) => C.fs.updateDoc(ruj(C, k.cid), { ['belum.' + k.sisi]: 0 });
export const tetapSekat = (C, k, ya) => C.fs.updateDoc(ruj(C, k.cid), { ['sekat.' + k.sisi]: !!ya });
export async function lapor(C, X, k, sebab, mesej) { await C.fs.addDoc(C.fs.collection(C.db, 'mle_lapor'), { chat: k.cid, pelapor: X.uid, anak: X.anak, dilapor: k.uid + '_' + k.anak, sebab, at: Date.now(), mesej: mesej.slice(-20).map(m => ({ dari: m.dari, teks: m.teks, at: m.at })) }); await tetapSekat(C, k, true); }
export const jam = at => { const d = new Date(at), h = new Date(), j = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); return d.toDateString() === h.toDateString() ? j : `${d.getDate()}/${d.getMonth() + 1} ${j}`; };
export const JENIS = { rumah: 'Serumah', keluarga: 'Keluarga besar', kawan: 'Kawan' };
// ---- Kotak parents dalam myKids: baca sahaja ----
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]), BT = 'min-height:46px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;padding:8px 14px;background:#e9eef0;color:#20343a';
export async function kotakMesej(el, C, X, masih = () => true) {
  let a; try { const b = []; (await C.fs.getDocs(soal(C, X.uid))).forEach(d => b.push(d.data())); a = pandang(b, X.uid, X.anak).filter(k => k.akhir); } catch (e) { return; } if (!masih()) return; if (!a.length) { el.innerHTML = ''; return; } const n = esc(satu(X.nama));
  el.innerHTML = `<div class="box"><h2>Mesej ${n} dalam myWay</h2><p class="s">Kamu boleh baca semua mesej ${n}. Mesej dipadam selepas ${HARI} hari.</p>${a.map((k, i) => `<div data-m="${i}" style="border-top:1px solid var(--line);padding:11px 0"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1 1 150px;min-width:0"><b>${esc(k.nama)}</b> <span class="s">${JENIS[k.jenis] || ''}${k.sekat ? ' · Disekat' : ''}</span><br><span class="s" style="overflow-wrap:anywhere">${esc(k.akhir.s)} · ${jam(k.akhir.at)}</span></span><button data-t="baca" style="${BT}">Baca</button>${k.jenis === 'rumah' ? '' : `<button data-t="sekat" style="${BT}">${k.sekat ? 'Buka sekatan' : 'Sekat'}</button>`}</div><div data-b></div></div>`).join('')}</div>`;
  el.querySelectorAll('[data-m]').forEach(r => { const k = a[+r.dataset.m], b = r.querySelector('[data-b]'), t = r.querySelector('[data-t=baca]'), z = r.querySelector('[data-t=sekat]');
    t.onclick = async () => { if (b.innerHTML) { b.innerHTML = ''; t.textContent = 'Baca'; return; } t.disabled = true; try { const m = susun(await C.fs.getDocs(soalMesej(C, k.cid))); b.innerHTML = `<div style="max-height:340px;overflow:auto;margin-top:10px;padding:10px;border-radius:12px;background:#f3f6f7;color:#20343a">${m.map(x => `<p style="margin:0 0 8px;overflow-wrap:anywhere"><b>${x.dari === k.sisi ? n : esc(k.nama)}</b> <span style="font-size:12px;color:#5d7278">${jam(x.at)}</span><br>${esc(x.teks)}</p>`).join('') || 'Tiada mesej dalam 30 hari ini.'}</div>`; b.firstChild.scrollTop = 1e6; t.textContent = 'Tutup'; } catch (e) { b.innerHTML = '<p class="s">Belum dapat dibuka. Semak internet dan cuba lagi.</p>'; } t.disabled = false; };
    if (z) z.onclick = async () => { z.disabled = true; try { await tetapSekat(C, k, !k.sekat); await kotakMesej(el, C, X, masih); } catch (e) { z.disabled = false; b.innerHTML = '<p class="s">Belum berjaya. Cuba lagi.</p>'; } }; });
}
