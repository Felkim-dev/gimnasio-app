import test from 'node:test'
import assert from 'node:assert/strict'
import { cargar, guardar, exportar, importar, ultimaVez, historial, sesionAbierta, faltaRespaldo } from '../js/datos.js'

const almacen = (ini = {}) => { const m = { ...ini }; return { m, getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v } } }
const serie = (ejercicioId, peso, unidad = 'kg', n = 1) => ({ ejercicioId, n, peso, unidad, reps: 10 })
const sesion = (personaId, inicio, fin, series, ejercicioActual = 0) =>
  ({ id: personaId + inicio, personaId, diaId: 't1', inicio, fin, ejercicioActual, series })

test('almacén vacío', () => {
  const e = cargar(almacen())
  assert.deepEqual(e.personas.map(p => p.id), ['felipe'])
  assert.deepEqual(e.sesiones, [])
})
test('lo dañado se aparta, no se pierde', () => {
  const a = almacen({ gimnasio: '{roto' })
  assert.deepEqual(cargar(a).sesiones, [])
  assert.equal(a.m['gimnasio-dañado'], '{roto')
})
test('exportar e importar', () => {
  const e = cargar(almacen())
  e.sesiones.push(sesion('felipe', '2027-01-04T11:00', '2027-01-04T12:00', [serie('prensa', 60)]))
  assert.deepEqual(importar(exportar(e)), e)
})
test('importar rechaza lo que no es un respaldo', () => {
  const base = cargar(almacen())
  const malos = ['{roto', '{}', 'null', '{"version":99}',
    JSON.stringify({ ...base, sesiones: [{}] }), JSON.stringify({ ...base, personas: [] })]
  for (const malo of malos) assert.throws(() => importar(malo), Error, malo)
})
test('los datos de dos personas no se mezclan', () => {
  const e = cargar(almacen())
  e.sesiones.push(sesion('felipe', '2027-01-04T11:00', '2027-01-04T12:00', [serie('prensa', 40)]),
    sesion('hermana', '2027-01-04T11:00', '2027-01-04T12:00', [serie('prensa', 15)]))
  assert.equal(ultimaVez(e, 'felipe', 'prensa')[0].peso, 40)
  assert.equal(ultimaVez(e, 'hermana', 'prensa')[0].peso, 15)
})
test('la sesión a medias se retoma y no cuenta como última vez', () => {
  const a = almacen(), e = cargar(a)
  e.sesiones.push(sesion('felipe', '2027-01-04T11:00', '2027-01-04T12:00', [serie('prensa', 40)]),
    sesion('felipe', '2027-01-05T11:00', null, [serie('prensa', 50)], 3))
  guardar(a, e)
  const r = cargar(a)
  assert.equal(ultimaVez(r, 'felipe', 'prensa')[0].peso, 40)
  assert.equal(sesionAbierta(r, 'felipe').ejercicioActual, 3)
  assert.equal(sesionAbierta(r, 'felipe').series[0].peso, 50)
  assert.equal(sesionAbierta(r, 'hermana'), null)
})
test('historial conserva ejercicios retirados y no mezcla unidades', () => {
  const e = cargar(almacen())
  e.sesiones.push(sesion('felipe', '2027-01-04T11:00', '2027-01-04T12:00', [serie('retirado', 40), serie('retirado', 45, 'kg', 2)]),
    sesion('felipe', '2027-01-11T11:00', '2027-01-11T12:00', [serie('retirado', 6, 'nivel')]))
  assert.deepEqual(historial(e, 'felipe', 'retirado', 'kg'), [{ fecha: '2027-01-04', peso: 45 }])
  assert.deepEqual(historial(e, 'felipe', 'retirado', 'nivel'), [{ fecha: '2027-01-11', peso: 6 }])
})
test('aviso de respaldo', () => {
  const e = cargar(almacen())
  assert.equal(faltaRespaldo(e, '2027-01-11'), false)
  e.sesiones.push(sesion('felipe', '2027-01-04T11:00', '2027-01-04T12:00', []))
  assert.equal(faltaRespaldo(e, '2027-01-04'), true)
  e.ultimoRespaldo = '2027-01-04'
  assert.equal(faltaRespaldo(e, '2027-01-10'), false)
  assert.equal(faltaRespaldo(e, '2027-01-11'), true)
})
test('un segundo daño no pisa la primera copia', () => {
  const a = almacen({ gimnasio: '{roto', 'gimnasio-dañado': 'primera' })
  cargar(a)
  assert.equal(a.m['gimnasio-dañado'], 'primera')
})
test('el remo bajo del 30 de diciembre anotado como Hammer pasa a su ejercicio', () => {
  const e = cargar(almacen())
  e.sesiones.push(sesion('felipe', '2026-12-30T11:40:00', '2026-12-30T12:50:00', [serie('remo-hammer', 35), serie('face-pull', 10)]),
    sesion('felipe', '2027-01-07T11:40:00', '2027-01-07T12:50:00', [serie('remo-hammer', 40)]))
  const r = importar(exportar(importar(exportar(e))))
  assert.deepEqual(r.sesiones.map(s => s.series.map(x => x.ejercicioId)), [['remo-polea', 'face-pull'], ['remo-hammer']])
  assert.equal(ultimaVez(r, 'felipe', 'remo-polea')[0].peso, 35)
})
