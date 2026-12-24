/* bandar-muzik.js - muzik latar asal, dijana terus dengan Web Audio (tiada fail audio)
 * Suasana: siang (riang), malam (tenang), dalam (lembut), senyap (Masjid, solat, SPM). Set semula nada di TEMA sahaja.
 */
const TEMA = {   // akar = nota MIDI bagi setiap bar; skala pentatonik
  siang: { bpm: 104, bar: [60, 57, 65, 67], kuat: 1, ketuk: true, padat: .72 },
  malam: { bpm: 72, bar: [57, 65, 60, 55], kuat: .7, ketuk: false, padat: .42 },
  dalam: { bpm: 88, bar: [60, 65, 57, 67], kuat: .6, ketuk: false, padat: .55 }
};
const SKALA = [0, 2, 4, 7, 9], MOTIF = [[0, 2, 4, 2, 3, 2, 1, -1], [4, 3, 2, 3, 1, 2, 0, -1], [2, 4, 5, 4, 3, 1, 2, -1], [3, 2, 1, 2, 4, 3, 1, 0]];
const hz = m => 440 * 2 ** ((m - 69) / 12);
export function ciptaMuzik() {
  let ac = null, keluar = null, tema = '', hidup = false, lang = 0, masa = 0, jam = null, motif = MOTIF[0];
  function nota(f, t, d, v, jenis = 'sine') { const o = ac.createOscillator(), g = ac.createGain(); o.type = jenis; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(keluar); o.start(t); o.stop(t + d + .02); }
  function langkah(t) {   // 8 langkah sebar
    const T = TEMA[tema], bar = Math.floor(lang / 8), i = lang % 8, akar = T.bar[bar % 4], s = 60 / T.bpm / 2; if (!i) motif = MOTIF[(bar + Math.floor(Math.random() * 2)) % 4];
    if (i === 0 || i === 4) nota(hz(akar - 24 + (i ? 7 : 0)), t, s * 3.4, .15 * T.kuat, 'triangle');
    if (i === 2 || i === 6) for (const k of [0, 4, 7]) nota(hz((akar % 12 === 9 && k === 4 ? akar + 3 : akar + k) - 12), t, s * 1.7, .032 * T.kuat);
    const m = motif[i]; if (m >= 0 && Math.random() < T.padat) { const n = 72 + SKALA[m % 5] + 12 * Math.floor(m / 5); nota(hz(n), t, s * 2.6, .075 * T.kuat); nota(hz(n) * 4, t, s * .7, .012 * T.kuat); }
    if (T.ketuk && i % 2) { const n = ac.createBufferSource(); n.buffer = desir; const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500; g.gain.setValueAtTime(.022, t); g.gain.exponentialRampToValueAtTime(.0005, t + .06); n.connect(f).connect(g).connect(keluar); n.start(t); n.stop(t + .07); }
    lang++; masa = t + s;
  }
  let desir = null;
  function detak() { if (!hidup || !tema || !TEMA[tema] || ac.state !== 'running') return; if (masa < ac.currentTime) masa = ac.currentTime + .05; while (masa < ac.currentTime + .35) langkah(masa); }
  return {
    get hidup() { return hidup; }, get tema() { return tema; },
    // mesti dipanggil selepas sentuhan pertama pengguna
    mula(konteks) { if (!ac) { ac = konteks; keluar = ac.createGain(); keluar.gain.value = 0; keluar.connect(ac.destination); desir = ac.createBuffer(1, ac.sampleRate * .1, ac.sampleRate); const d = desir.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; jam = setInterval(detak, 90); } hidup = true; this.suasana(tema || 'siang', true); },
    henti() { hidup = false; if (ac) keluar.gain.setTargetAtTime(0, ac.currentTime, .15); },
    suasana(t, paksa) { if (t === tema && !paksa) return; tema = t; if (!ac || !hidup) return; const ada = !!TEMA[t]; keluar.gain.cancelScheduledValues(ac.currentTime); keluar.gain.setTargetAtTime(ada ? .9 : 0, ac.currentTime, ada ? .6 : .25); }
  };
}
