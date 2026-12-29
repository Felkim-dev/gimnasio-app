import test from 'node:test'
import assert from 'node:assert/strict'
import { leerPeso, sugerencia, siguienteDia, aproximacion, restante } from '../js/logica.js'

const s = (...reps) => reps.map(r => ({ peso: 40, reps: r }))

test('leerPeso acepta coma y rechaza basura', () => {
  assert.equal(leerPeso('47,5'), 47.5)
  assert.equal(leerPeso('47.5'), 47.5)
  assert.equal(leerPeso('0'), 0)
  for (const malo of ['', 'abc', '-5', '1,2,3']) assert.equal(leerPeso(malo), null, malo)
})
test('sugerencia de peso', () => {
  assert.equal(sugerencia([], 3, false), 'primera')
  assert.equal(sugerencia(s(12, 12, 12), 3, false), 'subir')
  assert.equal(sugerencia(s(12, 12), 3, false), 'mantener')
  assert.equal(sugerencia(s(12, 11, 10), 3, false), 'mantener')
  assert.equal(sugerencia(s(7, 7, 6), 3, false), 'bajar')
})
test('en máquinas asistidas va al revés', () => {
  assert.equal(sugerencia(s(12, 12, 12), 3, true), 'quitar-ayuda')
  assert.equal(sugerencia(s(6, 6, 5), 3, true), 'mas-ayuda')
})
test('siguiente día', () => {
  assert.equal(siguienteDia([], false), 't1')
  assert.equal(siguienteDia(['t1', 'p1'], false), 'l1')
  assert.equal(siguienteDia(['t1', 'p1'], true), 't2')
  assert.equal(siguienteDia(['l2'], false), 't1')
  assert.equal(siguienteDia(['p1', 'cc'], false), 't2')
  assert.equal(siguienteDia(['t1', 'cc'], false), 'p1')
})
test('series de aproximación', () => {
  assert.deepEqual(aproximacion(40, 'kg'), [{ reps: 10, peso: 20 }, { reps: 5, peso: 30 }])
  assert.deepEqual(aproximacion(null, 'kg'), [{ reps: 10, peso: null }, { reps: 5, peso: null }])
})
test('el descanso nunca es negativo', () => {
  assert.equal(restante(10_000, 4_000), 6)
  assert.equal(restante(10_000, 99_000), 0)
})
test('aproximación con pesos pequeños nunca pasa el peso de trabajo', () => {
  assert.deepEqual(aproximacion(2, 'kg').map(a => a.peso), [1, 2])
  assert.deepEqual(aproximacion(4, 'kg').map(a => a.peso), [2, 3])
  assert.deepEqual(aproximacion(1, 'nivel').map(a => a.peso), [1, 1])
})
