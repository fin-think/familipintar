// =====================================================================
// nowSihat: LAPORAN MINGGUAN & BULANAN (tampal dalam functions/index.js, SELEPAS kod nowSihat sedia ada)
// Bergantung pada pembantu nowSihat sedia ada: db, admin, functions, nsPer, nsPid, nsTarikhMY, nsUmur, NS_MODEL
// dan secret GEMINI_KEY (sudah digunakan oleh nowSihatImbas).
//
// Panggilan: httpsCallable('laporanNowSihat')({ jenis: 'minggu' | 'bulan', per: 'induk' | 'pasangan', semak: true|false })
//   - Tempoh: minggu lepas (Isnin–Ahad) atau bulan lepas, waktu Malaysia.
//   - Laporan yang sudah dijana dipulangkan semula PERCUMA (dokumen nowsihat_laporan/{pid}_{jenis}_{mula}).
//   - semak: true -> hanya semak sama ada laporan wujud / data cukup (tiada AI, tiada kredit).
//   - Data kurang (minggu < 3 hari, bulan < 10 hari makanan dicatat) -> DATA_KURANG, tiada kredit ditolak.
//   - Kredit: tetapan_awam/harga.nowsihat_laporan_minggu (asal 1), nowsihat_laporan_bulan (asal 2).
//   - Statistik dan skor dikira oleh kod (tepat). AI hanya menulis ringkasan, nasihat & matlamat.
// =====================================================================
const NSL_ASAL = { nowsihat_laporan_minggu: 1, nowsihat_laporan_bulan: 2 };

function nslTempoh(jenis) {
    const kini = new Date(Date.now() + 8 * 3600000);                 // "jam Malaysia" dalam UTC
    const ymd = (d) => d.toISOString().slice(0, 10);
    if (jenis === 'bulan') {
        const mula = new Date(Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth() - 1, 1));
        const tamat = new Date(Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth(), 0));
        return { mula: ymd(mula), tamat: ymd(tamat) };
    }
    const dow = (kini.getUTCDay() + 6) % 7;                          // Isnin = 0
    const isninIni = new Date(Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth(), kini.getUTCDate() - dow));
    const mula = new Date(isninIni.getTime() - 7 * 86400000), tamat = new Date(isninIni.getTime() - 86400000);
    return { mula: ymd(mula), tamat: ymd(tamat) };
}
function nslHari(mula, tamat) {
    const out = []; for (let t = Date.parse(mula + 'T00:00:00Z'); t <= Date.parse(tamat + 'T00:00:00Z'); t += 86400000) out.push(new Date(t).toISOString().slice(0, 10));
    return out;
}

exports.laporanNowSihat = functions
    .region('asia-southeast1')
    .runWith({ secrets: ['GEMINI_KEY'], timeoutSeconds: 120, memory: '512MB' })
    .https.onCall(async (data, context) => {
        const uid = context.auth && context.auth.uid;
        if (!uid) throw new functions.https.HttpsError('unauthenticated', 'Sila log masuk.');
        const jenis = data && data.jenis === 'bulan' ? 'bulan' : 'minggu';
        const per = nsPer(data && data.per), pid = nsPid(uid, per);
        const { mula, tamat } = nslTempoh(jenis), hari = nslHari(mula, tamat);
        const lapRef = db.collection('nowsihat_laporan').doc(`${pid}_${jenis}_${mula}`);

        // 0. Sudah dijana: pulang percuma
        const sedia = await lapRef.get();
        if (sedia.exists) return { ...sedia.data(), id: lapRef.id, sedia: true };

        // Harga
        let kos = NSL_ASAL['nowsihat_laporan_' + jenis];
        try { const h = await db.collection('tetapan_awam').doc('harga').get(); const x = Number(h.exists && h.data()['nowsihat_laporan_' + jenis]); if (Number.isFinite(x) && x >= 0) kos = x; } catch (e) {}

        // 1. Kumpul data tempoh ini
        const userRef = db.collection('mynasab_users').doc(uid);
        const [sp, su, sr] = await Promise.all([
            db.collection('nowsihat_profil').doc(pid).get(), userRef.get(),
            per === 'induk' ? db.collection('mynasab_nodes').doc('root_' + uid).get() : Promise.resolve({ exists: false })
        ]);
        const pr = sp.exists ? sp.data() : {}, akar = sr.exists ? sr.data() : {};
        const sasaran = Object.assign({}, pr.sasaran || {}, pr.sasaran_coach || {});

        const logHarian = await Promise.all(hari.map(t => db.collection('nowsihat_log').where('uid', '==', uid).where('tarikh', '==', t).get()));
        const senaman = await db.getAll(...hari.map(t => db.collection('nowsihat_senaman').doc(`${pid}_${t}`)));
        const air = await db.getAll(...hari.map(t => db.collection('nowsihat_air').doc(`${pid}_${t}`)));

        const N = ['kalori', 'protein', 'gula', 'natrium'];
        const perHari = [], makananPeta = {}, status = { baik: 0, sederhana: 0, kurangkan: 0 }, waktu = { sarapan: 0, tengahari: 0, petang: 0, malam: 0, lewat: 0 };
        logHarian.forEach((sn, i) => {
            const j = { kalori: 0, protein: 0, gula: 0, natrium: 0 }; let ada = false;
            sn.forEach(d => {
                const x = d.data(); if (nsPer(x.per) !== per) return; ada = true;
                N.forEach(k => { j[k] += Number((x.jumlah || {})[k]) || 0; });
                if (status[x.status] !== undefined) status[x.status]++;
                const jam = new Date((x.masa || 0) + 8 * 3600000).getUTCHours(), kal = Number((x.jumlah || {}).kalori) || 0;
                waktu[jam < 11 ? 'sarapan' : jam < 15 ? 'tengahari' : jam < 18 ? 'petang' : jam < 22 ? 'malam' : 'lewat'] += kal;
                (x.makanan || []).forEach(m => {
                    const k = String(m.nama || '').toLowerCase().trim(); if (!k) return;
                    const e = makananPeta[k] || (makananPeta[k] = { nama: m.nama, kali: 0, kalori: 0, gula: 0, natrium: 0 });
                    e.kali++; e.kalori += Number(m.kalori) || 0; e.gula += Number(m.gula) || 0; e.natrium += Number(m.natrium) || 0;
                });
            });
            perHari.push({ tarikh: hari[i], ada, ...j });
        });
        const dicatat = perHari.filter(h => h.ada), minHari = jenis === 'bulan' ? 10 : 3;
        if (dicatat.length < minHari) {
            if (data && data.semak) return { dataKurang: true, dicatat: dicatat.length, minHari, kos, mula, tamat };
            throw new functions.https.HttpsError('failed-precondition', `DATA_KURANG:${dicatat.length}:${minHari}`);
        }
        if (data && data.semak) return { boleh: true, dicatat: dicatat.length, kos, mula, tamat };

        const purata = (k) => Math.round(dicatat.reduce((a, h) => a + h[k], 0) / dicatat.length);
        const s = {
            tempoh: { jenis, mula, tamat, hari: hari.length, hariDicatat: dicatat.length },
            sasaran: { kalori: sasaran.kalori || null, protein: sasaran.protein || null, gula: sasaran.gula || 50, natrium: sasaran.natrium || 2000 },
            purata: { kalori: purata('kalori'), protein: purata('protein'), gula: purata('gula'), natrium: purata('natrium') },
            hariMelebihiKalori: sasaran.kalori ? dicatat.filter(h => h.kalori > sasaran.kalori * 1.1).length : null,
            hariTerlaluRendah: sasaran.kalori ? dicatat.filter(h => h.kalori < sasaran.kalori * 0.6).length : null,
            hariGulaLebih: dicatat.filter(h => h.gula > (sasaran.gula || 50)).length,
            hariNatriumLebih: dicatat.filter(h => h.natrium > (sasaran.natrium || 2000)).length,
            statusHidangan: status,
            kaloriIkutWaktu: (() => { const t = Object.values(waktu).reduce((a, b) => a + b, 0) || 1; const o = {}; for (const k in waktu) o[k] = Math.round(waktu[k] / t * 100); return o; })(),
            penyumbangKalori: Object.values(makananPeta).sort((a, b) => b.kalori - a.kalori).slice(0, 5).map(e => ({ nama: e.nama, kali: e.kali, kalori: Math.round(e.kalori) })),
            penyumbangGula: Object.values(makananPeta).sort((a, b) => b.gula - a.gula).slice(0, 3).map(e => ({ nama: e.nama, kali: e.kali, gula: Math.round(e.gula) }))
        };
        // Senaman: minit, hari aktif, kepatuhan rutin
        const rutin = Array.isArray(pr.senaman_rutin) ? pr.senaman_rutin : (pr.senaman ? [pr.senaman] : []);
        const hariRutin = new Set(); rutin.forEach(r => (r.hari || []).forEach(d => hariRutin.add(Number(d))));
        let minit = 0, hariAktif = 0, dirancang = 0, dipatuhi = 0;
        senaman.forEach((d, i) => {
            const m = d.exists ? (Number(d.data().minit) || 0) : 0; minit += m; if (m > 0) hariAktif++;
            const dow = new Date(hari[i] + 'T00:00:00Z').getUTCDay();
            if (hariRutin.has(dow)) { dirancang++; if (m > 0) dipatuhi++; }
        });
        const sasaranMinit = Math.round(150 * hari.length / 7);
        s.senaman = { minit, hariAktif, sasaranMinit, rutinDirancang: dirancang, rutinDipatuhi: dipatuhi, adaRutin: rutin.length > 0 };
        // Air
        const airAda = air.filter(d => d.exists && (Number(d.data().ml) || 0) > 0).map(d => Number(d.data().ml));
        s.air = { hariDicatat: airAda.length, purataMl: airAda.length ? Math.round(airAda.reduce((a, b) => a + b, 0) / airAda.length) : 0, sasaranMl: Number(pr.sasaran_air) || 2000 };
        // Minuman manis (gelas sehari, dicatat di bawah kad Air): sasaran 0-1 gelas sehari
        const manisAda = air.filter(d => d.exists && d.data().manis != null).map(d => Number(d.data().manis) || 0);
        s.minumanManis = { hariDicatat: manisAda.length, purataGelas: manisAda.length ? Math.round(manisAda.reduce((a, b) => a + b, 0) / manisAda.length * 10) / 10 : null,
                           hariLebih1: manisAda.filter(x => x > 1).length, hariTiada: manisAda.filter(x => x === 0).length };
        // Berat
        const bl = Object.entries(pr.berat_log || {}).filter(([t]) => t >= mula && t <= tamat).sort((a, b) => a[0] < b[0] ? -1 : 1);
        s.berat = bl.length ? { awal: Number(bl[0][1]), akhir: Number(bl[bl.length - 1][1]), beza: +(Number(bl[bl.length - 1][1]) - Number(bl[0][1])).toFixed(1) } : null;

        // 2. Skor (kod, bukan AI): catat 20, kalori 25, gula 15, natrium 10, senaman 20, air 10
        const had = (x) => Math.max(0, Math.min(1, x));
        const pCatat = had(dicatat.length / hari.length);
        const pKal = s.sasaran.kalori ? had(1 - ((s.hariMelebihiKalori || 0) + (s.hariTerlaluRendah || 0)) / dicatat.length) : 0.7;
        const pGula = had(1 - s.hariGulaLebih / dicatat.length), pNat = had(1 - s.hariNatriumLebih / dicatat.length);
        const pSen = had(minit / (sasaranMinit || 1)), pAir = s.air.hariDicatat ? had(s.air.purataMl / s.air.sasaranMl) : 0;
        s.skor = Math.round(pCatat * 20 + pKal * 25 + pGula * 15 + pNat * 10 + pSen * 20 + pAir * 10);
        s.komponen = { catat: Math.round(pCatat * 100), kalori: Math.round(pKal * 100), gula: Math.round(pGula * 100), natrium: Math.round(pNat * 100), senaman: Math.round(pSen * 100), air: Math.round(pAir * 100) };
        // Perbandingan dengan laporan tempoh sebelumnya (jika pernah dijana)
        try {
            const m0 = new Date(mula + 'T00:00:00Z');
            const mulaSebelum = jenis === 'bulan' ? new Date(Date.UTC(m0.getUTCFullYear(), m0.getUTCMonth() - 1, 1)).toISOString().slice(0, 10)
                                                  : new Date(m0.getTime() - 7 * 86400000).toISOString().slice(0, 10);
            const sb = await db.collection('nowsihat_laporan').doc(`${pid}_${jenis}_${mulaSebelum}`).get();
            if (sb.exists) s.skorSebelum = sb.data().statistik.skor;
        } catch (e) {}

        // 3. Semak kredit dahulu (elak panggilan AI sia-sia)
        const baki0 = parseInt((su.exists ? su.data() : {}).credit_balance) || 0;
        if (baki0 < kos) throw new functions.https.HttpsError('failed-precondition', `KREDIT_KURANG:${baki0}:${kos}`);

        // 4. AI: ringkasan & nasihat berdasarkan statistik
        const umur = nsUmur(pr.dob || akar.dob), jantina = pr.jantina || (akar.gender === 'P' ? 'P' : akar.gender === 'L' ? 'L' : '');
        const keadaan = (Array.isArray(pr.keadaan) ? pr.keadaan : []).map(x => String(x).slice(0, 30)).slice(0, 8).join(', ');
        const prompt = `Anda jurulatih pemakanan & gaya hidup untuk pengguna Muslim di Malaysia. Tulis laporan ${jenis === 'bulan' ? 'BULANAN' : 'MINGGUAN'} berdasarkan statistik di bawah (sudah dikira dengan tepat; JANGAN ubah nombor).
Pengguna: umur ${umur ?? 'tidak diketahui'}, jantina ${jantina === 'P' ? 'perempuan' : jantina === 'L' ? 'lelaki' : 'tidak diketahui'}, matlamat ${pr.matlamat || 'kekal sihat'}${pr.fokus && pr.fokus.length ? ', fokus: ' + pr.fokus.join(', ') : ''}${keadaan ? ', keadaan kesihatan dilaporkan: ' + keadaan : ''}.
Statistik (JSON): ${JSON.stringify(s)}
Peraturan:
- Bahasa Melayu santai, mesra dan memberi semangat. Jangan memalukan. Jangan beri diagnosis atau nasihat perubatan; jika berkaitan keadaan kesihatan, cadangkan rujuk doktor.
- Bagi setiap aspek (pemakanan, gula, garam, minuman manis, senaman, air, konsistensi mencatat): jika SUDAH CUKUP/BAIK, puji dan galakkan ISTIQAMAH (teruskan secara konsisten). Jika KURANG, beri cadangan khusus dan praktikal dengan nombor (cth. "kurangkan teh tarik petang, penyumbang gula terbesar anda").
- Rujuk makanan penyumbang sebenar daripada statistik bila memberi cadangan.
- JANGAN memetik teks ayat al-Quran atau hadis. Boleh sebut konsep istiqamah secara umum.
${umur !== null && umur < 18 ? '- Pengguna bawah 18 tahun: JANGAN fokus pada kiraan kalori atau diet; fokus pada pinggan seimbang, aktiviti dan tumbesaran.' : ''}
Pulangkan JSON SAHAJA:
{"ringkasan":"2-3 ayat gambaran keseluruhan","kekuatan":["perkara yang sudah baik (maks 3)"],"perlu_baiki":[{"isu":"","cadangan":""}],"matlamat":"SATU matlamat kecil & boleh diukur untuk ${jenis === 'bulan' ? 'bulan' : 'minggu'} depan","istiqamah":"1 ayat galakan penutup"}
perlu_baiki maksimum 3 item; kosongkan jika semua baik.`;
        let ai;
        try {
            const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${NS_MODEL}:generateContent`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_KEY },
                body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.4, maxOutputTokens: 1500 } })
            });
            const j = await r.json();
            if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
            const teks = (((j.candidates || [])[0] || {}).content || {}).parts?.map(p => p.text || '').join('') || '';
            ai = JSON.parse(teks.replace(/^```json\s*|\s*```$/g, ''));
        } catch (e) {
            console.error('laporanNowSihat: Gemini gagal:', uid, e.message);
            throw new functions.https.HttpsError('unavailable', 'Laporan gagal dijana. Tiada kredit ditolak. Sila cuba lagi sebentar.');
        }
        const teksPendek = (x, n) => String(x || '').slice(0, n);
        const hasilAi = {
            ringkasan: teksPendek(ai.ringkasan, 600),
            kekuatan: (Array.isArray(ai.kekuatan) ? ai.kekuatan : []).slice(0, 3).map(x => teksPendek(x, 200)),
            perlu_baiki: (Array.isArray(ai.perlu_baiki) ? ai.perlu_baiki : []).slice(0, 3).map(x => ({ isu: teksPendek(x && x.isu, 120), cadangan: teksPendek(x && x.cadangan, 300) })),
            matlamat: teksPendek(ai.matlamat, 250), istiqamah: teksPendek(ai.istiqamah, 250)
        };

        // 5. Tolak kredit & simpan laporan (atomik). Jika laporan tiba-tiba sudah wujud (dua tekanan serentak), jangan caj lagi.
        const laporan = { uid, per, jenis, mula, tamat, statistik: s, ai: hasilAi, kos, model: NS_MODEL, dijana_pada: Date.now() };
        let sudahAda = null;
        await db.runTransaction(async (t) => {
            const [u, l] = await Promise.all([t.get(userRef), t.get(lapRef)]);
            if (l.exists) { sudahAda = l.data(); return; }
            const baki = parseInt((u.exists ? u.data() : {}).credit_balance) || 0;
            if (baki < kos) throw new functions.https.HttpsError('failed-precondition', `KREDIT_KURANG:${baki}:${kos}`);
            if (kos > 0) t.update(userRef, { credit_balance: baki - kos });
            t.set(lapRef, laporan);
        });
        if (sudahAda) return { ...sudahAda, id: lapRef.id, sedia: true };
        return { ...laporan, id: lapRef.id, sedia: false };
    });
