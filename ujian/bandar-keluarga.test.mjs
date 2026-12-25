import assert from 'node:assert/strict';
import * as K from '../app/bandar-keluarga.js?v=26';
const a = {}, s = { hari: 1 }, T = Date.now(), dok = () => [{ id: 'induk_ayah', nama: 'Abah', ...K.siaran(a) }];
assert.equal(K.hantar(a, 'a1', 'teh', 10), ''); assert(K.hantar(a, 'a1', 'teh', 10)); assert.equal(K.hantar(a, 'a1', 'urut', 999), ''); assert.equal(K.hantar(a, 'a1', 'solat', 20), ''); assert(K.hantar(a, 'a1', 'sapu', 0)); assert.equal(K.hantar(a, 'a2', 'sapu', 5), ''); assert(K.hantar(a, 'a1', 'constructor', 5));
let L = K.arahanSaya(s, dok(), 'a1'); assert.deepEqual(L.map(x => x.j + x.upah), ['teh10', 'urut0', 'solat20']); assert.equal(L[0].nama, 'Abah'); assert.equal(K.arahanSaya({}, dok(), 'a2').length, 1);
assert.deepEqual(K.arahanSaya({}, [{ id: 'a3', arah: dok()[0].arah }], 'a1'), []);   // adik-beradik tak boleh beri arahan
assert.equal(K.siapkan(s, L[0]), 10); assert.equal(K.siapkan(s, L[0]), 0); assert.equal(K.arahanSaya(s, dok(), 'a1').length, 2);
const anak = [{ id: 'a1', lapor: s.lapor }]; assert.equal(K.semakLapor(a, [{ id: 'a2', lapor: s.lapor }]).length, 0); assert.equal(K.semakLapor(a, anak).length, 1); assert.equal(K.semakLapor(a, anak).length, 0); assert.equal(K.tungguBalas(a).length, 1);
assert(K.balas(a, L[0].id, 'peluk')); assert(!K.balas(a, L[0].id, 'peluk')); assert.deepEqual(K.balasanBaru(s, dok(), 'a1').map(x => x.j), ['peluk']); assert.equal(K.balasanBaru(s, dok(), 'a1').length, 0); assert.equal(K.balasanBaru({}, dok(), 'a2').length, 0);
K.batal(a, L[1].id); assert.equal(K.arahanSaya(s, dok(), 'a1').length, 1);
{ const x = { hari: 3 }; let j = 0; for (let i = 0; i < 5; i++) j += K.siapkan(x, { id: 'q' + i, upah: 20 }); assert.equal(j, 40); x.hari++; assert.equal(K.siapkan(x, { id: 'q9', upah: 20 }), 20); }   // had sehari
{ const x = {}; K.hantar(x, 'a1', 'teh', 5, T - 8 * 864e5); assert.equal(K.siaran(x).arah.length, 0); }   // luput 7 hari
assert.deepEqual(K.arahanSaya({}, [{ id: 'induk_ibu', arah: [null, { ke: 'a1', j: 'teh' }, { ke: 'a1', j: 'xx', id: '1' }, { ke: 'a1', j: 'teh', id: '2', upah: 9999 }] }], 'a1').map(x => x.upah), [0]);
console.log('LULUS keluarga');
