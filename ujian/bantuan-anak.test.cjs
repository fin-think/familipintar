// node ujian/bantuan-anak.test.cjs - Cloud Function bantuanAnak dengan pangkalan data tiruan
const assert = require('assert'), fs = require('fs'), path = require('path');
const DB = {}, klon = x => JSON.parse(JSON.stringify(x)); let auto = 0;
const set = (o, k, v) => { const b = k.split('.'); while (b.length > 1) o = o[b.shift()]; o[b[0]] = v; };
const ref = p => ({ p, get: async () => snap(p), set: async v => { DB[p] = klon(v); }, update: async v => { for (const k in v) set(DB[p], k, klon(v[k])); }, collection: c => kol(p + '/' + c) });
const snap = p => ({ exists: !!DB[p], data: () => DB[p] && klon(DB[p]) }), kol = c => ({ doc: i => ref(c + '/' + (i || 'auto' + ++auto)) });
const db = { collection: kol, runTransaction: async f => { const tulis = []; const r = await f({ get: async x => { assert(!tulis.length, 'baca selepas tulis'); return x.get(); }, set: (x, v) => tulis.push(() => x.set(v)), update: (x, v) => tulis.push(() => x.update(v)) }); for (const w of tulis) await w(); return r; } };
class HttpsError extends Error { constructor(k, m) { super(m); this.code = k; } }
const functions = { region: () => ({ https: { onCall: f => f } }), https: { HttpsError } }, admin = { messaging: () => ({}), firestore: { Timestamp: { fromMillis: x => x } } }; let push = 0;
const m = {}; new Function('exports', 'require', 'db', 'admin', 'functions', 'hantarKeSemuaPeranti', fs.readFileSync(path.join(__dirname, '../functions-tampal/bantuan-anak.js'), 'utf8'))(m, require, db, admin, functions, async () => { push++; });
const kini = () => Date.now() / 1000, c = (uid, t = kini()) => ({ auth: { uid, token: { auth_time: t } } }), f = (d, x = c('U1')) => m.bantuanAnak(d, x), gagal = async (p, re) => { await assert.rejects(p, re); };
(async () => {
  DB['mynasab_users/U1'] = { credit_balance: 8 }; DB['mynasab_nodes/a1'] = { owner_uid: 'U1', name: 'Mika' }; DB['mynasab_nodes/b1'] = { owner_uid: 'U2', name: 'Lain' };
  const minta = { tindakan: 'minta', anak: 'a1', hidup: 'abcd1234', pintu: 'konvo', kredit: 4 };
  await gagal(f(minta, {}), /log masuk/); await gagal(f({ ...minta, anak: 'b1' }), /tidak dijumpai/); await gagal(f({ ...minta, kredit: 6 }), /tidak sah/); await gagal(f({ ...minta, pintu: 'constructor' }), /tidak sah/);
  await f(minta); assert.equal(push, 1); await gagal(f(minta), /dah minta/); assert.equal(DB['mle_bantuan/U1_a1'].minta.konvo.status, 'tunggu');
  const lulus = { tindakan: 'lulus', anak: 'a1', pintu: 'konvo', kredit: 4, cara: 'pinjam' };
  await gagal(f({ ...lulus, pintu: 'rumah' }), /tidak dijumpai/); await gagal(f({ ...lulus, kredit: 5 }), /tidak sah/); await gagal(f(lulus, c('U2')), /tidak dijumpai/); assert.equal(DB['mynasab_users/U1'].credit_balance, 8);
  const h = await f(lulus); assert.equal(h.baki, 4); assert.equal(h.rm, 4000); assert.equal(push, 2); assert.equal(DB['mynasab_users/U1'].credit_balance, 4); assert.equal(DB['mle_bantuan/U1_a1'].minta.konvo.cara, 'pinjam'); await gagal(f(lulus), /dah diluluskan/); assert.equal(DB['mynasab_users/U1'].credit_balance, 4);
  await f({ ...minta, pintu: 'rumah', kredit: 5 }); await f({ tindakan: 'tolak', anak: 'a1', pintu: 'rumah', sebab: 'Simpan dulu' }); assert.equal(DB['mle_bantuan/U1_a1'].minta.rumah.status, 'tolak'); await gagal(f({ ...lulus, pintu: 'rumah', kredit: 5 }), /tidak mencukupi/); await f({ ...lulus, pintu: 'rumah', kredit: 2 }); assert.equal(DB['mynasab_users/U1'].credit_balance, 2);
  // mula semula: permintaan baru dibenarkan, tapi had 20 kredit sebulan kekal
  DB['mynasab_users/U1'].credit_balance = 100; let jum = 6, n = 0; for (const hidup of ['baru0001', 'baru0002', 'baru0003', 'baru0004']) { await f({ ...minta, hidup, kredit: 5 }); try { await f({ ...lulus, kredit: 5 }); jum += 5; } catch (e) { assert.match(e.message, /Had 20 kredit/); n++; } } assert.equal(jum, 16); assert.equal(n, 2); assert.equal(DB['mynasab_users/U1'].credit_balance, 90); assert.deepEqual(Object.keys(DB['mle_bantuan/U1_a1'].minta), ['konvo']);
  console.log('LULUS bantuan');
})().catch(e => { console.error(e); process.exit(1); });
