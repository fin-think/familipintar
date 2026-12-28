/* mle-kawan.js - pautan kawan (bukan keluarga) dalam myWay. Dikongsi oleh app/bandar.html (anak) dan mykids.html (parents).
 *   mle_kod/{KOD}   = { owner_uid, anak_id, nama, kel }                    kod 6 huruf setiap anak, hanya boleh dibuka oleh orang yang tahu kodnya
 *   mle_kawan/{id}  = { uids, a, b, kod, minta, lulus: { uid: true } }     id = uid_anak__uid_anak ikut susunan huruf
 * chat = { uid: true }: kebenaran mesej (mle-mesej.js), diberi sekali dengan lulus. Kawan yang diluluskan sebelum ada mesej perlu dibenarkan sekali lagi.
 * Berkawan hanya bila kedua-dua akaun ada dalam `lulus`. Kelulusan dibuat parents di myKids dengan kata laluan akaun.
 */
import { sahkanLaluan } from './mle-bantuan.js?v=4';
export const HAD_KAWAN = 10, HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // tanpa I, O, 0, 1 supaya tak keliru
export const satu = t => String(t || '').trim().split(/\s+/)[0].slice(0, 14);
export const buatKod = (r = Math.random) => Array.from({ length: 6 }, () => HURUF[Math.floor(r() * HURUF.length)]).join('');
export const bersihKod = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
export const sahKod = k => k.length === 6 && [...k].every(h => HURUF.includes(h));
const hujung = x => x.uid + '_' + x.anak;
export function pasangan(x, y) { const [a, b] = hujung(x) < hujung(y) ? [x, y] : [y, x]; return { id: hujung(a) + '__' + hujung(b), uids: [a.uid, b.uid], a, b }; }
// Senarai kawan bagi seorang anak. ok = kedua-dua parents dah luluskan
export function senarai(dok, uid, anak) {
  const k = []; for (const d of dok) { if (!d || !d.a || !d.b) continue; const saya = [d.a, d.b].find(x => x.uid === uid && x.anak === anak); if (!saya) continue; const dia = saya === d.a ? d.b : d.a, L = d.lulus || {}, s = L[uid] === true, t = L[dia.uid] === true; k.push({ id: pasangan(d.a, d.b).id, uid: dia.uid, anak: dia.anak, nama: satu(dia.nama) || 'Kawan', kel: satu(dia.kel), saya: s, dia: t, ok: s && t, chatSaya: (d.chat || {})[uid] === true, chatDia: (d.chat || {})[dia.uid] === true, get chat() { return this.ok && this.chatSaya && this.chatDia; }, minta: d.minta === uid }); }
  return k.sort((x, y) => y.ok - x.ok || x.nama.localeCompare(y.nama));
}
// C = { fs, db }, X = { uid, anak, nama, kel }
export async function kodSaya(C, X, tukar = false) {
  const f = C.fs, q = await f.getDocs(f.query(f.collection(C.db, 'mle_kod'), f.where('owner_uid', '==', X.uid))); let lama = ''; q.forEach(d => { const o = d.data(); if (o.anak_id === X.anak) lama = o.kod; }); if (lama && !tukar) return lama;
  for (let i = 0; i < 5; i++) { const k = buatKod(), r = f.doc(C.db, 'mle_kod', k); if ((await f.getDoc(r)).exists()) continue; await f.setDoc(r, { owner_uid: X.uid, anak_id: X.anak, nama: satu(X.nama), kel: satu(X.kel), kod: k }); if (lama) await f.deleteDoc(f.doc(C.db, 'mle_kod', lama)); return k; }
  throw new Error('Kod belum dapat dibuat. Cuba lagi.');
}
export async function cari(C, X, kod) {
  kod = bersihKod(kod); if (!sahKod(kod)) throw new Error('Kod ada 6 huruf atau nombor. Semak semula.'); const d = await C.fs.getDoc(C.fs.doc(C.db, 'mle_kod', kod)); if (!d.exists()) throw new Error('Kod ini tak dijumpai. Semak dengan kawan kamu.');
  const o = d.data(); if (o.owner_uid === X.uid) throw new Error(o.anak_id === X.anak ? 'Ini kod kamu sendiri. Masukkan kod kawan.' : 'Ini kod adik-beradik kamu. Kamu memang dah boleh main sama.'); return { uid: o.owner_uid, anak: o.anak_id, nama: satu(o.nama), kel: satu(o.kel), kod };
}
export async function minta(C, X, dia, ada = []) {
  if (ada.some(k => k.uid === dia.uid && k.anak === dia.anak)) throw new Error(`${dia.nama} dah ada dalam senarai kawan kamu.`); if (ada.length >= HAD_KAWAN) throw new Error(`Paling ramai ${HAD_KAWAN} orang kawan. Minta mak ayah buang yang lama dulu.`);
  const sisi = x => ({ uid: x.uid, anak: x.anak, nama: satu(x.nama), kel: satu(x.kel) }), { id, ...p } = pasangan(sisi(X), sisi(dia)); await C.fs.setDoc(C.fs.doc(C.db, 'mle_kawan', id), { ...p, kod: dia.kod, minta: X.uid, lulus: {} });
}
const soalan = (C, uid) => C.fs.query(C.fs.collection(C.db, 'mle_kawan'), C.fs.where('uids', 'array-contains', uid));
export const dengar = (C, uid, f, ralat) => C.fs.onSnapshot(soalan(C, uid), q => { const a = []; q.forEach(d => a.push(d.data())); f(a); }, ralat);
export async function baca(C, uid) { const a = []; (await C.fs.getDocs(soalan(C, uid))).forEach(d => a.push(d.data())); return a; }
export async function luluskan(C, uid, id) {   // rules lama belum kenal medan chat: luluskan main sahaja
  const r = C.fs.doc(C.db, 'mle_kawan', id); try { await C.fs.updateDoc(r, { ['lulus.' + uid]: true, ['chat.' + uid]: true }); } catch (e) { if (e.code !== 'permission-denied') throw e; await C.fs.updateDoc(r, { ['lulus.' + uid]: true }); }
}
export const benarkanMesej = (C, uid, id) => C.fs.updateDoc(C.fs.doc(C.db, 'mle_kawan', id), { ['chat.' + uid]: true });
export async function buang(C, X, id, baki) {   // baki = kawan yang tinggal; akaun yang dibuang terus tak boleh baca kedudukan anak
  await C.fs.deleteDoc(C.fs.doc(C.db, 'mle_kawan', id)); try { await C.fs.updateDoc(C.fs.doc(C.db, 'mle_rakan', X.uid + '_' + X.anak), { boleh: [...new Set(baki.map(k => k.uid))] }); } catch (e) { /* belum pernah main dengan kawan */ }
}
// ---- Kotak parents dalam myKids ----
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const B = 'min-height:46px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;padding:8px 14px;', HIJAU = B + 'background:#0f766e;color:#fff', KELABU = B + 'background:#e9eef0;color:#20343a';
export async function kotakParents(el, C, X, masih = () => true) {
  let a; try { a = senarai(await baca(C, X.uid), X.uid, X.anak); } catch (e) { return; } if (!masih()) return; if (!a.length) { el.innerHTML = ''; return; } const semula = () => kotakParents(el, C, X, masih);
  const kelu = k => k.kel ? ` (keluarga ${esc(k.kel)})` : '';
  el.innerHTML = `<div class="box"><h2>Kawan dalam myWay</h2><p class="s">Kawan cuma nampak nama pertama dan watak ${esc(satu(X.nama))} dalam game. Lepas diluluskan, mereka boleh main dan berbual. Kamu boleh baca mesej mereka di halaman ini.</p>${a.map((k, i) => `<div data-k="${i}" style="border-top:1px solid var(--line);padding:11px 0"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1 1 150px"><b>${esc(k.nama)}</b>${kelu(k)}<br><span class="s">${k.chat ? 'Boleh main dan berbual' : k.ok && k.chatSaya ? 'Boleh main. Tunggu mak ayah ' + esc(k.nama) + ' benarkan mesej' : k.ok ? 'Boleh main. Mesej belum dibenarkan' : k.saya ? 'Tunggu mak ayah ' + esc(k.nama) + ' luluskan' : 'Minta kelulusan kamu'}</span></span>${k.saya ? k.ok && !k.chatSaya ? `<button data-t="mesej" style="${HIJAU}">Benarkan mesej</button>` : '' : `<button data-t="lulus" style="${HIJAU}">Luluskan</button>`}<button data-t="buang" style="${KELABU}">${k.ok ? 'Buang' : k.saya ? 'Batal' : 'Tolak'}</button></div><div data-b></div></div>`).join('')}</div>`;
  el.querySelectorAll('[data-k]').forEach(r => { const k = a[+r.dataset.k], b = r.querySelector('[data-b]'), buka = (teks, laluan, nama, buat) => {
    b.innerHTML = `<p style="margin:10px 0 8px">${teks}</p>${laluan ? '<label style="display:block;font-weight:700;font-size:14px">Kata laluan akaun<input type="password" autocomplete="new-password" autocapitalize="off" spellcheck="false" style="display:block;box-sizing:border-box;width:100%;min-height:46px;margin-top:4px;padding:8px 12px;font:inherit;font-size:16px;border:1.5px solid #cbd5d8;border-radius:12px;background:#fff;color:#20343a"></label>' : ''}<p role="alert" style="color:#b3261e;font-weight:700;font-size:14px;min-height:20px;margin:8px 0"></p><div style="display:grid;grid-template-columns:1fr 1fr;gap:9px"><button data-x style="${KELABU}">Kembali</button><button data-y style="${HIJAU}">${nama}</button></div>`;
    b.querySelector('[data-x]').onclick = () => { b.innerHTML = ''; }; const y = b.querySelector('[data-y]'), e = b.querySelector('[role=alert]'), p = b.querySelector('input'); if (p) { p.focus(); p.onkeydown = v => { if (v.key === 'Enter') y.click(); }; }
    y.onclick = async () => { y.disabled = true; e.textContent = ''; try { if (p) await sahkanLaluan(p.value, 'Kata laluan salah.'); await buat(); await semula(); } catch (x) { y.disabled = false; e.textContent = x.code ? 'Belum berjaya. Semak internet dan cuba lagi.' : x.message; } }; };
    const L = r.querySelector('[data-t=lulus]'); if (L) L.onclick = () => buka(`Luluskan ${esc(k.nama)}${kelu(k)} hanya kalau kamu kenal keluarga ini. Mereka boleh main dan berbual, dan kamu boleh baca mesej mereka.`, true, 'Luluskan', () => luluskan(C, X.uid, k.id));
    const M = r.querySelector('[data-t=mesej]'); if (M) M.onclick = () => buka(`Benarkan ${esc(satu(X.nama))} dan ${esc(k.nama)} berbual? Kamu boleh baca mesej mereka.`, true, 'Benarkan', () => benarkanMesej(C, X.uid, k.id));
    r.querySelector('[data-t=buang]').onclick = () => buka(`${k.nama === satu(X.nama) ? 'Mereka' : esc(satu(X.nama)) + ' dan ' + esc(k.nama)} tak akan dapat main sama lagi. Teruskan?`, false, 'Ya, teruskan', () => buang(C, X, k.id, a.filter(q => q.ok && q.id !== k.id))); });
}
