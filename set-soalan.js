/*! set-soalan.js - pilih set soalan secara rawak (elak set yang sama berturut-turut) & rawakkan susunan pilihan.
 *  SetSoalan.pilih(kunci, [set1, set2, set3]) -> { soalan, no }      (no bermula 1)
 *  SetSoalan.rawakPilihan(soalan, 'a', 'c')  -> salinan soalan dengan pilihan dirawak (medan pilihan & indeks jawapan)
 */
(function (w) {
  w.SetSoalan = {
    pilih: function (kunci, sets) {
      sets = (sets || []).filter(function (s) { return s && s.length; });
      var k = 'fp_set_' + kunci, lama = -1;
      try { lama = parseInt(localStorage.getItem(k), 10); } catch (e) {}
      var calon = sets.map(function (_, i) { return i; }).filter(function (i) { return sets.length < 2 || i !== lama; });
      var i = calon[Math.floor(Math.random() * calon.length)] || 0;
      try { localStorage.setItem(k, String(i)); } catch (e) {}
      return { soalan: sets[i] || [], no: i + 1 };
    },
    // Kolam soalan: gabung semua set, pilih n soalan rawak, utamakan yang belum pernah keluar.
    // Rekod "sudah keluar" disimpan di peranti ini, ikut anak yang dipilih. Bila semua habis, kitaran baharu bermula.
    pilihKolam: function (kunci, sets, n, idSoalan) {
      var kolam = [], ada = {};
      (sets || []).forEach(function (set) { (set || []).forEach(function (q) { var id = idSoalan(q); if (!ada[id]) { ada[id] = 1; kolam.push(q); } }); });
      var anak = (w.FP && w.FP.anakDipilih && w.FP.anakDipilih.id) || 'umum';
      var k = 'fp_kolam_' + anak + '_' + kunci, lama = [];
      try { lama = JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) {}
      var sudah = {}; lama.forEach(function (id) { sudah[id] = 1; });
      var kocok = function (a) { a = a.slice(); for (var j = a.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; } return a; };
      var baru = kocok(kolam.filter(function (q) { return !sudah[idSoalan(q)]; }));
      var dipilih, simpan;
      if (baru.length >= n) {
        dipilih = baru.slice(0, n);
        simpan = lama.concat(dipilih.map(idSoalan));
      } else {
        // Kitaran tamat: habiskan yang baharu, tambah daripada yang lama (bukan yang baru sahaja dijawab)
        var ambil = n - baru.length, terkini = {}; lama.slice(-n).forEach(function (id) { terkini[id] = 1; });
        var ulang = kocok(kolam.filter(function (q) { return sudah[idSoalan(q)]; }));
        ulang.sort(function (x, y) { return (terkini[idSoalan(x)] ? 1 : 0) - (terkini[idSoalan(y)] ? 1 : 0); });
        dipilih = kocok(baru.concat(ulang.slice(0, ambil)));
        simpan = dipilih.map(idSoalan);
      }
      try { localStorage.setItem(k, JSON.stringify(simpan)); } catch (e) {}
      return { soalan: dipilih, jumlah: kolam.length, belum: Math.max(0, kolam.length - simpan.length) };
    },
    // Senarai semua pilihan + sebab (betul / salah). sebab: { teksPilihan: sebab } untuk pilihan salah.
    // o = { pilihan:[...], betul: idx, dipilih: idx, sebab:{...}, sebabBetul: '...', label: { anda, tiada } }
    senaraiPilihan: function (o) {
      var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      var L = o.label || {}, sebab = o.sebab || {};
      return '<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px">' + o.pilihan.map(function (t, i) {
        var ok = i === o.betul, anda = i === o.dipilih;
        var sb = ok ? (o.sebabBetul || '') : (sebab[t] || L.tiada || '');
        return '<div style="border:1.5px solid ' + (ok ? '#22c55e' : anda ? '#ef4444' : '#e2e8f0') + ';background:' + (ok ? '#f0fdf4' : anda ? '#fef2f2' : '#fff') + ';border-radius:10px;padding:8px 10px;text-align:left">'
          + '<div style="font-weight:700;color:' + (ok ? '#166534' : anda ? '#991b1b' : '#334155') + '">' + (ok ? '✅ ' : '❌ ') + String.fromCharCode(65 + i) + '. ' + (o.html ? t : esc(t))
          + (anda ? ' <span style="font-size:11px;font-weight:600;background:' + (ok ? '#bbf7d0' : '#fecaca') + ';border-radius:999px;padding:1px 8px;margin-left:4px">' + esc(L.anda || 'Jawapan anda') + '</span>' : '') + '</div>'
          + (sb ? '<div style="font-size:13px;color:#475569;margin-top:3px;line-height:1.45">' + (o.html ? sb : esc(sb)) + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    },
    rawakPilihan: function (soalan, medanPilihan, medanJawapan) {
      return soalan.map(function (q) {
        var x = Object.assign({}, q), p = q[medanPilihan].map(function (t, i) { return { t: t, i: i }; });
        if (p.length > 2) for (var j = p.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = p[j]; p[j] = p[r]; p[r] = t; }
        x[medanPilihan] = p.map(function (o) { return o.t; });
        x[medanJawapan] = p.map(function (o) { return o.i; }).indexOf(q[medanJawapan]);
        return x;
      });
    }
  };
})(window);
