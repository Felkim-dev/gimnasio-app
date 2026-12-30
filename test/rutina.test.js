import test from 'node:test'
import assert from 'node:assert/strict'
import { EJERCICIOS, DIAS, ORDEN, ALTERNATIVAS, seriesDe } from '../js/rutina.js'

test('cada ejercicio de cada día existe', () => {
  for (const d of Object.values(DIAS)) for (const e of d.ejercicios) assert.ok(EJERCICIOS[e.id], e.id)
})
test('ningún ejercicio se repite dentro de un día', () => {
  for (const d of Object.values(DIAS)) assert.equal(new Set(d.ejercicios.map(e => e.id)).size, d.ejercicios.length)
})
test('los 4 días clave son torso y pierna', () =>
  assert.deepEqual(ORDEN.filter(d => DIAS[d].tipo === 'clave'), ['t1', 'p1', 't2', 'p2']))
test('series por semana de entrenamiento', () => {
  const id = DIAS.t1.ejercicios[0].id
  assert.equal(seriesDe('t1', id, '2026-12-29'), 2)
  assert.equal(seriesDe('t1', id, '2027-01-04'), 3)
  assert.equal(seriesDe('t1', id, '2027-02-08'), 2)
  assert.equal(seriesDe('t1', id, '2027-02-15'), 3)
})
test('mancuernas y barras se anotan por lado; máquinas y poleas no', () => {
  for (const id of ['press-inclinado-smith', 'press-plano-smith', 'bulgara-smith', 'lateral-mancuerna', 'curl-z', 'rumano', 'curl-inclinado', 'curl-martillo', 'hip-thrust', 'prensa', 'hack'])
    assert.equal(EJERCICIOS[id].lado, true, id)
  for (const id of ['remo-polea', 'press-maquina', 'remo-hammer', 'extension-cuadriceps']) assert.equal(EJERCICIOS[id].lado, false, id)
})
test('la rutina no usa máquinas que el gimnasio de Ibarra no tiene', () => {
  for (const d of Object.values(DIAS)) for (const e of d.ejercicios) assert.ok(!['gemelos-sentado', 'crunch-maquina'].includes(e.id), e.id)
})
test('todo ejercicio de la rutina tiene una alternativa que existe', () => {
  for (const d of Object.values(DIAS)) for (const e of d.ejercicios) {
    assert.ok(ALTERNATIVAS[e.id]?.length, e.id)
    for (const a of ALTERNATIVAS[e.id]) assert.ok(EJERCICIOS[a] && a !== e.id, a)
  }
})
