import assert from 'node:assert/strict';
import * as R from '../app/mle-kawan.js?v=1';
import { gabung, idKota } from '../app/bandar-kota.js?v=33';
for (let i = 0; i < 200; i++) assert.ok(R.sahKod(R.buatKod())); assert.ok(!R.sahKod('ABCDE1') && !R.sahKod('ABC')); assert.equal(R.bersihKod(' ab-c 2z9x'), 'ABC2Z9');
const A = { uid: 'U1', anak: 'a1', nama: 'Aiman Ali', kel: 'Hasn X' }, B = { uid: 'U9', anak: 'c1', nama: 'Danial Z', kel: 'Farid' };
assert.equal(R.pasangan(A, B).id, R.pasangan(B, A).id); assert.deepEqual(R.pasangan(B, A).uids, ['U1', 'U9']);
const p = R.pasangan(A, B), d = l => [{ ...p, minta: 'U1', lulus: l }];
let k = R.senarai(d({}), 'U1', 'a1')[0]; assert.ok(!k.ok && !k.saya && k.minta && k.nama === 'Danial'); assert.ok(!R.senarai(d({ U1: true }), 'U9', 'c1')[0].ok); assert.ok(R.senarai(d({ U1: true, U9: true }), 'U9', 'c1')[0].ok); assert.ok(!R.senarai(d({ U1: true, U9: 1 }), 'U1', 'a1')[0].ok);
assert.equal(R.senarai(d({}), 'U1', 'a2').length, 0);   // adik tak dapat kawan abang
// Stor olok-olok
const DB = {}, sn = o => ({ exists: () => !!o, data: () => o }), C = { db: 0, fs: { doc: (_, c, i) => c + '/' + i, collection: (_, c) => c, where: (...a) => a, query: (c, w) => [c, w], getDoc: async r => sn(DB[r]), setDoc: async (r, o) => { DB[r] = o; }, deleteDoc: async r => { delete DB[r]; }, updateDoc: async (r, o) => { if (!DB[r]) throw 1; Object.assign(DB[r], o); }, getDocs: async ([c, [f, , v]]) => Object.keys(DB).filter(x => x.startsWith(c + '/') && [].concat(DB[x][f]).includes(v)).map(x => sn(DB[x])) } };
const kb = await R.kodSaya(C, B); assert.equal(await R.kodSaya(C, B), kb); assert.ok(!('nama' in DB) && DB['mle_kod/' + kb].nama === 'Danial'); const kb2 = await R.kodSaya(C, B, true); assert.ok(!DB['mle_kod/' + kb] && kb2 !== kb);
await assert.rejects(R.cari(C, A, kb), /tak dijumpai/); await assert.rejects(R.cari(C, B, kb2), /sendiri/); await assert.rejects(R.cari(C, { ...B, anak: 'c2' }, kb2), /adik-beradik/); await assert.rejects(R.cari(C, A, 'x'), /6 huruf/);
const o = await R.cari(C, A, kb2.toLowerCase()); await R.minta(C, A, o); const r = DB['mle_kawan/' + p.id]; assert.deepEqual(r.lulus, {}); assert.equal(r.minta, 'U1'); await assert.rejects(R.minta(C, A, o, R.senarai([r], 'U1', 'a1')), /dah ada/);
DB['mle_rakan/U1_a1'] = { boleh: ['U9'] }; await R.buang(C, A, p.id, []); assert.ok(!DB['mle_kawan/' + p.id]); assert.deepEqual(DB['mle_rakan/U1_a1'].boleh, []);
// Satukan saluran: sepupu yang juga kawan muncul sekali, data peribadi kekal di rumah
const sal = a => { const t = { h: [], senarai: () => a, semua: () => a, kawan: i => a.find(x => x.id === i) || null, khas: x => t.h.push(x), tik() {}, tamat() {} }; return t; }, i1 = idKota('U2', 'b1'), i2 = idKota('U9', 'c1'), G = gabung(sal([{ id: 'a2' }])), K = sal([{ id: i1 }]), Q = sal([{ id: i1 }, { id: i2 }]);
G.kota = K; G.rakan = Q; assert.deepEqual(G.senarai().map(x => x.id), ['a2', i1, i2]); G.khas({ main: 1 }, i2); assert.equal(K.h.length, 0); assert.equal(Q.h.length, 1); G.khas({ arah: 1 }); assert.equal(Q.h.length, 1); G.khas({ ses: 1, arah: 2 }); assert.deepEqual([K.h[0], Q.h[1]], [{ ses: 1 }, { ses: 1 }]); G.kota = null; assert.ok(G.kawan(i1)); G.rakan = null; assert.equal(G.senarai().length, 1);
console.log('mle-kawan lulus');
