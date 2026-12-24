// =====================================================================
// myLifeEdu: BANTUAN PARENTS GUNA KREDIT FP (1 kredit = RM1,000 dalam game)
// TAMPAL di HUJUNG functions/index.js (guna db, admin, functions dan hantarKeSemuaPeranti sedia ada).
// Panggilan: httpsCallable(fns, 'bantuanAnak')({ tindakan, ... })
//   minta { anak, hidup, pintu, kredit }        anak minta; satu permintaan bagi setiap pintu dalam satu kehidupan
//   lulus { anak, pintu, kredit, cara }         parents luluskan dalam myKids: kredit ditolak di sini sahaja. cara: 'hadiah' | 'pinjam'
//   tolak { anak, pintu, sebab }
// Had 20 kredit bagi setiap anak dalam 30 hari, walaupun anak mula semula permainan. Setiap kelulusan menghantar notifikasi.
// Data: mle_bantuan/{uid}_{anak} (pemilik boleh baca), mle_bantuan_log (server sahaja)
// =====================================================================
const BA_PINTU = { konvo: ['konvokesyen', 5], kerja: ['persediaan kerja', 2], kereta: ['deposit kereta', 3], rumah: ['deposit rumah', 5], kahwin: ['majlis kahwin', 5] };   // kredit paling banyak
const BA_RM = 1000, BA_HAD = 20, BA_TEMPOH_MS = 30 * 86400000;
const baRalat = (kod, teks) => new functions.https.HttpsError(kod, teks);
async function baNotis(uid, kunci, tajuk, isi, kini) {
    try {
        const r = db.collection('mynasab_users').doc(uid), u = (await r.get()).data() || {};
        await r.collection('notis').doc(kunci).set({ app: 'mykids', tajuk, isi, url: '/mykids.html', per: 'induk', masa: admin.firestore.Timestamp.fromMillis(kini), luput_pada: admin.firestore.Timestamp.fromMillis(kini + 7 * 86400000), dibaca: false });
        await hantarKeSemuaPeranti(db, admin.messaging(), uid, u, { notification: { title: tajuk, body: isi }, data: { app: 'mykids', url: '/mykids.html', tag: kunci } });
    } catch (e) { console.error('bantuanAnak notis:', uid, e.message); }
}

exports.bantuanAnak = functions
    .region('asia-southeast1')
    .https.onCall(async (data, context) => {
        const uid = context.auth && context.auth.uid, d = data || {}, kini = Date.now();
        if (!uid) throw baRalat('unauthenticated', 'Sila log masuk.');
        const rUser = db.collection('mynasab_users').doc(uid);

        const anak = String(d.anak || ''), P = Object.prototype.hasOwnProperty.call(BA_PINTU, d.pintu) ? BA_PINTU[d.pintu] : null;
        if (!P || !/^[A-Za-z0-9_-]{1,80}$/.test(anak)) throw baRalat('invalid-argument', 'Permintaan tidak sah.');
        const nod = await db.collection('mynasab_nodes').doc(anak).get();
        if (!nod.exists || nod.data().owner_uid !== uid) throw baRalat('permission-denied', 'Anak tidak dijumpai dalam akaun ini.');
        const nama = String(nod.data().name || 'Anak').slice(0, 60), ref = db.collection('mle_bantuan').doc(`${uid}_${anak}`);
        const kredit = Math.floor(Number(d.kredit) || 0);

        if (d.tindakan === 'minta') {
            const hidup = String(d.hidup || '');
            if (!/^[a-z0-9]{4,20}$/.test(hidup) || kredit < 1 || kredit > P[1]) throw baRalat('invalid-argument', 'Permintaan tidak sah.');
            await db.runTransaction(async (t) => {
                const s = await t.get(ref), lama = s.exists ? s.data() : {}, x = lama.hidup === hidup ? lama : { minta: {} };
                if (x.minta[d.pintu]) throw baRalat('already-exists', 'Kamu dah minta bantuan untuk ini. Tunggu jawapan.');
                t.set(ref, { owner_uid: uid, anak_id: anak, anak_nama: nama, hidup, kemaskini: kini, guna: lama.guna || [], minta: { ...x.minta, [d.pintu]: { kredit, status: 'tunggu', masa: kini } } });
            });
            await baNotis(uid, `mle_${anak}_${hidup}_${d.pintu}`, `${nama} minta bantuan dalam myLifeEdu`, `Untuk ${P[0]}: ${kredit} kredit (RM${(kredit * BA_RM).toLocaleString('en-US')} dalam game). Buka myKids untuk jawab.`, kini);
            return { ok: true };
        }

        if (d.tindakan !== 'lulus' && d.tindakan !== 'tolak') throw baRalat('invalid-argument', 'Tindakan tidak sah.');
        const h = await db.runTransaction(async (t) => {
            const sb = await t.get(ref), su = await t.get(rUser);
            const x = sb.exists ? sb.data() : null, m = x && x.minta[d.pintu];
            if (!m) return { ralat: 'Permintaan tidak dijumpai.' };
            if (m.status === 'lulus') return { ralat: 'Permintaan ini dah diluluskan.' };
            if (d.tindakan === 'tolak') {
                t.update(ref, { [`minta.${d.pintu}`]: { ...m, status: 'tolak', sebab: String(d.sebab || '').slice(0, 80), jawab: kini }, kemaskini: kini });
                return { ok: true };
            }
            if (kredit < 1 || kredit > Math.min(m.kredit, P[1])) return { ralat: 'Jumlah kredit tidak sah.' };
            const baki = parseInt((su.data() || {}).credit_balance) || 0;
            if (baki < kredit) return { ralat: `Kredit tidak mencukupi. Baki: ${baki} kredit.` };
            const guna = (x.guna || []).filter(g => kini - g.masa < BA_TEMPOH_MS), jum = guna.reduce((a, g) => a + g.kredit, 0);
            if (jum + kredit > BA_HAD) return { ralat: `Had ${BA_HAD} kredit sebulan untuk ${nama}. Dah guna ${jum}.` };
            const cara = d.cara === 'pinjam' ? 'pinjam' : 'hadiah';
            t.update(rUser, { credit_balance: baki - kredit });
            t.update(ref, { [`minta.${d.pintu}`]: { ...m, status: 'lulus', diberi: kredit, rm: kredit * BA_RM, cara, jawab: kini }, guna: [...guna, { kredit, masa: kini }], kemaskini: kini });
            t.set(db.collection('mle_bantuan_log').doc(), { uid, anak, hidup: x.hidup, pintu: d.pintu, kredit, cara, masa: kini });
            return { ok: true, baki: baki - kredit, rm: kredit * BA_RM };
        });
        if (h.ralat) throw baRalat('failed-precondition', h.ralat);
        if (h.rm) await baNotis(uid, `mle_lulus_${anak}_${d.pintu}_${kini}`, `${kredit} kredit digunakan untuk ${nama}`, `Bantuan ${P[0]} dalam myLifeEdu diluluskan. Baki kredit: ${h.baki}.`, kini);
        return h;
    });
// PERATURAN FIRESTORE: lihat blok "myLifeEdu" dalam firestore.rules (mle_bantuan). mle_bantuan_log tiada akses klien.
