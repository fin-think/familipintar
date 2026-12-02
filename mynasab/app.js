// ==========================================
// app.js - Logik Teras FamiliPintar (VERSI 5 - DIBETULKAN)6257d36
// ==========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, updateDoc, increment, arrayUnion, arrayRemove, collection, addDoc, query, where, getDocs, deleteDoc, orderBy, limit, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-storage.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-functions.js";

const firebaseConfig = {
    apiKey: "AIzaSyA7SW4U--evGtfRyPz5Feh3mEN8MF92gTg",
    authDomain: "familipintar.firebaseapp.com",
    databaseURL: "https://familipintar-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "familipintar",
    storageBucket: "familipintar.firebasestorage.app",
    messagingSenderId: "277029764059",
    appId: "1:277029764059:web:0a21bb2e01d868b1ed05fe",
    measurementId: "G-S3RP7E4460"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const fungsi = getFunctions(app);   // Cloud Functions (jemputan e-mel, kredit awal)
let penggunaSemasa = null;

// --- BANTU: escape teks (elak skrip berniat jahat) ---
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// --- BANTU: teks "Lahir" / "Meninggal dunia" pada kad ---
const infoLahir = (a) => {
    if (a.status === 'meninggal') return 'Meninggal dunia';
    if (!a.dob) return '';
    const t = parseInt(a.dob.split('-')[0], 10);
    return `Lahir: ${t} (${new Date().getFullYear() - t} thn)`;
};

// --- JEMPUTAN: baca ?jemput=KOD dari pautan ---
let kodJemput = new URLSearchParams(location.search).get('jemput');

// Aliran weCare: ?dari=wecare (buka dari butang Jemput dalam weCare) dan ?ke=wecare (pautan jemputan dari weCare:
// selepas daftar, terus ke weCare). Disimpan dalam sessionStorage supaya kekal walaupun URL dibersihkan.
try {
    const qp = new URLSearchParams(location.search);
    if (qp.get('dari') === 'wecare') sessionStorage.setItem('fp_dari', 'wecare');
    if (qp.get('ke') === 'wecare') sessionStorage.setItem('fp_ke_jemput', 'wecare');
} catch (e) {}
const dariWecare = () => { try { return sessionStorage.getItem('fp_dari') === 'wecare'; } catch (e) { return false; } };

// Simpan dalam Session Storage supaya tak hilang bila kena tendang ke muka depan
if (kodJemput) {
    sessionStorage.setItem('simpanJemput', kodJemput);
} else {
    kodJemput = sessionStorage.getItem('simpanJemput'); // Ambil semula dari ingatan jika ada
}

let jemputan = null;
if (kodJemput) {
    getDoc(doc(db, "mynasab_invites", kodJemput)).then(s => {
        if (!s.exists()) { 
            alert("Pautan jemputan tidak sah atau telah tamat."); 
            sessionStorage.removeItem('simpanJemput');
            return; 
        }
        jemputan = s.data();
        const b = document.getElementById('bannerJemput');
        if(b) {
            b.innerText = jemputan.jenis === 'anak_saudara'
                ? `${jemputan.nama_pengundang} menjemput ${jemputan.nama_anak ? jemputan.nama_anak + ' ' : 'anda '}sebagai anak kepada ${jemputan.nama_sasaran}. Daftar akaun baharu untuk mendapat pokok keluarga yang telah disediakan (ibu bapa dan datuk nenek).`
                : `Anda dijemput menyertai keluarga ${jemputan.nama_pengundang}. Mendaftar atau log masuk akan memautkan akaun anda secara automatik.`;
            b.classList.remove('hidden');
        }
        if (jemputan.jenis === 'anak_saudara' && jemputan.nama_anak) {
            const i = document.getElementById('inputNama');
            if (i && !i.value) i.value = jemputan.nama_anak;
        }
    });
}

// --- 1. PENGURUSAN SESI ---
onAuthStateChanged(auth, async (user) => {
    if (user) {
        penggunaSemasa = user;

        const dashboardUtama = document.getElementById('dashboardUtama');
        if (dashboardUtama) dashboardUtama.classList.remove('hidden');

        const refPengguna = doc(db, "mynasab_users", user.uid);
        const snapPengguna = await getDoc(refPengguna);

        if (snapPengguna.exists()) {
            const dataPengguna = snapPengguna.data();
            // --- AKAUN JEMPUTAN: tuntut kredit percuma selepas log masuk pertama ---
            if ((parseInt(dataPengguna.kredit_menunggu, 10) || 0) > 0 && !dataPengguna.kredit_dituntut_pada && !window.__sedangTuntutKredit) {
                window.__sedangTuntutKredit = true;
                try {
                    const bakal = parseInt(dataPengguna.kredit_menunggu, 10);
                    if (confirm(`Selamat datang ke Famili Pintar!\n\nAnda menerima ${bakal} kredit percuma.\nDengan menekan OK, anda bersetuju dengan Dasar Privasi, Terma & Polisi Kredit kami (familipintar.com/terma-privasi.html).`)) {
                        const hasil = await httpsCallable(fungsi, 'tuntutKreditAwal')({ pdpa: true });
                        dataPengguna.credit_balance = (parseInt(dataPengguna.credit_balance, 10) || 0) + ((hasil.data && hasil.data.kredit) || 0);
                    }
                } catch (e) { console.warn("Gagal menuntut kredit awal:", e.message); }
                window.__sedangTuntutKredit = false;
            }
            document.getElementById('creditBalance').innerText = dataPengguna.credit_balance;
            // Sudah setuju PDPA (semasa daftar atau sebelum ini): pop-up Selamat Datang tidak perlu dipaparkan lagi pada peranti baharu
            if (dataPengguna.pdpa && dataPengguna.pdpa.setuju) {
                try { localStorage.setItem('pdpa_mynasab_agreed', 'true'); } catch (e) {}
                const ws = document.getElementById('welcomeScreen'); if (ws) ws.style.display = 'none';
            }
            // Akaun daripada produk lain mungkin tiada nama: guna nama paparan / emel, jangan tulis "undefined"
            if (!dataPengguna.name || String(dataPengguna.name).trim() === 'undefined') {
                dataPengguna.name = user.displayName || (user.email ? user.email.split('@')[0] : 'Keluarga Saya');
                updateDoc(refPengguna, { name: dataPengguna.name }).catch(() => {});
            }
            document.getElementById('treeNameDisplay').innerText = dataPengguna.name;
            semakPokokTerkini();
            bawaDataLama();
            if (dataPengguna.boleh_dicari) kemasIndeksCarian().catch(() => {});
            
            // --- LOGIK PAUTAN AUTOMATIK (JEMPUTAN) ---
            if (window.__sedangDaftar) {
                // pendaftaran baharu sedang berjalan: biar daftarPengguna menyiapkan pokok
            } else if (kodJemput && jemputan && jemputan.owner_uid === user.uid) {
                // Buka pautan jemputan sendiri: abaikan (elak rekod "dijemput oleh diri sendiri" yang memutuskan rantaian jemputan)
                sessionStorage.removeItem('simpanJemput');
                window.history.replaceState({}, document.title, location.pathname);
            } else if (kodJemput && jemputan && jemputan.jenis === 'anak_saudara') {
                // Pautan anak saudara hanya untuk akaun baharu (pokok disalin semasa pendaftaran)
                sessionStorage.removeItem('simpanJemput');
                window.history.replaceState({}, document.title, location.pathname);
                alert("Pautan jemputan anak saudara hanya boleh digunakan untuk mendaftar akaun baharu. Log keluar dan daftar menggunakan pautan itu.");
            } else if (kodJemput && jemputan) {
                const linkRef = doc(db, "mynasab_links", user.uid);
                const linkSnap = await getDoc(linkRef);
                
                // Jika belum dipautkan, pautkan sekarang!
                if (!linkSnap.exists()) {
                    const statusPautan = await cipraPautan(user.uid, {
                        uid: user.uid,
                        owner_uid: jemputan.owner_uid,
                        sasaran_id: jemputan.sasaran_id,
                        kod: kodJemput,
                        nama: dataPengguna.name,
                        created_at: new Date()
                    });
                    
                    // Kemas kini nod Induk untuk tandakan sebagai adik-beradik
                    await setDoc(doc(db, "mynasab_nodes", "root_" + user.uid), {
                        owner_uid: user.uid,
                        name: dataPengguna.name,
                        relationship: "Diri Sendiri (Induk)",
                        is_root: true,
                        ...(dataPengguna.dob ? { dob: dataPengguna.dob } : {}),
                        sibling_of: jemputan.sasaran_id,
                        link_owner: jemputan.owner_uid,
                        created_at: new Date()
                    }, { merge: true }); // guna merge supaya tak padam data sedia ada

                    if (statusPautan === 'aktif') await tambahAdikKePokokInduk(user.uid);
                    alert(statusPautan === 'aktif' ? `Berjaya! Anda kini dipautkan dengan keluarga ${jemputan.nama_pengundang}.` : `Berjaya! Pautan keluarga anda menunggu kelulusan ${jemputan.nama_pengundang}.`);
                }
                
                // Padam kod jemputan dari ingatan dan bersihkan URL URL
                sessionStorage.removeItem('simpanJemput');
                window.history.replaceState({}, document.title, location.pathname); 
            }
            // ----------------------------------------

            // Beritahu pengundang (induk + pasangan) bahawa ahli ini sudah sertai: sekali sahaja, senyap jika gagal
            try {
                const kunciNotis = 'fp_notis_sertai_' + user.uid;
                if (!localStorage.getItem(kunciNotis) && !dataPengguna.notis_sertai_dihantar && !window.__sedangDaftar) {
                    httpsCallable(fungsi, 'beritahuPengundang')({}).then(() => { try { localStorage.setItem(kunciNotis, '1'); } catch (e) {} }).catch(() => {});
                }
            } catch (e) {}
            // Pengundang: papar ahli yang baru sertai
            paparAhliBaru(dataPengguna, refPengguna);

            window.muatTurunSalasilah();
            window.muatMenunggu();
            // Pintasan dari muka depan (mobile): ?buka=pokok -> Keluarga Saya, ?buka=profil -> borang edit induk
            try {
                const bk = new URLSearchParams(location.search).get('buka');
                if (bk && !window.__bukaSudah) {
                    window.__bukaSudah = true;
                    const tutup = () => { const t = document.getElementById('bukaTutup'); if (t) t.remove(); };
                    setTimeout(tutup, 6000);
                    (async () => {
                        try {
                            if (bk === 'pokok' && window.bukaPreview) await window.bukaPreview();
                            else if (bk === 'profil' && window.bukaModalEdit) await window.bukaModalEdit('root_' + user.uid);
                            else if (bk === 'jemput' && window.bukaJemput) await window.bukaJemput();
                        } catch (e) { console.error(e); }
                        setTimeout(tutup, 150);
                    })();
                } else if (!bk) { const t = document.getElementById('bukaTutup'); if (t) t.remove(); }
            } catch (e) { const t = document.getElementById('bukaTutup'); if (t) t.remove(); }

            if (window.pantauMesejBaru) {
                window.pantauMesejBaru(user.uid);
            }
        }
    } else {
        penggunaSemasa = null;
        // JANGAN tendang ke muka depan jika dia ada link jemputan
        if (!sessionStorage.getItem('simpanJemput')
    && !new URLSearchParams(location.search).get('jemput')
    && !new URLSearchParams(location.search).get('daftar')) {
    window.location.href = "../index.html";
}
    }
});

// --- 2. FUNGSI LOG MASUK & DAFTAR ---
window.logMasuk = async (emel, kataLaluan) => {
    try {
        await signInWithEmailAndPassword(auth, emel, kataLaluan);
        alert("Log masuk berjaya!");
        document.getElementById('authModal').style.display = 'none';
    } catch (error) {
        alert("Log masuk gagal. Sila semak emel dan kata laluan anda.");
    }
};

// Pokok siap isi untuk anak saudara: ibu bapa (abang/kakak/adik pengundang + pasangan) dan datuk nenek (leluhur pengundang, naik satu generasi)
async function salinPokokAnakSaudara(jem, uidBaru) {
    const snap = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", jem.owner_uid)));
    const nodes = [];
    snap.forEach(d => nodes.push({ id: d.id, data: d.data() }));
    const bersih = (data) => Object.fromEntries(Object.entries(data).filter(([k]) => !k.startsWith('jemput') && !k.startsWith('panggilan') && !['linked_uids', 'linked_adik', 'sibling_of', 'link_owner', 'anak_saudara_dari', 'dijemput'].includes(k)));
    const rootBaru = "root_" + uidBaru;
    const bilSalin = {}; window.__bilSalinPokok = bilSalin;
    const tulis = async (data, rel, ref) => {
        const r = await addDoc(collection(db, "mynasab_nodes"), {
            ...bersih(data), owner_uid: uidBaru, created_by: jem.owner_uid, relationship: rel, ref_id: ref, is_root: false, created_at: new Date()
        });
        const kunciB = /sepupu/i.test(rel) ? (/^pasangan/i.test(rel) ? 'pasangan sepupu' : /^sepupu$/i.test(rel) ? 'sepupu' : 'anak/cucu sepupu') : 'lain';
        bilSalin[kunciB] = (bilSalin[kunciB] || 0) + 1;
        window.__bilSalinPokok = bilSalin;
        return r.id;
    };

    const ibuBapa = nodes.find(n => n.id === jem.sasaran_id);
    if (!ibuBapa) return;
    const lelaki1 = ibuBapa.data.gender === 'L';
    const idIbuBapa = await tulis(ibuBapa.data, lelaki1 ? 'Ayah' : 'Ibu', rootBaru);

    // Pasangan abang/kakak/adik (direkod sebagai Ipar) menjadi ibu/bapa yang seorang lagi
    const pasangan = nodes.filter(n => (n.data.relationship || '').trim().toLowerCase() === 'ipar' && n.data.ref_id === ibuBapa.id);
    if (pasangan.length === 1) {
        const p = pasangan[0].data;
        const lelaki2 = p.gender ? p.gender === 'L' : !lelaki1;
        await tulis(p, lelaki2 ? 'Ayah' : 'Ibu', rootBaru);
    }

    // Leluhur pengundang naik satu generasi: Ayah/Ibu -> Datuk/Nenek, Datuk/Nenek -> Moyang, dst.
    const NAIK = { 'ayah': 'Datuk', 'ibu': 'Nenek', 'datuk': 'Moyang', 'nenek': 'Moyang', 'moyang': 'Buyut', 'buyut': 'Cakawari', 'cakawari': 'Cilawagi' };
    const pangkal = new Set(['', 'root_' + jem.owner_uid, jem.owner_uid]);
    const leluhur = nodes.filter(n => {
        const h = (n.data.relationship || '').trim().toLowerCase();
        return NAIK[h] && !h.includes('mertua');
    });
    const peta = {};
    const PANGKAT = { 'ayah': 1, 'ibu': 1, 'datuk': 2, 'nenek': 2, 'moyang': 3, 'buyut': 4, 'cakawari': 5, 'cilawagi': 6 };
    const pangkat = n => PANGKAT[(n.data.relationship || '').trim().toLowerCase()];
    const lelakiN = n => n.data.gender ? n.data.gender === 'L' : /^(ayah|datuk|moyang|buyut|cakawari|cilawagi)$/i.test((n.data.relationship || '').trim());
    // ikut peringkat supaya generasi bawah disalin dahulu
    leluhur.sort((x, y) => pangkat(x) - pangkat(y));
    const tiangUtama = new Set();
    for (const n of leluhur) {
        const r = pangkat(n);
        const rel = NAIK[(n.data.relationship || '').trim().toLowerCase()];
        let rujuk = peta[n.data.ref_id];
        if (!rujuk) {
            // rujukan kosong / 'root_' / tidak dikenali: sama seperti paparan Induk, ikut tiang utama (lelaki) peringkat bawah
            tiangUtama.add(n.id);
            if (r === 1) rujuk = idIbuBapa;
            else {
                const bawah = leluhur.filter(x => pangkat(x) === r - 1 && peta[x.id]);
                const utama = bawah.find(x => tiangUtama.has(x.id) && lelakiN(x)) || bawah.find(x => tiangUtama.has(x.id)) || bawah.find(lelakiN) || bawah[0];
                rujuk = utama ? peta[utama.id] : idIbuBapa;
            }
        }
        peta[n.id] = await tulis(n.data, rel, rujuk);
    }

    // Bapa/Mak saudara dan sepupu: pengundang + adik-beradik lain pengundang, pasangan dan anak mereka (salinan ringkas tanpa telefon/e-mel)
    const belah = lelaki1 ? 'Ayah' : 'Ibu';
    const ringkas = (d) => ({ ...bersih(d), phone: '', email: '' });
    const adaRel = (n, re) => re.test((n.data.relationship || '').trim());
    const rootInduk = nodes.find(n => n.data.is_root);
    // Sepupu dan seluruh keturunannya (anak sepupu, cucu sepupu) beserta pasangan, dengan rujukan ke nod yang baru disalin
    const turunSepupu = async (asal, idBaru, aras, sumber) => {
        const lblPsg = ['Pasangan Sepupu', 'Pasangan Anak Sepupu', 'Pasangan Cucu Sepupu'][aras];
        const psg = sumber.filter(n => adaRel(n, /^(suami|isteri|menantu)$/i) && n.data.ref_id === asal.id);
        for (const p of psg) await tulis(ringkas(p.data), lblPsg, idBaru);
        if (aras >= 2) return;
        const rujuk = new Set([asal.id, ...psg.map(p => p.id)]);
        const reAnak = aras === 0 ? /^(cucu saudara|cucu)$/i : /^(cicit saudara|cicit)$/i;
        for (const c of sumber.filter(n => adaRel(n, reAnak) && rujuk.has(n.data.ref_id))) {
            const idC = await tulis(ringkas(c.data), aras === 0 ? 'Anak Sepupu' : 'Cucu Sepupu', idBaru);
            await turunSepupu(c, idC, aras + 1, sumber);
        }
    };
    // Sepupu yang ada akaun sendiri (cth dijemput sebagai anak saudara): pasangan, anak & cucu dia ambil dari akaunnya
    const akaunSepupu = async (n) => {
        let u = n.data.akaun_uid || '';
        if (!u) {
            try {
                const q = await getDocs(query(collection(db, "mynasab_nodes"), where("is_root", "==", true), where("anak_saudara_dari.anak_nod", "==", n.id)));
                if (!q.empty) u = q.docs[0].data().owner_uid || '';
            } catch (e) {}
        }
        if (!u || u === uidBaru || u === jem.owner_uid) return null;
        try {
            const sN = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", u)));
            return sN.docs.map(x => ({ id: x.id, data: x.data() }));
        } catch (e) { return null; }
    };
    const turunAkaun = async (nd, idS) => {
        const psg = nd.filter(n => !n.data.is_root && adaRel(n, /^(suami|isteri)$/i));
        const anak = nd.filter(n => adaRel(n, /^anak$/i));
        if (!psg.length && !anak.length) return false;
        for (const p of psg) await tulis(ringkas(p.data), 'Pasangan Sepupu', idS);
        for (const a of anak) {
            const idA = await tulis(ringkas(a.data), 'Anak Sepupu', idS);
            const mnt = nd.filter(n => adaRel(n, /^menantu$/i) && n.data.ref_id === a.id);
            for (const m of mnt) await tulis(ringkas(m.data), 'Pasangan Anak Sepupu', idA);
            const rj = new Set([a.id, ...mnt.map(m => m.id)]);
            for (const c of nd.filter(n => adaRel(n, /^cucu$/i) && rj.has(n.data.ref_id))) await tulis(ringkas(c.data), 'Cucu Sepupu', idA);
        }
        return true;
    };
    const salinSepupu = async (sumber, anakAsal, idSaudara) => {
        const idS = await tulis(ringkas(anakAsal.data), 'Sepupu', idSaudara);
        const nd = await akaunSepupu(anakAsal);
        if (nd && await turunAkaun(nd, idS)) return;
        await turunSepupu(anakAsal, idS, 0, sumber);
    };
    const saudara = [];
    if (rootInduk) saudara.push(rootInduk);
    nodes.filter(n => n.id !== ibuBapa.id && adaRel(n, /^(abang|kakak|adik|adik-beradik)$/i)).forEach(n => saudara.push(n));
    // Paparan induk melekatkan anak saudara tanpa rujukan pada adik-beradik tertua: salinan ikut peraturan sama
    const semuaAdikBeradik = [rootInduk, ...nodes.filter(n => adaRel(n, /^(abang|kakak|adik|adik-beradik)$/i))].filter(Boolean);
    const dobKunci = (n) => (n.data.dob || '9999-99-99');
    const tertuaSemua = semuaAdikBeradik.slice().sort((x, y) => dobKunci(x).localeCompare(dobKunci(y)))[0];
    const tertuaSaudara = tertuaSemua && saudara.includes(tertuaSemua) ? tertuaSemua : null;
    // Adik-beradik pengundang yang berdaftar sendiri. Dua sumber: (1) akaun dijemput (mynasab_links) dan
    // (2) akaun yang disambung melalui Salam Paut sebagai adik-beradik (linked_adik).
    // Sama seperti paparan pengundang: data akaun sendiri diutamakan; rekod manual pengundang hanya jika akaun itu masih kosong.
    const akaunAdik = [];
    try {
        const idRootInduk = rootInduk ? rootInduk.id : '';
        const uidAdik = [];
        try {
            const sLink = await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", jem.owner_uid), where("status", "==", "aktif")));
            for (const ld of sLink.docs) {
                const lk = ld.data();
                if (lk.sasaran_id !== idRootInduk && lk.sasaran_id !== 'root_' + jem.owner_uid) continue;
                if (lk.uid && !uidAdik.includes(lk.uid)) uidAdik.push(lk.uid);
            }
        } catch (e) { console.warn("Tak dapat baca pautan adik-beradik:", e.message); }
        for (const u of ((rootInduk && rootInduk.data.linked_adik) || [])) if (u && !uidAdik.includes(u)) uidAdik.push(u);
        for (const u of uidAdik) {
            if (u === uidBaru) continue;
            try {
                const sN = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", u)));
                const nd = sN.docs.map(x => ({ id: x.id, data: x.data() }));
                const akar = nd.find(n => n.data.is_root);
                if (akar) akaunAdik.push({ uid: u, akar, nd, kunci: (akar.data.name || '').trim().toLowerCase() });
            } catch (e) { console.warn("Tak dapat baca pokok akaun adik-beradik:", e.message); }
        }
    } catch (e) { console.warn("Tak dapat salin adik-beradik berakaun:", e.message); }
    const kunciNama = (n) => (n.data.name || '').trim().toLowerCase();
    // Ibu/bapa anak saudara ini sudah disalin di atas: akaunnya jangan muncul lagi sebagai bapa/mak saudara
    { const k = kunciNama(ibuBapa); akaunAdik.forEach(a => { if ((ibuBapa.data.akaun_uid && ibuBapa.data.akaun_uid === a.uid) || a.kunci === k) a.guna = true; }); }
    const akaunUntuk = (sd) => akaunAdik.find(a => !a.guna && ((sd.data.akaun_uid && sd.data.akaun_uid === a.uid) || a.kunci === kunciNama(sd)));

    const salinSaudara = async (dataDiri, L, psgAkaun, psgManual, anakAkaun, anakManual) => {
        const idSaudara = await tulis(ringkas(dataDiri), `${L ? 'Bapa Saudara' : 'Mak Saudara'} (Belah ${belah})`, '');
        for (const p of (psgAkaun.length ? psgAkaun : psgManual)) await tulis(ringkas(p.data), L ? 'Pasangan Bapa Saudara' : 'Pasangan Mak Saudara', idSaudara);
        if (anakAkaun.list.length) { for (const a of anakAkaun.list) await salinSepupu(anakAkaun.sumber, a, idSaudara); }
        else { for (const a of anakManual) await salinSepupu(nodes, a, idSaudara); }
    };

    for (const sd of saudara) {
        const L = sd.data.gender === 'L';
        const pasanganSd = sd === rootInduk
            ? nodes.filter(n => adaRel(n, /^(suami|isteri)$/i))
            : nodes.filter(n => adaRel(n, /^(ipar|kakak ipar|abang ipar|adik ipar|suami|isteri)$/i) && n.data.ref_id === sd.id);
        const idPasanganSd = nodes.filter(n => adaRel(n, /^(ipar|kakak ipar|abang ipar|adik ipar|suami|isteri)$/i) && n.data.ref_id === sd.id).map(n => n.id);
        const anakSd = sd === rootInduk
            ? nodes.filter(n => adaRel(n, /^anak$/i))
            : nodes.filter(n => adaRel(n, /^anak saudara$/i) && (n.data.ref_id === sd.id || idPasanganSd.includes(n.data.ref_id) || (!n.data.ref_id && sd === tertuaSaudara)));
        const ak = sd === rootInduk ? null : akaunUntuk(sd);
        if (ak) {
            ak.guna = true;
            const dataDiri = { ...sd.data, ...ak.akar.data };
            await salinSaudara(dataDiri, (dataDiri.gender || sd.data.gender) === 'L',
                ak.nd.filter(n => adaRel(n, /^(suami|isteri)$/i)), pasanganSd,
                { list: ak.nd.filter(n => adaRel(n, /^anak$/i)), sumber: ak.nd }, anakSd);
        } else {
            // Pasangan bapa/mak saudara mungkin ditambah dalam akaun adik-beradik lain (bukan pokok pengundang)
            let psgM = pasanganSd;
            if (!psgM.length) for (const a of akaunAdik) {
                const s0 = a.nd.find(n => !n.data.is_root && kunciNama(n) === kunciNama(sd));
                const p0 = s0 ? a.nd.filter(n => adaRel(n, /^ipar$/i) && n.data.ref_id === s0.id) : [];
                if (p0.length) { psgM = p0; break; }
            }
            await salinSaudara(sd.data, L, [], psgM, { list: [], sumber: nodes }, anakSd);
        }
    }

    // Akaun adik-beradik yang tiada rekod manual dalam pokok pengundang
    for (const ak of akaunAdik) {
        if (ak.guna || nodes.some(n => kunciNama(n) === ak.kunci)) continue;
        ak.guna = true;
        await salinSaudara(ak.akar.data, ak.akar.data.gender === 'L',
            ak.nd.filter(n => adaRel(n, /^(suami|isteri)$/i)), [],
            { list: ak.nd.filter(n => adaRel(n, /^anak$/i)), sumber: ak.nd }, []);
    }
}

// Salin ibu bapa & leluhur pengundang ke akaun adik-beradik (dipakai semasa daftar dan butang Kemas Kini Pokok)
// Pautan adik-beradik terus aktif (tiada kelulusan). Jika peraturan lama masih menolak status 'aktif', jatuh balik ke 'menunggu'.
async function cipraPautan(uid, data) {
    const ref = doc(db, "mynasab_links", uid);
    try { await setDoc(ref, { ...data, status: 'aktif' }); return 'aktif'; }
    catch (e) { await setDoc(ref, { ...data, status: 'menunggu' }); return 'menunggu'; }
}


// ===== NOTIFIKASI KEMAS KINI POKOK =====
// Induk menanda masa setiap kali ada perubahan yang mempengaruhi pokok adik-beradik / anak saudara (leluhur, adik-beradik, pasangan, mertua).
// Keturunan ke bawah (anak, cucu...) tidak dikira. Akaun yang dipautkan akan diberi pop-up supaya menekan Kemas Kini Pokok.
// Leluhur belah pasangan (mertua ke atas). Tahap 1 = Bapa/Ibu Mertua, kemudian Datuk/Nenek, Moyang, Buyut, Cakawari, Cilawagi (semua percuma kecuali Bapa/Ibu Mertua)
const KUNCI_ATAS_MERTUA = ['datukMertua', 'moyangMertua', 'buyutMertua', 'cakawariMertua', 'cilawagiMertua'];
const kunciMertua = (hub) => /^(datuk|nenek) mertua/.test(hub) ? 'datukMertua' : /^moyang mertua/.test(hub) ? 'moyangMertua' : /^buyut mertua/.test(hub) ? 'buyutMertua' : /^cakawari mertua/.test(hub) ? 'cakawariMertua' : /^cilawagi mertua/.test(hub) ? 'cilawagiMertua' : null;
const labelDariMertua = (hub) => { const k = String(hub || '').trim().toLowerCase().split(' ')[0]; return ({ bapa: 'Ayah', ibu: 'Ibu', datuk: 'Datuk', nenek: 'Nenek', moyang: 'Moyang', buyut: 'Buyut', cakawari: 'Cakawari', cilawagi: 'Cilawagi' })[k] || 'Ibu'; };
// Panggilan = cara ANAK SAUDARA memanggil seseorang (bukan antara adik-beradik). Setiap orang ada dua: oleh anak saudara belah saya / belah pasangan.
// Paparan: dalam pokok belah pasangan guna medan belah pasangan; selainnya medan belah saya. (Data lama 'panggilan' dianggap belah saya.)
const panggilanBelah = (d, belah) => String((belah === 'pasangan' ? d.panggilan_pasangan : (d.panggilan_saya || d.panggilan)) || '').trim();
// Pokok utama satu pokok: orang di sebelah pasangan (pasangan, mertua ke atas, adik-beradik pasangan) guna medan belah pasangan
const belahAsalNod = (d) => (/mertua|pasangan$/i.test(String(d.relationship || '').trim()) || /^(suami|isteri)$/i.test(String(d.relationship || '').trim())) ? 'pasangan' : 'saya';
let belahPaparan = 'saya';
const KEKAL_BAWAH = ['anak', 'cucu', 'cicit', 'piut / cece', 'oneng-oneng', 'menantu', 'pasangan cucu'];
async function tandaPokokDikemas(hubungan) {
    try {
        if (!penggunaSemasa) return;
        const kini = Date.now();
        // pokok_berubah: SEMUA perubahan (termasuk anak/cucu) - salinan akaun anak saudara ada sepupu & anak sepupu
        const medan = { pokok_berubah: kini };
        if (!(hubungan && KEKAL_BAWAH.includes(String(hubungan).trim().toLowerCase()))) medan.pokok_dikemas = kini;
        await updateDoc(doc(db, "mynasab_users", penggunaSemasa.uid), medan);
    } catch (e) { console.warn('tandaPokokDikemas:', e.message); }
}
// anak_saudara_dari yang tak lengkap (tiada uid / nod): pulihkan daripada nod anak saudara dalam pokok pengundang (anak_nod), dan baiki rekod.
async function lengkapkanDari(uidAkar, dari) {
    if (!dari || (dari.uid && dari.nod) || !dari.anak_nod) return dari;
    try {
        const nn = await getDoc(doc(db, "mynasab_nodes", dari.anak_nod));
        if (!nn.exists() || !nn.data().owner_uid) return dari;
        const baru = { ...dari, uid: nn.data().owner_uid, nod: nn.data().ref_id || '' };
        updateDoc(doc(db, "mynasab_nodes", "root_" + uidAkar), { "anak_saudara_dari.uid": baru.uid, "anak_saudara_dari.nod": baru.nod }).catch(() => {});
        return baru;
    } catch (e) { return dari; }
}
// Log aktiviti untuk admin (koleksi mynasab_aktiviti). Senyap jika peraturan Firestore belum membenarkan.
function logAktiviti(jenis, butiran, pengguna, namaPaksa) {
    try {
        const pg = pengguna || penggunaSemasa;
        if (!pg) return;
        const tajuk = document.getElementById('treeNameDisplay');
        addDoc(collection(db, "mynasab_aktiviti"), {
            uid: pg.uid,
            nama: namaPaksa || (tajuk && tajuk.innerText && tajuk.innerText.trim()) || pg.displayName || (pg.email || '').split('@')[0],
            jenis, butiran: String(butiran || '').slice(0, 300), masa: Date.now()
        }).catch(() => {});
    } catch (e) {}
}
async function tandaDisegerak(ownerUid) {
    try {
        const so = await getDoc(doc(db, "mynasab_users", ownerUid));
        const ts = so.exists() ? (so.data().pokok_dikemas || 0) : 0;
        if (ts) await updateDoc(doc(db, "mynasab_users", penggunaSemasa.uid), { ['pokok_disegerak.' + ownerUid]: ts });
    } catch (e) { console.warn('tandaDisegerak:', e.message); }
}
// Adik-beradik yang dijemput guna emel: bawa pasangan + anak yang pengundang pernah rekodkan (sekali sahaja)
async function bawaDataLama() {
    if (!penggunaSemasa || window.__bawaLamaSudah) return;
    window.__bawaLamaSudah = true;
    try {
        const uid = penggunaSemasa.uid;
        const sN = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", uid)));
        const nodSaya = sN.docs.map(d => ({ ...d.data(), id: d.id }));
        const akar = nodSaya.find(n => n.is_root);
        if (!akar || !akar.sibling_of || !akar.link_owner || akar.link_owner === uid) return;
        const perluPsg = !akar.data_lama_dibawa && !nodSaya.some(n => !n.is_root && /^(suami|isteri)$/i.test(n.relationship || ''));
        const perluAnak = !akar.anak_lama_dibawa && !nodSaya.some(n => !n.is_root && /^anak$/i.test(n.relationship || ''));
        if (!perluPsg && !perluAnak) {
            if (!akar.data_lama_dibawa || !akar.anak_lama_dibawa) await updateDoc(doc(db, "mynasab_nodes", akar.id), { data_lama_dibawa: true, anak_lama_dibawa: true });
            return;
        }
        const sO = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", akar.link_owner)));
        const nodO = sO.docs.map(d => ({ ...d.data(), id: d.id }));
        const nama = (akar.name || '').trim().toLowerCase();
        const lama = nodO.find(n => /^(abang|kakak|adik|adik-beradik)$/i.test(n.relationship || '') && (n.akaun_uid === uid || (n.name || '').trim().toLowerCase() === nama));
        if (!lama) return;
        const rujuk = new Set([lama.id, akar.id, 'root_' + uid]);
        const buang = ([k]) => !k.startsWith('jemput') && !k.startsWith('panggilan') && !['ref_id', 'id', 'akaun_uid', 'email', 'sibling_of', 'link_owner', 'anak_saudara_dari', 'is_root', 'linked_uids', 'linked_adik', 'data_lama_dibawa', 'anak_lama_dibawa'].includes(k);
        const salin = (n, hubungan) => addDoc(collection(db, "mynasab_nodes"), { ...Object.fromEntries(Object.entries(n).filter(buang)), owner_uid: uid, relationship: hubungan, is_root: false, created_by: uid, created_at: new Date() });
        if (perluPsg) {
            const psg = akar.gender === 'P' ? 'Suami' : 'Isteri';
            for (const n of nodO.filter(x => x.relationship === 'Ipar' && rujuk.has(x.ref_id))) await salin(n, psg);
        }
        if (perluAnak) {
            const sudahNama = new Set(nodSaya.map(n => (n.name || '').trim().toLowerCase()));
            // 1. Anak saudara yang direkod manual
            for (const n of nodO.filter(x => /^anak saudara$/i.test(x.relationship || '') && rujuk.has(x.ref_id))) {
                const k = (n.name || '').trim().toLowerCase();
                if (sudahNama.has(k)) continue; sudahNama.add(k);
                await salin(n, 'Anak');
            }
            // 2. Anak saudara yang dijemput sebagai akaun sendiri (jemputan anak saudara)
            try {
                const sL = await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", akar.link_owner), where("status", "==", "aktif")));
                for (const ld of sL.docs) {
                    const lu = ld.data().uid;
                    if (!lu || lu === uid) continue;
                    const sR = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", lu), where("is_root", "==", true)));
                    sR.forEach(r => {
                        const d = r.data();
                        const as = d.anak_saudara_dari;
                        if (!as || !rujuk.has(as.nod)) return;
                        const k = (d.name || '').trim().toLowerCase();
                        if (!k || sudahNama.has(k)) return; sudahNama.add(k);
                        window.__antrianAnak = (window.__antrianAnak || []).concat([d]);
                    });
                }
                for (const d of (window.__antrianAnak || [])) await salin(d, 'Anak');
                window.__antrianAnak = [];
            } catch (e) { console.warn('bawaDataLama anak akaun:', e.message); }
        }
        await updateDoc(doc(db, "mynasab_nodes", akar.id), { data_lama_dibawa: true, anak_lama_dibawa: true });
        if (window.muatTurunSalasilah) window.muatTurunSalasilah();
    } catch (e) { console.warn('bawaDataLama:', e.message); }
}


// Popup untuk pengundang: ahli yang dijemput sudah sertai (ditulis oleh fungsi beritahuPengundang)
function paparAhliBaru(d, ref) {
    try {
        const senarai = Array.isArray(d.ahli_baru_notis) ? d.ahli_baru_notis : [];
        if (!senarai.length || document.getElementById('popupAhliBaru')) return;
        const esc = (t) => String(t || '').replace(/[<>&"']/g, '');
        const k = document.createElement('div');
        k.id = 'popupAhliBaru';
        k.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
        k.innerHTML = `<div style="background:#fff;max-width:380px;width:100%;border-radius:18px;padding:24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:inherit;">
            <div style="font-size:42px;">🌳🎉</div>
            <h3 style="margin:8px 0 6px;color:#1e293b;">Ahli keluarga dah sertai</h3>
            <p style="color:#475569;font-size:14px;line-height:1.6;margin:0 0 16px;">${senarai.map(x => `<b>${esc(x.nama)}</b> (${esc(x.jenis)})${x.oleh ? ', dijemput oleh ' + esc(x.oleh) : ''}`).join('<br>')}<br>sudah menjadi sebahagian daripada Famili Pintar.</p>
            <button id="btnAhliBaruOk" style="width:100%;background:#16a34a;color:#fff;border:none;padding:13px;border-radius:12px;font-weight:800;font-size:15px;cursor:pointer;">Alhamdulillah</button></div>`;
        document.body.appendChild(k);
        document.getElementById('btnAhliBaruOk').onclick = () => { k.remove(); updateDoc(ref, { ahli_baru_notis: [] }).catch(() => {}); };
    } catch (e) { console.warn('paparAhliBaru:', e.message); }
}

// Masa perubahan terkini bagi semua sumber salinan anak saudara: pengundang + adik-beradik pengundang yang berakaun
async function tsSumberAnakSaudara(ownerUid) {
    const uids = [ownerUid];
    const ms = (t) => !t ? 0 : typeof t === 'number' ? t : t.toMillis ? t.toMillis() : (t instanceof Date ? t.getTime() : 0);
    let maks = 0;
    try {
        const sLink = await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", ownerUid), where("status", "==", "aktif")));
        sLink.docs.forEach(d => { const u = d.data().uid; if (u && !uids.includes(u)) uids.push(u); maks = Math.max(maks, ms(d.data().created_at)); });
    } catch (e) {}
    // Akaun baharu yang berdaftar (anak saudara / adik mereka) ditambah atau dikaitkan ke pokok pengundang dari akaun mereka sendiri:
    // pokok_berubah pengundang tidak berubah, jadi ambil masa nod dicipta / dikaitkan dalam pokok pengundang
    try {
        const sNod = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", ownerUid)));
        sNod.docs.forEach(d => { maks = Math.max(maks, ms(d.data().created_at), ms(d.data().dikaitkan_pada)); });
    } catch (e) {}
    try {
        const r = await getDoc(doc(db, "mynasab_nodes", "root_" + ownerUid));
        ((r.exists() && r.data().linked_adik) || []).forEach(u => { if (u && !uids.includes(u)) uids.push(u); });
    } catch (e) {}
    await Promise.all(uids.map(async u => {
        try {
            const d = await getDoc(doc(db, "mynasab_users", u));
            if (d.exists()) maks = Math.max(maks, d.data().pokok_berubah || 0, d.data().pokok_dikemas || 0);
        } catch (e) {}
    }));
    return maks;
}
// Pop-up: pokok pengundang ada perubahan -> tekan Kemas Kini Pokok
function popupPokokBaru(nama, ts) {
    try { if (sessionStorage.getItem('fp_pokok_nanti') === String(ts)) return; } catch (e) {}
    if (document.getElementById('popupPokokBaru')) return;
    nama = String(nama || 'Pengundang').replace(/[<>&"']/g, '');
    const kotak = document.createElement('div');
    kotak.id = 'popupPokokBaru';
    kotak.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
    kotak.innerHTML = `<div style="background:#fff;max-width:380px;width:100%;border-radius:18px;padding:24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:inherit;">
        <div style="font-size:42px;">🔔🌳</div>
        <h3 style="margin:8px 0 6px;color:#1e293b;">Pokok keluarga dikemas kini</h3>
        <p style="color:#475569;font-size:14px;line-height:1.5;margin:0 0 16px;">Ada perubahan dalam pokok keluarga <b>${nama}</b>. Sila tekan <b>Kemas Kini Pokok</b> supaya anda mendapat maklumat yang terkini.</p>
        <button id="btnPopupPokokYa" style="width:100%;background:#16a34a;color:#fff;border:none;padding:13px;border-radius:12px;font-weight:800;font-size:15px;cursor:pointer;margin-bottom:8px;">🔄 Kemas Kini Pokok Sekarang</button>
        <button id="btnPopupPokokNanti" style="width:100%;background:#f1f5f9;color:#475569;border:none;padding:11px;border-radius:12px;font-weight:700;cursor:pointer;">Nanti</button></div>`;
    document.body.appendChild(kotak);
    document.getElementById('btnPopupPokokNanti').onclick = () => { try { sessionStorage.setItem('fp_pokok_nanti', String(ts)); } catch (e) {} kotak.remove(); };
    document.getElementById('btnPopupPokokYa').onclick = async () => { kotak.remove(); if (window.segerakPokokAnakSaudara) await window.segerakPokokAnakSaudara(true); };
}

async function semakPokokTerkini() {
    if (!penggunaSemasa || window.__semakPokokSudah) return;
    window.__semakPokokSudah = true;
    try {
        const uid = penggunaSemasa.uid;
        const snap = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", uid), where("is_root", "==", true)));
        let owner = null;
        for (const d of snap.docs) { const x = d.data(); if (x.anak_saudara_dari) { const dl = await lengkapkanDari(uid, x.anak_saudara_dari); if (dl && dl.uid) owner = dl.uid; } else if (x.sibling_of && x.link_owner) owner = x.link_owner; }
        if (!owner) { const pl = await pautanPengundang(uid); if (pl) owner = pl.owner; }
        if (!owner || owner === uid) return;
        const adaAnakSaudara = snap.docs.some(d => d.data().anak_saudara_dari);
        const [so, sm] = await Promise.all([getDoc(doc(db, "mynasab_users", owner)), getDoc(doc(db, "mynasab_users", uid))]);
        if (!so.exists()) return;
        const ts = so.data().pokok_dikemas || 0;
        const disegerak = ((sm.exists() ? sm.data() : {}).pokok_disegerak || {})[owner] || 0;
        const dataSaya = sm.exists() ? sm.data() : {};
        const namaPengundang = so.data().name || 'Pengundang';
        // Akaun anak saudara (salinan): sumber = pengundang + adik-beradik berakaun pengundang (termasuk anak/cucu mereka)
        if (adaAnakSaudara) {
            const versi = dataSaya.salinan_versi || 0;
            if (versi < SALINAN_VERSI) { await window.segerakPokokAnakSaudara(true); return; }   // naik taraf format: senyap
            const tsAS = await tsSumberAnakSaudara(owner);
            const sudahAS = Math.max(dataSaya.pokok_disegerak_as || 0, disegerak);
            if (tsAS > sudahAS) popupPokokBaru(namaPengundang, tsAS);
            return;
        }
        // Akaun adik-beradik: hanya leluhur yang disalin
        if (!ts || ts <= disegerak) return;
        popupPokokBaru(namaPengundang, ts);
    } catch (e) { console.warn('semakPokokTerkini:', e.message); }
}

async function salinLeluhurAdik(jem, uidBaru) {
    const user = { uid: uidBaru };
    try {
                const qLeluhur = query(collection(db, "mynasab_nodes"), where("owner_uid", "==", jem.owner_uid));
                const snapLeluhur = await getDocs(qLeluhur);
                
                let idMapping = {}; 
                let senaraiSalin = [];
                let nodesLama = [];
                
                // Simpan semua data lama dalam memori dulu
                snapLeluhur.forEach(d => nodesLama.push({ idLama: d.id, data: d.data() }));
                
                // 1. CARI IDENTITI PENGUNDANG SEBENAR (AWI ATAU ANIS?)
                const sasaranNode = nodesLama.find(n => n.idLama === jem.sasaran_id);
                const sasaranRel = sasaranNode ? (sasaranNode.data.relationship || '').toLowerCase() : '';
                
                if (sasaranRel.includes('suami') || sasaranRel.includes('isteri')) {
                    // KES 1: Anis (Isteri) yang jemput Adi. 
                    // Kita kena tarik Mertua Awi, dan ubah status jadi Mak/Ayah Adi.
                    nodesLama.forEach((n) => {
                        let hub = (n.data.relationship || '').toLowerCase();
                        if (hub.includes('mertua')) {
                            // Bapa/Ibu Mertua mesti terikat pada Anis; Datuk/Nenek/Moyang... Mertua ikut rantai (ikatan dipetakan semula di langkah 3)
                            const tingkatAtas = !!kunciMertua(hub);
                            if (tingkatAtas || !n.data.ref_id || n.data.ref_id === jem.sasaran_id) {
                                let newHub = labelDariMertua(hub);
                                // Ubah 'Bapa Mertua' jadi 'Ayah' sebelum salin
                                senaraiSalin.push({ idLama: n.idLama, data: { ...n.data, relationship: newHub } });
                            }
                        }
                    });
                } else {
                    // KES 2: Awi (Induk) yang jemput adik dia. 
                    // Tarik leluhur Awi macam biasa. (DIPERBAIKI: TOLAK MERTUA)
                    nodesLama.forEach((n) => {
                        let hub = (n.data.relationship || '').toLowerCase();
                        let isMertua = hub.includes('mertua') || hub.includes('mentua');
                        
                        if (hub.match(/ayah|ibu|bapa|mak|abah|mama|papa|datuk|nenek|moyang|buyut|cakawari|cilawagi/) && !isMertua) {
                            senaraiSalin.push({ idLama: n.idLama, data: n.data });
                        }
                    });
                }
                
                // 2. Salin data yang dah ditapis ke akaun baru (Adi / Hanapi)
                for (let item of senaraiSalin) {
                    const docRef = await addDoc(collection(db, "mynasab_nodes"), {
                        ...Object.fromEntries(Object.entries(item.data).filter(([k]) => !k.startsWith('jemput') && !k.startsWith('panggilan'))),
                        owner_uid: user.uid,
                        created_by: jem.owner_uid, // Kekalkan hak cipta Awi
                        created_at: new Date()
                    });
                    idMapping[item.idLama] = docRef.id;
                }
                
                // 3. Perbaiki Ikatan (ref_id)
                for (let lama in idMapping) {
                    const baruId = idMapping[lama];
                    const asal = nodesLama.find(x => x.idLama === lama).data; // Rujuk fail asal untuk ref_id lama
                    
                    let newRef = asal.ref_id || ""; 
                    const refPengundang = "root_" + jem.owner_uid;
                    const refSasaran = "root_" + jem.sasaran_id;
                    
                    // Ikat pada Induk baharu (DIPERBAIKI: TAMBAH STRING KOSONG "")
                    if ([refPengundang, refSasaran, jem.owner_uid, jem.sasaran_id, ""].includes(asal.ref_id)) {
                        newRef = "root_" + user.uid; 
                    } else if (asal.ref_id && idMapping[asal.ref_id]) {
                        newRef = idMapping[asal.ref_id]; 
                    }
                    
                    await updateDoc(doc(db, "mynasab_nodes", baruId), { ref_id: newRef });
                }
    } catch(e) { console.warn("Gagal auto-salin leluhur", e); }
}

// Cari pengundang akaun adik-beradik: daripada nod Induk, atau (akaun jemputan e-mel) daripada dokumen pautan
async function pautanPengundang(uid) {
    const l = await getDoc(doc(db, "mynasab_links", uid));
    if (l.exists() && l.data().owner_uid && l.data().sasaran_id) return { owner: l.data().owner_uid, sasaran: l.data().sasaran_id };
    return null;
}

// Kemas kini salinan pokok akaun anak saudara daripada pokok pengundang.
window.segerakPokokAnakSaudara = async (senyap = false) => {
    if (!penggunaSemasa) return;
    if (senyap === true && window.__sedangSegerak) return;
    window.__sedangSegerak = true;
    try { return await segerakPokokDalam(senyap === true); } finally { window.__sedangSegerak = false; }
};
const SALINAN_VERSI = 5;   // 5: sepupu berakaun (pasangan, anak, cucu) + pasangan bapa/mak saudara dari akaun adik-beradik
// Makluman kecil selepas kemas kini auto (hilang sendiri)
function maklumSegerak() {
    try {
        const m = document.getElementById('modalPreview');
        if (m && !m.classList.contains('hidden') && window.bukaPreviewBesar) window.bukaPreviewBesar('saya');
        const t = document.createElement('div');
        t.textContent = '🌳 Pokok keluarga dah dikemas kini';
        t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#16a34a;color:#fff;padding:10px 18px;border-radius:999px;font-weight:700;font-size:14px;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.25);';
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 3500);
    } catch (e) {}
}
async function segerakPokokDalam(senyap) {
    if (!penggunaSemasa) return;
    const uid = penggunaSemasa.uid;
    try {
        const snap = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", uid)));
        const semua = snap.docs.map(d => ({ id: d.id, data: d.data() }));
        let akarAdik = semua.find(n => n.data.is_root && n.data.sibling_of && n.data.link_owner);
        if (!akarAdik && !semua.some(n => n.data.is_root && n.data.anak_saudara_dari)) {
            const pl = await pautanPengundang(uid);
            if (pl) akarAdik = { data: { link_owner: pl.owner, sibling_of: pl.sasaran } };
        }
        if (akarAdik && !semua.some(n => n.data.is_root && n.data.anak_saudara_dari)) {
            if (!senyap && !confirm("Ibu bapa dan leluhur anda akan dikemas kini daripada pokok pengundang. Ahli yang anda tambah sendiri tidak disentuh. Teruskan?")) return;
            const dr = akarAdik.data.link_owner;
            const lamaA = semua.filter(n => !n.data.is_root && n.data.created_by === dr);
            for (const n of lamaA) await deleteDoc(doc(db, "mynasab_nodes", n.id));
            await salinLeluhurAdik({ owner_uid: dr, sasaran_id: akarAdik.data.sibling_of }, uid);
            await tandaDisegerak(dr);
            if (senyap) { maklumSegerak(); return; }
            alert("Pokok berjaya dikemas kini.");
            window.bukaPreviewBesar('saya');
            return;
        }
        const akar = semua.find(n => n.data.is_root && n.data.anak_saudara_dari);
        if (!akar) { alert("Akaun ini tiada pautan kepada pokok pengundang."); return; }
        const dari = await lengkapkanDari(uid, akar.data.anak_saudara_dari);
        if (!dari || !dari.uid || !dari.nod) { alert("Rekod jemputan akaun ini tidak lengkap. Sila hubungi admin."); return; }
        if (!senyap && !confirm("Salinan pokok keluarga ibu/bapa anda akan dikemas kini daripada pokok pengundang. Ahli yang anda tambah sendiri tidak disentuh. Teruskan?")) return;
        // Semak boleh baca pautan adik-beradik pengundang SEBELUM memadam salinan lama (elak kehilangan data jika peraturan menghalang)
        try { await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", dari.uid), where("status", "==", "aktif"))); }
        catch (e) { if (!senyap) alert("Tidak dapat membaca senarai adik-beradik pengundang (" + e.message + "). Tiada perubahan dibuat pada pokok anda."); else console.warn('Segerak senyap dihentikan:', e.message); return; }
        const lama = semua.filter(n => !n.data.is_root && n.data.created_by === dari.uid);
        for (const n of lama) await deleteDoc(doc(db, "mynasab_nodes", n.id));
        await salinPokokAnakSaudara({ owner_uid: dari.uid, sasaran_id: dari.nod, anak_nod: dari.anak_nod }, uid);
        await tandaDisegerak(dari.uid);
        try { await updateDoc(doc(db, "mynasab_users", uid), { pokok_disegerak_as: await tsSumberAnakSaudara(dari.uid) }); } catch (e) {}
        logAktiviti('kemas_kini_pokok', senyap ? 'Kemas kini pokok anak saudara (auto)' : 'Kemas kini pokok anak saudara');
        try { await updateDoc(doc(db, "mynasab_users", uid), { salinan_versi: SALINAN_VERSI }); } catch (e) {}
        if (senyap) { maklumSegerak(); return; }
        { const b = window.__bilSalinPokok || {}; alert("Pokok berjaya dikemas kini.\nSepupu: " + (b['sepupu'] || 0) + " · Pasangan sepupu: " + (b['pasangan sepupu'] || 0) + " · Anak/cucu sepupu: " + (b['anak/cucu sepupu'] || 0)); }
        window.bukaPreviewBesar('saya');
    } catch (e) { console.error(e); if (!senyap) alert("Gagal mengemas kini pokok: " + e.message); }
}

// Kongsi maklumat (jantina/tarikh lahir/bandar/negeri) yang pengguna isi sendiri semasa daftar,
// ke nod sedia ada (contoh: nod tiruan yang pengundang tambah dahulu). Tidak menimpa medan yang sudah diisi.
async function kongsiMaklumatBaharu(idNod, uid, baharu = {}) {
    try {
        const snap = await getDoc(doc(db, "mynasab_nodes", idNod));
        const data = snap.exists() ? snap.data() : {};
        const kemaskini = { akaun_uid: uid, ...(data.akaun_uid === uid ? {} : { dikaitkan_pada: Date.now() }) };
        ['gender', 'dob', 'city', 'state'].forEach(f => { if (!data[f] && baharu[f]) kemaskini[f] = baharu[f]; });
        try { await updateDoc(doc(db, "mynasab_nodes", idNod), kemaskini); }
        catch (e) { console.warn("Kongsi maklumat ditolak, kaitkan akaun sahaja:", e.message); await updateDoc(doc(db, "mynasab_nodes", idNod), { akaun_uid: uid }); }
    } catch (e) { console.warn("Tak dapat kongsi maklumat ke nod sedia ada:", e.message); }
}

// Selepas anak saudara berdaftar: paparkan dia dalam pokok pengundang (di bawah ibu/bapanya).
async function tambahAnakSaudaraKePokokInduk(jem, uid, nama, jantina, dobDaftar, lokasi = {}) {
    const maklumatBaharu = { gender: jantina, dob: dobDaftar, city: lokasi.city, state: lokasi.state };
    try {
        if (jem.anak_nod) {
            // Nod sedia ada (jemputan lama): kaitkan dengan akaunnya & kongsi maklumat yang masih kosong
            await kongsiMaklumatBaharu(jem.anak_nod, uid, maklumatBaharu);
            return;
        }
        const k = (nama || '').trim().toLowerCase();
        const sedia = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", jem.owner_uid), where("ref_id", "==", jem.sasaran_id)));
        const ada = sedia.docs.find(d => d.data().akaun_uid === uid || (d.data().name || '').trim().toLowerCase() === k);
        let id;
        if (ada) { id = ada.id; await kongsiMaklumatBaharu(id, uid, maklumatBaharu); }
        else {
            const r = await addDoc(collection(db, "mynasab_nodes"), {
                owner_uid: jem.owner_uid, name: nama, relationship: 'Anak Saudara', gender: jantina || '',
                ref_id: jem.sasaran_id, dob: '', status: 'hidup', phone: '', email: '', city: '', state: '', photo_url: '',
                is_root: false, created_by: jem.owner_uid, akaun_uid: uid, created_at: new Date()
            });
            id = r.id;
        }
        await updateDoc(doc(db, "mynasab_nodes", "root_" + uid), { "anak_saudara_dari.anak_nod": id });
    } catch (e) { console.warn("Tak dapat tambah anak saudara ke pokok pengundang:", e.message); }
}

window.daftarPengguna = async (emel, kataLaluan, namaKeluarga, jantina, dobDaftar, lokasi = {}) => {
    if (kodJemput && !jemputan) {
        alert("Pautan jemputan tidak sah atau belum siap dimuatkan. Cuba lagi sebentar.");
        return;
    }
    const jem = jemputan;
    const kreditAwal = 20;
    window.__sedangDaftar = true;

    try {
        const kredensial = await createUserWithEmailAndPassword(auth, emel, kataLaluan);
        const user = kredensial.user;

        // Sumber pendaftaran. Pendaftaran melalui pautan jemputan TIDAK layak komisen (tiada referred_by).
        const sumber = window.FPSumber ? window.FPSumber.untukDaftar(!!jem) : {};
        const refUid = (!jem && sumber.ref) ? await window.FPSumber.selesaikanRef(db, { query, collection, where, getDocs, limit }, sumber.ref, user.uid) : null;

        await setDoc(doc(db, "mynasab_users", user.uid), {
            name: namaKeluarga,
            email: emel,
            credit_balance: kreditAwal,
            pdpa: { setuju: true, tarikh: new Date(), versi: "1.0" },
            sumber: sumber,
            ...(refUid ? { referred_by: refUid } : {}),
            created_at: new Date()
        });

        await setDoc(doc(db, "mynasab_nodes", "root_" + user.uid), {
            owner_uid: user.uid,
            name: namaKeluarga,
            relationship: "Diri Sendiri (Induk)",
            gender: jantina,
            ...(dobDaftar ? { dob: dobDaftar } : {}),
            ...(lokasi.city ? { city: lokasi.city } : {}),
            ...(lokasi.state ? { state: lokasi.state } : {}),
            is_root: true,
            ...(jem && jem.jenis !== 'anak_saudara' ? { sibling_of: jem.sasaran_id, link_owner: jem.owner_uid } : {}),
            ...(jem && jem.jenis === 'anak_saudara' ? { anak_saudara_dari: { uid: jem.owner_uid, nod: jem.sasaran_id, anak_nod: jem.anak_nod || '' } } : {}),
            created_at: new Date()
        });

        if (jem && jem.jenis === 'anak_saudara') {
            try { await salinPokokAnakSaudara(jem, user.uid); }
            catch (e) { console.warn("Gagal menyediakan pokok anak saudara", e); }
            await tambahAnakSaudaraKePokokInduk(jem, user.uid, namaKeluarga, jantina, dobDaftar, lokasi);
            sessionStorage.removeItem('simpanJemput');
        } else if (jem) {
            const statusPautanDaftar = await cipraPautan(user.uid, {
                uid: user.uid,
                owner_uid: jem.owner_uid,
                sasaran_id: jem.sasaran_id,
                kod: kodJemput,
                nama: namaKeluarga,
                created_at: new Date()
            });

            await salinLeluhurAdik(jem, user.uid);
            if (statusPautanDaftar === 'aktif') await tambahAdikKePokokInduk(user.uid);
            window.__statusPautanDaftar = statusPautanDaftar;
        }
        
        logAktiviti('daftar', jem ? `Daftar melalui jemputan ${jem.jenis === 'anak_saudara' ? 'anak saudara' : 'adik-beradik'} oleh ${jem.nama_pengundang || ''}` : 'Daftar sendiri', user, namaKeluarga);
        alert((jem && jem.jenis === 'anak_saudara'
            ? `Pendaftaran berjaya! Anda menerima ${kreditAwal} Kredit. Pokok keluarga anda (ibu bapa dan datuk nenek) telah disediakan. Sila semak dan kemas kini maklumat mereka.`
            : jem
            ? `Pendaftaran berjaya! Anda menerima ${kreditAwal} Kredit. ${window.__statusPautanDaftar === 'menunggu' ? 'Pautan keluarga anda menunggu kelulusan' : 'Anda kini dipautkan dengan keluarga'} ${jem.nama_pengundang}.`
            : `Pendaftaran berjaya! Anda menerima ${kreditAwal} Kredit percuma.`) + `\n\nSeterusnya, sila semak & kemas kini maklumat profil anda sendiri.`);
        if (jem) { try { await httpsCallable(fungsi, 'beritahuPengundang')({}); localStorage.setItem('fp_notis_sertai_' + user.uid, '1'); } catch (e) {} }
        // Jemputan dari weCare: terus ke weCare. Selain itu, buka borang kemaskini profil sendiri (shortcut ?buka=profil)
        let keWecare = false; try { keWecare = sessionStorage.getItem('fp_ke_jemput') === 'wecare'; sessionStorage.removeItem('fp_ke_jemput'); } catch (e) {}
        location.href = keWecare ? '../wecare.html' : location.pathname + '?buka=profil';
    } catch (error) {
        window.__sedangDaftar = false;
        alert("Ralat pendaftaran: " + error.message);
    }
};

// --- FUNGSI LOG KELUAR ---
window.logKeluar = async () => {
    try {
        await signOut(auth);
        
        // Buang data jemputan sementara jika ada (langkah berjaga-jaga)
        sessionStorage.removeItem('simpanJemput');
        
        // Selepas berjaya log keluar, terus hantar balik ke muka depan Famili Pintar
        window.location.href = "../index.html"; 
        
    } catch (error) {
        alert("Gagal log keluar: " + error.message);
    }
};

// --- 3. FUNGSI MUAT TURUN DATA KE JADUAL DASHBOARD ---
window.muatTurunSalasilah = async () => {
    if (!penggunaSemasa) return;
    try {
        const q = query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid));
        const querySnapshot = await getDocs(q);
        
        const tbody = document.getElementById('senaraiAhliTbody'); 
        if (tbody) tbody.innerHTML = ''; 
        
        // --- TAMBAHAN BARU: Kumpul Data Global & Bina Dropdown Faraid ---
        window.dataAhliFaraid = []; 
        let htmlPilihan = `<option value="root">Diri Sendiri (Induk)</option>`;
        
        // AUTO-PEMULIHAN: Jika jadual kosong
        if (querySnapshot.empty) {
            let namaPenuh = (document.getElementById('treeNameDisplay').innerText || '').trim();
            if (!namaPenuh || namaPenuh === 'undefined') namaPenuh = penggunaSemasa.displayName || (penggunaSemasa.email ? penggunaSemasa.email.split('@')[0] : 'Ketua Keluarga');
            let dobPulih = '';
            try { const us = await getDoc(doc(db, "mynasab_users", penggunaSemasa.uid)); dobPulih = (us.exists() && us.data().dob) || ''; } catch (e) {}
            await setDoc(doc(db, "mynasab_nodes", "root_" + penggunaSemasa.uid), {
                owner_uid: penggunaSemasa.uid,
                name: namaPenuh,
                ...(dobPulih ? { dob: dobPulih } : {}),
                relationship: "Diri Sendiri (Induk)",
                is_root: true,
                created_at: new Date()
            });
            window.muatTurunSalasilah();
            return;
        }
        
        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            data.id = docSnap.id; // Simpan ID
            
            window.dataAhliFaraid.push(data); // Masukkan ke senarai Faraid
            
            let rel = (data.relationship || '').toLowerCase();
            
            // Masukkan Pasangan, Ibubapa, dan Mertua ke dalam Dropdown
            if(rel === 'isteri' || rel === 'suami' || rel === 'ayah' || rel === 'ibu' || /^(bapa|ayah|ibu|mak|abah)\s*mertua$/.test(rel.trim())) {  // belah pasangan: bapa/ibu mertua sahaja, tanpa datuk/leluhur
                htmlPilihan += `<option value="${data.id}">${data.name} (${data.relationship})</option>`;
            }
            
            // --- BINA JADUAL (KOD SEDIA ADA) ---
            let nama = data.name || "Tiada Nama";
            let hubungan = data.relationship || "Belum Ditetapkan";
            let jantina = data.gender === 'L' ? 'Lelaki' : (data.gender === 'P' ? 'Perempuan' : '-');
            let telefon = data.phone || '-';
            
            let lokasi = [data.city, data.state].filter(Boolean).join(', ') || '-';
            
            // Kira Umur (Automatik ikut tahun semasa. Jika tiada DOB = Meninggal Dunia)
           let paparanUmur = '';

// TUKAR DI SINI: Gunakan 'meninggal' mengikut apa yang disave dalam database
if (data.status === 'meninggal') { 
    paparanUmur = '<span style="color: #e74c3c; font-weight: bold; font-size: 11px; background: #fadbd8; padding: 3px 6px; border-radius: 6px; white-space: nowrap;">Meninggal dunia</span>';
} 
else if (data.dob && data.dob.trim() !== '') {
    const tahunLahir = parseInt(data.dob.split('-')[0], 10);
    const tahunSemasa = new Date().getFullYear();
    const umur = tahunSemasa - tahunLahir;
    paparanUmur = `${data.dob} <br><small style="color:#7f8c8d; font-weight:bold;">(${umur} tahun)</small>`;
} 
else {
    paparanUmur = '-';
}

            let gambarMini = data.photo_url
                ? `<img src="${data.photo_url}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1px solid #bdc3c7;">` 
                : `<div style="width: 32px; height: 32px; border-radius: 50%; background: #ecf0f1; display: flex; justify-content: center; align-items: center; font-size: 16px; border: 1px solid #bdc3c7;">👤</div>`;
            
          const tr = document.createElement('tr');
            
            // --- KOD BARU: SEKATAN BUTANG & FIX KLIK ---
            let butangTindakan = '';
            if (data.created_by && data.created_by !== penggunaSemasa.uid) {
                butangTindakan = `<span style="color:#95a5a6; font-size:12px; font-style:italic; font-weight:bold;">🔒 Milik Pengundang</span>`;
            } else {
                // Tambahan href="javascript:void(0)" agar tombol wajib bereaksi saat diklik
                butangTindakan = `<a href="javascript:void(0)" onclick="window.bukaModalEdit('${data.id}')" class="action-link" style="cursor: pointer;">✏️ Edit</a>`;
                if (data.jemput_status === 'gagal_emel') {
                    butangTindakan += `<a href="javascript:void(0)" onclick="window.hantarSemulaJemputan('${data.id}')" class="action-link" style="color:#16a085; margin-left:10px; cursor:pointer;">📧 Hantar semula</a>`;
                }
                if (!data.is_root) { 
                    butangTindakan += `<a href="javascript:void(0)" onclick="padamAhli('${data.id}')" class="action-link" style="color: #e74c3c; margin-left: 10px; cursor: pointer;">🗑️ Padam</a>`;
                }
            }
            // ---------------------------------------------------------

            tr.innerHTML = `
                <td class="c-nama">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        ${gambarMini}
                        <strong style="color: #2c3e50;">${nama}</strong>
                    </div>
                </td>
                <td class="c-hub"><span style="background: #e8f8f5; color: #117a65; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold; white-space: nowrap;">${hubungan}</span></td>
                <td class="c-jan${jantina === '-' ? ' kosong' : ''}" style="color: #576574;">${jantina}</td>
                <td class="c-umur${paparanUmur === '-' ? ' kosong' : ''}" style="color: #576574; font-size: 13px;">${paparanUmur}</td>
                <td class="c-tel${telefon === '-' ? ' kosong' : ''}" style="color: #576574; font-size: 13px;">${telefon}</td>
                <td class="c-lok${lokasi === '-' ? ' kosong' : ''}" style="color: #576574; font-size: 13px;">${lokasi}</td>
                <td class="c-tind" style="white-space: nowrap;">${butangTindakan}</td>
                <td class="c-ringkas">${[jantina !== '-' ? jantina : '', data.status === 'meninggal' ? paparanUmur : (paparanUmur !== '-' ? paparanUmur.replace(/^\S+\s*<br>\s*/, '').replace(/<[^>]+>/g, '').replace(/[()]/g, '') : ''), lokasi !== '-' ? lokasi : '', telefon !== '-' ? telefon : ''].filter(Boolean).join(' · ')}</td>
            `;
            if(tbody) tbody.appendChild(tr);
        });
        
        // Panel faraid sudah dipindahkan ke myWARIS (myJurnal). Bacaan tambahan di bawah hanya dijalankan jika panel masih ada.
        const adaPanelFaraid = !!document.getElementById('pilihanMatiFaraid');
        // --- Akaun adik-beradik yang dijemput: adik-beradik sebenar ialah adik-beradik pengundang (induk) juga ---
        if (adaPanelFaraid) try {
            const akarF = window.dataAhliFaraid.find(n => n.is_root);
            if (akarF && akarF.sibling_of && akarF.link_owner && akarF.link_owner !== penggunaSemasa.uid) {
                const sO = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", akarF.link_owner)));
                const nodO = sO.docs.map(d => ({ ...d.data(), id: d.id }));
                const kunci = (t) => String(t || '').trim().toLowerCase();
                const sudah = new Set(window.dataAhliFaraid.filter(n => /^(abang|kakak|adik|adik-beradik)$/i.test(n.relationship || '')).map(n => kunci(n.name)));
                sudah.add(kunci(akarF.name));
                const tambah = (n) => {
                    const k = kunci(n.name);
                    if (!k || sudah.has(k) || n.akaun_uid === penggunaSemasa.uid) return;
                    sudah.add(k);
                    window.dataAhliFaraid.push({ name: n.name, gender: n.gender, dob: n.dob, status: n.status, relationship: 'Adik-beradik', id: 'adik_' + n.id, tiruan: true });
                };
                nodO.filter(n => n.is_root).forEach(tambah);   // pengundang (induk) ialah adik-beradik saya
                nodO.filter(n => /^(abang|kakak|adik|adik-beradik)$/i.test(n.relationship || '')).forEach(tambah);
            }
        } catch (e) { console.warn('Faraid: adik-beradik pengundang:', e.message); }

        // --- Induk: adik-beradik yang mempunyai akaun sendiri (dijemput) juga waris. Pokok induk memaparkannya melalui pautan akaun ---
        if (adaPanelFaraid) try {
            const akarI = window.dataAhliFaraid.find(n => n.is_root);
            if (akarI && !(akarI.sibling_of && akarI.link_owner && akarI.link_owner !== penggunaSemasa.uid)) {
                const peribadi = (t) => String(t || '').toLowerCase().split(/\s+(?:bin|binti|bte|b\.|bt\.)\s+/)[0].trim();
                const adaSudah = (uid, rootD, jenisRe) => window.dataAhliFaraid.some(n => (n.akaun_uid && n.akaun_uid === uid)
                    || (jenisRe.test((n.relationship || '').toLowerCase()) && peribadi(n.name) === peribadi(rootD.name) && (!n.dob || !rootD.dob || n.dob === rootD.dob)));
                const sudahUid = new Set();
                const bacaRoot = async (uid) => {
                    const r = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", uid), where("is_root", "==", true)));
                    let d = null; r.forEach(x => { d = { ...x.data(), id: x.id }; }); return d;
                };
                const REAdik = /^(abang|kakak|adik|adik-beradik)$/, REPsg = /(abang|kakak|adik)\s*pasangan$/;
                const idPasangan = new Set(window.dataAhliFaraid.filter(n => /^(isteri|suami)$/i.test(n.relationship || '')).map(n => n.id));
                const tolak = (uid, d, rel) => {
                    sudahUid.add(uid);
                    window.dataAhliFaraid.push({ name: d.name, gender: d.gender, dob: d.dob, status: d.status, relationship: rel, id: 'akaun_' + uid, tiruan: true, akaun_uid: uid });
                };
                // 1. Adik-beradik induk (cantuman)
                for (const u of (akarI.linked_adik || [])) {
                    if (sudahUid.has(u)) continue;
                    const d = await bacaRoot(u); if (!d || !d.name) continue;
                    if (adaSudah(u, d, REAdik)) { sudahUid.add(u); continue; }
                    tolak(u, d, 'Adik-beradik');
                }
                // 2. Akaun yang dijemput melalui pautan (adik-beradik induk atau adik-beradik pasangan)
                const sL = await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", penggunaSemasa.uid), where("status", "==", "aktif")));
                for (const ld of sL.docs) {
                    const l = ld.data(); const u = l.uid;
                    if (!u || u === penggunaSemasa.uid || sudahUid.has(u)) continue;
                    const sasaran = String(l.sasaran_id || '');
                    const psg = idPasangan.has(sasaran);
                    const induk = sasaran === akarI.id || sasaran === 'root_' + penggunaSemasa.uid;
                    if (!psg && !induk) continue;
                    const d = await bacaRoot(u); if (!d || !d.name) continue;
                    if (adaSudah(u, d, psg ? REPsg : REAdik)) { sudahUid.add(u); continue; }
                    tolak(u, d, psg ? 'Adik Pasangan' : 'Adik-beradik');
                }
            }
        } catch (e) { console.warn('Faraid: adik-beradik berakaun:', e.message); }

        // --- KEMAS KINI DROPDOWN & PANGGIL ENJIN FARAID ---
        const dropdownFaraid = document.getElementById('pilihanMatiFaraid');
        if(dropdownFaraid) {
            let nilaiSemasa = dropdownFaraid.value; 
            dropdownFaraid.innerHTML = htmlPilihan;
            if(htmlPilihan.includes(`value="${nilaiSemasa}"`)) dropdownFaraid.value = nilaiSemasa; 
        }
        
        if(adaPanelFaraid && window.jalankanFaraid) window.jalankanFaraid();
        
    } catch (error) { console.error("Gagal memuat turun senarai:", error); }
};

// --- 4. PADAM AHLI ---
window.padamAhli = async (idAhli) => {
    if (confirm("Anda pasti mahu memadam rekod ahli ini?")) {
        try {
            let relPadam = '', namaPadam = ''; try { const sp = await getDoc(doc(db, "mynasab_nodes", idAhli)); relPadam = sp.exists() ? sp.data().relationship : ''; namaPadam = sp.exists() ? (sp.data().name || '') : ''; } catch (e) {}
            await deleteDoc(doc(db, "mynasab_nodes", idAhli));
            tandaPokokDikemas(relPadam);
            logAktiviti('padam_ahli', `${namaPadam} (${relPadam})`);
            window.muatTurunSalasilah();
        } catch (e) {
            alert("Gagal memadam ahli: " + e.message);
        }
    }
};

// --- 5. TAMBAH AHLI BARU ---
window.tambahAhliBaru = async (nama, hubungan, jantina, dob, telefon, bandar, negeri, failGambar, rujukanId, status = 'hidup', email = '', panggilan = {}) => {
    if (!penggunaSemasa) return;

    const sPautanSaya = await getDoc(doc(db, "mynasab_links", penggunaSemasa.uid));
    if (sPautanSaya.exists() && ["Ayah","Ibu","Datuk","Nenek","Moyang","Buyut","Cakawari","Cilawagi"].includes(hubungan)) {
        alert("Ibu bapa dan leluhur diambil daripada pokok pengundang, jadi tidak perlu ditambah di sini.");
        return;
    }

    const btnSubmit = document.querySelector('#formTambahAhli button[type="submit"]');
    let teksAsalButang = "Simpan Ahli";

    if (btnSubmit) {
        teksAsalButang = btnSubmit.innerText;
        btnSubmit.disabled = true;
        btnSubmit.innerText = "Menyimpan...";
    }

    const refPengguna = doc(db, "mynasab_users", penggunaSemasa.uid);

    try {
        const snapPengguna = await getDoc(refPengguna);
        const bakiTerkini = parseInt(snapPengguna.data().credit_balance, 10) || 0;

        let kosAhli = 0;
        const hubLower = hubungan.toLowerCase();

        if (hubungan === "Anak") {
            const qAnak = query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid), where("relationship", "==", "Anak"));
            const snapAnak = await getDocs(qAnak);
            if (snapAnak.size >= 3) kosAhli = 1;
        }
        else if (hubungan === "Bapa Mertua" || hubungan === "Ibu Mertua") {
            kosAhli = 5;
        }
        // KEMAS KINI: Masukkan sekali Abang, Kakak, Adik, Ipar & Anak Saudara untuk caj 1 Kredit
        else if (
            hubLower.includes("cucu") || hubLower.includes("cicit") || 
            hubLower.includes("piut") || hubLower.includes("cece") || 
            hubLower.includes("oneng") || hubLower.includes("menantu") ||
            hubLower.includes("abang") || hubLower.includes("kakak") || 
            hubLower.includes("adik") || hubLower.includes("ipar") || 
            hubLower.includes("saudara") || hubLower.includes("sepupu") || hubLower.includes("pupuk")
        ) {
            kosAhli = 1;
        }

        if (RUJUKAN[hubungan] && !rujukanId) {
            alert("Sila pilih ibu/bapa (atau pasangan) kepada siapa. Jika senarai kosong, tambah orang tu dahulu.");
            return;
        }

      // Had 2 ibu bapa — TIDAK terpakai untuk keturunan bawah dan cabang sisi!
        const hubunganDikecualikan = [
            "Menantu", "Pasangan Cucu", 
            "Cucu", "Cicit", "Piut / Cece", "Oneng-oneng", 
            "Ipar", "Anak Saudara", "Cucu Saudara", "Abang Pasangan", "Kakak Pasangan", "Adik Pasangan",
            "Pasangan Bapa Saudara", "Pasangan Mak Saudara", "Sepupu", "Dua Pupuk"
        ];
        
        const kecualikanHad = hubunganDikecualikan.includes(hubungan);
        
        if (rujukanId && !kecualikanHad) {
            const qSama = query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid), where("ref_id", "==", rujukanId));
            const snapSama = await getDocs(qSama);
            if (snapSama.size >= 2) { 
                alert("Orang ini sudah ada 2 ibu bapa dalam salasilah."); 
                return; 
            }
        }

           
        const kosGambar = (failGambar && failGambar.size > 0) ? 1 : 0;
        const jumlahKos = kosAhli + kosGambar;

        if (jumlahKos > 0 && bakiTerkini < jumlahKos) {
            alert(`Baki kredit tidak mencukupi!\n\nSistem perlukan: ${jumlahKos} Kredit\n(Caj Ahli: ${kosAhli} + Caj Gambar: ${kosGambar})\n\nBaki semasa anda: ${bakiTerkini} Kredit.`);
            return;
        }

        let urlGambar = "";
        if (failGambar && failGambar.size > 0) {
            const storageRef = ref(storage, `profil_pictures/${penggunaSemasa.uid}_${Date.now()}_${failGambar.name}`);
            await uploadBytes(storageRef, failGambar);
            urlGambar = await getDownloadURL(storageRef);
        }

        const kotakJemput = document.getElementById('tambahJemputEmel');
        const jemputEmel = !!(kotakJemput && kotakJemput.checked && email && status !== 'meninggal');

        const rujukanBaru = await addDoc(collection(db, "mynasab_nodes"), {
            owner_uid: penggunaSemasa.uid,
            name: nama,
            panggilan_saya: String((panggilan && panggilan.saya) || '').trim(),
            panggilan_pasangan: String((panggilan && panggilan.pasangan) || '').trim(),
            relationship: hubungan,
            gender: jantina,
            ref_id: rujukanId || "",
            dob: status === 'meninggal' ? '' : dob,
            status: status,
            phone: telefon,
            email: email,
            city: bandar,
            state: negeri,
            photo_url: urlGambar,
            is_root: false,
            created_by: penggunaSemasa.uid,  // Menyimpan ID pencipta asal (Contoh: ID Awi)
            created_at: new Date()
        });
        tandaPokokDikemas(hubungan);
        logAktiviti('tambah_ahli', `${nama} (${hubungan})`);

        if (jumlahKos > 0) {
            await updateDoc(refPengguna, { credit_balance: increment(-jumlahKos) });
            document.getElementById('creditBalance').innerText = bakiTerkini - jumlahKos;
        }

        // --- JEMPUTAN E-MEL (akaun dicipta di pelayan, ahli tetapkan kata laluan sendiri) ---
        let ayatJemput = '';
        if (jemputEmel) {
            try {
                const r = (await httpsCallable(fungsi, 'jemputAhliEmel')({ nodeId: rujukanBaru.id, persetujuan: true })).data || {};
                if (r.status === 'dihantar') ayatJemput = `\n\nJemputan telah dihantar ke ${email}. Minta ${nama} semak e-mel untuk menetapkan kata laluan.`;
                else if (r.status === 'dijadualkan') ayatJemput = `\n\nJemputan akan dihantar secara automatik pada ${new Date(r.pada).toLocaleDateString('ms-MY')} apabila ${nama} genap 21 tahun.`;
                else if (r.status === 'sudah_berdaftar') ayatJemput = `\n\nE-mel ini sudah berdaftar di Famili Pintar, jadi akaun baharu tidak dicipta. Gunakan butang Jemput (pautan) untuk memautkan akaun beliau.`;
            } catch (e) { ayatJemput = `\n\nAhli disimpan, tetapi jemputan e-mel gagal: ${e.message}`; }
        }

        alert(`Berjaya! ${nama} direkodkan.${ayatJemput}`);
        document.getElementById('modalTambahAhli').classList.add('hidden');
        document.getElementById('formTambahAhli').reset();
        document.getElementById('groupRujukan').classList.add('hidden');
        window.muatTurunSalasilah();

    } catch (error) {
        alert("Gagal menambah data: " + error.message);
    } finally {
        if (btnSubmit) {
            btnSubmit.disabled = false;
            btnSubmit.innerText = teksAsalButang;
        }
    }
};

// Papar kotak persetujuan jemputan hanya apabila e-mel sah diisi dan ahli masih hidup
window.hantarSemulaJemputan = async (idNod) => {
    try {
        const r = (await httpsCallable(fungsi, 'jemputAhliEmel')({ nodeId: idNod, persetujuan: true, hantarSemula: true })).data || {};
        if (r.status === 'dihantar') { alert("E-mel jemputan berjaya dihantar semula."); }
        else { alert("E-mel masih gagal dihantar (" + (r.status || 'ralat') + "). Cuba lagi sebentar."); }
        window.muatTurunSalasilah();
    } catch (e) { console.error(e); alert("Gagal menghantar semula: " + (e.message || e)); }
};

window.segerakJemputEmel = () => {
    const kumpulan = document.getElementById('groupJemputEmel');
    if (!kumpulan) return;
    const emel = (document.getElementById('tambahEmail') || {}).value || '';
    const radio = document.querySelector('input[name="tambahStatus"]:checked');
    const boleh = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emel.trim()) && (!radio || radio.value !== 'meninggal');
    kumpulan.classList.toggle('hidden', !boleh);
    if (!boleh) { const k = document.getElementById('tambahJemputEmel'); if (k) k.checked = false; }
};
(() => {
    const e = document.getElementById('tambahEmail');
    if (e) e.addEventListener('input', window.segerakJemputEmel);
    document.querySelectorAll('input[name="tambahStatus"]').forEach(r => r.addEventListener('change', window.segerakJemputEmel));
    const f = document.getElementById('formTambahAhli');
    if (f) f.addEventListener('reset', () => setTimeout(window.segerakJemputEmel, 0));
})();

// --- 6. KEMASKINI PROFIL AHLI (EDIT) ---
window.bukaModalEdit = async (idKotak) => {
    try {
        const docSnap = await getDoc(doc(db, "mynasab_nodes", idKotak));
        if (docSnap.exists()) {
            const data = docSnap.data();

            document.getElementById('editAhliId').value = idKotak;
            { const fg = document.getElementById('editAhliGambar'); if (fg) fg.value = ''; } // jangan bawa gambar ahli sebelumnya
            document.getElementById('editAhliNama').value = data.name || "";
            { const e1 = document.getElementById('editAhliPanggilanSaya'), e2 = document.getElementById('editAhliPanggilanPasangan'); if (e1) e1.value = data.panggilan_saya || data.panggilan || ''; if (e2) e2.value = data.panggilan_pasangan || ''; }
            document.getElementById('editAhliHubungan').value = data.relationship || "";
            document.getElementById('editAhliDob').value = data.dob || "";
            document.getElementById('editAhliTelefon').value = data.phone || "";
            document.getElementById('editAhliEmail').value = data.email || "";
            document.getElementById('editAhliBandar').value = data.city || "";
            document.getElementById('editAhliNegeri').value = window.normalNegeri ? window.normalNegeri(data.state) : (data.state || "");
            document.getElementById('editAhliJantina').value = data.gender || "";

            const statusVal = data.status === 'meninggal' ? 'meninggal' : 'hidup';
            const radioStatus = document.querySelector(`input[name="editStatus"][value="${statusVal}"]`);
            if (radioStatus) radioStatus.checked = true;
            if (window.tukarStatus) window.tukarStatus('edit');

            // Logika khusus untuk Diri Sendiri (Induk) dengan safety checks
            const groupAkaun = document.getElementById('groupEditAkaun');
            if (data.is_root && groupAkaun) {
                groupAkaun.classList.remove('hidden');
                const snapPengguna = await getDoc(doc(db, "mynasab_users", penggunaSemasa.uid));
                if (snapPengguna.exists()) {
                    const inputAkaun = document.getElementById('editAkaunKeluarga');
                    if (inputAkaun) inputAkaun.value = snapPengguna.data().name || "";
                }
                if (!data.email && window.penggunaSemasa) {
                    document.getElementById('editAhliEmail').value = window.penggunaSemasa.email;
                }
            } else if (groupAkaun) {
                groupAkaun.classList.add('hidden');
            }

            window._editJemputStatus = data.jemput_status || '';
            window._editAdaRoot = !!data.is_root;
            const kotakEditJemput = document.getElementById('editJemputEmel'); if (kotakEditJemput) kotakEditJemput.checked = false;
            window.segerakJemputEmelEdit();

            document.getElementById('modalEditAhli').classList.remove('hidden');
        }
    } catch (error) {
        alert("Gagal membuka borang edit. Ralat: " + error.message);
        console.error("Ralat Modal Edit:", error);
    }
};

// Kotak jemputan e-mel semasa edit: hanya bila e-mel sah, ahli masih hidup, bukan akaun sendiri dan belum dijemput
window.segerakJemputEmelEdit = () => {
    const kumpulan = document.getElementById('groupEditJemputEmel');
    if (!kumpulan) return;
    const emel = ((document.getElementById('editAhliEmail') || {}).value || '').trim();
    const radio = document.querySelector('input[name="editStatus"]:checked');
    const sudahDijemput = ['dihantar', 'dijadualkan'].includes(window._editJemputStatus || '');
    const boleh = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emel) && (!radio || radio.value !== 'meninggal') && !window._editAdaRoot && !sudahDijemput;
    kumpulan.classList.toggle('hidden', !boleh);
    if (!boleh) { const k = document.getElementById('editJemputEmel'); if (k) k.checked = false; }
};
(() => {
    const e = document.getElementById('editAhliEmail');
    if (e) e.addEventListener('input', window.segerakJemputEmelEdit);
    document.querySelectorAll('input[name="editStatus"]').forEach(r => r.addEventListener('change', window.segerakJemputEmelEdit));
})();

const formEdit = document.getElementById('formEditAhli');
if (formEdit) {
    formEdit.addEventListener('submit', async (e) => {
        e.preventDefault();
        const idKotak = document.getElementById('editAhliId').value;
        const groupAkaun = document.getElementById('groupEditAkaun');
        const failGambarEdit = document.getElementById('editAhliGambar').files[0];
        const radioTerpilih = document.querySelector('input[name="editStatus"]:checked');

        { const r = window.semakDobWajib(document.getElementById('editAhliDob').value, radioTerpilih && radioTerpilih.value === 'meninggal'); if (r) { alert(r); return; } }
        { const r = window.semakLokasiWajib(document.getElementById('editAhliBandar').value, document.getElementById('editAhliNegeri').value, radioTerpilih && radioTerpilih.value === 'meninggal'); if (r) { alert(r); return; } }

        try {
            let dataUpdate = {
                name: document.getElementById('editAhliNama').value,
                panggilan_saya: (document.getElementById('editAhliPanggilanSaya') ? document.getElementById('editAhliPanggilanSaya').value : '').trim(),
                panggilan_pasangan: (document.getElementById('editAhliPanggilanPasangan') ? document.getElementById('editAhliPanggilanPasangan').value : '').trim(),
                panggilan: '',
                dob: document.getElementById('editAhliDob').value,
                phone: document.getElementById('editAhliTelefon').value,
                email: document.getElementById('editAhliEmail').value,
                city: document.getElementById('editAhliBandar').value.trim(),
                state: document.getElementById('editAhliNegeri').value,
                gender: document.getElementById('editAhliJantina').value,
                status: radioTerpilih ? radioTerpilih.value : 'hidup',
                updated_at: new Date()
            };

            if (failGambarEdit) {
                const refPengguna = doc(db, "mynasab_users", penggunaSemasa.uid);
                const snapPengguna = await getDoc(refPengguna);
                const bakiTerkini = snapPengguna.data().credit_balance;

                if (bakiTerkini < 1) {
                    alert("Anda tiada kredit yang cukup (1 Kredit diperlukan) untuk menukar gambar.");
                    return;
                }

                alert("Sedang memuat naik gambar baru. Sila tunggu...");
                await updateDoc(refPengguna, { credit_balance: increment(-1) });
                document.getElementById('creditBalance').innerText = bakiTerkini - 1;

                const storageRef = ref(storage, `profil_pictures/${penggunaSemasa.uid}_${Date.now()}_${failGambarEdit.name}`);
                await uploadBytes(storageRef, failGambarEdit);
                dataUpdate.photo_url = await getDownloadURL(storageRef);
            }

            if (!groupAkaun.classList.contains('hidden')) {
                const namaAkaunBaru = document.getElementById('editAkaunKeluarga').value;
                await updateDoc(doc(db, "mynasab_users", penggunaSemasa.uid), { name: namaAkaunBaru });
                document.getElementById('treeNameDisplay').innerText = namaAkaunBaru;
            }

            await updateDoc(doc(db, "mynasab_nodes", idKotak), dataUpdate);
            { let relEdit = dataUpdate.relationship || ''; if (!relEdit) { try { const se = await getDoc(doc(db, "mynasab_nodes", idKotak)); relEdit = se.exists() ? se.data().relationship : ''; } catch (e) {} } tandaPokokDikemas(relEdit); logAktiviti('edit_ahli', `${dataUpdate.name || ''} (${relEdit})`); }
            { const fg = document.getElementById('editAhliGambar'); if (fg) fg.value = ''; }

            // --- JEMPUTAN E-MEL semasa edit (e-mel baharu ditambah kemudian) ---
            let ayatJemput = '';
            const kotakEditJemput = document.getElementById('editJemputEmel');
            if (kotakEditJemput && kotakEditJemput.checked && dataUpdate.email && dataUpdate.status !== 'meninggal') {
                try {
                    const r = (await httpsCallable(fungsi, 'jemputAhliEmel')({ nodeId: idKotak, persetujuan: true })).data || {};
                    if (r.status === 'dihantar') ayatJemput = `\n\nJemputan telah dihantar ke ${dataUpdate.email}. Minta ${dataUpdate.name} semak e-mel untuk menetapkan kata laluan.`;
                    else if (r.status === 'dijadualkan') ayatJemput = `\n\nJemputan akan dihantar secara automatik pada ${new Date(r.pada).toLocaleDateString('ms-MY')} apabila ${dataUpdate.name} genap 21 tahun.`;
                    else if (r.status === 'sudah_berdaftar') ayatJemput = `\n\nE-mel ini sudah berdaftar di Famili Pintar, jadi akaun baharu tidak dicipta. Gunakan butang Jemput (pautan) untuk memautkan akaun beliau.`;
                } catch (e) { ayatJemput = `\n\nProfil disimpan, tetapi jemputan e-mel gagal: ${e.message}`; }
                kotakEditJemput.checked = false;
            }

            alert("Profil berjaya dikemas kini!" + ayatJemput);
            document.getElementById('modalEditAhli').classList.add('hidden');
            window.muatTurunSalasilah();

        } catch (error) {
            alert("Gagal mengemas kini profil: " + error.message);
        }
    });
}

// --- 7. PREVIEW "KELUARGA SAYA" (HANYA SUSUR GALUR MENEGAK) ---
// Jarakkan kotak yang bertindih: cari kad sebaris yang rapat/bertindih, tambah ruang antara dua tiang pasangan terdekat yang memisahkan mereka
window.jarakkanKotak = (akar) => {
    if (!akar) return;
    for (let ulang = 0; ulang < 15; ulang++) {
        const kad = [...akar.querySelectorAll('.mh-card')].filter(k => k.offsetWidth > 0);
        if (kad.length < 2) return;
        const skala = kad[0].getBoundingClientRect().width / kad[0].offsetWidth || 1;
        const r = kad.map(k => ({ k, r: k.getBoundingClientRect() }));
        let ubah = false;
        outer: for (let i = 0; i < r.length; i++) {
            for (let j = 0; j < r.length; j++) {
                if (i === j) continue;
                const A = r[i], B = r[j];
                if (Math.abs(A.r.top - B.r.top) > 8 * skala) continue;      // sebaris sahaja
                if (A.r.left >= B.r.left) continue;                          // A di kiri B
                const jurang = (B.r.left - A.r.right) / skala;
                if (jurang >= 12) continue;                                  // cukup jarak
                const perlu = Math.ceil(12 - jurang);
                // cari nenek moyang sepunya terendah; tolak dua cabang (yang memuatkan A dan B) berjauhan
                let lca = A.k.parentElement;
                while (lca && !lca.contains(B.k)) lca = lca.parentElement;
                if (!lca || lca === akar.parentElement) continue;
                let pL = A.k, pR = B.k;
                while (pL.parentElement && pL.parentElement !== lca) pL = pL.parentElement;
                while (pR.parentElement && pR.parentElement !== lca) pR = pR.parentElement;
                if (!pL || !pR || pL === pR || pL.parentElement !== lca || pR.parentElement !== lca) continue;
                const tambah = Math.ceil(perlu / 2) + 4;
                pL.style.paddingRight = ((parseFloat(getComputedStyle(pL).paddingRight) || 0) + tambah) + 'px';
                pR.style.paddingLeft = ((parseFloat(getComputedStyle(pR).paddingLeft) || 0) + tambah) + 'px';
                ubah = true; break outer;
            }
        }
        if (!ubah) return;
    }
};

window.bukaPreview = async () => {
    if (!penggunaSemasa) return;

    window.__sebagai = null;
    const pp = document.getElementById('pilihanPaparan'); if (pp) { [...pp.options].forEach(o => { o.hidden = false; o.disabled = false; }); pp.value = 'saya'; }
    { const bs = document.getElementById('bahagianWarisBerpaut'); if (bs) bs.style.display = 'none'; }

    document.getElementById('modalPreview').classList.remove('hidden');
    document.getElementById('ruangAutoLayout').innerHTML = '<p>Sedang melukis pokok keturunan...</p>';
    document.getElementById('namaAkaunCetak').innerText = document.getElementById('treeNameDisplay').innerText;

    try {
        const q = query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid));
        const querySnapshot = await getDocs(q);

        let diriSendiri = null;
        let pasangan = [];
        let ibuBapa = [], datukNenek = [], moyang = [], buyut = [], cakawari = [], cilawagi = [];
        let mertua = [];
        const atasMertua = { datukMertua: [], moyangMertua: [], buyutMertua: [], cakawariMertua: [], cilawagiMertua: [] };
        let anakAnak = [], cucu = [], cicit = [], piut = [], oneng = [];
        let menantuKeturunan = [];

        const semuaId = new Set(querySnapshot.docs.map(s => s.id));

        querySnapshot.forEach((docSnap) => {
            const d = { ...docSnap.data(), id: docSnap.id };
            const hub = (d.relationship || '').toLowerCase();
            
            if (d.is_root) diriSendiri = d;
            else if (hub.includes("suami") || hub.includes("isteri")) pasangan.push(d);
            else if (hub === "ayah" || hub === "ibu") ibuBapa.push(d);
            else if (kunciMertua(hub)) atasMertua[kunciMertua(hub)].push(d);
            else if (hub.includes("mertua")) mertua.push(d);
            else if (hub.includes("datuk") || hub.includes("nenek")) datukNenek.push(d);
            else if (hub.includes("moyang")) moyang.push(d);
            else if (hub.includes("buyut")) buyut.push(d);
            else if (hub.includes("cakawari")) cakawari.push(d);
            else if (hub.includes("cilawagi")) cilawagi.push(d);
            else if (hub === "anak") anakAnak.push(d);
            else if (hub === "cucu") cucu.push(d);
            else if (hub === "cicit") cicit.push(d);
            else if (hub.includes("piut") || hub.includes("cece")) piut.push(d);
            else if (hub.includes("oneng")) oneng.push(d);
            else if (hub.includes("menantu") || hub.includes("pasangan cucu")) menantuKeturunan.push(d);
            // Adik-beradik/Ipar/Anak Saudara DIABAIKAN sepenuhnya dalam paparan ini
        });

        // Salaman (cantuman) dengan adik-beradik berakaun lain: jika akaun ini tiada ibu bapa sendiri, pinjam (paparan sahaja) leluhur adik-beradik itu
        if (diriSendiri && ibuBapa.length === 0) {
            for (const u of (diriSendiri.linked_adik || [])) {
                try {
                    const sLuar = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", u)));
                    const L = { ibuBapa: [], datukNenek: [], moyang: [], buyut: [], cakawari: [], cilawagi: [] };
                    sLuar.forEach(ds => {
                        const d = { ...ds.data(), id: ds.id };
                        const h = (d.relationship || '').toLowerCase();
                        if (d.is_root) return;
                        semuaId.add(d.id);
                        if (h === 'ayah' || h === 'ibu') L.ibuBapa.push(Object.assign({}, d, { ref_id: '' }));
                        else if (h.includes('mertua')) return;
                        else if (h.includes('datuk') || h.includes('nenek')) L.datukNenek.push(d);
                        else if (h.includes('moyang')) L.moyang.push(d);
                        else if (h.includes('buyut')) L.buyut.push(d);
                        else if (h.includes('cakawari')) L.cakawari.push(d);
                        else if (h.includes('cilawagi')) L.cilawagi.push(d);
                    });
                    if (L.ibuBapa.length > 0) {
                        ibuBapa = L.ibuBapa; datukNenek = L.datukNenek; moyang = L.moyang; buyut = L.buyut; cakawari = L.cakawari; cilawagi = L.cilawagi;
                        break;
                    }
                } catch (e) { console.warn('Tak dapat baca leluhur adik-beradik cantuman:', e.message); }
            }
        }

        const binaKotak = (ahli, kategory) => {
            let tema = 'theme-neutral';
            const hub = (ahli.relationship || '').toLowerCase();

            if (ahli.gender === 'L') tema = 'theme-lelaki';
            else if (ahli.gender === 'P') tema = 'theme-perempuan';
            else if (hub.match(/ayah|suami|bapa|datuk|moyang|buyut|cakawari|cilawagi/)) tema = 'theme-lelaki';
            else if (hub.match(/ibu|isteri|nenek/)) tema = 'theme-perempuan';

            let paparanAvatar = `<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`;
            if (ahli.photo_url && ahli.photo_url !== "") {
                paparanAvatar = `<img src="${esc(ahli.photo_url)}" style="width: 100%; height: 100%; object-fit: cover;">`;
            }

            return `
                <div class="mh-card ${tema}${panggilanBelah(ahli, belahAsalNod(ahli)) ? ' ada-panggilan' : ''}">
                    <div class="badge-mini">${esc(ahli.relationship)}</div>
                    <div class="mh-avatar">${paparanAvatar}</div>
                    <div class="mh-details">
                        <p class="mh-name" title="${esc(ahli.name)}">${esc(ahli.name)}</p>
                        ${panggilanBelah(ahli, belahAsalNod(ahli)) ? `<p class="mh-panggilan" title="${esc(panggilanBelah(ahli, belahAsalNod(ahli)))}">${esc(panggilanBelah(ahli, belahAsalNod(ahli)))}</p>` : ''}
                        <p class="mh-info" style="font-size: 10px;">${infoLahir(ahli)}</p>
                    </div>
                </div>
            `;
        };

        const cariIbuBapa = (ahli, levels, utama) => {
            const idx = levels.findIndex(arr => arr.length > 0);
            if (idx === -1) return { senarai: [], sisa: [] };
            const senarai = levels[idx].filter(x =>
                (x.ref_id && semuaId.has(x.ref_id)) ? x.ref_id === ahli.id : utama
            );
            return { senarai, sisa: levels.slice(idx + 1) };
        };

        const lelaki = x => x.gender
            ? x.gender === 'L'
            : /ayah|bapa|datuk|suami|moyang|buyut|cakawari|cilawagi/.test((x.relationship || '').toLowerCase());

        const binaTiangAtasan = (ahli, levels = [], kategoryAhli = 'neutral', utama = true) => {
            let str = `<div class="pillar">`;
            const { senarai, sisa } = cariIbuBapa(ahli, levels, utama);

            if (senarai.length > 0) {
                const bapa = senarai.find(lelaki) || senarai[0];
                const ibu = senarai.find(x => x !== bapa);

                let kelas = "couple-wrapper ancestor-couple has-children";
                if (ibu) kelas += " has-spouse";
                const bapaAda = cariIbuBapa(bapa, sisa, true).senarai.length > 0;
                const ibuAda = ibu && cariIbuBapa(ibu, sisa, false).senarai.length > 0;
                if (bapaAda && ibuAda) kelas += " anc-both";

                str += `<div class="${kelas}">`;
                str += binaTiangAtasan(bapa, sisa, 'ibubapa', true);
                if (ibu) str += binaTiangAtasan(ibu, sisa, 'ibubapa', false);
                str += `</div>`;
            }

            str += binaKotak(ahli, kategoryAhli);
            str += `</div>`;
            return str;
        };

        const renderKeturunan = (dataSemasa, bakiLevel) => {
            if (Array.isArray(dataSemasa[0])) {
                let firstLevelIndex = dataSemasa.findIndex(arr => arr.length > 0);
                if (firstLevelIndex === -1) return '';
                bakiLevel = dataSemasa.slice(firstLevelIndex + 1);
                dataSemasa = dataSemasa[firstLevelIndex];
            }

            if (!dataSemasa || dataSemasa.length === 0) return '';
            
            dataSemasa.sort((a, b) => {
                if (!a.dob) return 1;
                if (!b.dob) return -1;
                return new Date(a.dob) - new Date(b.dob);
            });
            
            let str = `<ul>`;
            
            dataSemasa.forEach((node, index) => {
                let pasanganNodeIni = menantuKeturunan.filter(m => m.ref_id === node.id);
                let anakKepadaNode = [];
                let bakiGenerasiSeterusnya = [];
                
                if (bakiLevel && bakiLevel.length > 0) {
                    let nextLevelAll = bakiLevel[0];
                    anakKepadaNode = nextLevelAll.filter(child => child.ref_id === node.id);
                    if (index === 0) {
                        let dataYatim = nextLevelAll.filter(child => !child.ref_id || child.ref_id === "");
                        anakKepadaNode = anakKepadaNode.concat(dataYatim);
                    }
                    bakiGenerasiSeterusnya = bakiLevel.slice(1);
                }

                let adaKeturunanBawah = anakKepadaNode.length > 0;
                let classW = "couple-wrapper" + (adaKeturunanBawah ? " has-children" : "");
                if (pasanganNodeIni.length > 0) classW += " has-spouse";
                
                let gabung = [node, ...pasanganNodeIni].sort((a,b) => (a.gender === 'L' ? -1 : 1));
                
                let htmlKumpulan = '';
                gabung.forEach(p => htmlKumpulan += `<div class="pillar">${binaKotak(p, 'anak')}</div>`);
                
                str += `<li><div class="${classW}">${htmlKumpulan}</div>`;
                if (adaKeturunanBawah) {
                    str += renderKeturunan(anakKepadaNode, bakiGenerasiSeterusnya);
                }
                str += `</li>`;
            });
            
            return str + `</ul>`;
        };
        
        let htmlLayout = '<div class="tree"><ul>';
        const senaraiKeturunan = [anakAnak, cucu, cicit, piut, oneng];
        const adaKeturunan = senaraiKeturunan.some(arr => arr.length > 0);
        const adaPasangan = pasangan.length > 0;

        let classWrapper = "couple-wrapper main-couple";
        if (adaPasangan) classWrapper += " has-spouse";
        if (adaKeturunan) classWrapper += " has-children";

        let htmlMain = `<div class="${classWrapper}">`;
        const mainArray = [];
        if (diriSendiri) mainArray.push(diriSendiri);
        pasangan.forEach(p => mainArray.push(p));

        mainArray.sort((a, b) => {
            const aLelaki = a.gender === 'L' || (a.relationship || '').toLowerCase().match(/suami|ayah|bapa/);
            const bLelaki = b.gender === 'L' || (b.relationship || '').toLowerCase().match(/suami|ayah|bapa/);
            if (aLelaki && !bLelaki) return -1;
            if (!aLelaki && bLelaki) return 1;
            return 0;
        });

        mainArray.forEach((p) => {
            if (p.is_root) {
                htmlMain += binaTiangAtasan(p, [ibuBapa, datukNenek, moyang, buyut, cakawari, cilawagi], 'diri');
            } else {
                htmlMain += binaTiangAtasan(p, [mertua, ...KUNCI_ATAS_MERTUA.map(k => atasMertua[k])], 'pasangan', p === pasangan[0]);
            }
        });

        htmlMain += `</div>`;
        if (adaKeturunan) htmlMain += renderKeturunan(senaraiKeturunan);
        
        htmlLayout += `<li>${htmlMain}</li></ul></div>`;
        document.getElementById('ruangAutoLayout').innerHTML = htmlLayout;
        window.jarakkanKotak(document.getElementById('ruangAutoLayout'));
        window.autoMuat();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { setTimeout(() => { const r = document.getElementById('ruangAutoLayout'); if (r && r.querySelector('.mh-card')) { window.jarakkanKotak(r); window.autoMuat(); } }, 400); });

    } catch (error) {
        document.getElementById('ruangAutoLayout').innerHTML = `<p style="color:red;">Gagal menjana visual: ${esc(error.message)}</p>`;
    }
};

// --- 8. SAIZ KERTAS & CETAK ---
const SAIZ_KERTAS = { A4: { w: 297, h: 210 }, A3: { w: 420, h: 297 } };
const MM = 3.78;

window.tukarSaizKertas = () => {
    const saiz = document.getElementById('pilihanSaizKertas').value;
    let st = document.getElementById('stylePage');
    if (!st) {
        st = document.createElement('style');
        st.id = 'stylePage';
        document.head.appendChild(st);
    }
    // Footer dipaku di bawah kertas: kertas cetak setinggi halaman (tolak margin 10mm atas/bawah + 3mm ruang selamat elak tumpah ke halaman 2)
    const tinggiMm = (SAIZ_KERTAS[saiz] || SAIZ_KERTAS.A4).h - 23;
    st.textContent = `@page { size: ${saiz} landscape; margin: 10mm; }
@media print {
  #modalPreview .modal-preview-box, #modalPreview .kertas-cetakan { max-height: none !important; height: auto !important; overflow: visible !important; padding: 0 !important; margin: 0 !important; }
  #kertasCetak { display: flex !important; flex-direction: column; min-height: ${tinggiMm}mm; box-sizing: border-box; }
  #modalPreview { background: #fff !important; }
  #ruangAutoLayout { flex: 1 1 auto; justify-content: center; }
  #kakiCetak { margin-top: auto !important; break-inside: avoid; }
}`;
};

window.cetakSalasilah = () => {
    window.tukarSaizKertas();

    const saiz = document.getElementById('pilihanSaizKertas').value;
    const ruang = document.getElementById('ruangAutoLayout');
    const pokok = ruang.querySelector('.tree');
    const tajuk = document.getElementById('tajukKeluargaCetak');

    ruang.style.zoom = 1;
    if (pokok) {
        const lebarMuat = (SAIZ_KERTAS[saiz].w - 20) * MM;
        const tinggiMuat = (SAIZ_KERTAS[saiz].h - 20) * MM - tajuk.offsetHeight - (document.getElementById('kakiCetak')?.offsetHeight || 0) - 40;
        // Ukur kotak sebenar kandungan (semua kad + tajuk belah), bukan scrollWidth .tree pertama yang termasuk ruang kosong.
        // Ini supaya pokok memenuhi lebar/tinggi kertas, termasuk paparan Keluarga Besar yang ada lebih daripada satu pokok.
        const ukur = () => {
            let L = Infinity, R = -Infinity, T = Infinity, B = -Infinity;
            ruang.querySelectorAll('.mh-card, .nasab-tajuk, .tajuk-belah, h3, h4').forEach(el => {
                const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
                L = Math.min(L, r.left); R = Math.max(R, r.right); T = Math.min(T, r.top); B = Math.max(B, r.bottom);
            });
            return isFinite(L) ? { w: R - L, h: B - T } : { w: pokok.scrollWidth, h: pokok.scrollHeight };
        };
        let skala = 1;
        for (let i = 0; i < 3; i++) {
            const k = ukur();                                   // ukuran pada zoom semasa
            const lebar1 = k.w / skala, tinggi1 = k.h / skala;  // ukuran pada zoom 1
            const baru = Math.min(lebarMuat / lebar1, tinggiMuat / tinggi1, 3) * 0.97;
            if (Math.abs(baru - skala) < 0.005) break;
            skala = baru; ruang.style.zoom = skala;
        }
    }

    window.addEventListener('afterprint', () => { ruang.style.zoom = zoomSemasa; }, { once: true });
    setTimeout(() => window.print(), 100);
};

// --- 9. DROPDOWN "RUJUKAN IKATAN KELUARGA" ---
const RUJUKAN = {
    "Datuk": ["Ayah","Ibu"], "Nenek": ["Ayah","Ibu"],
    "Moyang": ["Datuk","Nenek"], "Buyut": ["Moyang"],
    "Cakawari": ["Buyut"], "Cilawagi": ["Cakawari"],
    "Bapa Mertua": ["Isteri","Suami"], "Ibu Mertua": ["Isteri","Suami"],
    "Datuk Mertua": ["Bapa Mertua","Ibu Mertua"], "Nenek Mertua": ["Bapa Mertua","Ibu Mertua"],
    "Moyang Mertua": ["Datuk Mertua","Nenek Mertua"], "Buyut Mertua": ["Moyang Mertua"],
    "Cakawari Mertua": ["Buyut Mertua"], "Cilawagi Mertua": ["Cakawari Mertua"],
    "Menantu": ["Anak"], "Pasangan Cucu": ["Cucu"],
    "Cucu": ["Anak"], 
    "Cicit": ["Cucu"], 
    "Piut / Cece": ["Cicit"], 
    "Oneng-oneng": ["Piut / Cece"],
    // 🔥 TAMBAHAN BARU UNTUK CABANG ADIK-BERADIK (MANUAL)
    "Ipar": ["Abang", "Kakak", "Adik", "Adik-beradik", "Abang Pasangan", "Kakak Pasangan", "Adik Pasangan"],
    "Anak Saudara": ["Abang", "Kakak", "Adik", "Adik-beradik", "Abang Pasangan", "Kakak Pasangan", "Adik Pasangan"],
    // Adik-beradik PASANGAN (direkod manual tanpa akaun; ikat pada pasangan yang berkenaan)
    "Abang Pasangan": ["Isteri", "Suami"], "Kakak Pasangan": ["Isteri", "Suami"], "Adik Pasangan": ["Isteri", "Suami"],
    "Cucu Saudara": ["Anak Saudara"],
    // --- TAMBAH INI TUK FASA 1 ---
    "Sepupu": [
        "Bapa Saudara (Belah Ayah)", "Mak Saudara (Belah Ayah)", 
        "Bapa Saudara (Belah Ibu)", "Mak Saudara (Belah Ibu)"
    ],
    "Pasangan Bapa Saudara": ["Bapa Saudara (Belah Ayah)", "Bapa Saudara (Belah Ibu)"],
    "Pasangan Mak Saudara": ["Mak Saudara (Belah Ayah)", "Mak Saudara (Belah Ibu)"],
    "Dua Pupuk": ["Sepupu"]
};

window.siapkanRujukan = async (hubungan) => {
    const kumpulan = document.getElementById('groupRujukan');
    const sel = document.getElementById('tambahRujukan');
    const labelRujukan = kumpulan.querySelector('label');
    const sasaran = RUJUKAN[hubungan];

    // Jika tambah Abang/Kakak/Adik, borang rujukan disembunyikan (mereka berbaris automatik dgn Diri Sendiri)
    if (!sasaran || !penggunaSemasa) { kumpulan.classList.add('hidden'); sel.innerHTML = ''; return; }

    // Ubah label soalan mengikut jenis hubungan supaya lebih tepat
    if (["Menantu", "Pasangan Cucu", "Ipar", "Pasangan Bapa Saudara", "Pasangan Mak Saudara"].includes(hubungan)) {
        labelRujukan.innerText = `Suami/Isteri kepada siapa?`;
    } else if (["Abang Pasangan", "Kakak Pasangan", "Adik Pasangan"].includes(hubungan)) {
        labelRujukan.innerText = `Adik-beradik kepada pasangan yang mana?`;
    } else if (["Cucu", "Cicit", "Piut / Cece", "Oneng-oneng", "Anak Saudara", "Cucu Saudara", "Sepupu", "Dua Pupuk"].includes(hubungan)) {
        // Sepupu & Dua Pupuk ditambah di sini ^
        labelRujukan.innerText = `Anak kepada siapa?`;
    } else {
        labelRujukan.innerText = `Ibu/bapa kepada siapa?`;
    }

    const snap = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid)));
    const pilihan = snap.docs.filter(s => sasaran.includes(s.data().relationship));
    
    let labelPilihan = sasaran.length > 2 ? "Adik-beradik / Ahli" : sasaran.join('/');

    sel.innerHTML = pilihan.length
        ? `<option value="">-- Sila Pilih --</option>` + pilihan.map(s => `<option value="${s.id}">${s.data().name} (${s.data().relationship})</option>`).join('')
        : `<option value="">-- Tambah ${labelPilihan} dahulu --</option>`;
        
    kumpulan.classList.remove('hidden');
};

// Serasi dengan pengendali lama dalam index.html (jika masih digunakan)
window.muatSenaraiRujukan = async (hubungan) => {
    if (!penggunaSemasa) return [];
    const snap = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid)));
    return snap.docs
        .filter(s => s.data().relationship === hubungan)
        .map(s => ({ id: s.id, name: s.data().name }));
};

// --- 10. JEMPUT ADIK-BERADIK ---
window.bukaJemput = async () => {
    const snap = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid)));
    const calon = snap.docs.filter(s => s.data().is_root || /suami|isteri/i.test(s.data().relationship));
    const adik = snap.docs.filter(s => /^(abang|kakak|adik|adik-beradik)$/i.test((s.data().relationship || '').trim()));
    document.getElementById('jemputSasaran').innerHTML =
        calon.map(s => `<option value="${esc(s.id)}">Adik-beradik ${esc(s.data().name)}</option>`).join('') +
        (adik.length ? '<optgroup label="Anak saudara (pokok siap isi)">' +
            adik.map(s => `<option value="${esc(s.id)}" data-jenis="anak_saudara" data-nama="${esc((s.data().relationship || '') + ' ' + s.data().name)}">Anak kepada ${esc(s.data().relationship)} ${esc(s.data().name)}</option>`).join('') + '</optgroup>' : '');
    document.getElementById('hasilPautan').classList.add('hidden');
    window.muatMenunggu();
    window.tukarSasaranJemput();
    document.getElementById('modalJemput').classList.remove('hidden');
};

// Pilihan "anak saudara": papar senarai anak saudara sedia ada (di bawah ibu/bapa itu) atau borang anak baharu
window.tukarSasaranJemput = async () => {
    const sel = document.getElementById('jemputSasaran');
    const blok = document.getElementById('blokAnakSaudara');
    if (!sel || !blok) return;
    const opt = sel.options[sel.selectedIndex];
    if (!opt || opt.dataset.jenis !== 'anak_saudara') { blok.classList.add('hidden'); return; }
    blok.classList.remove('hidden');
    const snap = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid)));
    const sedia = snap.docs.filter(s => /^anak saudara$/i.test((s.data().relationship || '').trim()) && s.data().ref_id === sel.value);
    document.getElementById('jemputAnakSedia').innerHTML = '<option value="">+ Anak saudara baharu (dia isi nama sendiri)</option>' +
        sedia.map(s => `<option value="${esc(s.id)}" data-nama="${esc(s.data().name)}">${esc(s.data().name)}</option>`).join('');
    window.segerakAnakBaru();
};
window.segerakAnakBaru = () => {
    const baru = document.getElementById('jemputAnakBaru');
    if (baru) baru.classList.toggle('hidden', !!document.getElementById('jemputAnakSedia').value);
};

window.janaPautan = async () => {
    const sel = document.getElementById('jemputSasaran');
    if (!sel.value) return;
    const anak = sel.options[sel.selectedIndex].dataset.jenis === 'anak_saudara';
    let anakNod = '', namaAnak = '';
    if (anak) {
        const sedia = document.getElementById('jemputAnakSedia');
        if (sedia.value) {
            anakNod = sedia.value;
            namaAnak = sedia.options[sedia.selectedIndex].dataset.nama || '';
        }
        // Anak saudara baharu: tiada nod dicipta di sini. Nama diisi sendiri oleh anak saudara semasa daftar,
        // dan nod hanya muncul dalam pokok ini selepas dia berdaftar.
    }
    const kod = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    await setDoc(doc(db, "mynasab_invites", kod), {
        owner_uid: penggunaSemasa.uid,
        sasaran_id: sel.value,
        ...(anak ? { anak_nod: anakNod, nama_anak: namaAnak } : {}),
        jenis: anak ? 'anak_saudara' : 'adik_beradik',
        nama_sasaran: sel.options[sel.selectedIndex].dataset.nama || sel.options[sel.selectedIndex].text.replace('Adik-beradik ', ''),
        nama_pengundang: document.getElementById('treeNameDisplay').innerText,
        created_at: new Date()
    });
    logAktiviti('jana_pautan', `${anak ? 'Anak saudara' : 'Adik-beradik'} untuk ${sel.options[sel.selectedIndex].dataset.nama || sel.options[sel.selectedIndex].text}${namaAnak ? ' (' + namaAnak + ')' : ''}`);
    document.getElementById('inputPautan').value = `${location.origin}${location.pathname}?jemput=${kod}${dariWecare() && !anak ? '&ke=wecare' : ''}`;
    document.getElementById('hasilPautan').classList.remove('hidden');
};

// Kongsi pautan jemputan terus ke WhatsApp dengan mesej siap ditulis
window.kongsiWA = () => {
    const pautan = document.getElementById('inputPautan').value;
    if (!pautan) return;
    const sel = document.getElementById('jemputSasaran');
    const anak = sel && sel.selectedIndex >= 0 && sel.options[sel.selectedIndex].dataset.jenis === 'anak_saudara';
    const teks = (!anak && dariWecare())
        ? `Assalamualaikum abang/kakak/adik ku. Jom guna weCare dalam Famili Pintar untuk sama-sama jaga mak ayah. Semua adik-beradik nampak jadual ubat, temu janji dan giliran jaga yang sama.\n\nMasuk guna pautan ni (percuma, dapat 20 kredit):\n${pautan}`
        : anak
        ? `Assalamualaikum. Pak cik/mak cik dah sediakan salasilah keluarga kita di Famili Pintar. Atuk, nenek dan keluarga dah siap ada. Daftar guna pautan ni, terus nampak pokok keluarga:\n${pautan}`
        : [
            'Assalamualaikum abang/kakak/adik ku. Ada satu web apps nama Famili Pintar yang bermanfaat untuk seisi keluarga dan ingin menjemput adik beradik bersama-sama guna myNasab untuk susun salasilah keluarga kita. Dalam Famili Pintar ada apps yang bersambung daripada myNasab yang keluarga masing-masing boleh guna.',
            '',
            'Masuk guna pautan ni (percuma, dapat 20 kredit):',
            pautan
        ].join('\n');
    window.open('https://wa.me/?text=' + encodeURIComponent(teks), '_blank');
};

window.salinPautan = () => {
    navigator.clipboard.writeText(document.getElementById('inputPautan').value);
    alert("Pautan disalin!");
};

window.muatMenunggu = async () => {
    if (!penggunaSemasa) return;
    const elModal = document.getElementById('senaraiMenunggu');
    const elKad = document.getElementById('senaraiMenungguKad');
    const kad = document.getElementById('kadMenunggu');
    const lencana = document.getElementById('lencanaMenunggu');
    try {
        const s = await getDocs(query(collection(db, "mynasab_links"),
            where("owner_uid", "==", penggunaSemasa.uid), where("status", "==", "menunggu")));

        const baris = s.docs.map(d => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid #eee;">
                <strong style="font-size:14px;">${esc(d.data().nama)}</strong>
                <span style="white-space:nowrap;">
                    <button type="button" onclick="window.luluskanPautan('${esc(d.id)}')" style="background:#27ae60; color:#fff; border:none; border-radius:5px; padding:5px 12px; cursor:pointer;">Terima</button>
                    <button type="button" onclick="window.tolakPautan('${esc(d.id)}')" style="background:#e74c3c; color:#fff; border:none; border-radius:5px; padding:5px 12px; cursor:pointer;">Tolak</button>
                </span>
            </div>`).join('');

        if (elKad) elKad.innerHTML = baris;
        if (elModal) elModal.innerHTML = s.empty ? '' :
            '<p style="font-weight:bold; color:#d35400; margin:0 0 6px;">Menunggu kelulusan:</p>' + baris;
        if (kad) kad.classList.toggle('hidden', s.empty);
        if (lencana) { lencana.textContent = s.size; lencana.classList.toggle('hidden', s.empty); }
    } catch (e) { console.warn("Gagal muat senarai menunggu:", e.message); }
};

// Bila akaun anak saudara (cth. Eyo) meluluskan adik-beradiknya (cth. Era), tambah adik itu ke pokok Induk
// sebagai "Anak Saudara" di bawah ibu/bapa yang sama, secara automatik dan tanpa caj. Pasangan tidak ditambah.
async function tambahAdikKePokokInduk(uidAdik) {
    try {
        const lk = await getDoc(doc(db, "mynasab_links", uidAdik));
        if (!lk.exists()) return;
        const sas = await getDoc(doc(db, "mynasab_nodes", lk.data().sasaran_id));
        const relS = sas.exists() ? (sas.data().relationship || '').toLowerCase() : '';
        if (relS.includes('suami') || relS.includes('isteri')) return;

        // Cari akaun anak saudara teratas (ikut rantaian jemputan, maksimum 5 peringkat)
        let pemilik = lk.data().owner_uid, dari = null;
        for (let i = 0; i < 5 && pemilik; i++) {
            const r = await getDoc(doc(db, "mynasab_nodes", "root_" + pemilik));
            if (!r.exists()) return;
            const rd = r.data();
            if (rd.anak_saudara_dari) { dari = await lengkapkanDari(pemilik, rd.anak_saudara_dari); break; }
            pemilik = (rd.sibling_of && rd.link_owner) ? rd.link_owner : null;
        }
        if (!dari || !dari.uid || !dari.nod) return;

        const rAdik = await getDoc(doc(db, "mynasab_nodes", "root_" + uidAdik));
        if (!rAdik.exists()) return;
        const a = rAdik.data();
        const nama = (a.name || '').trim().toLowerCase();
        const sedia = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", dari.uid), where("ref_id", "==", dari.nod)));
        const cocok = sedia.docs.find(d => d.data().akaun_uid === uidAdik || (d.data().name || '').trim().toLowerCase() === nama);
        if (cocok) {
            // Nod tiruan sedia ada (ditambah pengundang sebelum dia daftar): kaitkan akaun & kongsi maklumat yang masih kosong
            await kongsiMaklumatBaharu(cocok.id, uidAdik, { gender: a.gender, dob: a.dob, city: a.city, state: a.state });
            return;
        }

        await addDoc(collection(db, "mynasab_nodes"), {
            owner_uid: dari.uid, name: a.name, relationship: 'Anak Saudara', gender: a.gender || '',
            ref_id: dari.nod, dob: '', status: 'hidup', phone: '', email: '', city: '', state: '', photo_url: '',
            is_root: false, created_by: dari.uid, akaun_uid: uidAdik, created_at: new Date()
        });
    } catch (e) { console.warn("Tak dapat tambah adik ke pokok Induk:", e.message); }
}

window.luluskanPautan = async (uid) => {
    try {
        await updateDoc(doc(db, "mynasab_links", uid), { status: 'aktif' });
        await tambahAdikKePokokInduk(uid);
        logAktiviti('terima_pautan', 'Lulus pautan adik-beradik ' + uid.slice(0, 6));
        alert("Adik-beradik diterima. Mereka kini boleh dilihat dalam Keluarga Besar.");
    } catch (e) { alert("Gagal meluluskan: " + e.message); }
    window.muatMenunggu();
};

window.tolakPautan = async (uid) => {
    if (!confirm("Tolak permohonan ini?")) return;
    try { await deleteDoc(doc(db, "mynasab_links", uid)); }
    catch (e) { alert("Gagal menolak: " + e.message); }
    window.muatMenunggu();
};

// ==========================================
// 11. POKOK BESAR (KELUARGA DIPAUTKAN) - ENJIN PIVOT PERSPEKTIF
// ==========================================
window.tukarPaparan = (kekal = false) => {
    kekalZoom = (kekal === true);
    const v = document.getElementById('pilihanPaparan').value;
    if (window.__sebagai) return window.bukaPreviewBesar(v.replace('besar_', ''), { sebagai: window.__sebagai.uid, nama: window.__sebagai.nama });
    if (v === 'saya') return window.bukaPreview();
    window.bukaPreviewBesar(v.replace('besar_', ''));
};

window.sembunyiAkaun = async (uid) => {
    await updateDoc(doc(db, "mynasab_users", penggunaSemasa.uid), { sembunyi: arrayUnion(uid) });
    window.tukarPaparan(true);
};
window.paparAkaun = async (uid) => {
    await updateDoc(doc(db, "mynasab_users", penggunaSemasa.uid), { sembunyi: arrayRemove(uid) });
    window.tukarPaparan(true);
};

window.bukaPreviewBesar = async (mod = 'semua', opsyen = {}) => {
    if (!penggunaSemasa) return;
    // Mod baca sahaja: lihat pokok waris berpaut (keluarga dia + nasab ke atas; tanpa belah pasangan & waris berpaut mereka)
    const sebagai = (opsyen && opsyen.sebagai && opsyen.sebagai !== penggunaSemasa.uid) ? opsyen.sebagai : null;
    window.__sebagai = sebagai ? { uid: sebagai, nama: opsyen.nama || 'Waris' } : null;
    if (sebagai && mod !== 'nasab') mod = 'saya';
    const saya = sebagai || penggunaSemasa.uid;
    const ruang = document.getElementById('ruangAutoLayout');
    {
        const pp = document.getElementById('pilihanPaparan');
        if (pp) {
            [...pp.options].forEach(o => {
                const tutup = !!sebagai && !['besar_saya', 'besar_nasab'].includes(o.value);
                o.hidden = tutup; o.disabled = tutup;
            });
            if (sebagai) pp.value = mod === 'nasab' ? 'besar_nasab' : 'besar_saya';
        }
        const bs = document.getElementById('bahagianWarisBerpaut'); if (bs) bs.style.display = sebagai ? 'none' : '';
    }

    document.getElementById('modalPreview').classList.remove('hidden');
    ruang.innerHTML = '<p>Sedang melukis pokok keluarga besar...</p>';
    document.getElementById('namaAkaunCetak').innerText = sebagai ? (window.__sebagai.nama + ' (paparan baca sahaja)') : document.getElementById('treeNameDisplay').innerText;

    try {
        const sLinkSaya = sebagai ? { exists: () => false } : await getDoc(doc(db, "mynasab_links", saya));
        if (sLinkSaya.exists() && sLinkSaya.data().status !== 'aktif') {
            ruang.innerHTML = '<p>Pautan keluarga anda masih menunggu kelulusan pengundang.</p>';
            return;
        }

        const indukUid = sLinkSaya.exists() ? sLinkSaya.data().owner_uid : saya;
        const sayaInduk = indukUid === saya;

        const sPautan = sebagai ? { docs: [] } : await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", indukUid), where("status", "==", "aktif")));
        const pautan = sPautan.docs.map(d => d.data());
        // Saya sendiri dijemput (bukan induk) tetapi ada yang daftar melalui jemputan SAYA (cth. adik-beradik pasangan saya):
        // pautan mereka milik saya, bukan milik induk, jadi tambah juga. Sasaran root saya = nod saya dalam pokok induk.
        if (!sebagai && !sayaInduk) {
            try {
                const sMilik = await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", saya), where("status", "==", "aktif")));
                sMilik.docs.forEach(d => {
                    const p = d.data();
                    if (!p.uid || pautan.some(x => x.uid === p.uid)) return;
                    pautan.push(p.sasaran_id === 'root_' + saya ? { ...p, sasaran_id: sLinkSaya.data().sasaran_id } : p);
                });
            } catch (e) { console.warn('Pautan jemputan saya:', e.message); }
        }

        const sUser = sebagai ? { exists: () => false } : await getDoc(doc(db, "mynasab_users", saya));

        const sembunyi = (sUser.exists() && sUser.data().sembunyi) || [];

        const ambil = async (uid) => {
            try {
                const s = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", uid)));
                return s.docs.map(d => ({ ...d.data(), id: d.id }));
            } catch (e) {
                console.warn("Tak dapat baca nod", uid, e.message);
                return [];
            }
        };

        // Anak saudara yang dah daftar akaun sendiri (jemputan 'anak saudara'): tarik pasangan, anak & cucu yang dia isi
        // dalam akaunnya, dan sambung ke nod anak saudara itu dalam pokok ini (ref_id -> nod anak saudara).
        const peta = new Map();   // cache: uid pengundang -> senarai akar akaun anak saudara
        const akarAnakSaudara = (uidPengundang) => {
            if (!peta.has(uidPengundang)) {
                peta.set(uidPengundang, getDocs(query(collection(db, "mynasab_nodes"),
                    where("is_root", "==", true), where("anak_saudara_dari.uid", "==", uidPengundang)))
                    .then(sr => sr.docs.map(d => d.data()))
                    .catch(e => { console.warn("Cari akaun anak saudara:", e.message); return []; }));
            }
            return peta.get(uidPengundang);
        };
        const kayakan = async (nodAsal) => {
            let nod = nodAsal;
            const tambah = [];
            const ganti = new Map();
            const lc = (x) => String(x || '').trim().toLowerCase();
            // Akaun anak saudara yang dah berdaftar tapi nodnya tiada dalam pokok pengundang (cth. tulis nod ditolak peraturan): cipta nod paparan
            const pemilik = (nod.find(n => n.is_root) || {}).owner_uid;
            if (pemilik) {
                for (const r of await akarAnakSaudara(pemilik)) {
                    const d = r.anak_saudara_dari || {};
                    const sudah = nod.some(n => lc(n.relationship) === 'anak saudara' && (n.akaun_uid === r.owner_uid || n.id === d.anak_nod || (n.ref_id === d.nod && lc(n.name) === lc(r.name))));
                    if (!sudah && d.nod && nod.some(n => n.id === d.nod)) {
                        nod = nod.concat([{ id: 'as_' + r.owner_uid, owner_uid: pemilik, name: r.name, relationship: 'Anak Saudara', ref_id: d.nod, akaun_uid: r.owner_uid, is_root: false, gender: r.gender || '', dob: r.dob || '', photo_url: r.photo_url || '', status: r.status || 'hidup', city: r.city || '', state: r.state || '' }]);
                    }
                }
            }
            // Cari akaun anak saudara ini: ikut akaun_uid pada nod, kalau tiada ikut rujukan pada akar akaun mereka (anak_nod / nama + ibu bapa)
            const cariUid = async (as) => {
                if (as.akaun_uid) return as.akaun_uid;
                const akar = (await akarAnakSaudara(as.owner_uid)).find(r => {
                    const d = r.anak_saudara_dari || {};
                    return d.anak_nod === as.id || (d.nod === as.ref_id && lc(r.name) === lc(as.name));
                });
                if (akar) return akar.owner_uid;
                // Rekod jemputan tak lengkap (tiada uid pengundang): cari ikut anak_nod, kemudian baiki rekod itu
                try {
                    const sr = await getDocs(query(collection(db, "mynasab_nodes"), where("is_root", "==", true), where("anak_saudara_dari.anak_nod", "==", as.id)));
                    const r = sr.docs.length ? sr.docs[0].data() : null;
                    if (r && r.owner_uid) { lengkapkanDari(r.owner_uid, r.anak_saudara_dari); return r.owner_uid; }
                } catch (e) { console.warn("Cari akaun anak saudara (anak_nod):", e.message); }
                return '';
            };
            // Akaun adik-beradik kepada akaun anak saudara (dijemput oleh anak saudara itu, atau disambung melalui Salam Paut)
            const akarAdikBeradik = async (u) => {
                const hasil = [];
                try {
                    const sr = await getDocs(query(collection(db, "mynasab_nodes"), where("is_root", "==", true), where("link_owner", "==", u)));
                    sr.forEach(d => hasil.push(d.data()));
                    const diri = await getDoc(doc(db, "mynasab_nodes", "root_" + u));
                    for (const lu of ((diri.exists() && diri.data().linked_adik) || [])) {
                        const ra = await getDoc(doc(db, "mynasab_nodes", "root_" + lu));
                        if (ra.exists() && ra.data().is_root) hasil.push(ra.data());
                    }
                } catch (e) { console.warn("Cari adik-beradik anak saudara:", e.message); }
                return hasil;
            };
            for (const as0 of nod.slice()) {
                if (lc(as0.relationship) !== 'anak saudara') continue;
                const u0 = await cariUid(as0);
                if (!u0 || u0 === as0.owner_uid) continue;
                const lihat = new Set([u0, as0.owner_uid]);
                const barisan = [u0];
                while (barisan.length && lihat.size < 40) {
                    for (const r of await akarAdikBeradik(barisan.shift())) {
                        const ru = r.owner_uid;
                        if (!ru || lihat.has(ru)) continue;
                        lihat.add(ru); barisan.push(ru);
                        const idx = nod.findIndex(n => lc(n.relationship) === 'anak saudara' && (n.akaun_uid === ru || (n.ref_id === as0.ref_id && lc(n.name) === lc(r.name))));
                        if (idx >= 0) { if (!nod[idx].akaun_uid) nod = nod.map((n, i) => i === idx ? { ...n, akaun_uid: ru } : n); }
                        else nod = nod.concat([{ id: 'as_' + ru, owner_uid: as0.owner_uid, name: r.name, relationship: 'Anak Saudara', ref_id: as0.ref_id, akaun_uid: ru, is_root: false, gender: r.gender || '', dob: r.dob || '', photo_url: r.photo_url || '', status: r.status || 'hidup', city: r.city || '', state: r.state || '' }]);
                    }
                }
            }
            for (const as of nod) {
                if (lc(as.relationship) !== 'anak saudara') continue;
                const uid = await cariUid(as);
                if (!uid || uid === as.owner_uid) continue;
                const semuaNod = await ambil(uid);
                // Kad anak saudara guna data terkini akaunnya (tarikh lahir, gambar, jantina, status, lokasi)
                const akarSendiri = semuaNod.find(n => n.is_root);
                if (akarSendiri) {
                    const ambilNilai = (k) => akarSendiri[k] || as[k] || '';
                    ganti.set(as.id, { ...as, akaun_uid: uid, dob: ambilNilai('dob'), photo_url: ambilNilai('photo_url'), gender: ambilNilai('gender'), city: ambilNilai('city'), state: ambilNilai('state'), status: akarSendiri.status || as.status });
                }
                const dalam = semuaNod.filter(n => !n.is_root && n.created_by === uid);
                const ada = (rel, nama) => nod.some(n => n.ref_id === rel && lc(n.name) === lc(nama));
                dalam.forEach(n => {
                    const h = lc(n.relationship);
                    if (/suami|isteri/.test(h) && !/pasangan|mertua|ipar/.test(h)) {
                        if (!ada(as.id, n.name)) tambah.push({ ...n, relationship: 'Ipar', _papar: n.relationship, ref_id: as.id });
                    } else if (h === 'anak') {
                        if (!ada(as.id, n.name)) tambah.push({ ...n, relationship: 'Cucu Saudara', _papar: 'Cucu saudara', ref_id: as.id });
                    } else if (h === 'cucu') {
                        tambah.push({ ...n, relationship: 'Cicit Saudara', _papar: 'Cicit saudara' });
                    } else if (h.includes('menantu')) {
                        tambah.push({ ...n, relationship: 'Ipar', _papar: n.relationship });
                    }
                });
            }
            return (tambah.length || ganti.size) ? nod.map(n => ganti.get(n.id) || n).concat(tambah) : nod;
        };

        const nodInduk = await kayakan(await ambil(indukUid));
        const akaun = await Promise.all(pautan.map(async p => ({ uid: p.uid, sasaran: p.sasaran_id, nod: await kayakan(await ambil(p.uid)) })));
        window._uidDalamPokok = new Set([indukUid, ...pautan.map(p => p.uid)]);   // akaun yang sudah dilukis dalam pokok (adik-beradik dsb.)

        const kelompok = (nod) => {
            const k = {
                diri: null, pasangan: [], menantu: [], ibuBapa: [], datukNenek: [], moyang: [], buyut: [], cakawari: [], cilawagi: [], mertua: [], datukMertua: [], moyangMertua: [], buyutMertua: [], cakawariMertua: [], cilawagiMertua: [], adikPasangan: [], turun: [[], [], [], [], []],
                adikBeradik: [], ipar: [], anakSaudara: [], cucuSaudara: [], cicitSaudara: [], saudaraIbuBapa: [], pasanganSaudara: [], sepupu: [], pasanganSepupu: [], anakSepupu: [], cucuSepupu: []
            };
            nod.forEach(d => {
                const h = (d.relationship || '').toLowerCase();
                if (d.is_root) k.diri = d;
                else if (/^pasangan (anak |cucu )?sepupu/.test(h)) k.pasanganSepupu.push(d);
                else if (/^anak sepupu/.test(h)) k.anakSepupu.push(d);
                else if (/^cucu sepupu/.test(h)) k.cucuSepupu.push(d);
                else if (/^pasangan (bapa|mak|ibu) saudara/.test(h)) k.pasanganSaudara.push(d);
                else if (/^(bapa|mak|ibu) saudara/.test(h)) k.saudaraIbuBapa.push(d);
                else if (h === 'sepupu') k.sepupu.push(d);
                else if (h.includes('suami') || h.includes('isteri')) k.pasangan.push(d);
                else if (h.includes('menantu') || h.includes('pasangan cucu')) k.menantu.push(d);
                else if (h === 'ayah' || h === 'ibu') k.ibuBapa.push(d);
                else if (kunciMertua(h)) k[kunciMertua(h)].push(d);
                else if (h.includes('mertua')) k.mertua.push(d);
                else if (h.includes('datuk') || h.includes('nenek')) k.datukNenek.push(d);
                else if (h.includes('moyang')) k.moyang.push(d);
                else if (h.includes('buyut')) k.buyut.push(d);
                else if (h.includes('cakawari')) k.cakawari.push(d);
                else if (h.includes('cilawagi')) k.cilawagi.push(d);
                else if (h === 'anak') k.turun[0].push(d);
                else if (h === 'cucu') k.turun[1].push(d);
                else if (h === 'cicit') k.turun[2].push(d);
                else if (h.includes('piut') || h.includes('cece')) k.turun[3].push(d);
                else if (h.includes('oneng')) k.turun[4].push(d);
                else if (/^(abang|kakak|adik) pasangan$/.test(h)) k.adikPasangan.push(d);
                else if (h.includes('adik') || h.includes('abang') || h.includes('kakak') || h === 'adik-beradik') k.adikBeradik.push(d);
                else if (h.includes('ipar')) k.ipar.push(d);
                else if (h.includes('anak saudara')) k.anakSaudara.push(d);
                else if (h.includes('cicit saudara')) k.cicitSaudara.push(d);
                else if (h.includes('cucu saudara')) k.cucuSaudara.push(d);
            });
            return k;
        };

        { const bt = document.getElementById('btnSegerakPokok'); if (bt) bt.style.display = 'none'; }
        const kInduk = kelompok(nodInduk);
        if (!kInduk.diri) {
            ruang.innerHTML = '<p>Data akaun induk tidak dijumpai.</p>';
            return;
        }

        const indukRootId = kInduk.diri.id;

        // --- ENJIN PERSPEKTIF PUSAT (PIVOT KELUARGA) ---
        let kPusat;
        let ibuBapaPusat = [], sisaLeluhurPusat = [[], [], [], [], []];
        let sasaranIdPusat = indukRootId;

        if (sayaInduk) {
            kPusat = kInduk;
            ibuBapaPusat = kInduk.ibuBapa;
            sisaLeluhurPusat = [kInduk.datukNenek, kInduk.moyang, kInduk.buyut, kInduk.cakawari, kInduk.cilawagi];
        } else {
            const akaunSaya = akaun.find(a => a.uid === saya);
            if (!akaunSaya) throw new Error("Akaun anda tidak dijumpai dalam pautan aktif.");
            kPusat = kelompok(akaunSaya.nod);
            sasaranIdPusat = akaunSaya.sasaran;

            const sasaranNode = nodInduk.find(n => n.id === sasaranIdPusat);
            if (sasaranNode) {
                const rel = (sasaranNode.relationship || '').toLowerCase();
                if (rel === 'isteri' || rel === 'suami') {
                    ibuBapaPusat = kInduk.mertua;
                    sisaLeluhurPusat = KUNCI_ATAS_MERTUA.map(k => kInduk[k]);
                } else {
                    ibuBapaPusat = kInduk.ibuBapa;
                    sisaLeluhurPusat = [kInduk.datukNenek, kInduk.moyang, kInduk.buyut, kInduk.cakawari, kInduk.cilawagi];
                }
            }
        }

        // Gabungkan semua ID untuk rujukan silang
        let semuaIdArr = [...nodInduk.map(n => n.id)];
        akaun.forEach(a => semuaIdArr.push(...a.nod.map(n => n.id)));
        const semuaId = new Set(semuaIdArr);

        const sasaranUid = {};
        akaun.forEach(a => { sasaranUid[a.uid] = a.sasaran; });

        // --- WARIS CANTUMAN (SALAMAN): baca linked_uids / linked_adik pada nod Diri Sendiri ---
        const uidAdikCantum = new Set();
        const uidLainCantum = new Set();
        const cantumAdik = [];
        const cantumLain = [];
        {
            const adikSet = new Set(kPusat.diri.linked_adik || []);
            const sudahAda = new Set([saya, indukUid, ...akaun.map(a => a.uid)]);
            // Paparan baca sahaja waris: hanya adik-beradik (linked_adik) pemilik dimuatkan, supaya sama seperti 'Keluarga Besar: Belah Saya' pemilik itu
            for (const u of (sebagai ? (kPusat.diri.linked_adik || []) : (kPusat.diri.linked_uids || []))) {
                if (sudahAda.has(u)) continue;
                sudahAda.add(u);
                const nodLuar = await kayakan(await ambil(u));
                const kLuar = kelompok(nodLuar);
                if (!kLuar.diri) continue;
                nodLuar.forEach(n => semuaId.add(n.id));
                if (adikSet.has(u)) { uidAdikCantum.add(u); cantumAdik.push({ uid: u, k: kLuar }); }
                else { uidLainCantum.add(u); cantumLain.push({ uid: u, k: kLuar }); }
            }
        }

        // Saya dijemput sebagai adik-beradik induk: adik-beradik cantuman milik induk juga adik-beradik saya
        if (!sayaInduk && sasaranIdPusat === indukRootId) {
            const sudahAda2 = new Set([saya, indukUid, ...akaun.map(a => a.uid), ...cantumAdik.map(c => c.uid), ...cantumLain.map(c => c.uid)]);
            for (const u of (kInduk.diri.linked_adik || [])) {
                if (sudahAda2.has(u)) continue;
                sudahAda2.add(u);
                const nodLuar = await kayakan(await ambil(u));
                const kLuar = kelompok(nodLuar);
                if (!kLuar.diri) continue;
                nodLuar.forEach(n => semuaId.add(n.id));
                uidAdikCantum.add(u); cantumAdik.push({ uid: u, k: kLuar });
            }
        }

        // Adik-beradik Salam Paut: adik-beradik yang join melalui JEMPUTAN mereka juga adik-beradik saya
        // (supaya paparan sama sama ada saya induk, dijemput, atau disambung melalui Salam Paut)
        if (!sebagai && (sayaInduk || sasaranIdPusat === indukRootId)) {
            const sudahAda3 = new Set([saya, indukUid, ...akaun.map(a => a.uid), ...cantumAdik.map(c => c.uid), ...cantumLain.map(c => c.uid)]);
            for (const c of [...cantumAdik]) {
                const rootAdik = c.k.diri && c.k.diri.id;
                try {
                    const sl = await getDocs(query(collection(db, "mynasab_links"), where("owner_uid", "==", c.uid), where("status", "==", "aktif")));
                    for (const d of sl.docs) {
                        const u = d.id;
                        if (sudahAda3.has(u) || d.data().sasaran_id !== rootAdik) continue;   // hanya adik-beradik (bukan ipar)
                        sudahAda3.add(u);
                        const nodLuar = await kayakan(await ambil(u));
                        const kLuar = kelompok(nodLuar);
                        if (!kLuar.diri) continue;
                        nodLuar.forEach(n => semuaId.add(n.id));
                        uidAdikCantum.add(u); cantumAdik.push({ uid: u, k: kLuar });
                    }
                } catch (e) { console.warn('Pengikut adik Salam Paut:', e.message); }
            }
        }

        const sasaranNodeInduk = nodInduk.find(n => n.id === sasaranIdPusat);
        const sasaranAdalahPasangan = !sayaInduk && !!sasaranNodeInduk && /suami|isteri/i.test(sasaranNodeInduk.relationship || '');

        // Adik-beradik yang berdaftar/dijemput: tentukan Abang/Kakak/Adik berdasarkan jantina & tarikh lahir berbanding saya (jika tak lengkap, kekal "Adik-beradik")
        const nodSayaRoot = [nodInduk, ...akaun.map(a => a.nod)].flat().find(x => x.is_root && x.owner_uid === saya);
        const labelSaudara = (n) => {
            if (!n.gender || !n.dob || !nodSayaRoot || !nodSayaRoot.dob) return 'Adik-beradik';
            const tn = new Date(n.dob).getTime(), ts = new Date(nodSayaRoot.dob).getTime();
            if (isNaN(tn) || isNaN(ts) || tn === ts) return 'Adik-beradik';
            if (tn > ts) return 'Adik';
            return n.gender === 'L' ? 'Abang' : 'Kakak';
        };
        const label = (n) => {
            const h = n.relationship || '';
            if (n._papar) return n._papar;
            if (/^pasangan/i.test(h)) return h;
            if (/bapa saudara/i.test(h)) return 'Bapa Saudara';
            if (/(mak|ibu) saudara/i.test(h)) return 'Mak Saudara';
            // Ibu bapa pasangan induk ialah ibu bapa saya sendiri bila saya dijemput sebagai adik-beradik pasangan
            if (sasaranAdalahPasangan && n.owner_uid === indukUid && /mertua/i.test(h)) return labelDariMertua(h);
            if (uidAdikCantum.has(n.owner_uid)) {
                if (n.is_root) return labelSaudara(n);
                if (/^(abang|kakak|adik|adik-beradik)$/i.test(h)) return labelSaudara(n);
                if (/suami|isteri|menantu/i.test(h)) return 'Ipar';
                if (h === 'Anak') return 'Anak saudara';
                if (h === 'Cucu') return 'Cucu saudara';
                if (h === 'Cicit') return 'Cicit saudara';
                return h;
            }
            if (uidLainCantum.has(n.owner_uid)) return n.is_root ? 'Waris Cantuman' : h;
            if (n.is_root) {
                if (n.owner_uid === saya) return 'Diri Sendiri';
                if (n.owner_uid === indukUid) {
                    const sasaranNode = nodInduk.find(x => x.id === sasaranIdPusat);
                    if (sasaranNode && (/suami|isteri/i.test(sasaranNode.relationship || ''))) return 'Ipar';
                    return labelSaudara(n);
                }
                if (sayaInduk) {
                    return sasaranUid[n.owner_uid] === indukRootId ? labelSaudara(n) : 'Ipar';
                } else {
                    return sasaranUid[n.owner_uid] === sasaranIdPusat ? labelSaudara(n) : 'Ipar';
                }
            }
            if (n.owner_uid !== saya) {
                if (!sayaInduk && n.id === sasaranIdPusat) return labelSaudara(n);
                if (/suami|isteri/i.test(h)) return 'Ipar';
                if (h === 'Anak') return 'Anak saudara';
                if (h === 'Cucu') return 'Cucu saudara';
                if (h === 'Cicit') return 'Cicit saudara';
                if (h === 'Menantu') return 'Ipar';
            }
            return h;
        };

        const SVG = `<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`;

        const binaKotak = (a, butangSembunyi = false) => {
            const h = (a.relationship || '').toLowerCase();
            let tema = 'theme-neutral';

            if (a.gender === 'L') tema = 'theme-lelaki';
            else if (a.gender === 'P') tema = 'theme-perempuan';
            else if (/ayah|suami|bapa|datuk|moyang|buyut|cakawari|cilawagi/.test(h)) tema = 'theme-lelaki';
            else if (/ibu|isteri|nenek/.test(h)) tema = 'theme-perempuan';

            const avatar = a.photo_url ? `<img src="${esc(a.photo_url)}" style="width:100%;height:100%;object-fit:cover;">` : SVG;
            const btn = butangSembunyi ? `<button class="btn-sembunyi" title="Sembunyikan keluarga ini" onclick="window.sembunyiAkaun('${esc(a.owner_uid)}')">✕</button>` : '';

            return `<div class="mh-card ${tema}${panggilanBelah(a, belahPaparan) ? ' ada-panggilan' : ''}">${btn}<div class="badge-mini">${esc(label(a))}</div><div class="mh-avatar">${avatar}</div><div class="mh-details"><p class="mh-name" title="${esc(a.name)}">${esc(a.name)}</p>${panggilanBelah(a, belahPaparan) ? `<p class="mh-panggilan" title="${esc(panggilanBelah(a, belahPaparan))}">${esc(panggilanBelah(a, belahPaparan))}</p>` : ''}<p class="mh-info" style="font-size:10px;">${infoLahir(a)}</p></div></div>`;
        };

        const lelaki = x => x.gender ? x.gender === 'L' : /ayah|bapa|datuk|suami|moyang|buyut|cakawari|cilawagi/.test((x.relationship || '').toLowerCase());
        const jantinaL = x => x.gender ? x.gender === 'L' : /suami|ayah|bapa/.test((x.relationship || '').toLowerCase());
        const susunKiri = (arr) => [...arr].sort((a, b) => (jantinaL(b) ? 1 : 0) - (jantinaL(a) ? 1 : 0));
        const tarikh = (n) => n && n.dob ? new Date(n.dob).getTime() : Infinity;

        const cariIbuBapa = (matchId, levels, utama) => {
            const idx = levels.findIndex(arr => arr.length > 0);
            if (idx === -1) return { senarai: [], sisa: [] };
            const senarai = levels[idx].filter(x => (x.ref_id && semuaId.has(x.ref_id)) ? x.ref_id === matchId : utama);
            return { senarai, sisa: levels.slice(idx + 1) };
        };

        const binaTiangAtasan = (ahli, levels = [], utama = true) => {
            let s = '<div class="pillar">';
            const { senarai, sisa } = cariIbuBapa(ahli.id, levels, utama);

            if (senarai.length > 0) {
                const bapa = senarai.find(lelaki) || senarai[0];
                const ibu = senarai.find(x => x !== bapa);
                let kelas = 'couple-wrapper ancestor-couple has-children';
                if (ibu) kelas += ' has-spouse';

                if (ibu && cariIbuBapa(bapa.id, sisa, true).senarai.length > 0 && cariIbuBapa(ibu.id, sisa, false).senarai.length > 0) {
                    kelas += ' anc-both';
                }
                s += `<div class="${kelas}">${binaTiangAtasan(bapa, sisa, true)}${ibu ? binaTiangAtasan(ibu, sisa, false) : ''}</div>`;
            }
            s += binaKotak(ahli);
            s += '</div>';
            return s;
        };

        const binaIbuBapaAtas = (senarai, sisa) => {
            const bapa = senarai.find(lelaki) || senarai[0];
            const ibu = senarai.find(x => x !== bapa);
            const bAda = cariIbuBapa(bapa.id, sisa, true).senarai.length > 0;
            const iAda = ibu && cariIbuBapa(ibu.id, sisa, false).senarai.length > 0;
            let kelas = 'couple-wrapper main-couple induk-atas has-children';
            if (ibu) kelas += ' has-spouse';
            if (bAda && iAda) kelas += ' anc-both';
            return `<div class="${kelas}">${binaTiangAtasan(bapa, sisa, true)}${ibu ? binaTiangAtasan(ibu, sisa, false) : ''}</div>`;
        };

        // ===== KETURUNAN MENDATAR (untuk anak induk / pemilik pokok): sebaris =====
        const renderKeturunan = (dataSemasa, bakiLevel, menantu) => {
            if (Array.isArray(dataSemasa[0])) {
                let firstLevelIndex = dataSemasa.findIndex(arr => arr.length > 0);
                if (firstLevelIndex === -1) return '';
                bakiLevel = dataSemasa.slice(firstLevelIndex + 1);
                dataSemasa = dataSemasa[firstLevelIndex];
            }

            if (!dataSemasa || dataSemasa.length === 0) return '';

            dataSemasa.sort((a, b) => tarikh(a) - tarikh(b));

            let str = '<ul>';

            dataSemasa.forEach((node, index) => {
                let pasanganNodeIni = menantu.filter(m => m.ref_id === node.id);
                let anakKepadaNode = [];
                let bakiGenerasiSeterusnya = [];

                if (bakiLevel && bakiLevel.length > 0) {
                    let nextLevelAll = bakiLevel[0];
                    anakKepadaNode = nextLevelAll.filter(child => child.ref_id === node.id);
                    if (index === 0) {
                        let dataYatim = nextLevelAll.filter(child => !child.ref_id || child.ref_id === "");
                        anakKepadaNode = anakKepadaNode.concat(dataYatim);
                    }
                    bakiGenerasiSeterusnya = bakiLevel.slice(1);
                }

                let adaKeturunanBawah = anakKepadaNode.length > 0;
                let classW = "couple-wrapper" + (adaKeturunanBawah ? " has-children" : "");
                if (pasanganNodeIni.length > 0) classW += " has-spouse";

                let gabung = [node, ...pasanganNodeIni].sort((a,b) => (a.gender === 'L' ? -1 : 1));
                let htmlKumpulan = gabung.map(p => `<div class="pillar">${binaKotak(p)}</div>`).join('');

                str += `<li><div class="${classW}">${htmlKumpulan}</div>`;
                if (adaKeturunanBawah) {
                    str += renderKeturunan(anakKepadaNode, bakiGenerasiSeterusnya, menantu);
                }
                str += `</li>`;
            });

            return str + '</ul>';
        };

        const binaRumah = (k, orang, bolehSembunyi) => {
            const adaAnak = k.turun.some(a => a.length > 0);
            let kelas = 'couple-wrapper main-couple';
            if (orang.length > 1) kelas += ' has-spouse';
            if (adaAnak) kelas += ' has-children';

            let s = `<div class="${kelas}">`;
            orang.forEach(p => {
                s += `<div class="pillar">${binaKotak(p, bolehSembunyi && p.is_root)}</div>`;
            });
            s += '</div>';

            if (adaAnak) {
                let salinanTurun = k.turun.map(a => [...a]);
                s += renderKeturunan(salinanTurun, [], k.menantu);
            }
            return s;
        };

        // ===== KETURUNAN MENEGAK (untuk adik-beradik): anak saudara disusun ke bawah ikut umur =====
        const INDEN = 22;                                  // px, jarak tulang belakang ke kad
        const nilaiExt = (e) => e.a * 220 + e.b;           // hanya untuk banding

        // x0 = kedudukan tulang belakang dari tepi kiri pasangan: { a: bilangan "tiang", b: px }
        const binaSenaraiMenegak = (anak, baki, menantu, x0, utama) => {
            const disusun = [...anak].sort((p, q) => tarikh(p) - tarikh(q));
            let html = '';
            let ext = null;
            const naik = (e) => { if (!ext || nilaiExt(e) > nilaiExt(ext)) ext = e; };

            disusun.forEach((node, idx) => {
                const psg = menantu.filter(m => m.ref_id === node.id);
                let anakNode = [], bakiSeterusnya = [];
                if (baki.length > 0) {
                    anakNode = baki[0].filter(c => c.ref_id === node.id);
                    if (utama && idx === 0) anakNode = anakNode.concat(baki[0].filter(c => !c.ref_id));
                    bakiSeterusnya = baki.slice(1);
                }
                const m = 1 + psg.length;
                naik({ a: x0.a + m, b: x0.b + INDEN });

                let kelas = 'couple-wrapper';
                if (psg.length) kelas += ' has-spouse';
                if (anakNode.length) kelas += ' punya-anak';

                let s = `<div class="baris-anak"><div class="${kelas}">`;
                [node, ...psg].forEach(p => { s += `<div class="pillar">${binaKotak(p)}</div>`; });
                s += '</div>';

                if (anakNode.length) {
                    const dalam = binaSenaraiMenegak(anakNode, bakiSeterusnya, menantu, { a: x0.a + m / 2, b: x0.b + INDEN }, false);
                    naik(dalam.ext);
                    s += `<div class="anak-menegak" style="--n:${m}">${dalam.html}</div>`;
                }
                s += '</div>';
                html += s;
            });
            return { html, ext };
        };

        // sisiKiri = true  -> adik-beradik ini berada di KIRI pemilik: pasangan di sebelah kiri (luar)
        // sisiKiri = false -> di KANAN pemilik: pasangan di sebelah kanan (luar)
        // false = lelaki sentiasa di kiri (sama seperti kad lain). true = pasangan di sebelah luar, jauh dari pemilik pokok.
        const PASANGAN_DI_LUAR = false;

        const binaRumahMenegak = (k, diri, pasanganArr, bolehSembunyi, sisiKiri) => {
            const orang = PASANGAN_DI_LUAR
                ? (sisiKiri ? [...susunKiri(pasanganArr), diri] : [diri, ...susunKiri(pasanganArr)])
                : susunKiri([diri, ...pasanganArr]);
            const n = orang.length;
            const salinan = k.turun.map(a => [...a]);
            const idx = salinan.findIndex(a => a.length > 0);

            let kelas = 'couple-wrapper main-couple';
            if (n > 1) kelas += ' has-spouse';
            if (idx !== -1) kelas += ' has-children';

            let s = `<div class="rumah-menegak" `;
            let dalamHtml = '';
            let gaya = `--n:${n};`;
            if (idx !== -1) {
                const r = binaSenaraiMenegak(salinan[idx], salinan.slice(idx + 1), k.menantu || [], { a: n / 2, b: 0 }, true);
                gaya += ` --ext: calc(${r.ext.a} * var(--P) + ${r.ext.b}px);`;
                dalamHtml = `<div class="anak-menegak" style="--n:${n}">${r.html}</div>`;
            }
            s += `style="${gaya}"><div class="${kelas}">`;
            orang.forEach(p => { s += `<div class="pillar">${binaKotak(p, bolehSembunyi && p.is_root)}</div>`; });
            s += '</div>' + dalamHtml + '</div>';
            return s;
        };

        const hiddenList = [];

        const binaSisi = (judul, jangkar, ibuBapa, sisa, sasaranIdSisi, opsyen = {}) => {
            belahPaparan = opsyen.adikPasangan ? 'pasangan' : 'saya';   // medan panggilan yang dipaparkan
            const tp = !!opsyen.tanpaPasangan;                       // paparan nasab: tiada pasangan
            const ps = (arr) => tp ? [] : arr;
            const kk = (k) => tp ? Object.assign({}, k, { menantu: [] }) : k;
            const belahSaya = sasaranIdSisi === sasaranIdPusat;
            const kunci = (n) => String((n && n.name) || '').trim().toLowerCase();
            const sudahAdik = new Set([kunci(jangkar.k.diri)]);
            // Setiap entri: t = tarikh lahir (untuk susun), jangkar = pemilik pokok, bina(sisiKiri) = HTML
            // Bawa data lama: jika saya dijemput sebagai adik-beradik & pokok saya masih kosong,
            // guna pasangan + anak yang pengundang pernah rekodkan secara manual untuk saya.
            let kJangkar = jangkar.k, orangJangkar = jangkar.orang;
            if (!sayaInduk && belahSaya && kInduk && kInduk.diri) {
                const lamaSaya = (kInduk.adikBeradik || []).find(x => x.akaun_uid === jangkar.k.diri.owner_uid || kunci(x) === kunci(jangkar.k.diri));
                if (lamaSaya) {
                    const iparLama = (kInduk.ipar || []).filter(i => i.ref_id === lamaSaya.id);
                    const anakLama = (kInduk.anakSaudara || []).filter(c => c.ref_id === lamaSaya.id);
                    const adaTurun = (jangkar.k.turun || []).some(x => x && x.length);
                    const adaPsg = jangkar.orang.some(o => o !== jangkar.k.diri);
                    if ((!adaPsg && iparLama.length) || (!adaTurun && anakLama.length)) {
                        kJangkar = Object.assign({}, jangkar.k, {
                            menantu: adaPsg ? jangkar.k.menantu : (kInduk.ipar || []),
                            turun: adaTurun ? jangkar.k.turun : [anakLama, kInduk.cucuSaudara || [], kInduk.cicitSaudara || [], [], []]
                        });
                        if (!adaPsg) orangJangkar = [jangkar.k.diri].concat(iparLama);
                    }
                }
            }
            const entri = [{ t: tarikh(jangkar.penentu), jangkar: true, bina: (kiri) => binaRumahMenegak(kk(kJangkar), kJangkar.diri, tp ? [] : orangJangkar.filter(o => o !== kJangkar.diri), false, kiri) }];

            // Adik-beradik yang direkod manual dalam sesebuah akaun (abang/kakak/adik + ipar + anak saudara)
            const tambahAdikManual = (kSumber) => {
                (kSumber.adikBeradik || []).forEach(adik => {
                    const kk = kunci(adik);
                    if (sudahAdik.has(kk)) return;      // elak muncul dua kali
                    sudahAdik.add(kk);
                    const anakAdik = kSumber.anakSaudara.filter(c => c.ref_id === adik.id);
                    const kAdik = {
                        diri: adik,
                        pasangan: ps(kSumber.ipar.filter(i => i.ref_id === adik.id)),
                        menantu: tp ? [] : kSumber.ipar,
                        // cucu saudara hanya dipaparkan jika adik-beradik ini ada anak (elak cucu tergantung tanpa ibu bapa)
                        turun: anakAdik.length ? [anakAdik, kSumber.cucuSaudara, kSumber.cicitSaudara, [], []] : [[], [], [], [], []]
                    };
                    entri.push({ t: tarikh(adik), bina: (kiri) => binaRumahMenegak(kAdik, adik, kAdik.pasangan, false, kiri) });
                });
            };
            
            // 1. Adik Beradik dari Pautan (Akaun Luar: jemputan mynasab_links)
            akaun.filter(a => a.sasaran === sasaranIdSisi && a.uid !== jangkar.k.diri.owner_uid).forEach(a => {
                const kAkaun = kelompok(a.nod);
                if (!kAkaun.diri) return;
                
                if (sembunyi.includes(a.uid)) { 
                    hiddenList.push({ uid: a.uid, nama: kAkaun.diri.name }); 
                    return; 
                }
                sudahAdik.add(kunci(kAkaun.diri));
                // Bawa data lama: jika pokok akaun yang dijemput masih kosong (tiada pasangan/anak),
                // guna rekod manual (ipar + anak saudara) yang pernah dimasukkan dalam pokok pengundang.
                let kPapar = kAkaun;
                const sumberManual = [jangkar.k, kInduk].concat(cantumAdik.map(c => c.k)).filter(Boolean);
                for (const ks of sumberManual) {
                    const lama = (ks.adikBeradik || []).find(x => x.akaun_uid === a.uid || kunci(x) === kunci(kAkaun.diri));
                    if (!lama) continue;
                    const iparLama = (ks.ipar || []).filter(i => i.ref_id === lama.id);
                    const anakLama = (ks.anakSaudara || []).filter(c => c.ref_id === lama.id);
                    const adaTurun = (kAkaun.turun || []).some(x => x && x.length);
                    if (!(kAkaun.pasangan || []).length && iparLama.length || !adaTurun && anakLama.length) {
                        kPapar = Object.assign({}, kAkaun, {
                            pasangan: (kAkaun.pasangan || []).length ? kAkaun.pasangan : iparLama,
                            menantu: (kAkaun.pasangan || []).length ? kAkaun.menantu : (ks.ipar || []),
                            turun: adaTurun ? kAkaun.turun : (anakLama.length ? [anakLama, ks.cucuSaudara || [], ks.cicitSaudara || [], [], []] : kAkaun.turun)
                        });
                        sudahAdik.add(kunci(lama));
                    }
                    break;
                }
                entri.push({ t: tarikh(kAkaun.diri), bina: (kiri) => binaRumahMenegak(kk(kPapar), kAkaun.diri, ps(kPapar.pasangan), a.uid !== saya, kiri) });
            });

            // 1.5. KELUARGA INDUK JIKA SAYA BUKAN INDUK
            if (!sayaInduk && belahSaya) {
                if (sembunyi.includes(indukUid)) {
                    hiddenList.push({ uid: indukUid, nama: kInduk.diri.name });
                } else {
                    const sasaranNode = nodInduk.find(n => n.id === sasaranIdPusat) || kInduk.diri;
                    sudahAdik.add(kunci(kInduk.diri));
                    entri.push({ t: tarikh(sasaranNode), bina: (kiri) => binaRumahMenegak(kk(kInduk), kInduk.diri, ps(kInduk.pasangan), true, kiri) });
                }
            }

            // 1.8. ADIK-BERADIK CANTUMAN (SALAMAN): sebaris di bawah ibu bapa yang sama
            if (belahSaya) {
                cantumAdik.forEach(c => {
                    if (sembunyi.includes(c.uid)) { hiddenList.push({ uid: c.uid, nama: c.k.diri.name }); return; }
                    sudahAdik.add(kunci(c.k.diri));
                    entri.push({ t: tarikh(c.k.diri), bina: (kiri) => binaRumahMenegak(kk(c.k), c.k.diri, ps(c.k.pasangan), true, kiri) });
                });
            }

            // 2. Adik Beradik Manual - hanya belah saya
            if (belahSaya) {
                tambahAdikManual(jangkar.k);
                // 3. Adik-beradik manual milik akaun lain yang sepokok: kakak/abang/adik yang induk rekodkan
                cantumAdik.forEach(c => { if (!sembunyi.includes(c.uid)) tambahAdikManual(c.k); });
                // Jika saya dijemput sebagai adik-beradik induk (bukan pasangan), adik-beradik induk juga adik-beradik saya
                if (!sayaInduk && sasaranIdPusat === indukRootId && !sembunyi.includes(indukUid)) tambahAdikManual(kInduk);
            }
            
            // 2b. Adik-beradik pasangan (direkod manual) + anak saudara mereka - belah pasangan
            if (opsyen.adikPasangan) {
                tambahAdikManual(Object.assign({}, jangkar.k, { adikBeradik: (jangkar.k.adikPasangan || []).filter(a => a.ref_id === opsyen.adikPasangan) }));
            }

            entri.sort((x, y) => x.t - y.t);
            const idxJangkar = entri.findIndex(e => e.jangkar);

            const htmlSemua = entri.map((e, i) => ({ html: e.bina(i < idxJangkar) }));
            if (opsyen.mentah) return { ada: true, judul: judul, htmlList: htmlSemua.map(e => e.html) };

            let isi = '';
            if (ibuBapa.length > 0) {
                let htmlEntri = htmlSemua.map(e => `<li>${e.html}</li>`).join('');
                isi = `<ul><li>${binaIbuBapaAtas(ibuBapa, sisa)}<ul>${htmlEntri}</ul></li></ul>`;
            } else {
                let htmlEntri = htmlSemua.map(e => `<ul><li>${e.html}</li></ul>`).join('');
                isi = `<div style="display:flex; gap:60px; align-items:flex-start;">${htmlEntri}</div>`;
            }

            return { ada: (ibuBapa.length > 0 || entri.length > 1), judul: judul, isi: isi };
        };

        // Ibu bapa (dan leluhur) untuk pemilik paparan; jika tak direkod, guna ibu bapa adik-beradik cantuman
        const ibuBapaSaya = () => {
            const matchIdSaya = sayaInduk ? kPusat.diri.id : sasaranIdPusat;
            let { senarai, sisa } = cariIbuBapa(matchIdSaya, [ibuBapaPusat, ...sisaLeluhurPusat], true);
            if (senarai.length === 0) {
                for (const c of cantumAdik) {
                    const lv = [c.k.ibuBapa, c.k.datukNenek, c.k.moyang, c.k.buyut, c.k.cakawari, c.k.cilawagi];
                    const r = cariIbuBapa(c.k.diri.id, lv, true);
                    if (r.senarai.length > 0) { senarai = r.senarai; sisa = r.sisa; break; }
                }
            }
            return { senarai, sisa };
        };

        // Akaun anak saudara (pokok disalin daripada pengundang): paparkan ibu/bapa yang berkaitan bersama adik-beradik mereka (bapa/mak saudara)
        const binaBelahSaudara = (tanpaPasangan = false) => {
            belahPaparan = 'saya';
            const d = kPusat.diri;
            // Akaun anak saudara: bapa/mak saudara ada dalam pokok sendiri.
            // Akaun adik-beradik kepada akaun anak saudara (cth. adik yang dijemput oleh anak saudara): guna pokok pengundang (S) sebagai sumber.
            const adaSendiri = !!kPusat.diri.anak_saudara_dari;
            const S = adaSendiri ? kPusat : kInduk;
            const unc = S.saudaraIbuBapa;
            if (!unc.length) return null;
            const belah = /belah ayah/i.test(unc[0].relationship || '') ? 'ayah' : 'ibu';
            const P = S.ibuBapa.find(x => (x.relationship || '').toLowerCase() === belah);
            if (!P) return null;
            const lain = S.ibuBapa.filter(x => x !== P);
            const sendiri = (arr, rujuk) => arr.map(c => (c.ref_id ? c : Object.assign({}, c, { ref_id: rujuk })));
            const namaD = (d.name || '').trim().toLowerCase();
            const adik = adaSendiri ? kPusat.adikBeradik
                : [S.diri, ...S.adikBeradik.filter(n => n.id !== sasaranIdPusat && (n.name || '').trim().toLowerCase() !== namaD), ...kPusat.adikBeradik];
            // Adik-beradik yang berdaftar dengan akaun sendiri (pautan aktif ke pokok ini): akar + pasangan + anak
            const akarAkaun = [], anakAkaun = [], pasanganAkaun = [];
            akaun.filter(a => a.sasaran === d.id && a.uid !== saya && !sembunyi.includes(a.uid)).forEach(a => {
                const kA = kelompok(a.nod);
                if (!kA.diri) return;
                akarAkaun.push(kA.diri);
                kA.turun[0].forEach(c => anakAkaun.push(Object.assign({}, c, { ref_id: kA.diri.id })));
                kA.pasangan.forEach(p => pasanganAkaun.push(Object.assign({}, p, { ref_id: kA.diri.id })));
            });
            const kP = {
                diri: P,
                menantu: tanpaPasangan ? [] : [...sendiri(kPusat.pasangan, d.id), ...kPusat.ipar, ...pasanganAkaun],
                turun: [[d, ...adik, ...akarAkaun], [...sendiri(kPusat.turun[0], d.id), ...kPusat.anakSaudara, ...anakAkaun], [...kPusat.turun[1], ...kPusat.cucuSaudara], [...kPusat.turun[2], ...kPusat.cicitSaudara], kPusat.turun[3]]
            };
            const entri = [{ t: tarikh(P), bina: (kiri) => binaRumahMenegak(kP, P, tanpaPasangan ? [] : lain, false, kiri), jangkar: true }];
            unc.forEach(u => {
                const psg = tanpaPasangan ? [] : S.pasanganSaudara.filter(p => p.ref_id === u.id);
                const anak = S.sepupu.filter(c => c.ref_id === u.id);
                const idAnak = new Set(anak.map(c => c.id));
                const anakSepupu = (S.anakSepupu || []).filter(c => idAnak.has(c.ref_id));
                const idAS = new Set(anakSepupu.map(c => c.id));
                const cucuSepupu = (S.cucuSepupu || []).filter(c => idAS.has(c.ref_id));
                const idCS = new Set(cucuSepupu.map(c => c.id));
                const psgSepupu = tanpaPasangan ? [] : (S.pasanganSepupu || []).filter(p => idAnak.has(p.ref_id) || idAS.has(p.ref_id) || idCS.has(p.ref_id));
                const kU = { diri: u, menantu: psgSepupu, turun: [anak, anakSepupu, cucuSepupu, [], []] };
                entri.push({ t: tarikh(u), bina: (kiri) => binaRumahMenegak(kU, u, psg, false, kiri) });
            });
            entri.sort((x, y) => x.t - y.t);
            const idxJ = entri.findIndex(e => e.jangkar);
            const htmlSemua = entri.map((e, i) => e.bina(i < idxJ));
            const { senarai, sisa } = cariIbuBapa(P.id, [S.datukNenek, S.moyang, S.buyut, S.cakawari, S.cilawagi], true);
            const isi = senarai.length
                ? `<ul><li>${binaIbuBapaAtas(senarai, sisa)}<ul>${htmlSemua.map(h => `<li>${h}</li>`).join('')}</ul></li></ul>`
                : `<div style="display:flex; gap:60px; align-items:flex-start;">${htmlSemua.map(h => `<ul><li>${h}</li></ul>`).join('')}</div>`;
            return { ada: true, judul: 'Belah ' + d.name, isi };
        };

        { const bt = document.getElementById('btnSegerakPokok'); if (bt) {
            // Akaun adik-beradik yang sudah dipautkan (sayaInduk = false) atau mempunyai tanda pengundang pada nod Induk
            if (!sayaInduk || kPusat.diri.anak_saudara_dari || (kPusat.diri.sibling_of && kPusat.diri.link_owner)) bt.style.display = '';
            else if (penggunaSemasa) pautanPengundang(penggunaSemasa.uid).then(l => { if (l) bt.style.display = ''; }).catch(e => console.warn('pautanPengundang', e));
        } }
        const sisi = [];
        const adikAnakSaudara = !sayaInduk && sasaranIdPusat === indukRootId && !!kInduk.diri.anak_saudara_dari && !sembunyi.includes(indukUid);
        const belahKhas = (mod === 'saya' || mod === 'semua') && (kPusat.diri.anak_saudara_dari || adikAnakSaudara) ? binaBelahSaudara() : null;
        if (belahKhas) sisi.push(belahKhas);
        else if (mod === 'saya' || mod === 'semua') {
            const { senarai, sisa } = ibuBapaSaya();
            let susunanOrangDiri = susunKiri([kPusat.diri, ...kPusat.pasangan]);
            sisi.push(binaSisi('Belah ' + kPusat.diri.name, { k: kPusat, orang: susunanOrangDiri, penentu: kPusat.diri }, senarai, sisa, sasaranIdPusat));
        }

        if (mod === 'pasangan' || mod === 'semua') {
            kPusat.pasangan.forEach((p, i) => {
                const { senarai, sisa } = cariIbuBapa(p.id, [kPusat.mertua, ...KUNCI_ATAS_MERTUA.map(k => kPusat[k])], i === 0);
                let susunanOrangPsg = susunKiri([p, kPusat.diri]);
                const s = binaSisi('Belah ' + p.name, { k: kPusat, orang: susunanOrangPsg, penentu: p }, senarai, sisa, p.id, { adikPasangan: p.id });
                if (s.ada) sisi.push(s);
            });
        }

        // Nasab Keluarga Besar: Belah Pasangan - mertua ke atas, pasangan + adik-beradik pasangan (akaun dipautkan) + keturunan. Tanpa pasangan di setiap kotak.
        if (mod === 'nasab_pasangan') {
            kPusat.pasangan.forEach((p, i) => {
                const { senarai, sisa } = cariIbuBapa(p.id, [kPusat.mertua, ...KUNCI_ATAS_MERTUA.map(k => kPusat[k])], i === 0);
                const kP = Object.assign({}, kPusat, { diri: p });
                const s = binaSisi('Nasab Keluarga Besar: Belah ' + p.name, { k: kP, orang: [p], penentu: p }, senarai, sisa, p.id, { tanpaPasangan: true, adikPasangan: p.id });
                if (s.ada) sisi.push(s);
            });
        }

        // Waris cantuman yang BUKAN adik-beradik: pokok berasingan
        // Dimatikan: waris berpaut (Cari Waris) hanya disenaraikan di bahagian "Waris Berpaut", tidak dilukis dalam pokok ini.
        if (false && (mod === 'saya' || mod === 'semua')) {
            cantumLain.forEach(c => {
                if (sembunyi.includes(c.uid)) { hiddenList.push({ uid: c.uid, nama: c.k.diri.name }); return; }
                const lv = [c.k.ibuBapa, c.k.datukNenek, c.k.moyang, c.k.buyut, c.k.cakawari, c.k.cilawagi];
                const { senarai, sisa } = cariIbuBapa(c.k.diri.id, lv, true);
                const s = binaSisi('Waris Cantuman: ' + c.k.diri.name,
                    { k: c.k, orang: susunKiri([c.k.diri, ...c.k.pasangan]), penentu: c.k.diri },
                    senarai, sisa, c.k.diri.id);
                sisi.push(s);
            });
        }

        // ===== NASAB KELUARGA BESAR =====
        // Ayah/ibu ke atas; bapa/mak saudara + sepupu; adik-beradik + anak saudara; keturunan ke bawah. Tanpa pasangan.
        const nasabKhas = mod === 'nasab' && (kPusat.diri.anak_saudara_dari || adikAnakSaudara) ? binaBelahSaudara(true) : null;
        if (nasabKhas) { nasabKhas.judul = 'Nasab Keluarga Besar'; sisi.push(nasabKhas); }
        else if (mod === 'nasab') {
            const sasaranSebagaiAdik = !sayaInduk && sasaranIdPusat === indukRootId;
            const nodSaudara = (sayaInduk || sasaranSebagaiAdik) ? nodInduk : [];
            const o = { ayah: [], ibu: [], sepupu: [], duaPupuk: [], pasSepupu: [], anakSepupu: [], cucuSepupu: [] };
            nodSaudara.forEach(d => {
                const h = (d.relationship || '').toLowerCase();
                if (/^pasangan (anak |cucu )?sepupu/.test(h)) { o.pasSepupu.push(d); return; }
                if (/^anak sepupu/.test(h)) { o.anakSepupu.push(d); return; }
                if (/^cucu sepupu/.test(h)) { o.cucuSepupu.push(d); return; }
                if (h.startsWith('pasangan')) return;
                if (/(bapa|mak|ibu) saudara/.test(h)) (h.includes('belah ibu') ? o.ibu : o.ayah).push(d);
                else if (h === 'sepupu') o.sepupu.push(d);
                else if (h === 'dua pupuk') o.duaPupuk.push(d);
            });
            o.ayah.sort((a, b) => tarikh(a) - tarikh(b));
            o.ibu.sort((a, b) => tarikh(a) - tarikh(b));

            const { senarai, sisa } = ibuBapaSaya();
            const baris = binaSisi('Nasab Keluarga Besar', { k: kPusat, orang: [kPusat.diri], penentu: kPusat.diri },
                [], [], sasaranIdPusat, { tanpaPasangan: true, mentah: true });

            if (senarai.length === 0) {
                // Tiada ibu bapa direkod: hanya baris adik-beradik
                const htmlTunggal = baris.htmlList.map(h => `<ul><li>${h}</li></ul>`).join('');
                sisi.push({ ada: true, judul: 'Nasab Keluarga Besar', isi: `<div style="display:flex; gap:60px; align-items:flex-start;">${htmlTunggal}</div>` });
            } else {
                const ayahNod = senarai.find(lelaki) || null;
                const ibuNod = senarai.find(x => x !== ayahNod) || null;
                const kosong = { senarai: [], sisa: [] };
                const leluhurAyah = ayahNod ? cariIbuBapa(ayahNod.id, sisa, true) : kosong;
                const leluhurIbu = ibuNod ? cariIbuBapa(ibuNod.id, sisa, false) : kosong;

                // Bilangan tingkat leluhur di atas ayah/ibu (untuk menyelaraskan kedudukan ayah & ibu pada satu garis)
                const kedalaman = (lst, baki) => {
                    if (!lst.length) return 0;
                    const b = lst.find(lelaki) || lst[0];
                    const i = lst.find(x => x !== b);
                    let m = 0;
                    [b, i].forEach((p, idx) => {
                        if (!p) return;
                        const r = cariIbuBapa(p.id, baki, idx === 0);
                        m = Math.max(m, kedalaman(r.senarai, r.sisa));
                    });
                    return 1 + m;
                };
                const K = Math.max(kedalaman(leluhurAyah.senarai, leluhurAyah.sisa), kedalaman(leluhurIbu.senarai, leluhurIbu.sisa));

                const kotakLi = (nod, kelas, tajukKosong) => nod
                    ? `<li><div class="couple-wrapper ${kelas}"><div class="pillar">${binaKotak(nod)}</div></div></li>`
                    : `<li><div class="couple-wrapper ${kelas}"><div class="pillar"><div class="mh-card kosong"><div class="mh-avatar">${SVG}</div><div class="mh-details"><p class="mh-name">${tajukKosong}</p><p class="mh-info" style="font-size:10px;">Belum direkod</p></div></div></div></div></li>`;

                const saudaraLi = (u, kiri) => {
                    const anakU = o.sepupu.filter(sp => sp.ref_id === u.id);
                    const idAnakU = new Set(anakU.map(c => c.id));
                    const anakSepU = o.anakSepupu.filter(c => idAnakU.has(c.ref_id));
                    const idASU = new Set(anakSepU.map(c => c.id));
                    const cucuSepU = o.cucuSepupu.filter(c => idASU.has(c.ref_id));
                    const idCSU = new Set(cucuSepU.map(c => c.id));
                    const psgSepU = o.pasSepupu.filter(p => idAnakU.has(p.ref_id) || idASU.has(p.ref_id) || idCSU.has(p.ref_id));
                    const kU = { diri: u, menantu: psgSepU, turun: anakU.length ? [anakU, anakSepU.length ? anakSepU : o.duaPupuk, cucuSepU, [], []] : [[], [], [], [], []] };
                    return `<li>${binaRumahMenegak(kU, u, [], false, kiri)}</li>`;
                };

                const liKiri = o.ayah.map(u => saudaraLi(u, true)).join('') + kotakLi(ayahNod, 'nasab-bapa', 'Ayah');
                const liKanan = kotakLi(ibuNod, 'nasab-ibu', 'Ibu') + o.ibu.map(u => saudaraLi(u, false)).join('');

                const ancHtml = (ld) => ld.senarai.length ? binaIbuBapaAtas(ld.senarai, ld.sisa) : '';
                const kolum = (kelasSisi, ld, lis) =>
                    `<div class="nasab-kolum ${kelasSisi}"><div class="nasab-anc">${ancHtml(ld)}</div><ul class="nasab-ul ${ld.senarai.length ? 'ada-leluhur' : 'tanpa-bar'}">${lis}</ul></div>`;

                const isi = `<div class="nasab-wrap" style="--k:${K}"><div class="nasab-atas">`
                    + kolum('nasab-k-kiri', leluhurAyah, liKiri)
                    + '<div class="nasab-sambung"></div>'
                    + kolum('nasab-k-kanan', leluhurIbu, liKanan)
                    + `</div><div class="nasab-bawah"><ul>${baris.htmlList.map(h => `<li>${h}</li>`).join('')}</ul></div></div>`;
                sisi.push({ ada: true, judul: 'Nasab Keluarga Besar', isi });
            }
        }

        if (sisi.length === 0) {
            ruang.innerHTML = '<p>Belum ada maklumat belah pasangan. Tambah Bapa/Ibu Mertua atau jemput adik-beradik pasangan.</p>';
            return;
        }

        const tunjukJudul = sisi.length > 1;
        let htmlSisi = '';

        for (let i = 0; i < sisi.length; i++) {
            let tajuk = '';
            if (tunjukJudul) {
                tajuk = '<h3 class="judul-belah">' + esc(sisi[i].judul) + '</h3>';
            }
            htmlSisi += '<div class="sisi-pokok">' + tajuk + sisi[i].isi + '</div>';
        }

        // Selaraskan kolum Belah Ayah / Belah Ibu (hanya paparan nasab): leluhur tepat di atas barisan, jurang tengah secukupnya
        const rapikanNasab = () => {
            const wrap = ruang.querySelector('.nasab-wrap');
            if (!wrap) return;
            const zoomAsal = ruang.style.zoom;
            ruang.style.zoom = 1;
            const atas = wrap.querySelector('.nasab-atas');
            const bawah = wrap.querySelector('.nasab-bawah');
            const kolKiri = wrap.querySelector('.nasab-k-kiri');
            const sambung = wrap.querySelector('.nasab-sambung');
            sambung.style.width = '0px';
            kolKiri.style.marginLeft = '0px';
            bawah.style.marginLeft = '0px';
            const lebih = { kiri: 0, kanan: 0 };
            ['kiri', 'kanan'].forEach(sisiNama => {
                const kol = wrap.querySelector('.nasab-k-' + sisiNama);
                const anc = kol.querySelector(':scope > .nasab-anc > .couple-wrapper');
                const ul = kol.querySelector(':scope > .nasab-ul');
                if (!anc || !ul) return;
                anc.style.transform = '';
                const a = anc.getBoundingClientRect(), u = ul.getBoundingClientRect();
                const dx = (u.left + u.width / 2) - (a.left + a.width / 2);
                anc.style.transform = `translateX(${dx}px)`;
                if (sisiNama === 'kiri') lebih.kiri = Math.max(0, (a.right + dx) - u.right);
                else lebih.kanan = Math.max(0, u.left - (a.left + dx));
            });
            const G = Math.ceil(lebih.kiri + lebih.kanan);
            sambung.style.width = G + 'px';
            // Letakkan baris adik-beradik tepat di bawah titik ayah-ibu
            const jun = (sambung.getBoundingClientRect().left - atas.getBoundingClientRect().left) + G / 2;
            const lebarBawah = bawah.getBoundingClientRect().width;
            const ml = jun - lebarBawah / 2;
            if (ml >= 0) bawah.style.marginLeft = ml + 'px';
            else kolKiri.style.marginLeft = (-ml) + 'px';
            // Garisan suami-isteri ayah & ibu: satu garisan, diukur terus dari kedudukan sebenar kad
            const kb = wrap.querySelector('.nasab-bapa .mh-card'), ki = wrap.querySelector('.nasab-ibu .mh-card');
            if (kb && ki) {
                const s = sambung.getBoundingClientRect(), cb = kb.getBoundingClientRect(), ci = ki.getBoundingClientRect();
                sambung.style.setProperty('--gy', Math.round((cb.top + cb.height / 2) - s.top - 0.5) + 'px');
                sambung.style.setProperty('--gx', Math.round(cb.right - s.left) + 'px');
                sambung.style.setProperty('--gw', Math.round(ci.left - cb.right) + 'px');
            }
            ruang.style.zoom = zoomAsal;
        };

        // Tulang belakang senarai anak menegak: satu garisan setiap senarai, hujungnya tepat pada garis pendek baris terakhir
        const rapikanSpine = () => {
            const zoomAsal = ruang.style.zoom;
            ruang.style.zoom = 1;
            ruang.querySelectorAll('.anak-menegak').forEach(l => {
                const baris = l.querySelectorAll(':scope > .baris-anak');
                if (!baris.length) return;
                const akhir = baris[baris.length - 1];
                const topStub = parseFloat(getComputedStyle(akhir, '::before').top) || 27;
                const h = akhir.getBoundingClientRect().top - l.getBoundingClientRect().top + topStub + 1;
                l.style.setProperty('--spine', Math.round(h) + 'px');
            });
            ruang.style.zoom = zoomAsal;
        };

        let htmlBar = '';
        if (hiddenList.length > 0) {
            let senaraiSembunyi = hiddenList.map(h => `${esc(h.nama)} <button onclick="window.paparAkaun('${esc(h.uid)}')">Papar</button>`).join(' ');
            htmlBar = `<div class="bar-sembunyi">Disembunyikan: ${senaraiSembunyi}</div>`;
        }

        ruang.innerHTML = `<div class="tree pokok-besar${mod === 'semua' ? ' susun-atas-bawah' : ''}">${htmlSisi}</div>${htmlBar}`;
        if (sebagai) { const bt = document.getElementById('btnSegerakPokok'); if (bt) bt.style.display = 'none'; }
        else window.muatSenaraiWaris('senaraiWarisBesar');
        window.jarakkanKotak(document.getElementById('ruangAutoLayout'));
        rapikanNasab();
        rapikanSpine();
        window.autoMuat();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { setTimeout(() => { const r = document.getElementById('ruangAutoLayout'); if (r && r.querySelector('.mh-card')) { window.jarakkanKotak(r); window.autoMuat(); } }, 400); });

    } catch (error) {
        console.error(error);
        ruang.innerHTML = `<p style="color:red;">Gagal menjana pokok besar: ${esc(error.message)}</p>`;
    }
};

// --- 12. ZOOM POKOK ---
let zoomSemasa = 1;
let kekalZoom = false;
const ZOOM_MIN = 0.15, ZOOM_MAX = 2.5;

const terapZoom = (z) => {
    zoomSemasa = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
    document.getElementById('ruangAutoLayout').style.zoom = zoomSemasa;
    document.getElementById('labelZoom').innerText = Math.round(zoomSemasa * 100) + '%';
};

window.zoomMasuk = () => terapZoom(zoomSemasa * 1.2);
window.zoomKeluar = () => terapZoom(zoomSemasa / 1.2);

// Muat lebar skrin (tak pernah membesarkan melebihi 100%)
window.autoMuat = (paksa = false) => {
    if (kekalZoom && paksa !== true) { kekalZoom = false; terapZoom(zoomSemasa); return; }
    kekalZoom = false;
    const ruang = document.getElementById('ruangAutoLayout');
    const pokok = ruang.querySelector('.tree');
    if (!pokok) return;
    ruang.style.zoom = 1;
    const lebarSedia = document.getElementById('kertasCetak').clientWidth - 80;
    terapZoom(Math.min(1, lebarSedia / pokok.scrollWidth));
};

// Ctrl + roda tetikus = zoom
document.addEventListener('wheel', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const kertas = document.getElementById('kertasCetak');
    if (!kertas || !kertas.contains(e.target)) return;
    e.preventDefault();
    terapZoom(zoomSemasa * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
}, { passive: false });

// --- 13. PAN (SERET) & PINCH-ZOOM PADA KERTAS ---
(() => {
    const kertas = () => document.getElementById('kertasCetak');
    let tarik = null;

    document.addEventListener('mousedown', (e) => {
        const k = kertas();
        if (!k || e.button !== 0 || !k.contains(e.target)) return;
        if (e.target.closest('button, select, a, input, textarea')) return;
        tarik = { x: e.clientX, y: e.clientY, sl: k.scrollLeft, st: k.scrollTop };
        k.classList.add('sedang-tarik');
    });
    document.addEventListener('mousemove', (e) => {
        if (!tarik) return;
        const k = kertas();
        if (!k) return;
        k.scrollLeft = tarik.sl - (e.clientX - tarik.x);
        k.scrollTop = tarik.st - (e.clientY - tarik.y);
    });
    const lepas = () => {
        if (!tarik) return;
        tarik = null;
        const k = kertas();
        if (k) k.classList.remove('sedang-tarik');
    };
    document.addEventListener('mouseup', lepas);
    window.addEventListener('blur', lepas);

    // --- RODA TETIKUS = ZOOM (ke arah kursor). Menggantikan blok "Ctrl + roda tetikus" lama ---
    document.addEventListener('wheel', (e) => {
        const k = kertas();
        if (!k || !k.contains(e.target)) return;
        const modal = document.getElementById('modalPreview');
        if (modal && modal.classList.contains('hidden')) return;
        e.preventDefault();
        e.stopPropagation();                       // elak pengendali Ctrl+roda lama berjalan sekali lagi
        const r = k.getBoundingClientRect();
        const px = e.clientX - r.left, py = e.clientY - r.top;
        const fx = (k.scrollLeft + px) / k.scrollWidth;
        const fy = (k.scrollTop + py) / k.scrollHeight;
        const d = Math.max(-200, Math.min(200, e.deltaY));
        terapZoom(zoomSemasa * Math.exp(-d * 0.0015));
        k.scrollLeft = fx * k.scrollWidth - px;    // kekalkan titik di bawah kursor
        k.scrollTop = fy * k.scrollHeight - py;
    }, { passive: false, capture: true });

    // Cubit dua jari = zoom (telefon). Satu jari = skrol biasa.
    let jarak0 = null, zoom0 = 1;
    const jarakJari = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    document.addEventListener('touchstart', (e) => {
        const k = kertas();
        if (!k || e.touches.length !== 2 || !k.contains(e.target)) return;
        jarak0 = jarakJari(e); zoom0 = zoomSemasa;
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
        if (jarak0 === null || e.touches.length !== 2) return;
        e.preventDefault();
        terapZoom(zoom0 * jarakJari(e) / jarak0);
    }, { passive: false });
    document.addEventListener('touchend', (e) => { if (e.touches.length < 2) jarak0 = null; });
})();

// ==========================================
// 11.5 ENJIN PENUKARAN IDENTITI (PIVOT KELUARGA) - DIBETULKAN
// ==========================================
window.jalankanFaraid = () => {
    if (!document.getElementById('pilihanMatiFaraid')) return;
    if (!window.dataAhliFaraid || window.dataAhliFaraid.length === 0) return;
    
    let targetId = document.getElementById('pilihanMatiFaraid').value;
    let docsData = window.dataAhliFaraid;
    let mappedData = []; 
    
    // Jika Diri Sendiri dipilih, hantar data asal terus ke kalkulator
    if (targetId === 'root' || targetId === '') {
        window.kiraFaraidAuto(docsData);
        return;
    } 
    
    let target = docsData.find(d => d.id === targetId);
    if (!target) return;
    
    let targetRel = (target.relationship || '').toLowerCase();
    
    docsData.forEach(d => {
        let dRel = (d.relationship || '').toLowerCase();
        // Jantina yang belum diisi diteka daripada hubungan (abang/kakak)
        if (!d.gender) d = { ...d, gender: /abang/.test(dRel) ? 'L' : (/kakak/.test(dRel) ? 'P' : d.gender) };
        
        if (d.id === targetId) {
            // Mangsa / Si Mati yang dipilih dijadikan Induk
            mappedData.push({ ...d, is_root: true, relationship: 'Diri Sendiri' });
        } else {
            let newRel = '';
            
            // --- JIKA SI MATI ADALAH PASANGAN (ISTERI / SUAMI) ---
            if (targetRel === 'isteri' || targetRel === 'suami') {
                if (d.is_root) newRel = targetRel === 'isteri' ? 'Suami' : 'Isteri';
                // FIX: Semua Anak, Cucu, Cicit kepada Diri Sendiri juga dianggap keturunan kepada Pasangan
                else if (dRel === 'anak' || dRel === 'cucu' || dRel === 'cicit') newRel = dRel === 'anak' ? 'Anak' : (dRel === 'cucu' ? 'Cucu' : 'Cicit'); 
                else if (dRel.includes('mertua')) newRel = dRel.includes('bapa') ? 'Bapa' : 'Ibu'; // Mertua bos adalah ibubapa pasangan
            }
            // --- JIKA SI MATI ADALAH IBU ATAU BAPA ---
            else if (targetRel === 'ayah' || targetRel === 'ibu') {
                if (d.is_root) newRel = 'Anak'; // Diri Sendiri jadi Anak
                else if (targetRel === 'ayah' && dRel === 'ibu') newRel = 'Isteri';
                else if (targetRel === 'ibu' && dRel === 'ayah') newRel = 'Suami';
                else if (dRel === 'datuk') newRel = 'Bapa';
                else if (dRel === 'nenek') newRel = 'Ibu';
                else if ((dRel.includes('adik') || dRel.includes('abang') || dRel.includes('kakak')) && !dRel.includes('pasangan')) newRel = 'Anak'; // Adik beradik bos adalah Anak kepada ibu bapa bos
            }
            // --- JIKA SI MATI ADALAH MERTUA ---
            else if (targetRel.includes('mertua')) {
                if (dRel === 'isteri' || dRel === 'suami') newRel = 'Anak'; // Pasangan bos adalah Anak kepada mertua
                else if (targetRel === 'bapa mertua' && dRel === 'ibu mertua') newRel = 'Isteri';
                else if (targetRel === 'ibu mertua' && dRel === 'bapa mertua') newRel = 'Suami';
                else if (/(abang|kakak|adik)\s*pasangan$/.test(dRel.trim())) newRel = 'Anak'; // adik-beradik pasangan juga anak kepada mertua
            }
            
            // Jika hubungan baru berjaya dikenal pasti, masukkan ke senarai
            if (newRel !== '') {
                mappedData.push({ ...d, is_root: false, relationship: newRel });
            }
        }
    });
    
    // Hantar data yang telah "diterjemah" ke Enjin Faraid Pintar
    window.kiraFaraidAuto(mappedData);
};

// ==========================================
// 12. ENJIN FARAID PINTAR (OTOMATIS - 100% LOGIK AQMS)
// ==========================================
window.kiraFaraidAuto = (docs) => {
    let isteriCount = 0, suamiCount = 0;
    let bapa = 0, ibu = 0, datuk = 0, nenek = 0;
    let al = 0, ap = 0;
    let adikLelaki = 0, adikPerempuan = 0; // Tambahan untuk Waris Kedua
    let jantinaInduk = 'L'; // Asumsi Default Lelaki
    const tidakDikira = [];  // waris yang tidak dikira beserta sebab, dipaparkan kepada pengguna
    window.__faraidTakDikira = tidakDikira;

    // 1. Imbas seluruh senarai keluarga dari database
   // 1. Imbas seluruh senarai keluarga dari database
    docs.forEach(d => {
        // A: Jika ini adalah si mati (Induk), dapatkan jantinanya. Si mati bukan penerima!
        if (d.is_root) { 
            jantinaInduk = d.gender || 'L'; 
            return; // Berhenti di sini untuk orang ini, teruskan ke orang seterusnya
        }
        
       // B: HALANG WARIS MENINGGAL DUNIA. Tarikh lahir tidak diwajibkan (ramai ahli hidup belum diisi tarikh lahir)
        let rel = (d.relationship || '').toLowerCase();
        const waris = (/^(anak|abang|kakak|adik|adik-beradik)/.test(rel) || rel.includes('adik')) && !/pasangan/.test(rel) && !rel.includes('mertua');
        if (d.status === 'meninggal') {
            if (waris) tidakDikira.push(`${d.name} (meninggal dunia)`);
            return; // Berhenti di sini, dia takkan dikira dalam isteriCount, bapa, dll
        }

        let gen = d.gender || (rel.includes('abang') ? 'L' : (rel.includes('kakak') ? 'P' : undefined));
        if (waris && gen !== 'L' && gen !== 'P' && !(rel.includes('mertua') || /(abang|kakak|adik) pasangan$/.test(rel))) tidakDikira.push(`${d.name} (jantina belum ditetapkan)`);
        if (rel.includes('mertua') || /(abang|kakak|adik) pasangan$/.test(rel)) return; // belah pasangan bukan waris

        if (rel === 'isteri') isteriCount++;
        else if (rel === 'suami') suamiCount++;
        else if (rel === 'ayah' || rel === 'bapa') bapa = 1;
        else if (rel === 'ibu') ibu = 1;
        else if (rel.includes('datuk')) datuk = 1;
        else if (rel.includes('nenek')) nenek++;
        else if (rel === 'anak') {
            if (gen === 'L') al++;
            else if (gen === 'P') ap++;
        }
        else if (rel.includes('adik') || rel.includes('abang') || rel.includes('kakak')) {
            if (gen === 'L') adikLelaki++;
            else if (gen === 'P') adikPerempuan++;
        }
    });

    // Halang logik bercanggah dengan jantina Diri Sendiri
    if (jantinaInduk === 'P') isteriCount = 0;
    if (jantinaInduk === 'L') suamiCount = 0;

    const hasChild = (al + ap) > 0;
    const hasSiblings = (adikLelaki + adikPerempuan) >= 2;
    let results = [];
    let BASE = 24;
    let sumFardu = 0;

    // 2. PENGIRAAN FARDU
    if (isteriCount > 0) {
        results.push({ name: isteriCount > 1 ? `${isteriCount} Isteri` : 'Isteri', share: hasChild ? 3 : 6, type: 'Fardu', color: '#1abc9c' });
    }
    if (suamiCount > 0) {
        results.push({ name: 'Suami', share: hasChild ? 6 : 12, type: 'Fardu', color: '#1abc9c' });
    }
    if (ibu > 0) {
        let ibuShare = (hasChild || hasSiblings) ? 4 : 8; // 1/6 atau 1/3
        results.push({ name: 'Ibu', share: ibuShare, type: 'Fardu', color: '#3498db' });
    } else if (nenek > 0) {
        results.push({ name: 'Nenek', share: 4, type: 'Waris Ganti (Ibu)', color: '#2980b9' });
    }
    if (bapa > 0) {
        results.push({ name: 'Bapa', share: 4, type: 'Fardu', color: '#2563eb' });
    } else if (datuk > 0) {
        results.push({ name: 'Datuk', share: 4, type: 'Waris Ganti (Bapa)', color: '#818cf8' });
    }

    sumFardu = results.reduce((acc, r) => acc + r.share, 0);
    let remaining = BASE - sumFardu;

    // AUL (Penyebut meningkat jika jumlah fardu melebihi asalnya)
    if (remaining < 0) {
        results.forEach(r => { r.base = sumFardu; });
        remaining = 0;
        BASE = sumFardu;
    } else {
        results.forEach(r => { r.base = BASE; });
    }

    // 3. PENGIRAAN ASABAH (ANAK-ANAK)
    if (al > 0 || ap > 0) {
        if (al === 0) {
            // Hanya anak perempuan (Fardu)
            let share = ap === 1 ? 12 : 16;
            if (remaining < share) {
                sumFardu += share;
                results.push({ name: ap > 1 ? `${ap} Anak Perempuan` : 'Anak Perempuan', share: share, base: sumFardu, type: 'Fardu', color: '#ec4899' });
                results.forEach(r => r.base = sumFardu);
                BASE = sumFardu;
                remaining = 0;
            } else {
                results.push({ name: ap > 1 ? `${ap} Anak Perempuan` : 'Anak Perempuan', share: share, base: BASE, type: 'Fardu', color: '#ec4899' });
                remaining -= share;
            }
        } else {
            // Asabah Bil Ghayr (Lelaki : Perempuan = 2 : 1)
            let totalParts = (al * 2) + ap;
            if (remaining > 0 && totalParts > 0) {
                let shareAL = (remaining * (al * 2)) / totalParts;
                let shareAP = (remaining * ap) / totalParts;
                if (al > 0) results.push({ name: al > 1 ? `${al} Anak Lelaki` : 'Anak Lelaki', share: shareAL, base: BASE, type: 'Asabah', color: '#6366f1' });
                if (ap > 0) results.push({ name: ap > 1 ? `${ap} Anak Perempuan` : 'Anak Perempuan', share: shareAP, base: BASE, type: 'Asabah', color: '#ec4899' });
                remaining = 0;
            }
        }
    }

    // 4. BAKI (ASABAH BAPA / ADIK BERADIK / BAITULMAL)
    if (remaining > 0) {
        if (bapa > 0) {
            let b = results.find(r => r.name === 'Bapa');
            b.share += remaining;
            b.type = 'Fardu + Asabah';
            remaining = 0;
            
        } else if (datuk > 0) {
            let d = results.find(r => r.name === 'Datuk');
            d.share += remaining;
            d.type = 'Fardu + Asabah';
            remaining = 0;
            
        } else if (adikLelaki > 0 || adikPerempuan > 0) {
            // Adik beradik ambil asabah jika tiada anak lelaki & tiada bapa
            let totalParts = (adikLelaki * 2) + adikPerempuan;
            if (totalParts > 0) {
                if (adikLelaki > 0) results.push({ name: adikLelaki > 1 ? `${adikLelaki} Adik Beradik Lelaki` : 'Adik Beradik Lelaki', share: (remaining * (adikLelaki * 2)) / totalParts, base: BASE, type: 'Asabah (Waris Kedua)', color: '#9333ea' });
                if (adikPerempuan > 0) results.push({ name: adikPerempuan > 1 ? `${adikPerempuan} Adik Beradik Perempuan` : 'Adik Beradik Perempuan', share: (remaining * adikPerempuan) / totalParts, base: BASE, type: 'Asabah (Waris Kedua)', color: '#c084fc' });
                remaining = 0;
            }
        } else {
            // LOGIK BAITULMAL: Jika tak ada langsung waris lelaki untuk habiskan baki
            results.push({ name: 'Baitulmal / Baki', share: remaining, base: BASE, type: 'Baki Belum Diagih', color: '#94a3b8' });
            remaining = 0;
        }
    }

    window.renderFaraidHtml(results);
};

// 13. RENDER KAD FARAID KE HTML
window.renderFaraidHtml = (results) => {
    const box = document.getElementById('ruangKiraanFaraid');
    if (!box) return;

    if (results.length === 0) {
        box.innerHTML = `<p style="font-size:13px; color:#7f8c8d; text-align:center; padding: 20px 0;">Sila tambah waris utama (Anak/Pasangan/Ibu/Bapa) untuk melihat kiraan Faraid.</p>`;
        return;
    }

    let html = `<div style="display:flex; flex-direction:column; gap:12px;">`;
    results.forEach(r => {
        let perc = ((r.share / r.base) * 100).toFixed(1);
        let shareVal = Math.round(r.share * 100) / 100;
        
        html += `
        <div style="background:#fff; border:1px solid #e0e6ed; border-radius:10px; padding:12px 15px; display:flex; justify-content:space-between; align-items:center; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
            <div style="flex:1;">
                <div style="font-weight:800; color:#2c3e50; font-size:14px; margin-bottom: 2px;">${r.name}</div>
                <div style="font-size:10px; font-weight:700; color:#95a5a6; text-transform:uppercase; letter-spacing: 0.5px;">${r.type}</div>
            </div>
            <div style="text-align:right;">
                <div style="font-weight:800; color:#27ae60; font-size:15px;">${shareVal}/${r.base} <span style="font-weight:600; color:#bdc3c7; font-size:12px;">(${perc}%)</span></div>
                <div style="width:70px; height:6px; background:#ecf0f1; border-radius:3px; margin-top:6px; float:right; overflow:hidden;">
                    <div style="width:${perc}%; height:100%; background:${r.color};"></div>
                </div>
            </div>
        </div>`;
    });
    html += `</div>`;
    const tak = window.__faraidTakDikira || [];
    if (tak.length) html += `<div style="margin-top:10px;font-size:11px;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:8px 10px;line-height:1.5;"><b>Tidak dikira:</b> ${tak.map(t => String(t).replace(/[<>&]/g, '')).join('; ')}.<br>Kemas kini status/jantina melalui butang Edit supaya dikira.</div>`;
    box.innerHTML = html;
};

// =========================================================
// ENJIN CARIAN NASAB GLOBAL & MESEJ (VERSI PUSAT FOKUS DINAMIK)
// =========================================================

window.ujiCarianNasabLama_TIDAK_DIGUNA = async () => {
    const hasilContainer = document.getElementById('hasilCarianNasab');
    const carianAsal = document.getElementById('inputCarianNama').value.trim();
    const namaCari = carianAsal.toLowerCase();
    
    const negeriCari = document.getElementById('inputCarianNegeri').value;
    const bandarCari = document.getElementById('inputCarianBandar').value.trim().toLowerCase();

    if (!namaCari) {
        alert("Sila taip sekurang-kurangnya nama untuk mula mencari.");
        return;
    }

    hasilContainer.innerHTML = '<p style="text-align:center; color:#64748b; padding:20px;">Memeriksa salasilah seluruh negara... <i class="fa-solid fa-spinner fa-spin"></i></p>';

    try {
        // 1. Tarik semua data dari database (Sekali Sahaja)
        const nodesRef = collection(db, "mynasab_nodes");
        const snapNodes = await getDocs(query(nodesRef));
        
        let semuaNodesGlobal = [];
        snapNodes.forEach(doc => {
            semuaNodesGlobal.push({ ...doc.data(), id: doc.id });
        });

        const myUid = window.penggunaSemasa ? window.penggunaSemasa.uid : "tiada_uid";
        
        // 2. Tapis dan cari Node individu yang namanya sepadan
        let senaraiMatch = [];
        semuaNodesGlobal.forEach(node => {
            const namaNode = (node.name || '').toLowerCase();
            // Halang carian diri sendiri dan pastikan nama padan
            if (node.owner_uid !== myUid && namaNode.includes(namaCari)) {
                senaraiMatch.push(node);
            }
        });

        if (senaraiMatch.length === 0) {
            hasilContainer.innerHTML = '<p style="text-align:center; color:#ef4444; padding:20px; font-weight:bold;">Tiada rekod waris ditemui yang sepadan dengan carian ini.</p>';
            return;
        }

        let htmlHasil = '';
        let jumlahJumpa = 0;

        // 3. Proses setiap ahli yang dijumpai (Fokus Node)
        for (const focusNode of senaraiMatch) {
            const ownerUid = focusNode.owner_uid;
            
            // Dapatkan akaun tuan rumah yang pegang data ini
            const userRef = doc(db, "mynasab_users", ownerUid);
            const userSnap = await getDoc(userRef);
            
            if (userSnap.exists()) {
                const userData = userSnap.data();
                const namaAkaunKhas = userData.name || 'Akaun Tanpa Nama';

                // Asingkan senarai ahli khusus untuk keluarga akaun ini sahaja
                const senaraiKeluargaIni = semuaNodesGlobal.filter(n => n.owner_uid === ownerUid);
                const rootNode = senaraiKeluargaIni.find(n => n.is_root === true || n.relationship === "Diri Sendiri (Induk)");
                
                let namaIndividu = rootNode ? rootNode.name : "";
                
                // Paparan Nama Akaun (Cth: Dahanis Famili (Hasnawi Bin Che Harun))
                let paparanAkaun = namaAkaunKhas;
                if (namaIndividu && namaIndividu.toLowerCase() !== namaAkaunKhas.toLowerCase()) {
                    paparanAkaun = `${namaAkaunKhas} (${namaIndividu})`;
                }

                const padanNegeri = negeriCari === "" || (userData.negeri === negeriCari);
                const padanBandar = bandarCari === "" || (userData.bandar || '').toLowerCase().includes(bandarCari);

                if (padanNegeri && padanBandar) {
                    
                    // Panggil fungsi penjana Nasab berpusatkan ahli yang dicari (focusNode)
                    const kotakNasabPenuh = binaRantaianNasabFokus(focusNode, senaraiKeluargaIni, rootNode);
                    
                    htmlHasil += `
                        <div class="hasil-card" style="background:#fff; border:1px solid #e2e8f0; padding:15px; border-radius:10px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
                            <div style="flex:1; padding-right:10px;">
                                <h4 style="margin:0 0 5px 0; color:#334155; font-size:14px; line-height:1.4;">
                                    Akaun myNasab: <strong style="color:#8e44ad;">${paparanAkaun}</strong><br>
                                    Individu Dijumpai: <strong style="font-size:16px; color:#0f172a;">${focusNode.name}</strong>
                                </h4>
                                
                                ${kotakNasabPenuh}
                                
                                <small style="color:#64748b;"><i class="fa-solid fa-location-dot" style="color:#f87171;"></i> ${userData.bandar || 'Tidak dinyatakan'}, ${userData.negeri || 'Tidak dinyatakan'}</small>
                            </div>
                            <button onclick="bukaMesejNasab('${ownerUid}', '${paparanAkaun.replace(/'/g, "\\'")}')" class="btn-action" style="background:#3b82f6; color:white; padding:8px 15px; font-size:12px; border-radius:6px; cursor:pointer; border:none; display:flex; gap:5px; align-items:center; white-space:nowrap; height:fit-content;">
                                <i class="fa-regular fa-paper-plane"></i> Hantar Mesej
                            </button>
                        </div>
                    `;
                    jumlahJumpa++;
                }
            }
        }

        if (jumlahJumpa === 0) {
            hasilContainer.innerHTML = '<p style="text-align:center; color:#ef4444; padding:20px; font-weight:bold;">Terdapat padanan nama, tetapi tidak melepasi tapisan negeri/daerah.</p>';
        } else {
            hasilContainer.innerHTML = htmlHasil;
        }

    } catch (error) {
        console.error("Ralat Carian:", error);
        hasilContainer.innerHTML = '<p style="text-align:center; color:#ef4444; padding:20px;">Gagal menarik data. Sila semak sambungan internet anda.</p>';
    }
};

// =========================================================
// 2. Fungsi Pembantu: Jejak Nasab Berpusatkan Individu Dicari
// =========================================================
const binaRantaianNasabFokus = (focusNode, senaraiNodes, rootNode, mentah) => {
    try {
        if (!focusNode) return "Tiada Maklumat";

        // Tentukan jantina individu yang dicari secara pintar
        const cekLelaki = (n) => {
            if (n.gender === "L" || n.gender === "Lelaki") return true;
            if (n.gender === "P" || n.gender === "Perempuan") return false;
            const rel = (n.relationship || "").toLowerCase();
            if (rel.match(/ayah|suami|bapa|datuk|moyang|buyut|cakawari|cilawagi|abang/)) return true;
            if (rel.match(/ibu|isteri|emak|nenek|kakak/)) return false;
            return null; // Tidak diketahui
        };

        const isLelaki = cekLelaki(focusNode);
        const gelaranIbuBapa = (isLelaki === false) ? "Ibu" : "Ayah";

       // Fungsi cari Ibu & Bapa kepada sebarang Node
        const cariIbuBapaNode = (cNode) => {
            const rel = (cNode.relationship || "").toLowerCase();
            let bapa, ibu;
            
            if (cNode.is_root || rel.includes("diri sendiri")) {
                bapa = senaraiNodes.find(n => {
                    const r = (n.relationship || "").toLowerCase();
                    return (r === "ayah" || r === "bapa") && (n.ref_id === cNode.id || !n.ref_id || n.ref_id === "");
                });
                ibu = senaraiNodes.find(n => {
                    const r = (n.relationship || "").toLowerCase();
                    return (r === "ibu" || r === "emak") && (n.ref_id === cNode.id || !n.ref_id || n.ref_id === "");
                });
            
            } else if (rel === "isteri" || rel === "suami") {
                bapa = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "bapa mertua" && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
                ibu = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "ibu mertua" && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
            
            } else if (rel === "ayah" || rel === "bapa" || rel === "ibu" || rel === "emak") {
                // DILONGGARKAN: Cari Datuk/Nenek walaupun ref_id terikat pada Induk atau kosong
                bapa = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "datuk" && cekLelaki(n) === true && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
                ibu = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "nenek" && cekLelaki(n) === false && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
            
            } else if (rel === "datuk" || rel === "nenek") {
                // DILONGGARKAN: Cari Moyang walaupun ref_id terikat pada Induk atau kosong
                bapa = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "moyang" && cekLelaki(n) === true && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
                ibu = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "moyang" && cekLelaki(n) === false && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
            
            } else if (rel === "moyang") {
                bapa = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "buyut" && cekLelaki(n) === true && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
                ibu = senaraiNodes.find(n => (n.relationship || "").toLowerCase() === "buyut" && cekLelaki(n) === false && (n.ref_id === cNode.id || (rootNode && n.ref_id === rootNode.id) || !n.ref_id || n.ref_id === ""));
            
            } else if (rel === "anak") {
                let parent1 = senaraiNodes.find(n => n.id === cNode.ref_id);
                if (!parent1 && rootNode) parent1 = rootNode; 
                
                if (parent1) {
                    if (cekLelaki(parent1) === true) bapa = parent1;
                    else ibu = parent1;
                    
                    let spouse = senaraiNodes.find(n => {
                        const r = (n.relationship || "").toLowerCase();
                        return (r === "isteri" || r === "suami") && (n.ref_id === parent1.id || parent1.ref_id === n.id || n.is_root || parent1.is_root);
                    });
                    if (spouse) {
                        if (cekLelaki(spouse) === true) bapa = spouse;
                        else ibu = spouse;
                    }
                }
            }
            return { bapa, ibu };
        };
        
        // Fungsi Jejak Susur Galur ke Atas
        const traceNasab = (isBelahIbu) => {
            let rantaian = focusNode.name;
            let currentChild = focusNode;
            
            let parents = cariIbuBapaNode(currentChild);
            let parent1 = isBelahIbu ? parents.ibu : parents.bapa;

            if (parent1 && parent1.name) {
                let statusLelaki = cekLelaki(currentChild);
                let connector1 = (statusLelaki === true) ? " bin " : ((statusLelaki === false) ? " binti " : " bin/binti ");
                rantaian += connector1 + parent1.name;
                
                currentChild = parent1;
                
                let failsafe = 0;
                while(currentChild && failsafe < 5) {
                    failsafe++;
                    let nextParents = cariIbuBapaNode(currentChild);
                    let bapaSeterusnya = nextParents.bapa; 
                    
                    if (bapaSeterusnya && bapaSeterusnya.name) {
                        let statNext = cekLelaki(currentChild);
                        let connectorNext = (statNext === true) ? " bin " : ((statNext === false) ? " binti " : " bin/binti ");
                        rantaian += connectorNext + bapaSeterusnya.name;
                        currentChild = bapaSeterusnya;
                    } else {
                        break;
                    }
                }
            } else {
                rantaian += " (Tiada Maklumat)";
            }
            return rantaian;
        };

        let nasabBapa = traceNasab(false);
        let nasabIbu = traceNasab(true);

        // Cari Pasangan kepada Fokus Node
        const cariPasanganNode = (cNode) => {
            const rel = (cNode.relationship || "").toLowerCase();
            if (cNode.is_root || rel.includes("diri sendiri")) {
                return senaraiNodes.filter(n => n.relationship === "Isteri" || n.relationship === "Suami");
            } else if (rel === "isteri" || rel === "suami") {
                return senaraiNodes.filter(n => n.is_root || (n.relationship || "").toLowerCase().includes("diri sendiri"));
            } else if (rel === "ayah" || rel === "bapa") {
                return senaraiNodes.filter(n => n.relationship === "Ibu" || n.relationship === "Emak");
            } else if (rel === "ibu" || rel === "emak") {
                return senaraiNodes.filter(n => n.relationship === "Ayah" || n.relationship === "Bapa");
            } else if (rel.includes("datuk")) {
                return senaraiNodes.filter(n => n.relationship === "Nenek" && n.ref_id === cNode.ref_id);
            } else if (rel.includes("nenek")) {
                return senaraiNodes.filter(n => n.relationship === "Datuk" && n.ref_id === cNode.ref_id);
            } else if (rel === "anak") {
                return senaraiNodes.filter(n => n.relationship === "Menantu" && n.ref_id === cNode.id);
            }
            return [];
        };

        const pasangan = cariPasanganNode(focusNode);
        let teksPasangan = "Tiada Maklumat";
        if (pasangan.length > 0) {
            teksPasangan = pasangan.map(p => p.name).join(', ');
        }

        // Cari Anak-anak kepada Fokus Node
        const cariAnakNode = (cNode) => {
            const rel = (cNode.relationship || "").toLowerCase();
            if (cNode.is_root || rel.includes("diri sendiri")) {
                return senaraiNodes.filter(n => n.relationship === "Anak");
            } else if (rel === "isteri" || rel === "suami") {
                return senaraiNodes.filter(n => n.relationship === "Anak" && (n.ref_id === cNode.id || n.ref_id === (rootNode?rootNode.id:"") || !n.ref_id));
            } else if (rel === "ayah" || rel === "ibu" || rel === "bapa" || rel === "emak") {
                return senaraiNodes.filter(n => n.is_root || (n.relationship || "").toLowerCase().includes("diri sendiri") || n.relationship === "Adik-beradik" || n.relationship === "Abang" || n.relationship === "Kakak" || n.relationship === "Adik");
            } else if (rel.includes("datuk") || rel.includes("nenek")) {
                return senaraiNodes.filter(n => n.relationship === "Ayah" || n.relationship === "Ibu" || n.relationship === "Bapa Saudara" || n.relationship === "Ibu Saudara"); 
            } else if (rel === "anak") {
                return senaraiNodes.filter(n => n.relationship === "Cucu" && n.ref_id === cNode.id);
            }
            return [];
        };

        const anakAnak = cariAnakNode(focusNode);
        let teksAnak = "Tiada Maklumat";
        if (anakAnak.length > 0) {
            teksAnak = anakAnak.map(a => a.name).join(', ');
        }

        if (mentah) return { nb: nasabBapa, ni: nasabIbu, ps: teksPasangan, ak: teksAnak, gl: gelaranIbuBapa };
        return `
            <div style="margin:10px 0; font-size:12px; color:#064e3b; background:#ecfdf5; padding:12px; border-radius:8px; border:1px solid #a7f3d0; line-height:1.7;">
                <div style="margin-bottom:2px;"><strong style="color:#047857;">1. Nasab Bapa:</strong> ${nasabBapa}</div>
                <div style="margin-bottom:2px;"><strong style="color:#047857;">2. Nasab Ibu:</strong> ${nasabIbu}</div>
                <div style="margin-bottom:2px;"><strong style="color:#047857;">3. Pasangan:</strong> ${teksPasangan}</div>
                <div><strong style="color:#047857;">4. ${gelaranIbuBapa} Kepada:</strong> ${teksAnak}</div>
            </div>
        `;
    } catch (e) {
        console.error("Ralat bina nasab fokus", e);
        return `<div style="color:red; font-size:12px;">Gagal memuatkan profil keluarga</div>`; 
    }
};

// 3. Simpan UID Penerima ke Memori
window.bukaMesejNasab = (uidPenerima, namaPenerima) => {
    window.uidPenerimaSemasa = uidPenerima; 
    document.getElementById('namaPenerimaMesej').innerText = namaPenerima;
    document.getElementById('ruangMesejNasab').style.display = 'block';
    document.getElementById('ruangMesejNasab').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

// 4. Hantar Mesej ke Firebase
window.hantarMesejUjian = async () => {
    const teks = document.getElementById('teksMesejNasab').value;
    const penerimaUid = window.uidPenerimaSemasa; 
    
    if(!teks.trim()) {
        alert("Sila taip sesuatu mesej sebelum hantar.");
        return;
    }

    // Guna auth.currentUser dari Firebase (Cara paling selamat)
    const userAktif = auth.currentUser;

    if (!userAktif) {
        alert("Ralat: Sistem gagal mengesan sesi log masuk anda. Sila log masuk semula.");
        return;
    }

    try {
        await addDoc(collection(db, "mynasab_messages"), {
            penghantar_uid: userAktif.uid,
            penghantar_nama: userAktif.email.split('@')[0], 
            penerima_uid: penerimaUid,
            mesej: teks,
            tarikh: new Date().toISOString(),
            status_baca: false
        });

        alert("Mesej anda telah berjaya dihantar ke Peti Mesej waris!");
        window.tutupMesejNasab();
    } catch (error) {
        console.error("Ralat Hantar Mesej:", error);
        alert("Gagal: " + error.message);
    }
};

// =========================================================
// ENJIN PETI MESEJ (INBOX) & BALASAN
// =========================================================

// Buka Peti Mesej & Tarik Data
window.bukaPetiMesej = async () => {
    document.getElementById('modalPetiMesej').style.display = 'flex';
    const container = document.getElementById('senaraiPetiMesej');
    container.innerHTML = '<p style="text-align:center; color:#64748b; padding:20px;">Menyemak peti mesej... <i class="fa-solid fa-spinner fa-spin"></i></p>';

    const userAktif = window.penggunaSemasa || (typeof auth !== 'undefined' ? auth.currentUser : null);
    if (!userAktif) {
        container.innerHTML = '<p style="text-align:center; color:#ef4444;">Sila log masuk untuk melihat mesej.</p>';
        return;
    }

    try {
        const q = query(
            collection(db, "mynasab_messages"), 
            where("penerima_uid", "==", userAktif.uid), 
            orderBy("tarikh", "desc")
        );
        
        const snap = await getDocs(q);
        
        if (snap.empty) {
            container.innerHTML = `
                <div style="text-align:center; padding:30px 10px;">
                    <i class="fa-regular fa-folder-open" style="font-size:40px; color:#cbd5e1; margin-bottom:15px;"></i>
                    <p style="color:#64748b; font-weight:bold; margin:0;">Tiada mesej diterima setakat ini.</p>
                </div>`;
            return;
        }

        let htmlContent = '';
        snap.forEach(docSnap => {
            const data = docSnap.data();
            const idMesej = docSnap.id; // Ini ID sebenar dari Firebase
            
            const statusDot = data.status_baca ? '' : '<span style="display:inline-block; width:8px; height:8px; background:#ef4444; border-radius:50%; margin-left:8px;" title="Mesej Baru"></span>';
            const bgStyle = data.status_baca ? 'background:#ffffff; border:1px solid #e2e8f0;' : 'background:#f0fdf4; border:1px solid #86efac;';
            const formatTarikh = new Date(data.tarikh).toLocaleDateString('ms-MY', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
            
            // KITA GUNA CANTUMAN (+) SUPAYA SISTEM TAK KELIRU LAGI
            htmlContent += `
                <div style="padding:15px; border-radius:12px; margin-bottom:12px; ${bgStyle} box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid ${data.status_baca ? '#f1f5f9' : '#dcfce3'}; padding-bottom:8px;">
                        <strong style="color:#0f172a; font-size:14px;"><i class="fa-regular fa-user" style="color:#64748b; margin-right:5px;"></i> ${data.penghantar_nama} ${statusDot}</strong>
                        <small style="color:#64748b; font-size:11px;">${formatTarikh}</small>
                    </div>
                    <p style="margin:0; font-size:13px; color:#334155; line-height:1.6;">${data.mesej}</p>
                    
                    <div style="margin-top:12px; display:flex; justify-content:flex-end; gap:8px;">
                        <button onclick="paparKotakBalas('` + idMesej + `')" style="background:#3b82f6; color:white; border:none; padding:6px 12px; border-radius:6px; font-size:11px; font-weight:bold; cursor:pointer;">
                            <i class="fa-solid fa-reply"></i> Balas
                        </button>
                        
                        ${!data.status_baca ? `
                            <button onclick="tandakanMesejDibaca('` + idMesej + `')" style="background:#10b981; color:white; border:none; padding:6px 12px; border-radius:6px; font-size:11px; font-weight:bold; cursor:pointer;">
                                Tandakan Dibaca ✓
                            </button>
                        ` : ''}

<button onclick="padamMesej('` + idMesej + `')" style="background:#ef4444; color:white; border:none; padding:6px 12px; border-radius:6px; font-size:11px; font-weight:bold; cursor:pointer;">
                            Padam 🗑️
                        </button>
                        
                    </div>

                    <div id="kotakBalas_` + idMesej + `" style="display:none; margin-top:15px; background:#f8fafc; padding:10px; border-radius:8px; border:1px solid #e2e8f0;">
                        <textarea id="teksBalas_` + idMesej + `" rows="2" style="width:100%; border:1px solid #cbd5e1; border-radius:6px; padding:8px; font-size:12px; margin-bottom:8px; outline:none; box-sizing:border-box; font-family:inherit;" placeholder="Taip balasan..."></textarea>
                        <div style="text-align:right;">
                            <button onclick="hantarBalasanMesej('` + idMesej + `', '` + data.penghantar_uid + `')" style="background:#059669; color:white; border:none; padding:6px 15px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">
                                Hantar Balasan <i class="fa-solid fa-paper-plane ml-1"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = htmlContent;
        
    } catch (error) {
        console.error("Ralat Tarik Mesej:", error);
        container.innerHTML = `<p style="text-align:center; color:#ef4444; padding:20px;">Gagal memuatkan mesej. Ralat: ${error.message}</p>`;
    }
};

// Tutup Peti Mesej
window.tutupPetiMesej = () => {
    document.getElementById('modalPetiMesej').style.display = 'none';
};

// Tandakan mesej sebagai 'Telah Dibaca' di Firebase
window.tandakanMesejDibaca = async (docId) => {
    try {
        await updateDoc(doc(db, "mynasab_messages", docId), { status_baca: true });
        window.bukaPetiMesej(); // Refresh 
    } catch (error) { 
        console.error("Gagal update status:", error);
        alert("Ralat Firebase: " + error.message);
    }
};

// Buka tutup kotak balas
window.paparKotakBalas = (idMesej) => {
    const kotak = document.getElementById('kotakBalas_' + idMesej);
    if(kotak.style.display === 'none') {
        kotak.style.display = 'block';
    } else {
        kotak.style.display = 'none';
    }
};

// Hantar mesej balasan ke Firebase
window.hantarBalasanMesej = async (idMesej, uidPenerima) => {
    const teks = document.getElementById('teksBalas_' + idMesej).value;
    if(!teks.trim()) {
        alert("Sila taip sesuatu sebelum hantar balasan.");
        return;
    }

    const userAktif = window.penggunaSemasa || (typeof auth !== 'undefined' ? auth.currentUser : null);
    
    try {
        await addDoc(collection(db, "mynasab_messages"), {
            penghantar_uid: userAktif.uid,
            penghantar_nama: userAktif.email.split('@')[0], 
            penerima_uid: uidPenerima,
            mesej: teks,
            tarikh: new Date().toISOString(),
            status_baca: false
        });
        
        await updateDoc(doc(db, "mynasab_messages", idMesej), { status_baca: true });
        alert("Mesej balasan anda telah berjaya dihantar!");
        window.bukaPetiMesej(); 
        
    } catch (error) {
        console.error("Gagal balas mesej:", error);
        alert("Gagal menghantar balasan: " + error.message);
    }
};

window.padamMesej = async (mesejId) => {
    // Memunculkan popup konfirmasi
    const sahkan = confirm("Adakah anda pasti mahu memadam mesej ini?"); 
    
    if (sahkan) {
        try {
            // Memadam dokumen di Firebase
            await deleteDoc(doc(db, "mynasab_messages", mesejId));
            
            // KEMAS KINI PAPARAN: Panggil semula fungsi buka peti supaya mesej tadi ghaib dari skrin
            window.bukaPetiMesej(); 
            
        } catch (error) {
            console.error("Gagal memadam mesej:", error);
            alert("Ralat: Tidak dapat memadam mesej.");
        }
    }
};


// =========================================================
// SISTEM NOTIFIKASI MESEJ (REAL-TIME & APP BADGE)
// =========================================================
window.pantauMesejBaru = (uid) => {
    const q = query(
        collection(db, "mynasab_messages"),
        where("penerima_uid", "==", uid),
        where("status_baca", "==", false)
    );

    onSnapshot(q, (snapshot) => {
        const jumlahBaru = snapshot.docs.length;
        
        // 1. Kemas kini Lencana pada Butang Dalam Aplikasi
        const lencana = document.getElementById('lencanaMesejBaru');
        if (lencana) {
            if (jumlahBaru > 0) {
                lencana.style.display = 'inline-block';
                lencana.innerText = jumlahBaru;
            } else {
                lencana.style.display = 'none';
            }
        }

        // 2. Kemas kini Ikon di Telefon (App Badging API) & Tab Browser
        if (jumlahBaru > 0) {
            // Hanya tolak nombor ke ikon Home Screen JIKA dibuka sebagai Aplikasi (PWA)
            if (navigator.setAppBadge && window.matchMedia('(display-mode: standalone)').matches) {
                navigator.setAppBadge(jumlahBaru).catch(e => console.log("Badging API tidak disokong", e));
            }
            // Letak nombor di tab/favicon browser (Cth: "(2) myNasab")
            document.title = `(${jumlahBaru}) myNasab - Famili Pintar`;
        } else {
            // Buang nombor jika tiada mesej
            if (navigator.clearAppBadge && window.matchMedia('(display-mode: standalone)').matches) {
                navigator.clearAppBadge().catch(e => console.log("Badging API tidak disokong", e));
            }
            document.title = `myNasab - Famili Pintar`; 
        }
    });
};

// Pastikan arrayUnion diimport di bahagian atas fail app.js bos jika belum ada:
// import { arrayUnion } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// --- FUNGSI 1: HANTAR MESEJ (BIASA & PAUTAN) ---
window.hantarMesejSebenar = async () => {
    const teks = document.getElementById('teksMesejNasab').value;
    const jenis = document.getElementById('jenisMesejNasab').value;
    const uidPenerima = window.uidPenerimaSemasa; // Tarik dari memori

    if (!uidPenerima || uidPenerima === 'undefined') return alert("Ralat: ID waris tidak dijumpai di pangkalan data.");
    if (!teks.trim()) return alert("Sila taip sesuatu mesej.");
    
    try {
        const btn = event.currentTarget;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Menghantar...`;
        btn.disabled = true;

        await addDoc(collection(db, "mynasab_requests"), {
            pemohon_uid: penggunaSemasa.uid,
            penghantar_nama: (penggunaSemasa.email || '').split('@')[0], 
            penerima_uid: uidPenerima,
            mesej: teks,
            jenis: jenis, // Tanda sebagai "biasa" atau "pautan"
            status: jenis === "pautan" ? "menunggu" : "belum_baca", 
            tarikh: new Date().toISOString()
        });
        
        alert(jenis === "pautan" ? "Salaman dihulur! Permohonan pautan dihantar." : "Mesej berjaya dihantar ke Peti Mesej waris!");
        window.tutupMesejNasab();
        
        btn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Hantar`;
        btn.disabled = false;
    } catch (e) {
        console.error("Gagal hantar mesej:", e);
        alert("Gagal menghantar. Sila cuba lagi.");
    }
};

window.tutupMesejNasab = () => {
    document.getElementById('ruangMesejNasab').style.display = 'none';
    document.getElementById('teksMesejNasab').value = ''; 
};

// --- FUNGSI 2: BACA PETI MESEJ PINTAR ---
window.bukaPetiMesej = async () => {
    document.getElementById('modalPetiMesej').style.display = 'flex';
    const senarai = document.getElementById('senaraiPetiMesej');
    senarai.innerHTML = '<p style="text-align:center; color:#64748b;">Memuatkan mesej...</p>';
    
    try {
        // Tarik semua mesej & pautan yang dituju kepada pengguna
        const q = query(collection(db, "mynasab_requests"), where("penerima_uid", "==", penggunaSemasa.uid), where("status", "in", ["menunggu", "belum_baca", "dibaca"]));
        const snap = await getDocs(q);
        
        if (snap.empty) {
            senarai.innerHTML = `
                <div style="text-align:center; padding:30px 10px;">
                    <i class="fa-regular fa-folder-open" style="font-size:40px; color:#cbd5e1; margin-bottom:15px;"></i>
                    <p style="color:#64748b; font-weight:bold; margin:0;">Tiada mesej diterima setakat ini.</p>
                </div>`;
            return;
        }

        let html = '';
        snap.forEach(d => {
            const data = d.data();
            const isPautan = data.jenis === "pautan" && data.status === "menunggu";
            const isUnread = data.status === "belum_baca" || data.status === "menunggu";
            
            const statusDot = isUnread ? '<span style="display:inline-block; width:8px; height:8px; background:#ef4444; border-radius:50%; margin-left:8px;" title="Mesej Baru"></span>' : '';
            const namaPenghantar = data.penghantar_nama || "Waris";
            const formatTarikh = new Date(data.tarikh).toLocaleDateString('ms-MY', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });

            html += `
            <div style="background:white; border:1px solid #e2e8f0; border-radius:12px; padding:15px; margin-bottom:10px; box-shadow:0 2px 4px rgba(0,0,0,0.05);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                    <strong style="color:#0f172a; font-size:14px;"><i class="fa-regular fa-user" style="color:#64748b; margin-right:5px;"></i> ${namaPenghantar} ${statusDot}</strong>
                    <small style="color:#64748b; font-size:11px;">${formatTarikh}</small>
                </div>
                <p style="font-size:12px; font-weight:bold; color:${isPautan ? '#0ea5e9' : '#8b5cf6'}; text-transform:uppercase; margin:0 0 5px 0;">
                    ${isPautan ? '🤝 Permohonan Cantuman Pokok' : (data.jenis === 'notis' ? '🔔 Notis Pautan' : '💬 Mesej Biasa')}
                </p>
                <p style="margin:0 0 15px 0; font-size:14px; font-weight:bold; color:#1e293b; background:#f8fafc; padding:10px; border-radius:8px;">"${data.mesej}"</p>
                
                <div style="display:flex; gap:10px;">
                ${isPautan ? `
                    <button onclick="window.terimaPautan('${d.id}', '${data.pemohon_uid}')" style="background:#10b981; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Terima Salaman</button>
                    <button onclick="window.padamMesej('${d.id}', 'tolak')" style="background:#ef4444; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Tolak</button>
                ` : `
                    <button onclick="window.paparKotakBalas('${d.id}')" style="background:#3b82f6; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Balas</button>
                    ${data.status === "belum_baca" ? `<button onclick="window.tandakanMesejDibaca('${d.id}')" style="background:#10b981; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Tandakan Dibaca ✓</button>` : ''}
                    <button onclick="window.padamMesej('${d.id}', 'padam')" style="background:transparent; color:#ef4444; border:1px solid #ef4444; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Padam</button>
                `}
                </div>

                ${(!isPautan && data.jenis !== 'notis') ? `
                <div id="kotakBalas_${d.id}" style="display:none; margin-top:15px; background:#f8fafc; padding:10px; border-radius:8px; border:1px solid #e2e8f0;">
                    <textarea id="teksBalas_${d.id}" rows="2" style="width:100%; border:1px solid #cbd5e1; border-radius:6px; padding:8px; font-size:12px; margin-bottom:8px; outline:none; box-sizing:border-box; font-family:inherit;" placeholder="Taip balasan..."></textarea>
                    <div style="text-align:right;">
                        <button onclick="window.hantarBalasanMesej('${d.id}', '${data.pemohon_uid}')" style="background:#059669; color:white; border:none; padding:6px 15px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">
                            Hantar Balasan <i class="fa-solid fa-paper-plane ml-1"></i>
                        </button>
                    </div>
                </div>
                ` : ''}
            </div>`;
        });
        
        senarai.innerHTML = html;
        
    } catch (e) {
        console.error(e);
        senarai.innerHTML = '<p style="text-align:center; color:#ef4444;">Gagal memuatkan peti mesej.</p>';
    }
};

window.tandakanMesejDibaca = async (docId) => {
    await updateDoc(doc(db, "mynasab_requests", docId), { status: "dibaca" });
    window.bukaPetiMesej();
};

window.padamMesej = async (id, jenis) => {
    const msg = jenis === 'tolak' ? "Tolak permohonan pautan ini?" : "Adakah anda pasti mahu memadam mesej ini?";
    if (confirm(msg)) {
        await updateDoc(doc(db, "mynasab_requests", id), { status: "dipadam" });
        window.bukaPetiMesej();
    }
};

// Buka tutup kotak balas
window.paparKotakBalas = (idMesej) => {
    const kotak = document.getElementById('kotakBalas_' + idMesej);
    kotak.style.display = kotak.style.display === 'none' ? 'block' : 'none';
};

// Hantar mesej balasan ke Firebase
window.hantarBalasanMesej = async (idMesej, uidPenerima) => {
    const teks = document.getElementById('teksBalas_' + idMesej).value;
    if(!teks.trim()) return alert("Sila taip sesuatu sebelum hantar balasan.");

    try {
        // Hantar mesej baru
        await addDoc(collection(db, "mynasab_requests"), {
            pemohon_uid: penggunaSemasa.uid,
            penghantar_nama: (penggunaSemasa.email || '').split('@')[0], 
            penerima_uid: uidPenerima,
            mesej: teks,
            jenis: "biasa",
            status: "belum_baca",
            tarikh: new Date().toISOString()
        });
        
        // Tandakan mesej asal sebagai dibaca secara automatik
        await updateDoc(doc(db, "mynasab_requests", idMesej), { status: "dibaca" });
        
        alert("Mesej balasan anda telah berjaya dihantar!");
        window.bukaPetiMesej(); 
    } catch (error) {
        console.error("Gagal balas mesej:", error);
        alert("Gagal menghantar balasan: " + error.message);
    }
};

// --- FUNGSI 2: BACA PETI MESEJ PINTAR ---
window.bukaPetiMesej = async () => {
    document.getElementById('modalPetiMesej').style.display = 'flex';
    const senarai = document.getElementById('senaraiPetiMesej');
    senarai.innerHTML = '<p style="text-align:center; color:#64748b;">Memuatkan mesej...</p>';
    
    try {
        const q = query(collection(db, "mynasab_requests"), where("penerima_uid", "==", penggunaSemasa.uid), where("status", "in", ["menunggu", "belum_baca", "dibaca"]));
        const snap = await getDocs(q);
        
        if (snap.empty) {
            senarai.innerHTML = `
                <div style="text-align:center; padding:30px 10px;">
                    <i class="fa-regular fa-folder-open" style="font-size:40px; color:#cbd5e1; margin-bottom:15px;"></i>
                    <p style="color:#64748b; font-weight:bold; margin:0;">Tiada mesej diterima setakat ini.</p>
                </div>`;
            return;
        }

        let html = '';
        snap.forEach(d => {
            const data = d.data();
            const isPautan = data.jenis === "pautan" && data.status === "menunggu";
            const isUnread = data.status === "belum_baca" || data.status === "menunggu";
            
            const statusDot = isUnread ? '<span style="display:inline-block; width:8px; height:8px; background:#ef4444; border-radius:50%; margin-left:8px;" title="Mesej Baru"></span>' : '';
            const namaPenghantar = esc(data.penghantar_nama || "Waris");
            const formatTarikh = new Date(data.tarikh).toLocaleDateString('ms-MY', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });

            html += `
            <div style="background:white; border:1px solid #e2e8f0; border-radius:12px; padding:15px; margin-bottom:10px; box-shadow:0 2px 4px rgba(0,0,0,0.05);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                    <strong style="color:#0f172a; font-size:14px;"><i class="fa-regular fa-user" style="color:#64748b; margin-right:5px;"></i> ${namaPenghantar} ${statusDot}</strong>
                    <small style="color:#64748b; font-size:11px;">${formatTarikh}</small>
                </div>
                <p style="font-size:12px; font-weight:bold; color:${isPautan ? '#0ea5e9' : '#8b5cf6'}; text-transform:uppercase; margin:0 0 5px 0;">
                    ${isPautan ? '🤝 Permohonan Cantuman Pokok' : (data.jenis === 'notis' ? '🔔 Notis Pautan' : '💬 Mesej Biasa')}
                </p>
                <p style="margin:0 0 15px 0; font-size:14px; font-weight:bold; color:#1e293b; background:#f8fafc; padding:10px; border-radius:8px;">"${esc(data.mesej)}"</p>
                
                <div style="display:flex; gap:8px;">
                ${isPautan ? `
                    <button onclick="window.terimaPautan('${d.id}', '${data.pemohon_uid}')" style="background:#10b981; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Terima Salaman</button>
                    <button onclick="window.padamMesej('${d.id}', 'tolak')" style="background:#ef4444; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Tolak</button>
                ` : `
                    ${data.jenis === 'notis' ? '' : `<button onclick="window.paparKotakBalas('${d.id}')" style="background:#3b82f6; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">
                        <i class="fa-solid fa-reply"></i> Balas
                    </button>`}
                    ${data.status === "belum_baca" ? `<button onclick="window.tandakanMesejDibaca('${d.id}')" style="background:#10b981; color:white; border:none; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Tandakan Dibaca ✓</button>` : ''}
                    <button onclick="window.padamMesej('${d.id}', 'padam')" style="background:transparent; color:#ef4444; border:1px solid #ef4444; padding:8px 15px; border-radius:6px; font-weight:bold; cursor:pointer; flex:1;">Padam 🗑️</button>
                `}
                </div>

                <!-- Kotak Balas Tersembunyi (Hanya untuk mesej biasa) -->
                ${(!isPautan && data.jenis !== 'notis') ? `
                <div id="kotakBalas_${d.id}" style="display:none; margin-top:15px; background:#f8fafc; padding:10px; border-radius:8px; border:1px solid #e2e8f0;">
                    <textarea id="teksBalas_${d.id}" rows="2" style="width:100%; border:1px solid #cbd5e1; border-radius:6px; padding:8px; font-size:12px; margin-bottom:8px; outline:none; box-sizing:border-box; font-family:inherit;" placeholder="Taip balasan..."></textarea>
                    <div style="text-align:right;">
                        <button onclick="window.hantarBalasanMesej('${d.id}', '${data.pemohon_uid}')" style="background:#059669; color:white; border:none; padding:6px 15px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">
                            Hantar Balasan <i class="fa-solid fa-paper-plane ml-1"></i>
                        </button>
                    </div>
                </div>
                ` : ''}
            </div>`;
        });
        
        senarai.innerHTML = html;
        
    } catch (e) {
        console.error(e);
        senarai.innerHTML = '<p style="text-align:center; color:#ef4444;">Gagal memuatkan peti mesej.</p>';
    }
};

// --- FUNGSI SOKONGAN BALAS MESEJ ---
window.paparKotakBalas = (idMesej) => {
    const kotak = document.getElementById('kotakBalas_' + idMesej);
    if(kotak.style.display === 'none') {
        kotak.style.display = 'block';
    } else {
        kotak.style.display = 'none';
    }
};

window.hantarBalasanMesej = async (idMesej, uidPenerima) => {
    const teks = document.getElementById('teksBalas_' + idMesej).value;
    if(!teks.trim()) return alert("Sila taip sesuatu sebelum hantar balasan.");

    try {
        await addDoc(collection(db, "mynasab_requests"), {
            pemohon_uid: penggunaSemasa.uid,
            penghantar_nama: (penggunaSemasa.email || '').split('@')[0], 
            penerima_uid: uidPenerima,
            mesej: teks,
            jenis: "biasa",
            status: "belum_baca",
            tarikh: new Date().toISOString()
        });
        
        // Autotandakan mesej asal sebagai dibaca selepas membalas
        await updateDoc(doc(db, "mynasab_requests", idMesej), { status: "dibaca" });
        
        alert("Mesej balasan anda telah berjaya dihantar!");
        window.bukaPetiMesej(); 
        
    } catch (error) {
        console.error("Gagal balas mesej:", error);
        alert("Gagal menghantar balasan: " + error.message);
    }
};

window.tutupPetiMesej = () => { document.getElementById('modalPetiMesej').style.display = 'none'; };

// --- FUNGSI 3: KELULUSAN (THE MAGIC HANDSHAKE) ---
// Tulis pautan pada nod akar ORANG LAIN. Sertakan id permohonan (pautan_req) sebagai bukti untuk rules;
// jika rules lama menolak medan itu, cuba semula tanpanya.
async function tulisPautanLain(idNod, medan, reqId) {
    if (reqId) {
        try { await updateDoc(doc(db, "mynasab_nodes", idNod), { ...medan, pautan_req: reqId }); return; }
        catch (e) { console.warn("Pautan dengan bukti ditolak, cuba tanpa bukti:", e.message); }
    }
    await updateDoc(doc(db, "mynasab_nodes", idNod), medan);
}
const cariNodInduk = async (uid) => {
    const s = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", uid), where("is_root", "==", true)));
    return s.empty ? null : s.docs[0];
};

// Untuk pautan yang sudah diterima: tandakan siapa adik-beradik
window.tandaAdikCantum = async () => {
    const rootSaya = await cariNodInduk(penggunaSemasa.uid);
    if (!rootSaya) return alert("Nod 'Diri Sendiri' anda tidak dijumpai.");
    let bil = 0;
    for (const u of (rootSaya.data().linked_uids || [])) {
        const r = await cariNodInduk(u);
        if (!r) continue;
        if (!confirm(`Tandakan "${r.data().name}" sebagai ADIK-BERADIK anda?`)) continue;
        await updateDoc(doc(db, "mynasab_nodes", rootSaya.id), { linked_adik: arrayUnion(u) });
        await updateDoc(doc(db, "mynasab_nodes", r.id), { linked_adik: arrayUnion(penggunaSemasa.uid) });
        tandaPokokDikemas();
        bil++;
    }
    alert(bil + " ditandakan. Buka semula Preview.");
};

// Pembetulan sekali untuk permohonan yang sudah diluluskan tetapi pautannya tak tertulis
window.baikiPautanLulus = async () => {
    const s = await getDocs(query(collection(db, "mynasab_requests"), where("penerima_uid", "==", penggunaSemasa.uid), where("status", "==", "lulus")));
    const rootSaya = await cariNodInduk(penggunaSemasa.uid);
    let bilangan = 0;
    for (const d of s.docs) {
        const pUid = d.data().pemohon_uid;
        if (d.data().jenis !== "pautan" || !pUid || !rootSaya) continue;
        const rootPemohon = await cariNodInduk(pUid);
        if (!rootPemohon) continue;
        await updateDoc(doc(db, "mynasab_nodes", rootSaya.id), { linked_uids: arrayUnion(pUid) });
        await tulisPautanLain(rootPemohon.id, { linked_uids: arrayUnion(penggunaSemasa.uid) }, d.id);
        bilangan++;
    }
alert(bilangan + " pautan dibaiki. Buka semula Preview.");
};


// =========================================================
// CARI WARIS (BERINDEKS, PILIH-MASUK) + PAUTAN WARIS DUA HALA
// - mynasab_carian/{uid}: indeks ringkas, wujud HANYA jika pengguna hidupkan "Boleh dicari"
// - mynasab_waris/{uidA_uidB}: rekod pautan dua hala (hubungan, status aktif/putus)
// =========================================================
const normNama = (t) => String(t || '').toLowerCase()
    .replace(/\b(bin|binti|bte|bt|b|@)\b\.?/g, ' ')
    .replace(/[^a-z0-9À-ɏ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const tokenNama = (t) => normNama(t).split(' ').filter(x => x.length >= 2);
const pairId = (a, b) => [a, b].sort().join('_');
const HUBUNGAN_WARIS = {
    'Adik-beradik': 'Adik-beradik', 'Sepupu': 'Sepupu', 'Bapa/Mak Saudara': 'Anak Saudara',
    'Anak Saudara': 'Bapa/Mak Saudara', 'Datuk/Nenek': 'Cucu', 'Cucu': 'Datuk/Nenek', 'Saudara Jauh': 'Saudara Jauh'
};
const RANTAI_LABEL = [
    [/mertua|mentua/, null], [/^(ayah|bapa)$/, 'Ayah'], [/^ibu$/, 'Ibu'], [/datuk|nenek|tok /, 'Datuk/Nenek'],
    [/moyang/, 'Moyang'], [/buyut/, 'Buyut'], [/cakawari/, 'Cakawari'], [/cilawagi/, 'Cilawagi']
];
const labelRantai = (rel) => {
    const h = String(rel || '').toLowerCase().trim();
    for (const [re, lb] of RANTAI_LABEL) if (re.test(h)) return lb;
    return null;
};

async function ambilNodSaya() {
    const s = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", penggunaSemasa.uid)));
    return s.docs.map(d => ({ ...d.data(), id: d.id }));
}

// Ringkasan profil (nasab bapa, nasab ibu, pasangan, anak) untuk dipaparkan dalam hasil carian; sama seperti carian adik-beradik dahulu
function profilCarian(akar, nod) {
    try {
        const p = binaRantaianNasabFokus(akar, nod, akar, true);
        if (!p || typeof p !== 'object') return null;
        // Buang nama berganda (nama pokok mungkin sudah ada "bin ...") dan tukar "(Tiada Maklumat)" kepada teks bersih
        const kemas = (t) => {
            t = String(t || '');
            if (/\(Tiada Maklumat\)/.test(t)) return 'Tiada Maklumat';
            const bahagian = t.split(/\s+(bin\/binti|binti|bin)\s+/i);
            const out = [];
            for (let i = 0; i < bahagian.length; i += 2) {
                const nama = bahagian[i].trim();
                if (!out.length || out[out.length - 1].nama.toLowerCase() !== nama.toLowerCase()) out.push({ nama, sambung: bahagian[i + 1] || '' });
                else if (bahagian[i + 1]) out[out.length - 1].sambung = bahagian[i + 1];
            }
            return out.map((o, i) => o.nama + (i < out.length - 1 ? ' ' + o.sambung + ' ' : '')).join('');
        };
        const potong = (t) => kemas(t).slice(0, 300);
        return { nb: potong(p.nb), ni: potong(p.ni), ps: potong(p.ps), ak: potong(p.ak), gl: p.gl === 'Ibu' ? 'Ibu' : 'Ayah' };
    } catch (e) { return null; }
}

// Bina / kemas kini indeks carian untuk pengguna semasa (hanya jika "Boleh dicari" hidup)
async function kemasIndeksCarian() {
    if (!penggunaSemasa) return;
    const uid = penggunaSemasa.uid;
    const [nod, su] = await Promise.all([ambilNodSaya(), getDoc(doc(db, "mynasab_users", uid))]);
    const akar = nod.find(n => n.is_root);
    if (!akar) return;
    const ud = su.exists() ? su.data() : {};
    const rantai = [];
    nod.forEach(n => {
        if (n.is_root) return;
        const lb = labelRantai(n.relationship);
        if (lb && n.name) rantai.push({ h: lb, n: String(n.name).trim().slice(0, 80) });
    });
    // Rantai nasab sebelah bapa: nama sendiri bin ayah bin datuk bin moyang ...
    const PANGKAT_N = { 'ayah': 1, 'bapa': 1, 'datuk': 2, 'moyang': 3, 'buyut': 4, 'cakawari': 5, 'cilawagi': 6 };
    const rel = n => String(n.relationship || '').toLowerCase().trim();
    const lelakiAtas = nod.filter(n => !n.is_root && n.name && PANGKAT_N[rel(n)] && n.gender !== 'P');
    const rantaiBin = []; let semasa = akar.id, aras = 0;
    while (aras < 6) {
        aras++;
        let c = lelakiAtas.find(n => n.ref_id === semasa && PANGKAT_N[rel(n)] === aras);
        if (!c) c = lelakiAtas.filter(n => PANGKAT_N[rel(n)] === aras)[0];
        if (!c) break;
        rantaiBin.push(String(c.name).trim()); semasa = c.id;
    }
    const sambung = akar.gender === 'P' ? 'binti' : (akar.gender === 'L' ? 'bin' : 'bin/binti');
    // Nama dalam pokok mungkin sudah ada "bin ..."; ambil nama peribadi sahaja supaya tidak berulang
    const peribadi = (n) => String(n || '').split(/\s+(?:bin|binti|bte|b\.|bt\.)\s+/i)[0].trim();
    const nasab = rantaiBin.length ? [peribadi(akar.name), ...rantaiBin.map((n, i) => i === rantaiBin.length - 1 ? n : peribadi(n))].join(' ' + sambung + ' ').slice(0, 300) : '';
    const kata = new Set(tokenNama(akar.name));
    rantai.forEach(r => tokenNama(r.n).forEach(t => kata.add(t)));
    // Semua ahli lain dalam pokok (abang, kakak, adik, anak, pasangan...) turut boleh dicari; hasil papar akaun pemilik
    const ahli = [];
    nod.forEach(n => {
        if (n.is_root || !n.name) return;
        tokenNama(n.name).forEach(t => kata.add(t));
        if (ahli.length < 80) ahli.push({ n: String(n.name).trim().slice(0, 70), h: String(n.relationship || '').trim().slice(0, 30) });
    });
    const th = akar.dob ? parseInt(String(akar.dob).slice(0, 4), 10) : null;
    await setDoc(doc(db, "mynasab_carian", uid), {
        uid, nama: String(akar.name || ud.name || '').trim().slice(0, 80),
        kata: [...kata].slice(0, 250), rantai: rantai.slice(0, 20), nasab, ahli,
        profil: profilCarian(akar, nod),
        negeri: ud.negeri || akar.state || '', daerah: ud.bandar || akar.city || '',
        tahun: Number.isFinite(th) ? th : null, kemas: Date.now()
    });
}

window.tukarBolehDicari = async (chk) => {
    try {
        const uid = penggunaSemasa.uid;
        if (chk.checked) {
            await updateDoc(doc(db, "mynasab_users", uid), { boleh_dicari: true });
            await kemasIndeksCarian();
        } else {
            await updateDoc(doc(db, "mynasab_users", uid), { boleh_dicari: false });
            await deleteDoc(doc(db, "mynasab_carian", uid)).catch(() => {});
        }
    } catch (e) {
        chk.checked = !chk.checked;
        alert("Gagal menukar tetapan: " + e.message);
    }
};

// Dipanggil bila modal Cari Waris dibuka
window.mulaCarianNasab = async () => {
    try {
        const su = await getDoc(doc(db, "mynasab_users", penggunaSemasa.uid));
        const chk = document.getElementById('chkBolehDicari');
        const hidup = !!(su.exists() && su.data().boleh_dicari);
        if (chk) chk.checked = hidup;
        if (hidup) kemasIndeksCarian().catch(() => {});
    } catch (e) { console.warn('mulaCarianNasab', e.message); }
    window.muatSenaraiWaris('senaraiWarisModal');
};

async function senaraiUidBerpaut() {
    const uid = penggunaSemasa.uid;
    const set = new Set();
    try {
        const s = await getDocs(query(collection(db, "mynasab_waris"), where("uids", "array-contains", uid)));
        s.forEach(d => { const x = d.data(); if (x.status === 'aktif') (x.uids || []).forEach(u => { if (u !== uid) set.add(u); }); });
    } catch (e) { console.warn('senaraiUidBerpaut', e.message); }
    try {
        const nod = await getDocs(query(collection(db, "mynasab_nodes"), where("owner_uid", "==", uid), where("is_root", "==", true)));
        nod.forEach(d => (d.data().linked_uids || []).forEach(u => set.add(u)));
    } catch (e) {}
    return set;
}

window.ujiCarianNasab = async () => {
    const hasil = document.getElementById('hasilCarianNasab');
    const token = tokenNama(document.getElementById('inputCarianNama').value);
    const negeri = document.getElementById('inputCarianNegeri').value;
    const bandar = document.getElementById('inputCarianBandar').value.trim().toLowerCase();
    if (!token.length) { alert("Sila taip nama (atau nama datuk / moyang) untuk mula mencari."); return; }
    hasil.innerHTML = '<p style="text-align:center; color:#64748b; padding:20px;">Mencari... <i class="fa-solid fa-spinner fa-spin"></i></p>';
    try {
        const utama = [...token].sort((a, b) => b.length - a.length)[0];
        const [snap, berpaut] = await Promise.all([
            getDocs(query(collection(db, "mynasab_carian"), where("kata", "array-contains", utama), limit(80))),
            senaraiUidBerpaut()
        ]);
        const saya = penggunaSemasa.uid;
        const baris = [];
        snap.forEach(d => {
            const x = d.data();
            if (x.uid === saya) return;
            const kata = new Set(x.kata || []);
            if (!token.every(t => kata.has(t))) return;
            if (negeri && x.negeri !== negeri) return;
            if (bandar && !String(x.daerah || '').toLowerCase().includes(bandar)) return;
            const dijumpai = (x.ahli || []).filter(r => { const tk = new Set(tokenNama(r.n)); return token.every(t => tk.has(t)); }).slice(0, 3);
            const padan = (x.rantai || []).filter(r => { const tk = new Set(tokenNama(r.n)); return token.some(t => tk.has(t)); });
            baris.push({ x, padan, dijumpai, sendiri: token.every(t => tokenNama(x.nama).includes(t)) });
        });
        if (!baris.length) {
            hasil.innerHTML = '<p style="text-align:center; color:#ef4444; padding:20px; font-weight:bold;">Tiada waris ditemui. Hanya pengguna yang menghidupkan "Boleh dicari" akan muncul.</p>';
            return;
        }
        hasil.innerHTML = baris.slice(0, 30).map(({ x, padan, dijumpai, sendiri }) => {
            const lokasi = [x.daerah, x.negeri].filter(Boolean).join(', ') || 'Lokasi tidak dinyatakan';
            const hiaskan = (t) => { const tk = new Set(token); return esc(t).split(' ').map(w => tk.has(normNama(w)) ? `<b style="color:#047857">${w}</b>` : w).join(' '); };
            const sebabPadan = x.nasab ? `<span style="color:#334155">${hiaskan(x.nasab)}</span>` : padan.length ? padan.slice(0, 2).map(r => `${esc(r.h)}: ${esc(r.n)}`).join(' &bull; ') : (sendiri ? 'Nama sendiri sepadan' : '');
            const sudah = berpaut.has(x.uid);
            const n = esc(x.nama).replace(/'/g, "\\'");
            return `<div class="hasil-card">
                <div style="flex:1; min-width:180px;">
                    <h4 style="margin:0 0 4px 0; color:#1e293b; font-size:16px;">${esc(x.nama)}${x.tahun ? ` <small style="color:#94a3b8; font-weight:normal;">(${esc(x.tahun)})</small>` : ''}</h4>
                    <small style="color:#64748b;"><i class="fa-solid fa-location-dot" style="color:#f87171;"></i> ${esc(lokasi)}</small>
                    ${dijumpai.length ? `<div style="margin-top:5px; font-size:13px; color:#7c3aed;"><i class="fa-solid fa-user-check"></i> Dijumpai dalam keluarga ini: ${dijumpai.map(r => `<b>${esc(r.n)}</b>${r.h ? ' (' + esc(r.h) + ')' : ''}`).join(', ')}</div>` : ''}
                    ${x.profil ? `<div style="margin:8px 0 4px; font-size:12px; color:#064e3b; background:#ecfdf5; padding:10px 12px; border-radius:8px; border:1px solid #a7f3d0; line-height:1.7;">
                        <div><strong style="color:#047857;">1. Nasab Bapa:</strong> ${hiaskan(x.profil.nb)}</div>
                        <div><strong style="color:#047857;">2. Nasab Ibu:</strong> ${hiaskan(x.profil.ni)}</div>
                        <div><strong style="color:#047857;">3. Pasangan:</strong> ${esc(x.profil.ps)}</div>
                        <div><strong style="color:#047857;">4. ${esc(x.profil.gl)} Kepada:</strong> ${esc(x.profil.ak)}</div></div>`
                      : (sebabPadan ? `<div style="margin-top:4px; font-size:12px; color:#047857;"><i class="fa-solid fa-sitemap"></i> ${x.nasab ? 'Nasab' : 'Padanan'}: ${sebabPadan}</div>` : '')}
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${sudah ? '<span style="background:#dcfce7; color:#166534; padding:8px 12px; border-radius:8px; font-weight:bold; font-size:13px;">✓ Berpaut</span>' : `
                    <button onclick="bukaMesejNasab('${esc(x.uid)}', '${n}')" class="btn-sapa"><i class="fa-regular fa-paper-plane"></i> Mesej</button>
                    <button onclick="window.mohonPautanWaris('${esc(x.uid)}', '${n}')" class="btn-sapa" style="background:#dbeafe; color:#1d4ed8;"><i class="fa-solid fa-link"></i> Mohon Pautan</button>`}
                </div>
            </div>`;
        }).join('');
    } catch (e) {
        console.error('Ralat carian', e);
        hasil.innerHTML = '<p style="text-align:center; color:#ef4444; padding:20px;">Gagal membuat carian: ' + esc(e.message) + '</p>';
    }
};

window.mohonPautanWaris = (uid, nama) => {
    window.bukaMesejNasab(uid, nama);
    const j = document.getElementById('jenisMesejNasab'); if (j) j.value = 'pautan';
    const t = document.getElementById('teksMesejNasab'); if (t && !t.value) t.value = 'Assalamualaikum, saya difikirkan waris sepupu/saudara. Boleh kita pautkan pokok keluarga?';
};

// ---- Terima pautan: pilih hubungan dahulu ----
window.terimaPautan = async (requestDocId, pemohonUid) => {
    window.__terimaPending = { id: requestDocId, uid: pemohonUid };
    let nama = 'Pemohon';
    try { const r = await getDoc(doc(db, "mynasab_requests", requestDocId)); if (r.exists()) nama = r.data().penghantar_nama || nama; } catch (e) {}
    const el = document.getElementById('namaPemohonHubungan'); if (el) el.innerText = nama;
    const m = document.getElementById('modalHubunganPautan'); if (m) m.style.display = 'flex';
};
window.tutupHubunganPautan = () => { const m = document.getElementById('modalHubunganPautan'); if (m) m.style.display = 'none'; };

window.sahkanTerimaPautan = async () => {
    const pend = window.__terimaPending;
    if (!pend) return;
    const hub = document.getElementById('pilihHubunganPautan').value;
    const btn = document.getElementById('btnSahkanHubungan'); if (btn) btn.disabled = true;
    try {
        const saya = penggunaSemasa.uid, lain = pend.uid;
        const rootSaya = await cariNodInduk(saya);
        const rootLain = await cariNodInduk(lain);
        if (!rootSaya || !rootLain) { alert("Nod 'Diri Sendiri' salah satu pihak tidak dijumpai, jadi pautan tidak dibuat."); return; }
        const adik = hub === 'Adik-beradik';
        const medan = (u) => adik ? { linked_uids: arrayUnion(u), linked_adik: arrayUnion(u) } : { linked_uids: arrayUnion(u) };
        await updateDoc(doc(db, "mynasab_nodes", rootSaya.id), medan(lain));
        await tulisPautanLain(rootLain.id, medan(saya), pend.id);
        if (adik) tandaPokokDikemas();   // anak saudara akaun saya akan dapat pop-up Kemas Kini Pokok
        logAktiviti('salam_paut', `Terima pautan ${(rootLain.data().name || '')} sebagai ${hub}`);
        const namaSaya = rootSaya.data().name || '', namaLain = rootLain.data().name || '';
        await setDoc(doc(db, "mynasab_waris", pairId(saya, lain)), {
            uids: [saya, lain], status: 'aktif', tarikh: Date.now(),
            nama: { [saya]: namaSaya, [lain]: namaLain },
            hubungan: { [saya]: hub, [lain]: HUBUNGAN_WARIS[hub] || hub }
        });
        await updateDoc(doc(db, "mynasab_requests", pend.id), { status: "lulus" });
        await addDoc(collection(db, "mynasab_requests"), {
            pemohon_uid: saya, penghantar_nama: namaSaya || (penggunaSemasa.email || '').split('@')[0], penerima_uid: lain,
            mesej: `${namaSaya || 'Waris'} menerima permohonan pautan anda (anda: ${HUBUNGAN_WARIS[hub] || hub}). Anda berdua kini boleh melihat pokok keluarga masing-masing di bahagian Waris Berpaut. Pautan boleh diputuskan bila-bila masa.`,
            jenis: 'notis', status: 'belum_baca', tarikh: new Date().toISOString()
        });
        window.tutupHubunganPautan();
        alert("Berjaya! Pautan waris dibuat. Nama mereka kini ada dalam senarai Waris Berpaut.");
        window.bukaPetiMesej();
    } catch (e) {
        console.error(e);
        alert("Ralat ketika menyambungkan pokok keluarga: " + e.message);
    } finally { if (btn) btn.disabled = false; }
};

// ---- Putus pautan (mana-mana pihak) ----
window.putusWaris = async (lain, nama) => {
    if (!confirm(`Putuskan pautan dengan ${nama || 'waris ini'}?\n\nKedua-dua pihak tidak lagi dapat melihat pokok masing-masing. ${nama || 'Beliau'} akan dimaklumkan.`)) return;
    try {
        const saya = penggunaSemasa.uid;
        const rootSaya = await cariNodInduk(saya);
        const rootLain = await cariNodInduk(lain);
        if (rootSaya) await updateDoc(doc(db, "mynasab_nodes", rootSaya.id), { linked_uids: arrayRemove(lain), linked_adik: arrayRemove(lain) });
        if (rootLain) await updateDoc(doc(db, "mynasab_nodes", rootLain.id), { linked_uids: arrayRemove(saya), linked_adik: arrayRemove(saya) });
        await setDoc(doc(db, "mynasab_waris", pairId(saya, lain)), { uids: [saya, lain], status: 'putus', putus_oleh: saya, putus_tarikh: Date.now() }, { merge: true });
        const namaSaya = (rootSaya && rootSaya.data().name) || (penggunaSemasa.email || '').split('@')[0];
        await addDoc(collection(db, "mynasab_requests"), {
            pemohon_uid: saya, penghantar_nama: namaSaya, penerima_uid: lain,
            mesej: `${namaSaya} telah memutuskan pautan waris dengan anda. Pokok masing-masing tidak lagi dipaparkan.`,
            jenis: 'notis', status: 'belum_baca', tarikh: new Date().toISOString()
        });
        window.muatSenaraiWaris('senaraiWarisModal');
        window.muatSenaraiWaris('senaraiWarisBesar');
        const m = document.getElementById('modalPreview');
        if (m && !m.classList.contains('hidden') && window.__sebagai) { m.classList.add('hidden'); window.__sebagai = null; }
    } catch (e) { alert("Gagal memutuskan pautan: " + e.message); }
};

// ---- Senarai Waris Berpaut ----
window.muatSenaraiWaris = async (idBekas) => {
    const el = document.getElementById(idBekas);
    if (!el || !penggunaSemasa) return;
    el.innerHTML = '<p style="color:#64748b; font-size:13px;">Memuatkan waris berpaut...</p>';
    try {
        const saya = penggunaSemasa.uid;
        const s = await getDocs(query(collection(db, "mynasab_waris"), where("uids", "array-contains", saya)));
        const baris = [];
        const dah = new Set();
        s.forEach(d => {
            const x = d.data();
            if (x.status !== 'aktif') return;
            const lain = (x.uids || []).find(u => u !== saya);
            if (!lain) return;
            dah.add(lain);
            baris.push({ uid: lain, nama: (x.nama || {})[lain] || 'Waris', hub: (x.hubungan || {})[saya] || 'Waris' });
        });
        // Pautan lama (sebelum rekod hubungan wujud)
        try {
            const rs = await cariNodInduk(saya);
            for (const u of ((rs && rs.data().linked_uids) || [])) {
                if (dah.has(u)) continue;
                const r = await cariNodInduk(u);
                if (r) { dah.add(u); baris.push({ uid: u, nama: r.data().name || 'Waris', hub: 'Waris' }); }
            }
        } catch (e) {}
        // Dalam paparan pokok: jangan senaraikan waris yang sudah ada dalam pokok (cth adik-beradik)
        if (idBekas === 'senaraiWarisBesar') { window._uidDalamPokok = window._uidDalamPokok || new Set();
            const namaPokok = new Set([...document.querySelectorAll('#ruangAutoLayout .mh-name')].map(e => (e.textContent || '').trim().toLowerCase()));
            for (let i = baris.length - 1; i >= 0; i--) if (window._uidDalamPokok.has(baris[i].uid) || namaPokok.has(String(baris[i].nama).trim().toLowerCase())) baris.splice(i, 1);
            const bs = document.getElementById('bahagianWarisBerpaut'); if (bs) bs.style.display = baris.length ? '' : 'none';
            if (!baris.length) { el.innerHTML = ''; return; }
        }
        if (!baris.length) {
            el.innerHTML = '<p style="color:#94a3b8; font-size:13px; margin:0;">Belum ada waris berpaut. Gunakan Cari Waris untuk mula.</p>';
            return;
        }
        baris.sort((a, b) => a.hub.localeCompare(b.hub) || a.nama.localeCompare(b.nama));
        const tapis = baris.length > 8
            ? `<input type="text" placeholder="Tapis nama..." oninput="window.tapisSenaraiWaris(this)" style="width:100%; box-sizing:border-box; margin-bottom:8px; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px;">` : '';
        el.innerHTML = tapis + '<div class="waris-senarai">' + baris.map(b => {
            const n = esc(b.nama).replace(/'/g, "\\'");
            return `<div class="waris-baris" data-nama="${esc(b.nama.toLowerCase())}">
                <button type="button" class="waris-lihat" onclick="window.lihatWaris('${esc(b.uid)}', '${n}')"><i class="fa-solid fa-sitemap"></i> <b>${esc(b.nama)}</b> <small>${esc(b.hub)}</small></button>
                <button type="button" class="waris-putus" title="Putuskan pautan" onclick="window.putusWaris('${esc(b.uid)}', '${n}')">Putus</button>
            </div>`;
        }).join('') + '</div>';
    } catch (e) {
        el.innerHTML = '<p style="color:#ef4444; font-size:13px;">Gagal memuatkan senarai waris: ' + esc(e.message) + '</p>';
    }
};
window.tapisSenaraiWaris = (inp) => {
    const q = inp.value.trim().toLowerCase();
    inp.parentNode.querySelectorAll('.waris-baris').forEach(r => { r.style.display = (!q || r.dataset.nama.includes(q)) ? '' : 'none'; });
};

window.lihatWaris = (uid, nama) => {
    const m = document.getElementById('modalCarianNasab'); if (m) m.style.display = 'none';
    window.bukaPreviewBesar('saya', { sebagai: uid, nama });
};

// =========================================================
// SISTEM NOTIFIKASI MESEJ (REAL-TIME & APP BADGE)
// =========================================================
window.pantauMesejBaru = (uid) => {
    const q = query(
        collection(db, "mynasab_requests"), 
        where("penerima_uid", "==", uid),
        where("status", "in", ["menunggu", "belum_baca"]) // Pantau mesej belum dibaca & pautan menunggu
    );

    onSnapshot(q, (snapshot) => {
        const jumlahBaru = snapshot.docs.length;
        
        const lencana = document.getElementById('lencanaMesejBaru');
        if (lencana) {
            if (jumlahBaru > 0) {
                lencana.style.display = 'inline-block';
                lencana.innerText = jumlahBaru;
            } else {
                lencana.style.display = 'none';
            }
        }

        if (jumlahBaru > 0) {
            if (navigator.setAppBadge && window.matchMedia('(display-mode: standalone)').matches) {
                navigator.setAppBadge(jumlahBaru).catch(e => console.log(e));
            }
            document.title = `(${jumlahBaru}) myNasab - Famili Pintar`;
        } else {
            if (navigator.clearAppBadge && window.matchMedia('(display-mode: standalone)').matches) {
                navigator.clearAppBadge().catch(e => console.log(e));
            }
            document.title = `myNasab - Famili Pintar`; 
        }
    });
};

