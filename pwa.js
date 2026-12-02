/* pwa.js - manifest, service worker dan butang "Install App" untuk semua halaman Famili Pintar */
(function () {
  var d = document;
  if (!d.querySelector('link[rel="manifest"]')) {
    var l = d.createElement('link'); l.rel = 'manifest'; l.href = '/manifest.json'; d.head.appendChild(l);
  }
  if (!d.querySelector('meta[name="theme-color"]')) {
    var m = d.createElement('meta'); m.name = 'theme-color'; m.content = '#059669'; d.head.appendChild(m);
  }
  if (!d.querySelector('link[rel="apple-touch-icon"]')) {
    var a = d.createElement('link'); a.rel = 'apple-touch-icon'; a.href = '/icon-192.png'; d.head.appendChild(a);
  }
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/firebase-messaging-sw.js').catch(function () {});
    });
  }

  var sudahPasang = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (sudahPasang) return;
  try { if (localStorage.getItem('fp_pwa_tutup') === '1') return; } catch (e) {}

  // Jangan ganggu pelawat yang belum log masuk (contoh dari iklan): tiada banner bila datang untuk daftar,
  // di landing page, atau di laman utama selagi belum log masuk.
  if (/[?&]daftar=/.test(location.search) || /-lp\.html$/.test(location.pathname)) return;
  function bolehPapar(cb) {
    if (!d.getElementById('authModal')) { cb(); return; } // laman lain: kekal macam biasa
    var n = 0;
    (function semak() {
      if (window.penggunaSemasa) { cb(); return; }          // sudah log masuk
      if (window.penggunaSemasa === null && n > 2) return;  // pasti belum log masuk
      if (++n < 15) setTimeout(semak, 700);
    })();
  }

  var tunda = null, bar = null;
  function papar(teks, butang, fn, tip) {
    if (bar || !d.body) return;
    bar = d.createElement('div');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99998;max-width:420px;margin:0 auto;background:#0f172a;color:#fff;border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:10px;font:600 13px/1.35 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)';
    bar.innerHTML = '<img src="/icon-192.png" alt="" style="width:36px;height:36px;border-radius:9px"><span style="flex:1"></span>' +
      (butang ? '<button style="background:#10b981;color:#fff;border:0;border-radius:9px;padding:8px 12px;font-weight:800;cursor:pointer"></button>' : '') +
      '<button aria-label="Tutup" style="background:none;border:0;color:#94a3b8;font-size:20px;cursor:pointer">&times;</button>';
    var sp = bar.querySelector('span');
    sp.textContent = teks;
    if (tip) { var t = d.createElement('div'); t.style.cssText = 'font-weight:500;font-size:11px;color:#94a3b8;margin-top:3px'; t.textContent = tip; sp.appendChild(t); }
    var bt = bar.querySelectorAll('button');
    if (butang) { bt[0].textContent = butang; bt[0].onclick = function () { fn(); }; }
    bt[bt.length - 1].onclick = function () {
      try { localStorage.setItem('fp_pwa_tutup', '1'); } catch (e) {}
      bar.remove();
    };
    d.body.appendChild(bar);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); tunda = e;
    var mobil = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
    var tunggu = function () { papar(mobil ? 'Install Famili Pintar di skrin utama' : 'Install Famili Pintar sebagai app di komputer', 'Install', function () {
      tunda.prompt(); tunda.userChoice.finally(function () { if (bar) { bar.remove(); bar = null; } tunda = null; });
    }, mobil ? 'Tip: paparan terbaik guna desktop / laptop' : 'Boleh buka terus dari desktop tanpa pelayar'); };
    var gerbang = function () { bolehPapar(tunggu); };
    if (d.body) gerbang(); else d.addEventListener('DOMContentLoaded', gerbang);
  });
  window.addEventListener('appinstalled', function () { if (bar) bar.remove(); });

  // iOS Safari tiada beforeinstallprompt: tunjuk panduan ringkas
  // iPadOS 13+ menyamar sebagai Mac dalam user agent: kesan melalui skrin sentuh pada platform MacIntel
  var ipadModen = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  var ios = (/iphone|ipad|ipod/i.test(navigator.userAgent) || ipadModen) && !window.MSStream;
  var safari = /safari/i.test(navigator.userAgent) && !/crios|fxios|edgios/i.test(navigator.userAgent);
  if (ios && safari) {
    window.addEventListener('load', function () {
      setTimeout(function () { bolehPapar(function () { papar('Pasang di iPhone: tekan Kongsi (Share) \u2B06\uFE0F, kemudian "Tambah ke Skrin Utama" (Add to Home Screen).', null, null, 'Wajib untuk terima notifikasi peringatan di iPhone. Tak nampak Kongsi? Tekan \u2022\u2022\u2022 dahulu.'); }); }, 2500);
    });
  }
})();
