// =====================================================================
// myLifeEdu: BANTUAN PARENTS GUNA KREDIT FP (1 kredit = RM1,000 dalam game)
// TAMPAL di HUJUNG functions/index.js (guna db, admin, functions dan hantarKeSemuaPeranti sedia ada).
// Panggilan: httpsCallable(fns, 'bantuanAnak')({ tindakan, ... })
//   minta { anak, hidup, pintu, kredit }        anak minta; satu permintaan bagi setiap pintu dalam satu kehidupan
//   lulus { anak, pintu, kredit, cara, pin }    parents luluskan: kredit ditolak di sini sahaja. cara: 'hadiah' | 'pinjam'
//   tolak { anak, pintu, sebab, pin }
//   pin   { pin }                               cipta / tukar PIN: hanya dalam 5 minit selepas masukkan kata laluan akaun
// Data: mle_bantuan/{uid}_{anak} (pemilik boleh baca), mle_pin/{uid} dan mle_bantuan_log (server sahaja)
// =====================================================================
const BA_PINTU = { konvo: ['konvokesyen', 5], kerja: ['persediaan kerja', 2], kereta: ['deposit kereta', 3], rumah: ['deposit rumah', 5], kahwin: ['majlis kahwin', 5] };   // kredit paling banyak
const BA_RM = 1000, BA_CUBA = 5, BA_KUNCI_MS = 15 * 60000;
const baRalat = (kod, teks) => new functions.https.HttpsError(kod, teks);
const baCincang = (pin, garam) => require('crypto').scryptSync(String(pin), garam, 32).toString('hex');

exports.bantuanAnak = functions
    .region('asia-southeast1')
    .https.onCall(async (data, context) => {
        const uid = context.auth && context.auth.uid, d = data || {}, kini = Date.now();
        if (!uid) throw baRalat('unauthenticated', 'Sila log masuk.');
        const rPin = db.collection('mle_pin').doc(uid), rUser = db.collection('mynasab_users').doc(uid);

        if (d.tindakan === 'pin') {
            if (!/^\d{4,6}$/.test(String(d.pin || ''))) throw baRalat('invalid-argument', 'PIN mesti 4 hingga 6 nombor.');
            if (kini / 1000 - Number(context.auth.token.auth_time || 0) > 300) throw baRalat('permission-denied', 'Masukkan kata laluan akaun sekali lagi.');
            const garam = require('crypto').randomBytes(16).toString('hex');
            await rPin.set({ garam, cincang: baCincang(d.pin, garam), salah: 0, kunci_hingga: 0, masa: kini });
            return { ok: true };
        }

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
                const s = await t.get(ref), x = s.exists && s.data().hidup === hidup ? s.data() : { minta: {} };
                if (x.minta[d.pintu]) throw baRalat('already-exists', 'Kamu dah minta bantuan untuk ini. Tunggu jawapan.');
                t.set(ref, { owner_uid: uid, anak_id: anak, anak_nama: nama, hidup, kemaskini: kini, minta: { ...x.minta, [d.pintu]: { kredit, status: 'tunggu', masa: kini } } });
            });
            const tajuk = `${nama} minta bantuan dalam myLifeEdu`, isi = `Untuk ${P[0]}: ${kredit} kredit (RM${(kredit * BA_RM).toLocaleString('en-US')} dalam game). Buka myKids untuk jawab.`;
            try {
                const u = (await rUser.get()).data() || {};
                await rUser.collection('notis').doc(`mle_${anak}_${hidup}_${d.pintu}`).set({ app: 'mykids', tajuk, isi, url: '/mykids.html', per: 'induk', masa: admin.firestore.Timestamp.fromMillis(kini), luput_pada: admin.firestore.Timestamp.fromMillis(kini + 7 * 86400000), dibaca: false });
                await hantarKeSemuaPeranti(db, admin.messaging(), uid, u, { notification: { title: tajuk, body: isi }, data: { app: 'mykids', url: '/mykids.html', tag: `mle-${anak}-${d.pintu}` } });
            } catch (e) { console.error('bantuanAnak notis:', uid, e.message); }
            return { ok: true };
        }

        if (d.tindakan !== 'lulus' && d.tindakan !== 'tolak') throw baRalat('invalid-argument', 'Tindakan tidak sah.');
        const h = await db.runTransaction(async (t) => {
            const [sp, sb, su] = [await t.get(rPin), await t.get(ref), await t.get(rUser)];
            if (!sp.exists) return { tiadaPin: true };
            const p = sp.data();
            if (kini < (p.kunci_hingga || 0)) return { ralat: `PIN dikunci. Cuba lagi dalam ${Math.ceil((p.kunci_hingga - kini) / 60000)} minit.` };
            if (baCincang(d.pin || '', p.garam) !== p.cincang) {   // kiraan salah mesti disimpan, jadi pulangkan ralat selepas transaksi
                const salah = (p.salah || 0) + 1, kunci = salah >= BA_CUBA;
                t.update(rPin, { salah: kunci ? 0 : salah, kunci_hingga: kunci ? kini + BA_KUNCI_MS : 0 });
                return { ralat: kunci ? 'PIN salah 5 kali. Dikunci 15 minit.' : `PIN salah. Tinggal ${BA_CUBA - salah} cubaan.` };
            }
            const x = sb.exists ? sb.data() : null, m = x && x.minta[d.pintu];
            if (!m) return { ralat: 'Permintaan tidak dijumpai.' };
            if (m.status === 'lulus') return { ralat: 'Permintaan ini dah diluluskan.' };
            if (d.tindakan === 'tolak') {
                t.update(rPin, { salah: 0 });
                t.update(ref, { [`minta.${d.pintu}`]: { ...m, status: 'tolak', sebab: String(d.sebab || '').slice(0, 80), jawab: kini }, kemaskini: kini });
                return { ok: true };
            }
            if (kredit < 1 || kredit > Math.min(m.kredit, P[1])) return { ralat: 'Jumlah kredit tidak sah.' };
            const baki = parseInt((su.data() || {}).credit_balance) || 0;
            if (baki < kredit) return { ralat: `Kredit tidak mencukupi. Baki: ${baki} kredit.` };
            const cara = d.cara === 'pinjam' ? 'pinjam' : 'hadiah';
            t.update(rPin, { salah: 0 });
            t.update(rUser, { credit_balance: baki - kredit });
            t.update(ref, { [`minta.${d.pintu}`]: { ...m, status: 'lulus', diberi: kredit, rm: kredit * BA_RM, cara, jawab: kini }, kemaskini: kini });
            t.set(db.collection('mle_bantuan_log').doc(), { uid, anak, hidup: x.hidup, pintu: d.pintu, kredit, cara, masa: kini });
            return { ok: true, baki: baki - kredit, rm: kredit * BA_RM };
        });
        if (h.ralat) throw baRalat('failed-precondition', h.ralat);
        return h;
    });
// PERATURAN FIRESTORE: lihat blok "myLifeEdu" dalam firestore.rules (mle_bantuan). mle_pin dan mle_bantuan_log tiada akses klien.
