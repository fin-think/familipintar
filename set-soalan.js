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
