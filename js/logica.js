import { DIAS, ORDEN } from './rutina.js'

export function leerPeso(texto) {
  const t = String(texto).trim().replace(',', '.')
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null
}

// Regla 8–12: todas las series en 12, sube; la primera por debajo de 8, baja.
export function sugerencia(series, previstas, asistido) {
  if (!series.length) return 'primera'
  if (series[0].reps < 8) return asistido ? 'mas-ayuda' : 'bajar'
  if (series.length >= previstas && series.every(s => s.reps >= 12)) return asistido ? 'quitar-ayuda' : 'subir'
  return 'mantener'
}

export function siguienteDia(diasTerminados, semanaCorta) {
  let i = 0
  for (const d of diasTerminados) {
    if (d === 'cc') { if (DIAS[ORDEN[i]].tipo === 'ligero') i = (i + 1) % ORDEN.length }
    else if (ORDEN.includes(d)) i = (ORDEN.indexOf(d) + 1) % ORDEN.length
  }
  while (semanaCorta && DIAS[ORDEN[i]].tipo === 'ligero') i = (i + 1) % ORDEN.length
  return ORDEN[i]
}

export function aproximacion(peso, unidad) {
  const salto = unidad === 'kg' && peso >= 10 ? 2.5 : 1
  const parte = f => peso === null ? null : Math.min(peso, Math.max(1, Math.round(peso * f / salto) * salto))
  return [{ reps: 10, peso: parte(0.5) }, { reps: 5, peso: parte(0.75) }]
}

export const restante = (finMs, ahoraMs) => Math.max(0, Math.ceil((finMs - ahoraMs) / 1000))

export const META_SEMANA = 4 // días por semana, los mismos que los días clave
export const lunesDe = fecha => {
  const d = new Date(fecha + 'T00:00Z')
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7)
  return d.toISOString().slice(0, 10)
}
const semanaPrevia = lunes => lunesDe(new Date(Date.parse(lunes) - 864e5).toISOString().slice(0, 10))

// La semana en curso suma si ya cumplió, pero no corta la racha si todavía no.
export function racha(fechas, hoy) {
  const cuenta = {}
  for (const f of new Set(fechas)) { const l = lunesDe(f); cuenta[l] = (cuenta[l] ?? 0) + 1 }
  const cumplida = l => cuenta[l] >= META_SEMANA
  const hasta = l => { let n = 0; while (cumplida(l)) { n++; l = semanaPrevia(l) } return n }
  const esta = lunesDe(hoy)
  return { actual: hasta(cumplida(esta) ? esta : semanaPrevia(esta)), mejor: Math.max(0, ...Object.keys(cuenta).map(hasta)), semana: cuenta[esta] ?? 0 }
}
