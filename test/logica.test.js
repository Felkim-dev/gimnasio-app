import test from 'node:test'
import assert from 'node:assert/strict'
import { leerPeso, sugerencia, siguienteDia, aproximacion, restante, racha } from '../js/logica.js'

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

// 2026-12-28, 2027-01-04, 11 y 18 son lunes
const semana = (lunes, n) => Array.from({ length: n }, (_, i) => new Date(Date.parse(lunes) + i * 864e5).toISOString().slice(0, 10))
test('racha: 4 días por semana, y la semana en curso no la rompe', () => {
  assert.deepEqual(racha([], '2027-01-04'), { actual: 0, mejor: 0, semana: 0 })
  const dos = [...semana('2026-12-28', 4), ...semana('2027-01-04', 5)]
  assert.deepEqual(racha(dos, '2027-01-10'), { actual: 2, mejor: 2, semana: 5 })
  assert.deepEqual(racha([...dos, '2027-01-11'], '2027-01-17'), { actual: 2, mejor: 2, semana: 1 })
  assert.deepEqual(racha([...dos, '2027-01-11'], '2027-01-18'), { actual: 0, mejor: 2, semana: 0 })
})
test('racha: el mismo día cuenta una vez y una semana saltada la corta', () => {
  assert.equal(racha(['2027-01-04', '2027-01-04', '2027-01-05', '2027-01-06'], '2027-01-06').semana, 3)
  assert.deepEqual(racha([...semana('2026-12-28', 4), ...semana('2027-01-11', 4)], '2027-01-14'), { actual: 1, mejor: 1, semana: 4 })
})
