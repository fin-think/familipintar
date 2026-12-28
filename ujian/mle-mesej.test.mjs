import assert from 'node:assert/strict';
import * as M from '../app/mle-mesej.js?v=1';
import { senarai, pasangan } from '../app/mle-kawan.js?v=2';
import { idKota, bacaIdKota } from '../app/bandar-kota.js?v=35';
assert.deepEqual(bacaIdKota(idKota('U1', 'a_1')), { uid: 'U1', anak: 'a_1' }); assert.equal(bacaIdKota('a1'), null);
assert.equal(M.bersih('  hai\n\u202e apa  '), 'hai apa'); assert.equal(M.bersih('x'.repeat(300)).length, 200);
for (const t of ['012-345 6789', 'call 0123456789 ok', 'https://a.b', 'www.x', 'a@b.com', 'pergi roblox.com']) assert.ok(M.peribadi(t), t); for (const t of ['Jom main jam 5.30', 'Dapat 98/100!', 'RM1200.50', 'ok.jom', '2 + 2 = 4']) assert.ok(!M.peribadi(t), t);
const DB = {}, sn = (o) => ({ data: () => o }), set = (o, k, v) => { const p = k.split('.'); while (p.length > 1) o = o[p.shift()] ||= {}; o[p[0]] = v; };
const C = { db: 0, fs: { doc: (_, ...p) => p.join('/'), collection: (_, ...p) => p.join('/'), where: (...a) => a, orderBy: () => 0, limit: () => 0, query: c => c, setDoc: async (r, o) => { DB[r] = structuredClone(o); }, updateDoc: async (r, o) => { for (const k in o) set(DB[r], k, o[k]); }, addDoc: async (c, o) => { DB[c + '/' + Math.random()] = o; } } };
const A = { uid: 'U1', anak: 'a2', nama: 'Aiman' }, S = { uid: 'U1', anak: 'a1', nama: 'Sofea', jenis: 'rumah' }, P = (X) => M.pandang(Object.entries(DB).filter(([k]) => /^mle_chat\/[^/]+$/.test(k)).map(x => x[1]), X.uid, X.anak);
const cid = await M.hantar(C, A, S, null, 'hai'); assert.equal(cid, 'U1_a1__U1_a2'); let s = P(S)[0], a = P(A)[0]; assert.deepEqual([s.belum, a.belum, s.sisi, a.sisi, s.nama], [1, 0, 'a', 'b', 'Aiman']); await M.hantar(C, A, S, a, 'lagi'); assert.equal(P(S)[0].belum, 2); await M.dahBaca(C, s); assert.equal(P(S)[0].belum, 0);
assert.equal(P({ uid: 'U1', anak: 'a3' }).length, 0);   // adik lain dalam akaun sama tak nampak perbualan ini
await M.tetapSekat(C, s, true); assert.ok(P(S)[0].sekat && P(A)[0].disekat); await M.lapor(C, A, P(A)[0], 'Buli', [{ dari: 'a', teks: 'x', at: 1 }]); assert.equal(Object.keys(DB).filter(k => k.startsWith('mle_lapor')).length, 1);
const d = { ...pasangan({ uid: 'U1', anak: 'a2', nama: 'A' }, { uid: 'U9', anak: 'c1', nama: 'H' }), lulus: { U1: true, U9: true } }; let k = senarai([d], 'U1', 'a2')[0]; assert.ok(k.ok && !k.chat); d.chat = { U1: true }; assert.ok(!senarai([d], 'U1', 'a2')[0].chat); d.chat.U9 = true; assert.ok(senarai([d], 'U9', 'c1')[0].chat); d.lulus = { U1: true }; assert.ok(!senarai([d], 'U1', 'a2')[0].chat);
console.log('mle-mesej lulus');
