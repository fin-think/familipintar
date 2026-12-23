/* JomSolat: kiraan waktu solat & mata. Fail yang sama digunakan oleh app anak (jomsolat) dan tab Solat FP (mykids.html). */
(function (G) {
  var WAKTU = ['subuh', 'zohor', 'asar', 'maghrib', 'isyak'];
  var NAMA = { subuh: 'Subuh', zohor: 'Zohor', asar: 'Asar', maghrib: 'Maghrib', isyak: 'Isyak' };
  var SUNAT = {
    subuh: [['qabliyah', 'Qabliyah Subuh', 3], ['tahajjud', 'Tahajjud', 8]],
    zohor: [['qabliyah', 'Qabliyah Zohor', 3], ['badiyah', "Ba'diyah Zohor", 3], ['dhuha', 'Dhuha (pagi tadi)', 5]],
    asar: [['qabliyah', 'Qabliyah Asar', 3]],
    maghrib: [['badiyah', "Ba'diyah Maghrib", 3]],
    isyak: [['badiyah', "Ba'diyah Isyak", 3], ['witir', 'Witir', 3], ['tarawih', 'Tarawih', 8]]
  };
  var M = { fardu: 10, awal: 5, subuh: 5, ibubapa: 5, masjid: 10, qada: 5, minggu: 50, bulan: 300, lupaTolak: 2 };
  var RAYA = '2027-03-10';           // 30 Ramadhan 1448H (anggaran)
  var RAMADHAN = ['2027-02-09', '2027-03-10'];

  function P(s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); }
  function S(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function tambah(s, n) { var d = P(s); d.setDate(d.getDate() + n); return S(d); }

  /* Waktu solat (minit selepas 00:00, UTC+8). Kaedah JAKIM: Subuh 18°, Isyak 18°, Asar bayang 1x (Syafie), ihtiyat. Disemak dengan jadual JAKIM WLY01: ±1-2 minit. */
  function waktuSolat(dstr, lat, lon) {
    var d = P(dstr), n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
    var g = 2 * Math.PI / 365 * (n - 1), r = Math.PI / 180;
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var noon = 720 - 4 * lon - eq + 480, L = lat * r;
    function ha(alt) { return Math.acos((Math.sin(alt * r) - Math.sin(L) * Math.sin(dec)) / (Math.cos(L) * Math.cos(dec))) / r * 4; }
    var asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(L - dec)))) / r;
    return {
      subuh: Math.ceil(noon - ha(-18) + 2), syuruk: Math.floor(noon - ha(-0.833)), zohor: Math.ceil(noon + 2),
      asar: Math.ceil(noon + ha(asrAlt) + 1), maghrib: Math.floor(noon + ha(-0.833) + 2), isyak: Math.ceil(noon + ha(-18) + 1)
    };
  }

  function sunatMata(w, id) { var x = (SUNAT[w] || []).find(function (s) { return s[0] === id; }); return x ? x[2] : 0; }
  function kunci(t, w) { return t + '_' + w; }

  /* Tolakan lewat: minit selepas masuk waktu -> 0-30: 0 (awal +5), 31-60: -1, 61-120: -2, >120: -3 */
  function tahapLewat(minit) { return minit <= 30 ? 0 : minit <= 60 ? 1 : minit <= 120 ? 2 : 3; }
  /* Lupa rekod (dah solat tapi lupa tekan): +8 (10 tolak 2) selepas ibu bapa sahkan; sunat pun dikira selepas disahkan */
  function lupaSah(t, w, sah) { return !!(sah && sah[kunci(t, w)] === true); }

  /* Mata satu waktu. sah: peta pengesahan ibu bapa {'YYYY-MM-DD_asar': true|false} */
  function mataWaktu(t, w, e, sah) {
    if (!e) return 0;
    var m = 0;
    if (e.lupa) { if (!lupaSah(t, w, sah)) return 0; m += M.fardu - M.lupaTolak; }   // lupa rekod: 10 - 2 (tak bertanggungjawab rekod)
    else if (e.qada) m += M.qada;
    else {
      m += M.fardu + (e.awal ? M.awal : 0) - (+e.lewat || 0) + (w === 'subuh' ? M.subuh : 0);
      if (e.jm && sah && sah[kunci(t, w)] === true) m += e.jm === 'masjid' ? M.masjid : M.ibubapa;
    }
    (e.s || []).forEach(function (id) { m += sunatMata(w, id); });
    return m;
  }
  function mataHari(t, d, sah) {
    if (!d || !d.w) return 0;
    var m = 0; WAKTU.forEach(function (w) { m += mataWaktu(t, w, d.w[w], sah); }); return m;
  }
  /* Hari penuh (untuk streak): 5 waktu dalam waktu; lupa rekod dikira hanya selepas disahkan */
  function penuh(d, t, sah) { return !!(d && d.w && WAKTU.every(function (w) { var e = d.w[w]; return e && !e.qada && (!e.lupa || !t || lupaSah(t, w, sah)); })); }

  /* Mata setiap hari termasuk bonus streak. hari: {'YYYY-MM-DD': {cuti, w:{...}}}. Hari ini yang belum lengkap tidak memutuskan streak. */
  function harian(hari, sah, hingga) {
    var keys = Object.keys(hari || {}).sort(); if (!keys.length) return { per: {}, streak: 0 };
    var per = {}, streak = 0, t = keys[0];
    while (t <= hingga) {
      var d = hari[t], m = mataHari(t, d, sah), bonus = 0;
      if (d && d.cuti) { /* cuti: tiada mata, streak kekal */ }
      else if (penuh(d, t, sah)) { streak++; if (streak % 7 === 0) bonus += M.minggu; if (streak === 30) bonus += M.bulan; }
      else if (t < hingga) streak = 0;
      per[t] = { mata: m + bonus, bonus: bonus, penuh: penuh(d, t, sah) };
      t = tambah(t, 1);
    }
    return { per: per, streak: streak };
  }
  function jumlah(h, dari, hingga) {
    var s = 0; Object.keys(h.per).forEach(function (t) { if ((!dari || t >= dari) && (!hingga || t <= hingga)) s += h.per[t].mata; }); return s;
  }
  /* Senarai jemaah yang menunggu pengesahan */
  function menunggu(hari, sah) {
    var out = [];
    Object.keys(hari || {}).sort().reverse().forEach(function (t) {
      var d = hari[t]; if (!d || !d.w) return;
      WAKTU.forEach(function (w) { var e = d.w[w]; if (e && (e.lupa || (e.jm && !e.qada)) && !(sah && kunci(t, w) in sah)) out.push({ t: t, w: w, jm: e.jm || '', lupa: !!e.lupa, at: e.t }); });
    });
    return out;
  }

  /* Masjid semasa (pusingan n). n=0: masjid pertama, medan asal (sampai Raya).
     n>=1: ib.mk[n] = {mata, akhir, didedah}; mula = tarikh anak mula bina (mulaKe). */
  function pusingan(ib, n, mulaAnak, mulaKe) {
    ib = ib || {}; n = +n || 0;
    if (!n) return { n: 0, mula: ib.masjid_mula || mulaAnak, akhir: RAYA, mata: +ib.masjid_mata || 4000, didedah: ib.didedah || '', ada: true };
    var r = (ib.mk || {})[n] || {};
    return { n: n, mula: mulaKe || mulaAnak, akhir: r.akhir || null, mata: +r.mata || 4000, didedah: r.didedah || '', ada: !!r.mata };
  }

  G.JSK = { WAKTU: WAKTU, NAMA: NAMA, SUNAT: SUNAT, M: M, RAYA: RAYA, RAMADHAN: RAMADHAN, P: P, S: S, tambah: tambah, waktuSolat: waktuSolat,
    mataWaktu: mataWaktu, mataHari: mataHari, penuh: penuh, harian: harian, jumlah: jumlah, menunggu: menunggu, tahapLewat: tahapLewat, kunci: kunci, pusingan: pusingan };
})(typeof window !== 'undefined' ? window : globalThis);
