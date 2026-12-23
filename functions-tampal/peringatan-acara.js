// ==========================================
// ACARA KALENDAR FP (kalendar_acara) - push 9 malam (esok) & 7 pagi (hari ini)
// ==========================================
// TAMPAL di hujung functions/index.js (guna functions, admin, db, OM_TZ dan cl40Hantar yang sedia ada).
// Deploy:  firebase deploy --only functions:peringatanAcara
//
// Penerima ikut medan "untuk":
//   induk    -> fcm_induk           pasangan -> fcm_pasangan
//   anak:<id>, keluarga -> kedua-dua
// Akaun lama tanpa token ikut orang (tiada fcm_induk & fcm_pasangan): fcm_tokens.
// Acara dengan ingat === false dilangkau. Satu push bagi setiap orang (acara digabung).
// Dedupe: checklist40_notif_log/{uid}_{orang}_acara_{slot}_{tarikh}. Klik membuka /kalendar.html?t=<tarikh>.

function acaraTarikh(now, tambahHari) {
    const t = new Intl.DateTimeFormat('en-CA', { timeZone: OM_TZ }).format(new Date(now));
    const d = new Date(Date.parse(t + 'T12:00:00Z') + tambahHari * 86400000);
    return d.toISOString().slice(0, 10);
}

async function jalankanPeringatanAcara(dbRef, messaging, opsi = {}) {
    const now = opsi.now || Date.now();
    const jam = opsi.jamPaksa != null ? opsi.jamPaksa : parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: OM_TZ, hour: '2-digit', hour12: false }).format(new Date(now)), 10) % 24;
    const esok = jam >= 12;                                   // 9 malam: acara esok; 7 pagi: acara hari ini
    const tarikh = acaraTarikh(now, esok ? 1 : 0);
    const slot = esok ? 'malam' : 'pagi';
    const snap = await dbRef.collection('kalendar_acara').where('mula', '==', tarikh).get();
    const ikutUid = new Map();
    snap.docs.forEach(d => { const a = d.data(); if (a.ingat === false || !a.uid) return; if (!ikutUid.has(a.uid)) ikutUid.set(a.uid, []); ikutUid.get(a.uid).push(a); });
    let dihantar = 0, langkau = 0;
    for (const [uid, senarai] of ikutUid) {
        try {
            const us = await dbRef.collection('mynasab_users').doc(uid).get();
            if (!us.exists) { langkau++; continue; }
            const u = us.data(), arr = (k) => (Array.isArray(u[k]) ? u[k] : []);
            let tInduk = [...new Set([...arr('fcm_induk'), ...arr('fcm_checklist40_induk')])].filter(Boolean);
            const tPsg = [...new Set([...arr('fcm_pasangan'), ...arr('fcm_checklist40_pasangan')])].filter(Boolean);
            if (!tInduk.length && !tPsg.length) tInduk = [...new Set([...arr('fcm_tokens'), ...(u.fcm_token ? [u.fcm_token] : [])])].filter(Boolean);
            for (const [orang, token] of [['induk', tInduk], ['pasangan', tPsg]]) {
                if (!token.length) continue;
                const milik = senarai.filter(a => a.untuk === orang || a.untuk === 'keluarga' || String(a.untuk || '').startsWith('anak:'))
                    .sort((a, b) => String(a.masa || '99').localeCompare(String(b.masa || '99')));
                if (!milik.length) continue;
                if (!opsi.tanpaLog) {
                    try { await dbRef.collection('checklist40_notif_log').doc(`${uid}_${orang}_acara_${slot}_${tarikh}`).create({ uid, tarikh, timestamp: new Date().toISOString() }); }
                    catch (e) { langkau++; continue; }
                }
                const baris = (a) => {
                    const siapa = a.untuk === orang ? '' : (a.untuk_nama || '');
                    return [a.tajuk + (siapa ? ` (${siapa})` : ''), a.masa, a.lokasi].filter(Boolean).join(' · ');
                };
                const tajuk = (esok ? '📅 Esok: ' : '📅 Hari ini: ') + (milik.length === 1 ? milik[0].tajuk : `${milik.length} acara`);
                const badan = milik.slice(0, 4).map(baris).join('\n') + (milik.length > 4 ? `\n+${milik.length - 4} lagi` : '');
                const pautan = `/kalendar.html?t=${tarikh}`;
                const n = await cl40Hantar(dbRef, messaging, uid, 'fcm_' + orang, token, {
                    notification: { title: tajuk, body: badan },
                    data: { app: 'acara', url: pautan, badgeCount: '1', tag: `acara-${slot}-${tarikh}` },
                    webpush: { fcmOptions: { link: pautan } }
                });
                if (n > 0) dihantar++; else langkau++;
            }
        } catch (e) { console.error('Acara: gagal untuk', uid, e.message); }
    }
    console.log(`Acara ${slot} ${tarikh}: ${snap.size} acara, dihantar ${dihantar}, dilangkau ${langkau}`);
    return { dihantar, langkau };
}

exports.peringatanAcara = functions
    .region('asia-southeast1')
    .runWith({ timeoutSeconds: 300, memory: '256MB' })
    .pubsub.schedule('0 7,21 * * *')
    .timeZone(OM_TZ)
    .onRun(async () => { await jalankanPeringatanAcara(db, admin.messaging()); return null; });
