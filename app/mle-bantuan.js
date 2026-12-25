/* mle-bantuan.js - bantuan parents dalam myWay. Dikongsi oleh app/bandar.html (anak minta) dan mykids.html (parents jawab).
 * Kredit hanya ditolak oleh Cloud Function bantuanAnak (functions-tampal/bantuan-anak.js) selepas parents luluskan dalam myKids.
 */
const B = 'https://www.gstatic.com/firebasejs/10.8.1/';
export const RM = 1000;   // 1 kredit = RM1,000 dalam game
export const PINTU = {
  konvo: { nama: 'Konvokesyen', kredit: 5 }, kerja: { nama: 'Persediaan kerja', kredit: 2 }, kereta: { nama: 'Deposit kereta', kredit: 3 },
  rumah: { nama: 'Deposit rumah', kredit: 5 }, kahwin: { nama: 'Majlis kahwin', kredit: 5 }
};
export const kreditPerlu = (pintu, kurang) => Math.max(1, Math.min(PINTU[pintu].kredit, Math.ceil(kurang / RM)));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let fns = null;
export async function panggil(data) {
  try {
    if (!fns) { const [A, F] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-functions.js')]); fns = F.httpsCallable(F.getFunctions(A.getApp(), 'asia-southeast1'), 'bantuanAnak'); }
    return (await fns(data)).data;
  } catch (e) {
    const k = String(e && e.code || '');
    throw new Error(/failed-precondition|permission-denied|invalid-argument|already-exists|unauthenticated/.test(k) && e.message ? e.message : 'Bantuan parents belum dapat dihubungi. Semak internet dan cuba lagi.');
  }
}
// Kata laluan akaun diminta setiap kali meluluskan, supaya anak pada akaun yang sama tak boleh luluskan sendiri
export async function sahkanLaluan(p, salah = 'Kata laluan salah. Kredit tidak ditolak.') {
  if (!p) throw new Error('Isi kata laluan akaun dulu.');
  try { const [A, U] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js')]), k = U.getAuth(A.getApp()).currentUser; await U.reauthenticateWithCredential(k, U.EmailAuthProvider.credential(k.email, p)); }
  catch (e) { const k = String(e && e.code || ''); throw new Error(/too-many/.test(k) ? 'Terlalu banyak cubaan. Cuba lagi nanti.' : /network/.test(k) ? 'Tiada internet. Cuba lagi.' : /wrong|invalid|credential|missing-password/.test(k) ? salah : 'Kata laluan belum dapat disemak. Cuba lagi.'); }
}
const GAYA = '.mb label{display:block;font-weight:700;font-size:14px;margin:12px 0 4px}.mb input,.mb select{box-sizing:border-box;width:100%;min-height:46px;padding:8px 12px;font:inherit;font-size:16px;border:1.5px solid #cbd5d8;border-radius:12px;background:#fff;color:#20343a}.mb .r{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}.mb button{min-height:48px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:15px;cursor:pointer}.mb .u{background:#0f766e;color:#fff}.mb .t{background:#e9eef0;color:#20343a}.mb .l{background:none;color:#0b6f66;text-decoration:underline;min-height:40px;font-size:14px;padding:4px 0}.mb .e{color:#b3261e;font-weight:700;font-size:14px;min-height:20px;margin:8px 0 0}.mb button:disabled{opacity:.55}';
function gaya() { if (document.getElementById('mb-gaya')) return; const s = document.createElement('style'); s.id = 'mb-gaya'; s.textContent = GAYA; document.head.appendChild(s); }
function ikat(el, form) {   // satu tekanan pada satu masa, ralat dipapar dalam borang
  el.querySelectorAll('button[data-m]').forEach(b => { b.onclick = async () => { const e = el.querySelector('.e'); e.textContent = ''; el.querySelectorAll('button').forEach(x => { x.disabled = true; }); try { await form[b.dataset.m](); } catch (x) { e.textContent = x.message; } el.querySelectorAll('button').forEach(x => { x.disabled = false; }); }; });
}
// Borang untuk parents. d = { anak, nama, pintu, kredit }; siap('lulus' | 'tolak')
export function borangJawab(el, d, siap) {
  gaya(); const P = PINTU[d.pintu], v = n => el.querySelector(`[name=${n}]`).value;
  el.innerHTML = `<div class="mb"><b>${esc(d.nama)} minta bantuan: ${P.nama}</b><label>Jumlah<select name="j">${Array.from({ length: d.kredit }, (_, i) => d.kredit - i).map(k => `<option value="${k}">${k} kredit = RM${(k * RM).toLocaleString('en-US')} dalam game</option>`).join('')}</select></label><label>Cara<select name="c"><option value="hadiah">Hadiah</option><option value="pinjam">Pinjam tanpa faedah, bayar RM200 sebulan</option></select></label><label>Sebab, kalau tolak<select name="s"><option>Cuba simpan dulu</option><option>Cuba kerja lebih dulu</option><option>Belum perlu lagi</option></select></label><label>Kata laluan akaun, untuk luluskan<input name="p" type="password" autocomplete="new-password" autocapitalize="off" spellcheck="false"></label><p class="e" role="alert"></p><div class="r"><button class="t" data-m="tolak">Tolak</button><button class="u" data-m="lulus">Luluskan</button></div></div>`;
  const hantar = async tindakan => { if (tindakan === 'lulus') { await sahkanLaluan(v('p')); el.querySelector('[name=p]').value = ''; } const h = await panggil({ tindakan, anak: d.anak, pintu: d.pintu, kredit: +v('j'), cara: v('c'), sebab: v('s') }); if (!h.ok) throw new Error('Sistem kelulusan belum dikemas kini.'); siap(tindakan, h); };
  ikat(el, { lulus: () => hantar('lulus'), tolak: () => hantar('tolak') });
}
