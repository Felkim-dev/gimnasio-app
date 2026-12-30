import { EJERCICIOS, DIAS, ORDEN, seriesDe } from './rutina.js'
import { leerPeso, sugerencia, siguienteDia, aproximacion, restante, racha, lunesDe, META_SEMANA } from './logica.js'
import * as D from './datos.js'

const FOTOS = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'
const $ = id => document.getElementById(id)
const NS = 'http://www.w3.org/2000/svg'

let estado = D.cargar(localStorage)
let seccion = 'hoy', diaElegido = null, acompanante = '', personaVista = 'felipe'
let progPersona = 'felipe', progEjercicio = ''
let mes = null, diaVisto = null // calendario de Progreso: AAAA-MM y AAAA-MM-DD
const borrador = {} // lo escrito y aún no marcado

// ---------- utilidades ----------
function h(tag, props = {}, ...hijos) {
  const svg = ['svg', 'path', 'line', 'circle', 'text', 'g', 'title'].includes(tag)
  const n = svg ? document.createElementNS(NS, tag) : document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v)
    else if (v === true) n.setAttribute(k, '')
    else if (v !== false && v != null) n.setAttribute(k, v)
  }
  n.append(...hijos.flat().filter(x => x != null && x !== false))
  return n
}
const boton = (texto, onclick, props = {}) => h('button', { type: 'button', onclick, ...props }, texto)
const ahora = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 19) }
const hoy = () => ahora().slice(0, 10)
const num = v => String(v).replace('.', ',')
const fechaCorta = f => new Date(f.slice(0, 10) + 'T12:00').toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })
const nombreEj = id => EJERCICIOS[id]?.nombre ?? id
const nombreDe = id => estado.personas.find(p => p.id === id)?.nombre ?? id
const colorDia = id => id[0]

function guardar() {
  try { D.guardar(localStorage, estado) } catch { alert('No se pudo guardar: el almacenamiento está lleno o bloqueado. Haz un respaldo ahora.') }
}
function pintar(arriba = false) {
  const foco = document.activeElement?.dataset.foco
  const vista = { hoy: vistaHoy, progreso: vistaProgreso, datos: vistaDatos }[seccion]()
  $('vista').replaceChildren(...[vista].flat().filter(Boolean))
  $('menu').replaceChildren(...[['hoy', 'Hoy'], ['progreso', 'Progreso'], ['datos', 'Datos']].map(([id, t]) =>
    boton(t, () => { seccion = id; pintar(true) }, { 'aria-current': seccion === id ? 'page' : null })))
  if (arriba) { scrollTo(0, 0); $('vista').focus({ preventScroll: true }) }
  else if (foco) document.querySelector(`[data-foco="${foco}"]`)?.focus({ preventScroll: true })
}

// ---------- hoy ----------
const abiertas = () => estado.sesiones.filter(s => !s.fin)
const unidadDe = id => estado.unidades[id] ?? EJERCICIOS[id].unidad

function vistaHoy() {
  const activas = abiertas()
  const dia = activas.length && (DIAS[activas[0].diaId] ? activas[0].diaId : null)
  document.body.dataset.color = colorDia(dia || diaPropuesto())
  return dia ? vistaSesion(activas, dia) : vistaInicio()
}
const diaPropuesto = () => diaElegido ?? siguienteDia(D.diasTerminados(estado, 'felipe'), estado.semanaCorta)

function vistaInicio() {
  const id = diaPropuesto(), dia = DIAS[id]
  const otros = estado.personas.filter(p => p.id !== 'felipe')
  const persona = otros.find(p => p.id === acompanante)
  const disco = d => h('li', { class: DIAS[d].tipo, 'data-color': colorDia(d) },
    boton(d === 'cc' ? 'CC' : d.toUpperCase(), () => { diaElegido = d; pintar() }, { 'aria-pressed': String(d === id), 'aria-label': DIAS[d].nombre, 'data-foco': d }))
  if (acompanante === 'nueva') return [h('h1', {}, '¿Con quién vas?'), formPersona(),
    h('p', {}, boton('Cancelar', () => { acompanante = ''; pintar(true) }))]
  return [
    localStorage.getItem(D.CLAVE_DANADO) && h('p', { class: 'aviso' }, 'El historial anterior no se pudo leer. Hay una copia en Datos.'),
    D.faltaRespaldo(estado, hoy()) && h('p', { class: 'aviso' }, estado.ultimoRespaldo
      ? 'Tu historial lleva 7 días o más sin respaldo. Hazlo en Datos.' : 'Aún no tienes un respaldo. Hazlo en Datos.'),
    h('p', { class: 'suave' }, diaElegido ? 'Elegido por ti' : 'Hoy toca'),
    h('h1', {}, dia.nombre),
    vistaRacha('felipe'),
    h('ul', { class: 'semana', 'aria-label': 'Elegir otro día' }, [...ORDEN, 'cc'].map(disco)),
    boton('Empezar', empezar, { class: 'principal' }),
    h('ol', { class: 'lista' }, dia.ejercicios.map(e =>
      h('li', {}, h('span', {}, nombreEj(e.id)), h('span', { class: 'suave' }, `${seriesDe(id, e.id, hoy())} series`)))),
    h('label', { class: 'fila' },
      h('input', { type: 'checkbox', checked: estado.semanaCorta, onchange: ev => { estado.semanaCorta = ev.target.checked; diaElegido = null; guardar(); pintar() } }),
      'Semana corta: saltar los días ligeros'),
    h('label', {}, 'Voy con alguien',
      h('select', { onchange: ev => { acompanante = ev.target.value; pintar() } },
        [['', 'Voy solo'], ...otros.map(p => [p.id, p.nombre]), ['nueva', 'Agregar persona…']].map(([v, t]) =>
          h('option', { value: v, selected: v === acompanante }, t)))),
    persona?.perfil.salud && h('p', { class: 'aviso' }, `Salud de ${persona.nombre}: ${persona.perfil.salud}. Adapten la sesión antes de empezar.`),
    persona?.perfil.evitar && h('p', { class: 'suave' }, `No quiere hacer: ${persona.perfil.evitar}.`),
    persona?.perfil.tiempo && h('p', { class: 'suave' }, `Tiempo disponible: ${persona.perfil.tiempo}.`),
  ]
}

function formPersona() {
  const campo = (name, t, extra = {}) => h('label', {}, t, h('input', { name, autocomplete: 'off', ...extra }))
  return h('form', { onsubmit: ev => {
    ev.preventDefault()
    const { nombre, ...perfil } = Object.fromEntries([...new FormData(ev.target)].map(([k, v]) => [k, v.trim()]))
    if (!nombre) return
    const id = 'p' + Date.now()
    estado.personas.push({ id, nombre, perfil })
    acompanante = id; guardar(); pintar()
  } },
    campo('nombre', 'Nombre', { required: true }),
    h('label', {}, '¿Ha entrenado con pesas?', h('select', { name: 'experiencia' },
      h('option', { value: 'empieza' }, 'No, o hace mucho (hará 2 series)'), h('option', { value: 'entrena' }, 'Sí, entrena'))),
    campo('salud', '¿Lesión, dolor, embarazo o condición médica? Vacío si no'),
    campo('objetivo', '¿Qué quiere trabajar?'),
    campo('evitar', '¿Hay algo que no quiera hacer?'),
    campo('tiempo', '¿Cuánto tiempo tiene?'),
    h('button', { class: 'principal' }, 'Guardar persona'))
}

function empezar() {
  const diaId = diaPropuesto(), inicio = ahora()
  const quienes = ['felipe', ...(estado.personas.some(p => p.id === acompanante) ? [acompanante] : [])]
  for (const personaId of quienes)
    estado.sesiones.push({ id: `${personaId}-${inicio}`, personaId, diaId, inicio, fin: null, ejercicioActual: 0, series: [] })
  diaElegido = null; personaVista = 'felipe'
  guardar(); pintar(true)
}

// ---------- sesión ----------
// ejercicioActual: 0 = calentamiento, 1..n = ejercicios, n+1 = cierre
function vistaSesion(activas, diaId) {
  const dia = DIAS[diaId], total = D.listaDe(activas[0]).length
  const paso = Math.min(activas[0].ejercicioActual, total + 1)
  const sesion = activas.find(s => s.personaId === personaVista) ?? activas[0]
  const ir = n => { for (const s of activas) s.ejercicioActual = n; guardar(); pintar(true) }
  const fecha = sesion.inicio.slice(0, 10)
  return [
    h('div', { class: 'fila suave' },
      h('span', {}, dia.nombre + (fecha === hoy() ? '' : `, empezada el ${fechaCorta(fecha)}`)),
      h('span', {}, paso === 0 ? 'Calentamiento' : paso > total ? 'Cierre' : `${paso} de ${total}`)),
    activas.length > 1 && paso <= total && h('div', { class: 'pestanas' }, activas.map(s =>
      boton(nombreDe(s.personaId), () => { personaVista = s.personaId; pintar() }, { 'aria-pressed': String(s === sesion), 'data-foco': s.personaId }))),
    ...(paso === 0 ? vistaCalentamiento(dia, sesion) : paso > total ? vistaCierre(dia, activas) :
      [...vistaEjercicio(D.listaDe(sesion)[paso - 1], sesion, diaId), vistaOcupado(activas, paso - 1)]),
    h('div', { class: 'pasos' },
      paso > 0 ? boton('Anterior', () => ir(paso - 1)) : boton('Descartar', () => descartar(activas)),
      paso <= total && boton(paso === 0 ? 'A entrenar' : 'Siguiente', () => ir(paso + 1), { class: 'principal' })),
    paso > 0 && paso <= total && h('p', {}, boton('Terminar ahora', () => terminar(activas))),
  ]
}

const pesoPrevio = (personaId, id) => {
  const u = D.ultimaVez(estado, personaId, id)
  return u.length && u[0].unidad === unidadDe(id) ? u[0].peso : null
}
const conUnidad = (peso, unidad) => unidad === 'nivel' ? `nivel ${num(peso)}` : `${num(peso)} kg`

function vistaCalentamiento(dia, sesion) {
  const aprox = dia.ejercicios.filter(e => e.aproximacion).map(({ id }) => {
    const ej = EJERCICIOS[id], u = unidadDe(id)
    const texto = ej.asistido ? '10 y 5 repeticiones con más ayuda de la que usarás'
      : aproximacion(pesoPrevio(sesion.personaId, id), u).map((a, i) =>
        `${a.reps} rep. con ${a.peso === null ? ['la mitad', 'tres cuartos'][i] + ' del peso' : conUnidad(a.peso, u)}`).join(', luego ')
    return h('li', {}, h('span', {}, h('b', {}, ej.nombre), h('br'), texto))
  })
  return [
    h('h1', {}, 'Calentamiento'), h('p', { class: 'suave' }, 'Unos 8 minutos'),
    h('ul', { class: 'lista' }, dia.calentamiento.map(t => h('li', {}, t))),
    aprox.length > 0 && h('h2', {}, 'Series suaves, justo antes de cada uno'),
    aprox.length > 0 && h('ul', { class: 'lista' }, aprox),
  ]
}

const TEXTO = {
  primera: 'Primera vez: elige un peso cómodo', subir: 'Hoy: sube de peso', mantener: 'Hoy: mismo peso, más repeticiones',
  bajar: 'Hoy: baja un poco', 'quitar-ayuda': 'Hoy: quita ayuda', 'mas-ayuda': 'Hoy: añade ayuda',
}

function previstas(personaId, diaId, id, fecha) {
  const n = seriesDe(diaId, id, fecha)
  return estado.personas.find(p => p.id === personaId)?.perfil.experiencia === 'empieza' ? Math.min(n, 2) : n
}

// Quien va acompañado usa la misma máquina: el cambio vale para todos.
function vistaOcupado(activas, i) {
  const aplicar = f => { for (const s of activas) f(s); guardar(); pintar(true) }
  const { id, de } = D.listaDe(activas[0])[i]
  return h('details', { class: 'ocupado' }, h('summary', {}, 'Está ocupado'),
    i < D.listaDe(activas[0]).length - 1 && boton('Hacerlo después', () => aplicar(s => D.posponer(s, i))),
    D.opciones(activas[0], i).map(a => boton(a === de && id !== de ? `Volver a: ${nombreEj(a)}` : `Hoy: ${nombreEj(a)}`, () => aplicar(s => D.cambiar(s, i, a)))))
}

function vistaEjercicio({ id, de }, sesion, diaId) {
  const ej = EJERCICIOS[id], u = unidadDe(id)
  const n = previstas(sesion.personaId, diaId, de, sesion.inicio.slice(0, 10))
  const ultima = D.ultimaVez(estado, sesion.personaId, id)
  const corporal = ej.unidad === 'corporal'
  // Se juzga contra las series que tocaban ese día: en semana suave eran menos.
  const antes = D.ultimaSesion(estado, sesion.personaId, id)
  const entonces = antes && D.listaDe(antes).find(x => x.id === id)
  const tocaban = entonces
    ? previstas(sesion.personaId, antes.diaId, entonces.de, antes.inicio.slice(0, 10)) : n
  const sug = sugerencia(ultima, tocaban, ej.asistido)
  const texto = corporal && sug === 'subir' ? 'Hoy: añade peso o hazlo más lento'
    : corporal && sug === 'bajar' ? 'Hoy: haz una versión más fácil'
      : corporal && sug === 'mantener' ? 'Hoy: más repeticiones'
        : corporal ? 'Primera vez: busca buena técnica'
          : ej.asistido && sug === 'quitar-ayuda' && !ultima[0].peso ? 'Ya las haces sin ayuda: hazlas más lentas' : TEXTO[sug]
  const pesos = [...new Set(ultima.map(s => s.peso === null ? null : conUnidad(s.peso, s.unidad)))].filter(Boolean).join(' / ')
  return [
    ej.foto && h('div', { class: 'fotos' }, [0, 1].map(i => h('img', {
      src: `${FOTOS}${ej.foto}/${i}.jpg`, crossorigin: 'anonymous', alt: i ? `${ej.nombre}, posición final` : `${ej.nombre}, posición inicial`,
      onerror: ev => { if (ev.target.parentNode) ev.target.parentNode.hidden = true },
    }))),
    h('h1', {}, ej.nombre),
    h('div', { class: 'fila' }, h('span', {}, `${n} series de 8 a 12`),
      h('a', { class: 'boton', target: '_blank', rel: 'noopener', href: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(ej.video) }, '▶ Video')),
    ultima.length > 0 && h('p', { class: 'suave' }, `Última vez: ${[pesos, ultima.map(s => s.reps).join(' · ') + ' rep.'].filter(Boolean).join(', ')}`),
    h('p', { class: 'hoy' }, texto),
    id !== de && h('p', { class: 'suave' }, `Hoy en lugar de: ${nombreEj(de)}`),
    ej.lado && h('p', { class: 'suave' }, 'Anota un solo lado: una mancuerna, una polea, o los discos de un extremo sin contar la barra.'),
    ej.asistido && h('p', { class: 'suave' }, 'El peso es la ayuda de la máquina. Sin ayuda, pon 0.'),
    ...Array.from({ length: Math.max(n, ...sesion.series.filter(s => s.ejercicioId === id).map(s => s.n)) }, (_, i) => filaSerie(sesion, id, i + 1, u, corporal, ultima)),
    !corporal && !ej.lado && !ej.asistido && boton(u === 'kg' ? 'Cambiar a nivel de polea' : 'Cambiar a kg', () => {
      estado.unidades[id] = u === 'kg' ? 'nivel' : 'kg'
      for (const k in borrador) if (k.includes(`|${id}|`)) delete borrador[k]
      guardar(); pintar()
    }),
  ]
}

function filaSerie(sesion, id, n, u, corporal, ultima) {
  const clave = `${sesion.id}|${id}|${n}`
  const hecha = sesion.series.find(s => s.ejercicioId === id && s.n === n)
  const previa = sesion.series.filter(s => s.ejercicioId === id && s.n < n && s.unidad === (corporal ? 'kg' : u)).at(-1)
  const pesoIni = previa ? previa.peso : corporal ? ultima[0]?.peso ?? null : pesoPrevio(sesion.personaId, id)
  const b = borrador[clave] ?? {}
  const campo = (etq, valor, k, modo) => h('label', {}, etq, h('input', {
    inputmode: modo, value: valor, readonly: !!hecha, autocomplete: 'off', 'aria-label': `${etq}, serie ${n}`,
    oninput: ev => { (borrador[clave] ??= {})[k] = ev.target.value }, onfocus: ev => ev.target.select(),
  }))
  const unidad = hecha ? hecha.unidad : corporal ? 'kg' : u
  const peso = campo(corporal ? 'kg extra' : EJERCICIOS[id].lado ? 'kg por lado' : unidad, hecha ? (hecha.peso === null ? '' : num(hecha.peso)) : b.peso ?? (pesoIni === null ? '' : num(pesoIni)), 'peso', 'decimal')
  const reps = campo('repeticiones', hecha ? hecha.reps : b.reps ?? '', 'reps', 'numeric')
  const marcar = () => {
    if (hecha) {
      sesion.series.splice(sesion.series.indexOf(hecha), 1)
      borrador[clave] = { peso: hecha.peso === null ? '' : num(hecha.peso), reps: String(hecha.reps) }
      guardar(); return pintar()
    }
    const ip = peso.querySelector('input'), ir = reps.querySelector('input')
    const vp = leerPeso(ip.value), vr = Number(ir.value)
    if (vp === null && !(corporal && !ip.value.trim())) return ip.focus()
    if (!Number.isInteger(vr) || vr < 1 || vr > 200) return ir.focus()
    sesion.series.push({ ejercicioId: id, n, peso: vp, unidad, reps: vr })
    delete borrador[clave]
    guardar(); descansar(sesion.personaId, EJERCICIOS[id].descanso); pintar()
  }
  return h('div', { class: 'serie' + (hecha ? ' hecha' : '') }, h('span', {}, n), peso, reps,
    boton('✓', marcar, { 'aria-pressed': String(!!hecha), 'data-foco': `serie${n}`, 'aria-label': hecha ? `Corregir serie ${n}` : `Marcar serie ${n}` }))
}

function vistaCierre(dia, activas) {
  const hechas = activas.map(s => h('li', {}, h('span', {}, nombreDe(s.personaId)), h('span', {}, `${s.series.length} series`)))
  return [
    h('h1', {}, 'Último paso'),
    dia.cardio && h('p', {}, dia.cardio + '.'),
    h('ul', { class: 'lista' }, hechas),
    boton('Terminar sesión', () => terminar(activas), { class: 'principal' }),
  ]
}

function descartar(activas) {
  const n = activas.reduce((t, s) => t + s.series.length, 0)
  if (!confirm(n ? `¿Descartar la sesión y borrar sus ${n} series?` : '¿Descartar esta sesión?')) return
  estado.sesiones = estado.sesiones.filter(s => !activas.includes(s))
  for (const s of activas) quitarDescanso(s.personaId)
  guardar(); pintar(true)
}

function terminar(activas) {
  if (activas.every(s => !s.series.length)) return descartar(activas)
  if (!confirm('¿Terminar y guardar la sesión?')) return
  const fin = ahora()
  for (const s of activas) s.fin = fin
  estado.sesiones = estado.sesiones.filter(s => s.series.length || !activas.includes(s))
  for (const s of activas) quitarDescanso(s.personaId)
  acompanante = ''
  guardar(); pintar(true)
}

// ---------- descansos ----------
const CLAVE_D = 'gimnasio-descansos'
let descansos = {}
try { descansos = JSON.parse(localStorage.getItem(CLAVE_D)) ?? {} } catch { /* se empieza sin descansos */ }
for (const id in descansos) if (!abiertas().some(s => s.personaId === id)) delete descansos[id]
let bloqueo = null

// Tres pitidos de 0,18 s como archivo WAV. Suenan con <audio> al llegar a 0:00: programarlos con AudioContext
// los atrasaba, porque su reloj se detiene cuando Android pausa el sonido.
const pitido = (() => {
  const hz = 8000, n = hz * .8, b = new Uint8Array(44 + n), v = new DataView(b.buffer)
  const txt = (i, t) => [...t].forEach((c, k) => { b[i + k] = c.charCodeAt(0) })
  txt(0, 'RIFF'); v.setUint32(4, 36 + n, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, hz, true); v.setUint32(28, hz, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); txt(36, 'data'); v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) b[44 + i] = 128 + (i / hz % .3 < .18 ? 90 * Math.sin(2 * Math.PI * 880 * i / hz) : 0)
  return new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })))
})()
function sonar() {
  pitido.currentTime = 0
  pitido.play().catch(() => { /* sin sonido: queda la vibración */ })
}
function cambioDescanso() {
  localStorage.setItem(CLAVE_D, JSON.stringify(descansos))
  pintarDescansos(); mantenerPantalla()
}
function descansar(id, segundos) {
  $('anuncio').textContent = ''
  descansos[id] = { fin: Date.now() + segundos * 1000, avisado: false }
  cambioDescanso()
}
function quitarDescanso(id) { delete descansos[id]; cambioDescanso() }
function sumar(id, s) {
  const d = descansos[id]
  d.fin = Math.max(Date.now(), Math.max(d.fin, Date.now()) + s * 1000); d.avisado = d.fin <= Date.now()
  cambioDescanso()
}
const reloj = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function pintarDescansos() {
  const ids = Object.keys(descansos)
  $('descansos').replaceChildren(...ids.map(id => h('div', { class: 'descanso', 'data-id': id },
    h('span', { class: 'nombre' }, ids.length > 1 || id !== 'felipe' ? nombreDe(id) : 'Descanso'), h('b', { role: 'timer' }),
    boton('−15', () => sumar(id, -15), { 'aria-label': 'Quitar 15 segundos' }), boton('+15', () => sumar(id, 15), { 'aria-label': 'Sumar 15 segundos' }),
    boton('Saltar', () => quitarDescanso(id)))))
  tic()
}
function tic() {
  for (const fila of $('descansos').children) {
    const d = descansos[fila.dataset.id]; if (!d) continue
    const s = restante(d.fin, Date.now())
    fila.querySelector('b').textContent = s ? reloj(s) : '0:00 ¡Ya!'
    fila.classList.toggle('listo', !s)
    if (!s && !d.avisado) {
      d.avisado = true; localStorage.setItem(CLAVE_D, JSON.stringify(descansos))
      $('anuncio').textContent = `Descanso terminado: ${nombreDe(fila.dataset.id)}`
      if (Date.now() - d.fin < 3000) sonar() // si volviste mucho después, un pitido tardío solo confunde
      navigator.vibrate?.([300, 120, 300]); mantenerPantalla()
    }
  }
}
async function mantenerPantalla() {
  const hace_falta = Object.values(descansos).some(d => !d.avisado)
  try {
    if (hace_falta && !bloqueo && document.visibilityState === 'visible') {
      bloqueo = await navigator.wakeLock?.request('screen') ?? null
      bloqueo?.addEventListener('release', () => { bloqueo = null })
    } else if (!hace_falta && bloqueo) await bloqueo.release()
  } catch { bloqueo = null }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { tic(); mantenerPantalla() } })

// ---------- visitas y racha ----------
const TIPOS = { t: 'Torso', p: 'Pierna', l: 'Ligero', c: 'Cuerpo completo' }
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

function vistaRacha(personaId) {
  const r = racha(D.diasEntrenados(estado, personaId), hoy())
  return h('div', { class: 'racha' },
    h('b', {}, `Racha: ${plural(r.actual, 'semana', 'semanas')}`), h('span', { class: 'suave' }, `Mejor: ${r.mejor}`),
    h('span', {}, `Esta semana: ${r.semana} de ${META_SEMANA}`),
    h('span', { class: 'puntos', 'aria-hidden': 'true' }, Array.from({ length: Math.max(META_SEMANA, r.semana) }, (_, i) => h('i', { class: i < r.semana ? 'si' : null }))))
}

function vistaVisitas() {
  const sesiones = estado.sesiones.filter(s => s.fin && s.personaId === progPersona)
  const visitas = progPersona === 'felipe' ? estado.visitas : []
  const deDia = f => [...sesiones.filter(s => s.inicio.slice(0, 10) === f), ...visitas.filter(v => v.fecha === f)]
  mes ??= hoy().slice(0, 7)
  const [a, m] = mes.split('-').map(Number)
  const mover = n => { mes = new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7); diaVisto = null; pintar() }
  const primero = Date.parse(lunesDe(`${mes}-01`)), dias = new Date(Date.UTC(a, m, 0)).getUTCDate()
  const huecos = (Date.parse(`${mes}-01`) - primero) / 864e5
  const celda = n => {
    const f = `${mes}-${String(n).padStart(2, '0')}`, x = deDia(f)[0]
    if (!x) return h('span', { class: 'dia' + (f === hoy() ? ' es-hoy' : '') }, n)
    return boton(n, () => { diaVisto = f; pintar() }, { class: 'dia', 'data-color': x.tipo ?? colorDia(x.diaId), 'data-foco': f, 'aria-pressed': String(f === diaVisto),
      'aria-label': `${fechaCorta(f)}: ${x.tipo ? TIPOS[x.tipo] : DIAS[x.diaId]?.nombre ?? x.diaId}` })
  }
  const celdas = Array.from({ length: dias }, (_, i) => celda(i + 1))
  const total = D.diasEntrenados(estado, progPersona).filter(f => f.startsWith(mes)).length
  return [
    vistaRacha(progPersona),
    h('div', { class: 'fila' }, boton('‹', () => mover(-1), { 'aria-label': 'Mes anterior', 'data-foco': 'mes-antes' }),
      h('b', {}, `${new Date(Date.UTC(a, m - 1, 1)).toLocaleDateString('es-EC', { month: 'long', year: 'numeric', timeZone: 'UTC' })}: ${plural(total, 'visita', 'visitas')}`),
      boton('›', () => mover(1), { 'aria-label': 'Mes siguiente', 'data-foco': 'mes-despues', disabled: mes >= hoy().slice(0, 7) })),
    h('div', { class: 'calendario' }, ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => h('span', { class: 'suave' }, d)),
      Array.from({ length: huecos }, () => h('span', {})), celdas),
    ...(diaVisto ? deDia(diaVisto).map(detalleVisita) : []),
    progPersona === 'felipe' && formVisita(),
  ]
}

function detalleVisita(x) {
  if (x.tipo) return h('div', { class: 'detalle' }, h('h2', {}, `${fechaCorta(x.fecha)}: ${TIPOS[x.tipo] ?? x.tipo}`), h('p', { class: 'suave' }, 'Visita agregada a mano, sin pesos.'),
    boton('Borrar visita', () => { if (confirm('¿Borrar esta visita?')) { estado.visitas = estado.visitas.filter(v => v !== x); diaVisto = null; guardar(); pintar() } }))
  const min = Math.round((Date.parse(x.fin) - Date.parse(x.inicio)) / 6e4)
  const ids = [...new Set(x.series.map(s => s.ejercicioId))]
  return h('div', { class: 'detalle' }, h('h2', {}, `${fechaCorta(x.inicio)}: ${DIAS[x.diaId]?.nombre ?? x.diaId}`),
    min <= 300 && h('p', { class: 'suave' }, `${min} min`), // más de 5 h: la sesión quedó abierta
    h('ul', { class: 'lista' }, ids.map(id => h('li', {}, h('span', {}, h('b', {}, nombreEj(id)), h('br'), textoSeries(x.series.filter(s => s.ejercicioId === id)))))))
}
const textoSeries = series => [...series].sort((a, b) => a.n - b.n).map(y => `${y.peso === null ? 'sin peso' : conUnidad(y.peso, y.unidad)} × ${y.reps}`).join(', ')

function formVisita() {
  const error = h('p', { class: 'aviso', role: 'alert' })
  return h('details', {}, h('summary', {}, 'Agregar visita sin la app'), h('form', { onsubmit: ev => {
    ev.preventDefault()
    const { fecha, tipo } = Object.fromEntries(new FormData(ev.target))
    if (!fecha || fecha > hoy()) { error.textContent = 'Elige una fecha que no sea futura.'; return }
    if (D.diasEntrenados(estado, 'felipe').includes(fecha)) { error.textContent = 'Ese día ya está en el calendario.'; return }
    estado.visitas.push({ fecha, tipo }); mes = fecha.slice(0, 7); diaVisto = fecha
    guardar(); pintar()
  } },
    h('label', {}, 'Fecha', h('input', { type: 'date', name: 'fecha', max: hoy(), required: true })),
    h('label', {}, '¿Qué entrenaste?', h('select', { name: 'tipo' }, Object.entries(TIPOS).map(([v, t]) => h('option', { value: v }, t)))),
    error, h('button', { class: 'principal' }, 'Agregar visita')))
}

// ---------- progreso ----------
function grafica(puntos, ejeY) {
  const W = 340, H = 190, iz = 46, de = 14, ar = 32, ab = 40
  const xs = puntos.map(p => Date.parse(p.fecha)), ys = puntos.map(p => p.valor)
  const x0 = Math.min(...xs), x1 = Math.max(...xs), m = Math.max(1, (Math.max(...ys) - Math.min(...ys)) * .15)
  const y0 = Math.max(0, Math.min(...ys) - m), y1 = Math.max(...ys) + m
  const X = x => x1 === x0 ? (iz + W - de) / 2 : iz + 8 + (x - x0) / (x1 - x0) * (W - iz - de - 16)
  const Y = y => H - ab - (y - y0) / (y1 - y0) * (H - ab - ar)
  const valor = h('text', { class: 'valor', x: W - de, y: 12, 'text-anchor': 'end' })
  const elegir = p => { valor.textContent = `${fechaCorta(p.fecha)}: ${num(p.valor)}` }
  elegir(puntos.at(-1))
  const marcas = [y0, (y0 + y1) / 2, y1]
  return h('svg', { class: 'grafica', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${ejeY} por fecha. Último: ${num(puntos.at(-1).valor)}` },
    marcas.map(v => h('g', {}, h('line', { class: 'eje', x1: iz, x2: W - de, y1: Y(v), y2: Y(v) }),
      h('text', { x: iz - 6, y: Y(v) + 4, 'text-anchor': 'end' }, num(Math.round(v * 10) / 10)))),
    h('path', { class: 'linea', d: puntos.map((p, i) => `${i ? 'L' : 'M'}${X(xs[i])} ${Y(p.valor)}`).join('') }),
    puntos.map((p, i) => h('g', { onclick: () => elegir(p), onpointerenter: () => elegir(p) },
      h('circle', { cx: X(xs[i]), cy: Y(p.valor), r: 16, fill: 'transparent' }),
      h('circle', { class: 'punto', cx: X(xs[i]), cy: Y(p.valor), r: 5 }))),
    h('text', { x: X(x0), y: H - 22, 'text-anchor': x0 === x1 ? 'middle' : 'start' }, fechaCorta(puntos[0].fecha)),
    x1 !== x0 && h('text', { x: X(x1), y: H - 22, 'text-anchor': 'end' }, fechaCorta(puntos.at(-1).fecha)),
    h('text', { x: (iz + W) / 2, y: H - 5, 'text-anchor': 'middle' }, 'Fecha'),
    h('text', { x: 0, y: 12 }, ejeY), valor)
}

function vistaProgreso() {
  document.body.dataset.color = 't'
  const terminadas = estado.sesiones.filter(s => s.fin && s.personaId === progPersona).sort((a, b) => b.inicio.localeCompare(a.inicio))
  const ids = [...new Set(terminadas.flatMap(s => s.series.map(x => x.ejercicioId)))].sort((a, b) => nombreEj(a).localeCompare(nombreEj(b)))
  if (!ids.includes(progEjercicio)) progEjercicio = ids[0] ?? ''
  const filas = terminadas.map(s => [s, s.series.filter(x => x.ejercicioId === progEjercicio).sort((a, b) => a.n - b.n)]).filter(([, x]) => x.length)
  const elegir = (etq, opciones, valor, cambiar) => h('label', {}, etq,
    h('select', { onchange: ev => { cambiar(ev.target.value); pintar() } }, opciones.map(([v, t]) => h('option', { value: v, selected: v === valor }, t))))
  return [
    h('h1', {}, 'Progreso'),
    estado.personas.length > 1 && elegir('Persona', estado.personas.map(p => [p.id, p.nombre]), progPersona, v => { progPersona = v; diaVisto = null }),
    ...vistaVisitas(),
    h('h2', {}, 'Pesos por ejercicio'),
    !ids.length && h('p', {}, 'Aquí verás tus pesos cuando termines la primera sesión.'),
    ids.length > 0 && elegir('Ejercicio', ids.map(i => [i, nombreEj(i)]), progEjercicio, v => { progEjercicio = v }),
    ...['kg', 'nivel'].map(u => {
      const p = D.historial(estado, progPersona, progEjercicio, u).map(x => ({ fecha: x.fecha, valor: x.peso }))
      return p.length > 0 && grafica(p, (EJERCICIOS[progEjercicio]?.asistido ? 'Ayuda máxima' : 'Peso máximo') + (u === 'kg' ? (EJERCICIOS[progEjercicio]?.lado ? ' (kg por lado)' : ' (kg)') : ' (nivel de polea)'))
    }),
    filas.length > 0 && h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Fecha'), h('th', {}, 'Series (peso × repeticiones)'))),
      h('tbody', {}, filas.slice(0, 12).map(([s, x]) => h('tr', {}, h('td', {}, fechaCorta(s.inicio)),
        h('td', {}, textoSeries(x)))))),
    ...(progPersona === 'felipe' ? vistaMedidas() : []),
  ]
}

function vistaMedidas() {
  const med = [...estado.medidas].sort((a, b) => a.fecha.localeCompare(b.fecha))
  const serie = k => med.filter(m => m[k] !== null).map(m => ({ fecha: m.fecha, valor: m[k] }))
  const error = h('p', { class: 'aviso', role: 'alert' })
  const campo = (name, t) => h('label', {}, t, h('input', { name, inputmode: 'decimal', autocomplete: 'off' }))
  return [
    h('h2', {}, 'Peso y cintura, una vez por semana'),
    ...[['peso', 'Peso corporal (kg)'], ['cintura', 'Cintura (cm)']].map(([k, t]) => serie(k).length > 0 && grafica(serie(k), t)),
    h('form', { onsubmit: ev => {
      ev.preventDefault()
      const f = new FormData(ev.target), fecha = f.get('fecha')
      const leer = (k, min, max) => { const t = f.get(k).trim(); if (!t) return null; const v = leerPeso(t); return v !== null && v >= min && v <= max ? v : NaN }
      const peso = leer('peso', 30, 250), cintura = leer('cintura', 40, 200)
      if (!fecha || Number.isNaN(peso) || Number.isNaN(cintura) || (peso === null && cintura === null)) {
        error.textContent = 'Revisa los números: peso en kg y cintura en cm. Puedes dejar uno vacío.'; return
      }
      const previa = estado.medidas.find(m => m.fecha === fecha)
      if (previa) { previa.peso = peso ?? previa.peso; previa.cintura = cintura ?? previa.cintura }
      else estado.medidas.push({ fecha, peso, cintura })
      guardar(); pintar()
    } },
      h('label', {}, 'Fecha', h('input', { type: 'date', name: 'fecha', value: hoy(), max: hoy(), required: true })),
      campo('peso', 'Peso (kg)'), campo('cintura', 'Cintura (cm)'), error,
      h('button', { class: 'principal' }, 'Guardar medidas')),
    h('p', { class: 'suave' }, 'Cintura: en la mañana, antes de desayunar. Cinta horizontal a media altura entre la última costilla y el borde alto de la cadera, sin apretar, al terminar de soltar el aire.'),
  ]
}

// ---------- datos ----------
function descargar(texto, nombre) {
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }))
  h('a', { href: url, download: nombre }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
async function respaldar() {
  const antes = estado.ultimoRespaldo
  estado.ultimoRespaldo = hoy()
  const texto = D.exportar(estado), nombre = `gimnasio-${hoy()}`
  // Chrome de Android no deja compartir .json; .txt sí. Si aun así falla, se descarga.
  const archivo = new File([texto], nombre + '.txt', { type: 'text/plain' })
  try {
    if (!navigator.canShare?.({ files: [archivo] })) throw new Error('sin compartir')
    await navigator.share({ files: [archivo] })
  } catch (e) {
    if (e.name === 'AbortError') estado.ultimoRespaldo = antes
    else descargar(texto, nombre + '.json')
  }
  guardar(); pintar()
}

function vistaDatos() {
  document.body.dataset.color = 't'
  const danado = localStorage.getItem(D.CLAVE_DANADO)
  const mensaje = h('p', { class: 'aviso', role: 'alert' })
  return [
    h('h1', {}, 'Datos'),
    h('p', {}, 'Tu historial vive solo en este celular. Guarda un respaldo cada semana, por ejemplo en Drive.'),
    h('p', { class: 'suave' }, estado.ultimoRespaldo ? `Último respaldo: ${fechaCorta(estado.ultimoRespaldo)}` : 'Aún no hay respaldo.'),
    boton('Respaldar', respaldar, { class: 'principal' }),
    h('h2', {}, 'Restaurar'),
    h('label', {}, 'Archivo de respaldo. Reemplaza lo que hay en este celular.',
      h('input', { type: 'file', accept: '.json,.txt,application/json,text/plain', onchange: async ev => {
        const archivo = ev.target.files[0]; if (!archivo) return
        try {
          const texto = await archivo.text()
          ev.target.value = ''
          const leido = D.importar(texto)
          if (!confirm(`El respaldo tiene ${leido.sesiones.length} sesiones y aquí hay ${estado.sesiones.length}. ¿Reemplazar?`)) return
          estado = leido; progPersona = 'felipe'; mes = diaVisto = null; guardar(); pintar(true)
        } catch (e) { mensaje.textContent = e.message + ' Tu historial no cambió.' }
      } })), mensaje,
    ...(danado ? [h('h2', {}, 'Historial que no se pudo leer'),
      boton('Descargar copia', () => descargar(danado, 'gimnasio-dañado.txt')), ' ',
      boton('Borrar copia', () => { if (confirm('¿Borrar la copia del historial dañado?')) { localStorage.removeItem(D.CLAVE_DANADO); pintar() } })] : []),
  ]
}

// ---------- arranque ----------
// Si la app está abierta en dos ventanas, la que no guardó se pone al día en vez de pisar los datos.
addEventListener('storage', e => { if (e.key === 'gimnasio') { estado = D.cargar(localStorage); pintar() } })
pintar(); pintarDescansos(); mantenerPantalla()
setInterval(tic, 250)
navigator.storage?.persist?.()
navigator.serviceWorker?.register('sw.js')
