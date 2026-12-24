/* mle-bantuan.js - bantuan parents dalam myLifeEdu. Dikongsi oleh app/bandar.html (anak minta) dan mykids.html (parents jawab).
 * Kredit hanya ditolak oleh Cloud Function bantuanAnak (functions-tampal/bantuan-anak.js) selepas PIN parents betul.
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
async function sahAkaun(kata) {   // kata laluan akaun disemak oleh Firebase, tidak disimpan
  const [A, Au] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js')]), u = Au.getAuth(A.getApp()).currentUser;
  try { await Au.reauthenticateWithCredential(u, Au.EmailAuthProvider.credential(u.email, kata)); await u.getIdToken(true); } catch (e) { throw new Error('Kata laluan akaun tidak betul.'); }
}
const GAYA = '.mb label{display:block;font-weight:700;font-size:14px;margin:12px 0 4px}.mb input,.mb select{box-sizing:border-box;width:100%;min-height:46px;padding:8px 12px;font:inherit;font-size:16px;border:1.5px solid #cbd5d8;border-radius:12px;background:#fff;color:#20343a}.mb .r{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}.mb button{min-height:48px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:15px;cursor:pointer}.mb .u{background:#0f766e;color:#fff}.mb .t{background:#e9eef0;color:#20343a}.mb .l{background:none;color:#0b6f66;text-decoration:underline;min-height:40px;font-size:14px;padding:4px 0}.mb .e{color:#b3261e;font-weight:700;font-size:14px;min-height:20px;margin:8px 0 0}.mb button:disabled{opacity:.55}';
function gaya() { if (document.getElementById('mb-gaya')) return; const s = document.createElement('style'); s.id = 'mb-gaya'; s.textContent = GAYA; document.head.appendChild(s); }
function ikat(el, form) {   // satu tekanan pada satu masa, ralat dipapar dalam borang
  el.querySelectorAll('button[data-m]').forEach(b => { b.onclick = async () => { const e = el.querySelector('.e'); e.textContent = ''; el.querySelectorAll('button').forEach(x => { x.disabled = true; }); try { await form[b.dataset.m](); } catch (x) { e.textContent = x.message; } el.querySelectorAll('button').forEach(x => { x.disabled = false; }); }; });
}
export function borangPin(el, selepas) {
  gaya(); el.innerHTML = `<div class="mb"><b>Cipta PIN parents</b><div style="font-size:14px;margin-top:4px">PIN ini supaya anak tak boleh luluskan kredit sendiri. Jangan beritahu anak.</div><label>Kata laluan akaun Famili Pintar<input type="password" name="k" autocomplete="current-password"></label><label>PIN baru (4 hingga 6 nombor)<input type="password" name="p" inputmode="numeric" maxlength="6" autocomplete="off"></label><label>Ulang PIN<input type="password" name="q" inputmode="numeric" maxlength="6" autocomplete="off"></label><p class="e" role="alert"></p><div class="r"><button class="t" data-m="balik">Balik</button><button class="u" data-m="simpan">Simpan PIN</button></div></div>`;
  const v = n => el.querySelector(`[name=${n}]`).value;
  ikat(el, { balik: async () => selepas(false), simpan: async () => { if (!/^\d{4,6}$/.test(v('p'))) throw new Error('PIN mesti 4 hingga 6 nombor.'); if (v('p') !== v('q')) throw new Error('PIN tidak sama.'); await sahAkaun(v('k')); await panggil({ tindakan: 'pin', pin: v('p') }); selepas(true); } });
}
// Borang untuk parents. d = { anak, nama, pintu, kredit }; siap('lulus' | 'tolak')
export function borangJawab(el, d, siap) {
  gaya(); const P = PINTU[d.pintu], semula = () => borangJawab(el, d, siap);
  el.innerHTML = `<div class="mb"><b>${esc(d.nama)} minta bantuan: ${P.nama}</b><label>Jumlah<select name="j">${Array.from({ length: d.kredit }, (_, i) => d.kredit - i).map(k => `<option value="${k}">${k} kredit = RM${(k * RM).toLocaleString('en-US')} dalam game</option>`).join('')}</select></label><label>Cara<select name="c"><option value="hadiah">Hadiah</option><option value="pinjam">Pinjam tanpa faedah, bayar RM200 sebulan</option></select></label><label>Sebab, kalau tolak<select name="s"><option>Cuba simpan dulu</option><option>Cuba kerja lebih dulu</option><option>Belum perlu lagi</option></select></label><label>PIN parents<input type="password" name="p" inputmode="numeric" maxlength="6" autocomplete="off"></label><p class="e" role="alert"></p><div class="r"><button class="t" data-m="tolak">Tolak</button><button class="u" data-m="lulus">Luluskan</button></div><button class="l" data-m="pin">Cipta PIN atau lupa PIN</button></div>`;
  const v = n => el.querySelector(`[name=${n}]`).value, pin = () => borangPin(el, semula), hantar = async tindakan => {
    if (!/^\d{4,6}$/.test(v('p'))) throw new Error('Masukkan PIN parents.'); const h = await panggil({ tindakan, anak: d.anak, pintu: d.pintu, kredit: +v('j'), cara: v('c'), sebab: v('s'), pin: v('p') }); if (h.tiadaPin) return pin(); siap(tindakan, h); };
  ikat(el, { lulus: () => hantar('lulus'), tolak: () => hantar('tolak'), pin: async () => pin() });
}
