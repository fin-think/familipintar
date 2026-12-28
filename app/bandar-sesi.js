/* bandar-sesi.js - Main Bersama untuk 2 hingga 4 orang: lawan kuiz, kuiz pasukan, kumpulan belajar, solat berjemaah, gotong-royong, tabung hadiah.
 * Guna saluran sedia ada (bandar-bersama.js dan bandar-kota.js), jadi tiada koleksi atau rules baru.
 * Setiap orang tulis kemajuan sendiri dalam medan `ses` dokumennya:
 *   tuan  { id, tuan: 1, jn, cfg, ahli: [uni], m: 0|1, main: [uni], p, d, t, b, k }     ahli { id, hos, p, d, t, b, k }
 *   p = hasil setiap langkah ('101'), d = 1 bila siap, t = minta pembayang, b = jawapan bantuan, k = bantuan yang betul.
 * uni = id seluruh keluarga (KO.idKota), sebab adik-beradik dan sepupu dilihat dengan id berlainan. Tiada teks bebas dihantar.
 */
import * as KO from './bandar-kota.js?v=34';
export const AKTIVITI = {
  lawan:   { ikon: '🧠', nama: 'Lawan kuiz', nota: '5 soalan ikut umur sendiri. Siapa paling banyak betul?', kuiz: 5, ajak: 'lawan kuiz' },
  pasukan: { ikon: '🤝', nama: 'Kuiz pasukan', nota: 'Kumpul jawapan betul sama-sama untuk capai sasaran.', kuiz: 5, tolong: 1, ajak: 'jawab kuiz satu pasukan' },
  belajar: { ikon: '📚', nama: 'Kumpulan belajar', nota: '10 soalan seorang. Boleh minta pembayang kawan.', kuiz: 10, tolong: 1, ajak: 'belajar bersama' },
  solat:   { ikon: '🕌', nama: 'Solat berjemaah', nota: 'Terus ke masjid dan solat sama-sama ikut imam.', ajak: 'solat berjemaah' },
  gotong:  { ikon: '🧹', nama: 'Gotong-royong', nota: 'Setiap orang kutip 5 sampah di bandar.', ajak: 'gotong-royong' }
};
export const HAD = 4, SASARAN = .6, HADIAH = { lawan: [15, 8], pasukan: [12, 6], belajar: [15, 15], solat: [5, 5], gotong: [10, 10], sehari: 3, bantu: 2, hadBantu: 5 }, SAMPAH = 5, TABUNG = 300, SENYAP = 8000;
export const betul = p => [...String(p || '')].filter(x => x === '1').length;
// rekod = { uni: { p, d } }; peserta yang keluar sebelum mula menjawab tidak dikira
export function keputusan(jn, main, rekod, saya) {
  const a = main.map(u => ({ u, n: betul((rekod[u] || {}).p), d: !!(rekod[u] || {}).d })), ada = a.filter(x => x.d || x.u === saya), jum = ada.reduce((j, x) => j + x.n, 0), maks = Math.max(...ada.map(x => x.n)), aku = a.find(x => x.u === saya) || { n: 0 };
  const perlu = AKTIVITI[jn].kuiz ? Math.ceil(ada.length * AKTIVITI[jn].kuiz * SASARAN) : 0, ramai = ada.length > 1;
  return { senarai: a.sort((x, y) => y.d - x.d || y.n - x.n), jum, perlu, ramai, menang: jn === 'lawan' ? ramai && aku.n === maks && maks > 0 : jum >= perlu, seri: jn === 'lawan' && ramai && ada.filter(x => x.n === maks).length > 1 && aku.n === maks };
}
export function ganjaran(s, jn, menang) {   // yang kalah pun dapat, sebab dia dah belajar. 3 kali sehari
  if (s.induk) return 0; if (!s.sesi || s.sesi.h !== s.hari) s.sesi = { h: s.hari, n: 0 }; if (s.sesi.n >= HADIAH.sehari) return 0; s.sesi.n++; return HADIAH[jn][menang ? 0 : 1];
}
export function upahBantu(s) { if (s.induk) return 0; if (!s.sesi || s.sesi.h !== s.hari) s.sesi = { h: s.hari, n: 0 }; if ((s.sesi.b || 0) >= HADIAH.hadBantu) return 0; s.sesi.b = (s.sesi.b || 0) + 1; return HADIAH.bantu; }
// Tabung hadiah: setiap orang simpan jumlah sendiri (tb). Jumlah semua / TABUNG = bilangan hadiah yang dah cukup, jadi tiada penyelarasan diperlukan
export const jumTabung = (s, lain) => Math.floor((s.tb || 0) + lain.reduce((j, k) => j + (KO.orangKota(k.id) ? 0 : +k.tb || 0), 0));
export function semakTabung(s, lain) { const t = Math.floor(jumTabung(s, lain) / TABUNG); if (s.tbL === undefined) { s.tbL = t; return false; } if (t <= s.tbL) return false; s.tbL = t; return true; }

export function ciptaSesi(C) {   // C = alat daripada bandar.html
  const { panel, btn, esc, rm, roti, bunyi, simpan, segar } = C; let S = null, jawabId = '', rotiId = '', q = null, akhirL = '', ajakanKini = null;
  const aku = () => C.uni(), dok = u => { const b = C.bersama(), p = C.pemilik(); if (!b) return null; const awal = KO.idKota(p.uid, ''); return b.kawan(u.startsWith(awal) ? u.slice(awal.length) : u); }, uniK = k => KO.orangKota(k.id) ? k.id : KO.idKota(C.pemilik().uid, k.id);
  const sesK = u => { const k = dok(u); return k && k.ses && S && k.ses.id === S.id ? k.ses : null; }, nama = u => u === aku() ? 'Kamu' : (S && S.nama[u]) || (dok(u) ? C.nama(dok(u)) : 'Pemain');
  const siar = () => { const b = C.bersama(); if (!b) return; const { id, p, d, t, b: bt, k } = S, asas = { id, p, d, t: t || null, b: bt || null, k: k || null }; b.khas({ ses: S.tuan ? { ...asas, tuan: 1, jn: S.jn, cfg: S.cfg, ahli: S.ahli, m: S.m, main: S.main, nm: S.m ? Object.fromEntries(S.main.map(u => [u, u === aku() ? C.namaSaya() : S.nama[u] || ''])) : {}, rk: Object.fromEntries(lain().map(u => [u, { p: (S.rekod[u] || {}).p || '', d: (S.rekod[u] || {}).d || 0, h: S.hilang[u] === 1 ? 1 : 0 }])) } : { ...asas, hos: S.hos } }); };
  const baru = o => { S = { p: '', d: 0, t: null, b: null, k: null, main: [], nama: {}, rekod: {}, hilang: {}, bantuDah: {}, kDah: {}, minta: 2, st: 'lobi', ...o }; };
  function tamat(teks) { if (!S) return; const b = C.bersama(), g = S.jn === 'gotong'; S = null; q = null; if (b) b.khas({ ses: null }); if (g) C.gotongHenti(); if (teks) { C.tutup(); roti(teks); } }

  // ---- pilih orang ----
  function pilih(jn) {
    const A = AKTIVITI[jn], orang = C.bersama() ? C.bersama().senarai() : [], halang = jn === 'solat' ? C.halangSolat() : ''; if (halang) return roti(halang);
    if (!orang.length) return panel(A.nama, 'Belum ada orang lain main', `<p>Ajak adik-beradik atau sepupu buka game di peranti masing-masing dan pilih nama sendiri. Lepas tu kamu boleh mula.</p>${btn('balik', 'Balik', 'p penuh')}`, { balik: C.pUtama });
    const sah = new Set(orang.length <= HAD - 1 ? orang.map(k => k.id) : []); let sj = C.subjekAwal();
    const lukis = () => panel(A.nama, A.nota, (A.kuiz ? `<div class="tajuk" style="margin-top:0">Subjek</div><div class="pil">${Object.entries(C.SUBJEK).map(([k, n]) => `<button data-a="sj:${k}" class="${k === sj ? 'on' : ''}">${n}</button>`).join('')}</div>` : '') +
      `<div class="tajuk"${A.kuiz ? '' : ' style="margin-top:0"'}>Ajak siapa? <small>paling ramai ${HAD - 1}</small></div>${orang.map(k => `<button class="pilih" data-a="or:${k.id}" aria-pressed="${sah.has(k.id)}" style="display:flex;align-items:center;gap:12px${sah.has(k.id) ? ';box-shadow:inset 0 0 0 3px var(--teal2),inset 0 -5px 0 var(--garis)' : ''}"><b style="flex:1">${esc(C.nama(k))}</b><span class="n tambah">${sah.has(k.id) ? '✓' : ''}</span></button>`).join('')}<div class="dua">${btn('balik', 'Balik', 'p')}${btn('ajak', 'Ajak', 'k', !sah.size)}</div>`,
      { balik: C.pUtama, sj: k => { sj = k; lukis(); }, or: (...x) => { const i = x.filter(y => typeof y === 'string').join(':'); if (sah.has(i)) sah.delete(i); else if (sah.size < HAD - 1) sah.add(i); else roti(`Paling ramai ${HAD} orang.`); lukis(); }, ajak: () => ajak(jn, orang.filter(k => sah.has(k.id)), A.kuiz ? { sj } : jn === 'solat' ? { w: C.waktu() } : {}) });
    lukis();
  }
  function ajak(jn, orang, cfg) { if (S) tamat(); baru({ id: Math.random().toString(36).slice(2, 10), tuan: 1, hos: aku(), jn, cfg, ahli: orang.map(uniK), m: 0, mula: Date.now() }); orang.forEach(k => { S.nama[uniK(k)] = C.nama(k); }); siar(); bunyi('klik'); akhirL = ''; lobi(); }
  const masukLobi = () => S.ahli.filter(u => sesK(u));
  function lobi() {
    const A = AKTIVITI[S.jn]; if (!S.tuan) return panel(A.nama, `Dengan ${nama(S.hos)}`, `<p>Menunggu ${esc(nama(S.hos))} tekan Mula…</p>${btn('keluar', 'Keluar', 'p penuh')}`, { keluar: () => { tamat(); C.tutup(); } }, { kunci: true });
    const m = masukLobi(); panel(A.nama, S.cfg.sj ? C.SUBJEK[S.cfg.sj] : '', S.ahli.map(u => { const k = dok(u), t = k && k.tolak === S.id; return `<div class="baris"><span style="flex:1"><b>${esc(nama(u))}</b></span><span class="n ${m.includes(u) ? 'tambah' : ''}">${m.includes(u) ? '✓ Dah sedia' : t ? 'Tak dapat main' : 'Menunggu…'}</span></div>`; }).join('') + `<div class="dua">${btn('batal', 'Batal', 'p')}${btn('mula', m.length ? `Mula (${m.length + 1} orang)` : 'Mula', 'k', !m.length)}</div>`,
      { batal: () => { tamat(); C.tutup(); }, mula: () => { S.main = [aku(), ...masukLobi()]; S.m = 1; siar(); mula(); } }, { kunci: true });
  }
  function terima(k) {
    const X = k.ses, u = uniK(k); jawabId = X.id; const kini = C.bersama() && C.bersama().kawan(k.id); if (!kini || !kini.ses || kini.ses.id !== X.id || kini.ses.m) { C.tutup(); return roti('Dah mula atau dibatalkan.'); }
    baru({ id: X.id, tuan: 0, hos: u, jn: X.jn, cfg: X.cfg || {}, ahli: X.ahli, mula: Date.now() }); S.nama[u] = C.nama(k); siar(); bunyi('klik'); lobi();
  }
  // ---- main ----
  function mula() { S.st = 'main'; S.t0 = Date.now(); for (const u of S.main) { const k = dok(u); if (k) S.nama[u] = C.nama(k); } bunyi('naik'); if (AKTIVITI[S.jn].kuiz) return soalan(true); if (S.jn === 'solat') return C.solat(S.cfg.w); C.gotong(S.main.indexOf(aku()), SAMPAH, n => { if (!S || S.jn !== 'gotong') return; S.p = '1'.repeat(n); siar(); if (n >= SAMPAH) siap(); }); }
  const titik = (p, n) => `<div class="titik">${Array.from({ length: n }, (_, i) => `<i class="${p[i] === undefined ? '' : p[i] === '1' ? 'y' : 'x'}"></i>`).join('')}</div>`;
  const lain = () => S.main.filter(u => u !== aku()), jumSoal = () => AKTIVITI[S.jn].kuiz;
  function baki() { return lain().map(u => `<span>${esc(nama(u))} ${String((S.rekod[u] || {}).p || '').length}/${jumSoal()}</span>`).join(' · '); }
  function soalan(ambil) {
    const A = AKTIVITI[S.jn], N = A.kuiz; if (ambil) { q = { ...C.ambil(S.cfg.sj), jawab: -1, n: S.p.length, minta: false }; S.t = null; siar(); } const p = q.pilihan, pendek = p.every(x => String(x).length < 8), dah = q.jawab >= 0, ok = dah && p[q.jawab] === q.jawapan;
    panel(`Soalan ${q.n + 1} / ${N}`, `${A.nama} · ${C.SUBJEK[S.cfg.sj]}`, titik(S.p, N) + `<div id="sesBaki" style="font-size:14px;font-weight:700;color:var(--lembut);margin:8px 0 2px">${baki()}</div><div id="sesTolong"></div><p class="soal">${esc(q.teks)}</p><div class="${!pendek ? 'satu' : p.length === 4 ? 'dua' : 'tiga'}">${p.map((x, i) => `<button class="b p jwb${dah && x === q.jawapan ? ' betul' : dah && i === q.jawab ? ' salah' : ''}" data-a="jwb:${i}"${dah ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>` +
      (dah ? `<div class="info ${ok ? '' : 'awas'}">${ok ? 'Betul. ' : 'Belum tepat. ' + (q.sebab && q.sebab[p[q.jawab]] ? esc(q.sebab[p[q.jawab]]) + ' ' : '')}${esc(q.cara)}</div>${S.p.length < N ? `<div class="dua">${btn('henti', 'Berhenti', 'p')}${btn('terus', 'Seterusnya', 'k')}</div>` : btn('terus', 'Siap', 'k penuh')}` : `<div id="sesBayang"></div>${A.tolong && lain().length ? btn('minta', q.minta ? 'Menunggu pembayang…' : `Minta pembayang kawan (${S.minta})`, 'p penuh', q.minta || !S.minta) : ''}`),
      { jwb: i => { if (q.jawab >= 0) return; q.jawab = +i; const y = p[+i] === q.jawapan; if (y && q.dari) S.k = { u: q.dari, n: q.n }; S.p += y ? '1' : '0'; S.t = null; siar(); bunyi(y ? 'syiling' : 'salah'); soalan(); C.bawah(); }, terus: () => S.p.length < N ? soalan(true) : siap(), henti: () => { tamat(); C.tutup(); }, minta: () => { q.minta = true; S.minta--; S.t = { n: q.n, s: q.teks, j: p.map(String) }; siar(); soalan(); }, bantu: () => { const a = perluBantu(); if (a) bantu(a); else soalan(); } }, { kunci: true });
    tolong();
  }
  const perluBantu = () => { for (const u of lain()) { const x = sesK(u); if (x && x.t && !S.bantuDah[u + x.t.n]) return { u, ...x.t }; } return null; };
  function tolong() {   // kemas kini bahagian kecil sahaja, supaya soalan tak melompat
    const e = document.getElementById('sesTolong'), b = document.getElementById('sesBayang'), z = document.getElementById('sesBaki'); if (z) z.innerHTML = baki(); if (e) { const a = AKTIVITI[S.jn].tolong && perluBantu(), h = a ? btn('bantu', `${esc(nama(a.u))} minta pembayang. Tolong dia?`, 'k penuh') : ''; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }
    if (b && q && q.jawab < 0 && q.minta) for (const u of lain()) { const x = sesK(u); if (x && x.b && x.b.u === aku() && x.b.n === q.n && q.pilihan[x.b.i] !== undefined && !q.dari) { q.dari = u; b.innerHTML = `<div class="info"><b>${esc(nama(u))} rasa:</b> ${esc(q.pilihan[x.b.i])}<br>Fikir dulu, betul ke?</div>`; bunyi('naik'); } }
  }
  function bantu(a) {
    const balik = () => S && (S.d ? tunggu() : soalan()); panel(`Tolong ${nama(a.u)}`, 'Pilih jawapan yang kamu rasa betul', `<p class="soal">${esc(a.s)}</p><div class="satu">${a.j.map((x, i) => btn('pilih:' + i, esc(x), 'p')).join('')}</div>${btn('balik', 'Aku pun tak pasti', 'p penuh')}`, { pilih: i => { S.bantuDah[a.u + a.n] = 1; S.b = { u: a.u, n: a.n, i: +i }; siar(); bunyi('klik'); roti('Pembayang dihantar.', 'baik'); balik(); }, balik: () => { S.bantuDah[a.u + a.n] = 1; balik(); } }, { kunci: true });
  }
  function siap() { if (!S || S.d) return; S.d = 1; S.t = null; S.tSiap = Date.now(); S.st = 'tunggu'; siar(); if (AKTIVITI[S.jn].kuiz) C.skor(S.cfg.sj, betul(S.p) / AKTIVITI[S.jn].kuiz * 100); tunggu(); }
  const kemajuan = u => { const r = u === aku() ? S : S.rekod[u] || {}; return r.d ? '✓ Siap' : S.jn === 'solat' ? 'Sedang solat' : `${String(r.p || '').length} / ${S.jn === 'gotong' ? SAMPAH : jumSoal()}`; };
  function tunggu() {
    if (semuaSiap()) return hasil(); const lama = Date.now() - S.tSiap > 30000; panel('Bagus, kamu dah siap', 'Tunggu yang lain sekejap', `<div id="sesTolong"></div>${S.main.map(u => `<div class="baris"><span style="flex:1"><b>${esc(nama(u))}</b></span><span class="n ${kemajuan(u)[0] === '✓' ? 'tambah' : ''}">${S.hilang[u] === 1 ? 'Dah keluar' : kemajuan(u)}</span></div>`).join('')}${btn('terus', 'Tengok keputusan sekarang', 'p penuh', !lama)}`, { terus: hasil, bantu: () => { const a = perluBantu(); if (a) bantu(a); } }, { kunci: true }); tolong();
  }
  const semuaSiap = () => lain().every(u => (S.rekod[u] || {}).d || S.hilang[u] === 1);
  function hasil() {
    S.st = 'hasil'; S.rekod[aku()] = { p: S.p, d: 1 }; const s = C.s(), r = keputusan(S.jn, S.main, S.rekod, aku()), jn = S.jn, d = ganjaran(s, jn, r.menang && r.ramai), bt = S.bantuBetul || 0, sj = S.cfg, orang = lain().map(dok).filter(Boolean); const naik = d && jn === 'belajar' ? C.ilmu(S.cfg.sj, Math.round(betul(S.p) / 2)) : 0, dapat = d + (S.duitSolat || 0); if (d) C.terima(d, AKTIVITI[jn].nama); C.tamat(jn); simpan(true); segar(); bunyi(r.menang ? 'naik' : 'syiling'); C.muka();
    const A = AKTIVITI[jn], tj = !r.ramai ? 'Selesai' : jn === 'lawan' ? r.seri ? 'Seri!' : r.menang ? 'Kamu menang!' : 'Bagus, cuba lagi!' : jn === 'pasukan' ? r.menang ? 'Pasukan kamu berjaya!' : 'Hampir capai!' : jn === 'solat' ? 'Alhamdulillah' : 'Syabas, semua!';
    panel(tj, A.nama, (jn === 'pasukan' ? `<div class="besar">${r.jum} / ${r.perlu}</div><p>${r.menang ? 'Cukup jawapan betul untuk capai sasaran.' : 'Belum cukup jawapan betul. Lain kali minta pembayang kawan.'}</p>` : jn === 'gotong' ? `<div class="besar">${r.jum}</div><p>sampah dikutip bersama. Bandar kita lebih bersih.</p>` : jn === 'solat' ? `<p>Kamu solat bersama-sama di masjid.${S.sah ? '' : ` Dalam game kamu ${C.waktu() === S.cfg.w ? `solat ${C.namaWaktu(S.cfg.w)} hari ini dah selesai` : `bukan waktu ${C.namaWaktu(S.cfg.w)} sekarang`}, jadi ini dikira latihan.`}</p>` : '') +
      (A.kuiz ? r.senarai.map((x, i) => `<div class="baris"><span style="flex:1"><b>${jn === 'lawan' && x.d ? ['🥇', '🥈', '🥉', '⭐'][r.senarai.findIndex(y => y.n === x.n)] + ' ' : ''}${esc(nama(x.u))}</b></span><span class="n">${x.d ? `${x.n} / ${A.kuiz} betul` : 'Tak habis'}</span></div>`).join('') : '') +
      (dapat ? `<div class="besar tambah">+${rm(dapat)}</div>` : '') + (naik ? `<div class="info">Persediaan SPM ${C.SUBJEK[S.cfg.sj]} naik ${naik}.</div>` : '') + (bt ? `<div class="info">Kamu tolong kawan ${bt} kali dengan betul. Mengajar orang buat kamu lebih faham.</div>` : '') + (!d && !s.induk ? `<div class="info">Duit poket main bersama dah cukup ${HADIAH.sehari} kali hari ini. Main tetap boleh.</div>` : '') + (jn === 'solat' || !orang.length ? btn('ok', 'Selesai', 'k penuh') : `<div class="dua">${btn('ok', 'Selesai', 'p')}${btn('lagi', 'Lagi sekali', 'k')}</div>`),
      { ok: C.tutup, lagi: () => ajak(jn, orang.map(k => C.bersama() && C.bersama().kawan(k.id)).filter(Boolean), sj) }, { kunci: true });
    const id = S.id; setTimeout(() => { if (S && S.id === id) { S = null; const b = C.bersama(); if (b) b.khas({ ses: null }); } }, 9000);
  }
  // ---- setiap kemas kini ----
  function tik() {
    const b = C.bersama(); if (!b) { S = null; return; } if (!S) return tikAjakan(b); const kini = Date.now();
    if (S.st === 'hasil') return tikAjakan(b);
    if (S.st === 'lobi') {
      if (S.tuan) { if (kini - S.mula > 120000) return tamat('Tiada yang sempat masuk. Cuba lagi nanti.'); const L = JSON.stringify([masukLobi(), S.ahli.map(u => (dok(u) || {}).tolak === S.id)]); if (L !== akhirL) { akhirL = L; if (C.tajuk() === AKTIVITI[S.jn].nama) lobi(); } return; }
      const h = sesK(S.hos); if (h) { S.hLihat = kini; if (h.m) { if (!(h.main || []).includes(aku())) return tamat('Mereka dah mula dulu.'); S.main = h.main; for (const u in h.nm || {}) if (!S.nama[u]) S.nama[u] = String(h.nm[u]).slice(0, 14); return mula(); } } else if (kini - (S.hLihat || S.mula) > (dok(S.hos) && S.hLihat ? 1200 : 5000)) return tamat(`${nama(S.hos)} dah batalkan.`); return;
    }
    let ubah = false; const hs = S.tuan ? null : sesK(S.hos); for (const u of lain()) {
      let x = sesK(u); if (!x && hs && hs.rk && hs.rk[u] && !hs.rk[u].h) x = hs.rk[u]; const r = S.rekod[u] || {}; if (x) { if (r.p !== x.p || r.d !== x.d) { S.rekod[u] = { p: x.p, d: x.d }; ubah = true; } if (S.hilang[u]) { S.hilang[u] = 0; ubah = true; } if (x.k && x.k.u === aku() && !S.kDah[u + x.k.n]) { S.kDah[u + x.k.n] = 1; S.bantuBetul = (S.bantuBetul || 0) + 1; const up = upahBantu(C.s()); if (up) { C.terima(up, 'Tolong kawan'); segar(); } roti(`Pembayang kamu betul! ${nama(u)} kata terima kasih.`, 'baik'); bunyi('naik'); } }
      else if (!r.d && S.hilang[u] !== 1) { S.hilang[u] = S.hilang[u] || kini; if (kini - S.hilang[u] > SENYAP) { S.hilang[u] = 1; ubah = true; } }
    }
    if (ubah && S.tuan) siar();
    if (S.jn === 'gotong' && S.st === 'main' && !C.gotongAda()) return tamat('Gotong-royong dihentikan.');
    if (S.st === 'tunggu') { const t = C.tajuk(); if (t.startsWith('Tolong ')) return; if (ubah || (kini - S.tSiap > 30000 && !S.lama)) { if (kini - S.tSiap > 30000) S.lama = 1; tunggu(); } else tolong(); } else if (AKTIVITI[S.jn].kuiz && C.tajuk().startsWith('Soalan ')) tolong();
  }
  function tikAjakan(b) {
    if (ajakanKini) { const a = ajakanKini, d = dok(a.u); if (C.tajuk() !== a.tj) ajakanKini = null; else if (!d || !d.ses || d.ses.id !== a.id || d.ses.m) { ajakanKini = null; jawabId = a.id; C.tutup(); return roti('Ajakan dah tamat.'); } else return; }
    const k = b.senarai().find(x => x.ses && x.ses.tuan && !x.ses.m && AKTIVITI[x.ses.jn] && (x.ses.ahli || []).includes(aku()) && x.ses.id !== jawabId); if (!k || C.sibuk()) return; const X = k.ses, A = AKTIVITI[X.jn];
    if (C.jeda()) { if (rotiId !== X.id) { rotiId = X.id; roti(`${C.nama(k)} ajak kamu ${A.ajak}.`); } return; } bunyi('naik'); let dah = false; ajakanKini = { id: X.id, u: uniK(k), tj: `${C.nama(k)} ajak ${A.ajak}!` };
    panel(`${C.nama(k)} ajak ${A.ajak}!`, X.cfg && C.SUBJEK[X.cfg.sj] || '', `<p>${A.nota}</p><div class="dua">${btn('tolak', 'Nanti dulu', 'p')}${btn('terima', 'Jom!', 'k')}</div>`, { tolak: C.tutupBiasa, terima: () => { dah = true; ajakanKini = null; terima(k); } }, { tutup: () => { if (dah || jawabId === X.id) return; jawabId = X.id; if (C.bersama()) C.bersama().khas({ tolak: X.id }); } });
  }
  return { pilih, tik, tamat, siapSolat(sah, duit) { if (!S) return; S.sah = sah; S.duitSolat = duit; siap(); }, get ada() { return !!S && S.st !== 'hasil'; }, get S() { return S; }, status: () => S ? AKTIVITI[S.jn].nama : '' };
}
