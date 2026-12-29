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
