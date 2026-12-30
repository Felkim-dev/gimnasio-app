import { DIAS, ALTERNATIVAS } from './rutina.js'

const CLAVE = 'gimnasio'
export const CLAVE_DANADO = 'gimnasio-dañado'

const nuevo = () => ({
  version: 1,
  personas: [{ id: 'felipe', nombre: 'Felipe', perfil: { experiencia: '', salud: '', objetivo: '', evitar: '', tiempo: '' } }],
  sesiones: [], visitas: [], medidas: [], unidades: {}, semanaCorta: false, ultimoRespaldo: null,
})

export function cargar(almacen) {
  const texto = almacen.getItem(CLAVE)
  if (!texto) return nuevo()
  try { return importar(texto) } catch {
    if (!almacen.getItem(CLAVE_DANADO)) almacen.setItem(CLAVE_DANADO, texto)
    return nuevo()
  }
}

export const guardar = (almacen, estado) => almacen.setItem(CLAVE, JSON.stringify(estado))
export const exportar = estado => JSON.stringify(estado, null, 1)

const texto = v => typeof v === 'string'
const numero = v => typeof v === 'number' && Number.isFinite(v)
const oNulo = f => v => v === null || f(v)
const serieOk = s => s && texto(s.ejercicioId) && numero(s.n) && oNulo(numero)(s.peso) && texto(s.unidad) && numero(s.reps)
const sesionOk = s => s && texto(s.id) && texto(s.personaId) && texto(s.diaId) && texto(s.inicio) && oNulo(texto)(s.fin) &&
  numero(s.ejercicioActual) && Array.isArray(s.series) && s.series.every(serieOk) &&
  (s.lista === undefined || Array.isArray(s.lista) && s.lista.every(x => x && texto(x.id) && texto(x.de)))
const visitaOk = v => v && texto(v.fecha) && texto(v.tipo)
const medidaOk = m => m && texto(m.fecha) && oNulo(numero)(m.peso) && oNulo(numero)(m.cintura)

export function importar(json) {
  let e
  try { e = JSON.parse(json) } catch { throw new Error('El archivo está dañado o no es un respaldo.') }
  if (!e || e.version !== 1) throw new Error('Este archivo no es un respaldo de esta app.')
  e.visitas ??= [] // los respaldos anteriores no las tienen
  const ok = Array.isArray(e.personas) && e.personas.some(p => p?.id === 'felipe') &&
    e.personas.every(p => p && texto(p.id) && texto(p.nombre) && p.perfil && typeof p.perfil === 'object') &&
    Array.isArray(e.sesiones) && e.sesiones.every(sesionOk) &&
    Array.isArray(e.visitas) && e.visitas.every(visitaOk) &&
    Array.isArray(e.medidas) && e.medidas.every(medidaOk) &&
    e.unidades && typeof e.unidades === 'object' && oNulo(texto)(e.ultimoRespaldo)
  if (!ok) throw new Error('Al respaldo le faltan datos o están mal.')
  corregir(e)
  return e
}

// El 2026-12-30 el remo bajo se anotó como remo Hammer, y el pin de las poleas (kg) como nivel. Se puede borrar cuando el celular ya haya guardado el cambio.
function corregir(e) {
  for (const s of e.sesiones) if (s.personaId === 'felipe' && s.inicio.startsWith('2026-12-30'))
    for (const x of s.series) {
      if (x.ejercicioId === 'remo-hammer') x.ejercicioId = 'remo-polea'
      if (x.unidad === 'nivel') x.unidad = 'kg'
    }
}

const terminadas = (e, personaId) => e.sesiones.filter(s => s.personaId === personaId && s.fin)
  .sort((a, b) => a.inicio.localeCompare(b.inicio))

export const diasTerminados = (e, personaId) => terminadas(e, personaId).map(s => s.diaId)

export const ultimaSesion = (e, personaId, ejercicioId) =>
  terminadas(e, personaId).findLast(s => s.series.some(x => x.ejercicioId === ejercicioId))

export function ultimaVez(e, personaId, ejercicioId) {
  const s = ultimaSesion(e, personaId, ejercicioId)
  return s ? s.series.filter(x => x.ejercicioId === ejercicioId).sort((a, b) => a.n - b.n) : []
}

export function historial(e, personaId, ejercicioId, unidad) {
  return terminadas(e, personaId).flatMap(s => {
    const pesos = s.series.filter(x => x.ejercicioId === ejercicioId && x.unidad === unidad && x.peso !== null).map(x => x.peso)
    return pesos.length ? [{ fecha: s.inicio.slice(0, 10), peso: Math.max(...pesos) }] : []
  })
}

export const sesionAbierta = (e, personaId) => e.sesiones.find(s => s.personaId === personaId && !s.fin) ?? null

export function faltaRespaldo(e, hoy) {
  if (!e.sesiones.length) return false
  if (!e.ultimoRespaldo) return true
  return (Date.parse(hoy) - Date.parse(e.ultimoRespaldo)) / 864e5 >= 7
}

export const diasEntrenados = (e, personaId) => [...new Set([
  ...terminadas(e, personaId).map(s => s.inicio.slice(0, 10)), ...(personaId === 'felipe' ? e.visitas.map(v => v.fecha) : [])])]

// ---------- ejercicios de una sesión: los del día, o la lista propia si algo estaba ocupado
// id: lo que se hace; de: el ejercicio de la rutina al que reemplaza (él mismo si no cambió)
export const listaDe = s => s.lista ?? (DIAS[s.diaId]?.ejercicios ?? []).map(({ id }) => ({ id, de: id }))

export function posponer(s, i) {
  const l = [...listaDe(s)]
  l.push(...l.splice(i, 1))
  s.lista = l
}
export function cambiar(s, i, id) { s.lista = listaDe(s).map((x, k) => k === i ? { ...x, id } : x) }
export function opciones(s, i) {
  const l = listaDe(s), { id, de } = l[i]
  return [de, ...(ALTERNATIVAS[de] ?? [])].filter(a => a !== id && !l.some((x, k) => k !== i && x.id === a))
}
