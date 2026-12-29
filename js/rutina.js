// La rutina. Se puede editar sin tocar el historial, mientras no cambien los ids.

const G = 120, P = 90 // descanso en segundos: ejercicio grande / pequeño
const ej = (nombre, foto, descanso, unidad = 'kg', asistido = false, lado = false) =>
  ({ nombre, foto, video: `cómo hacer ${nombre} técnica`, unidad, asistido, descanso, lado })
// Mancuernas y barras: se anota un solo lado
const porLado = (nombre, foto, descanso) => ej(nombre, foto, descanso, 'kg', false, true)

export const EJERCICIOS = {
  'press-inclinado-smith': porLado('Press inclinado en Smith', 'Smith_Machine_Incline_Bench_Press', G),
  'remo-polea': ej('Remo sentado en polea', 'Seated_Cable_Rows', G, 'nivel'),
  'press-maquina': ej('Press de pecho en máquina', 'Leverage_Chest_Press', G),
  'jalon-pecho': ej('Jalón al pecho agarre amplio', 'Wide-Grip_Lat_Pulldown', G, 'nivel'),
  'lateral-mancuerna': porLado('Elevación lateral con mancuernas', 'Side_Lateral_Raise', P),
  'curl-z': porLado('Curl con barra Z', 'EZ-Bar_Curl', P),
  'triceps-cuerda': ej('Tríceps en polea con cuerda', 'Triceps_Pushdown_-_Rope_Attachment', P, 'nivel'),

  'prensa': ej('Prensa de piernas', 'Leg_Press', G),
  'rumano': porLado('Peso muerto rumano', 'Romanian_Deadlift', G),
  'extension-cuadriceps': ej('Extensión de cuádriceps', 'Leg_Extensions', P),
  'curl-femoral': ej('Curl femoral en máquina', 'Seated_Leg_Curl', P),
  'gemelos-maquina': ej('Gemelos en máquina', 'Standing_Calf_Raises', P),
  'crunch-polea': ej('Crunch en polea', 'Cable_Crunch', P, 'nivel'),

  'lateral-polea': ej('Elevación lateral en polea', 'Cable_Seated_Lateral_Raise', P, 'nivel'),
  'posterior-maquina': ej('Hombro posterior en máquina', 'Reverse_Machine_Flyes', P),
  'curl-inclinado': porLado('Curl inclinado con mancuernas', 'Incline_Dumbbell_Curl', P),
  'triceps-sobre-cabeza': ej('Tríceps sobre la cabeza con cuerda', 'Triceps_Overhead_Extension_with_Rope', P, 'nivel'),
  'piernas-colgado': ej('Elevación de piernas colgado', 'Hanging_Leg_Raise', P, 'corporal'),

  'dominadas': ej('Dominadas', 'Pullups', G, 'kg', true),
  'press-hombros': ej('Press de hombros en máquina', 'Machine_Shoulder_Military_Press', G),
  'remo-hammer': ej('Remo en máquina Hammer', 'Leverage_Iso_Row', G),
  'press-plano-smith': porLado('Press plano en Smith', 'Smith_Machine_Bench_Press', G),
  'face-pull': ej('Face pull', 'Face_Pull', P, 'nivel'),
  'curl-martillo': porLado('Curl martillo', 'Hammer_Curls', P),
  'triceps-barra': ej('Tríceps en polea con barra', 'Triceps_Pushdown', P, 'nivel'),

  'hack': ej('Hack squat', 'Hack_Squat', G),
  'hip-thrust': porLado('Hip thrust', 'Barbell_Hip_Thrust', G),
  'bulgara-smith': porLado('Zancada búlgara en Smith', 'Smith_Single-Leg_Split_Squat', G),
  'gemelos-sentado': ej('Gemelos sentado', 'Seated_Calf_Raise', P),
  'crunch-maquina': ej('Crunch en máquina', 'Ab_Crunch_Machine', P),

  'aperturas': ej('Aperturas en máquina', 'Butterfly', P),
  'pulldown-recto': ej('Pulldown con brazos rectos', 'Straight-Arm_Pulldown', P, 'nivel'),
  'lateral-maquina': ej('Elevación lateral en máquina', null, P),
  'martillo-polea': ej('Curl martillo en polea', 'Cable_Hammer_Curls_-_Rope_Attachment', P, 'nivel'),
  'triceps-inverso': ej('Tríceps en polea agarre inverso', 'Reverse_Grip_Triceps_Pushdown', P, 'nivel'),
  'rueda': ej('Rueda abdominal', 'Ab_Roller', P, 'corporal'),
}

const bici = '3–4 min de bicicleta suave'
const torso = [bici, 'Círculos de brazos: 10 por lado', 'Flexiones inclinadas en banco: 10', 'Face pull muy ligero: 15']
const pierna = [bici, 'Sentadilla sin peso: 10', 'Puente de glúteo: 12',
  'Balanceo de pierna adelante y atrás: 10 por lado', 'Elevación de talones sin peso: 15']
const ligero = [bici, 'Círculos de brazos: 10 por lado', 'Rotación de tronco: 10 por lado', 'Face pull muy ligero: 15']
const cardio = '20 min de bicicleta suave, o caminata con zapatos planos si no te duele el arco'

// lista: [id, series]; los dos primeros llevan series de aproximación si el día es pesado
const dia = (nombre, tipo, calentamiento, lista, extra = {}) => ({
  nombre, tipo, calentamiento, ...extra,
  ejercicios: lista.map(([id, series], i) => ({ id, series, aproximacion: tipo !== 'ligero' && i < 2 })),
})

export const DIAS = {
  t1: dia('Torso 1', 'clave', torso, [['press-inclinado-smith', 3], ['remo-polea', 3], ['press-maquina', 3],
    ['jalon-pecho', 3], ['lateral-mancuerna', 3], ['curl-z', 2], ['triceps-cuerda', 2]]),
  p1: dia('Pierna 1', 'clave', pierna, [['prensa', 3], ['rumano', 3], ['extension-cuadriceps', 3],
    ['curl-femoral', 3], ['gemelos-maquina', 3], ['crunch-polea', 3]]),
  l1: dia('Ligero 1', 'ligero', ligero, [['lateral-polea', 3], ['posterior-maquina', 3], ['curl-inclinado', 3],
    ['triceps-sobre-cabeza', 3], ['piernas-colgado', 3]], { cardio }),
  t2: dia('Torso 2', 'clave', torso, [['dominadas', 3], ['press-hombros', 3], ['remo-hammer', 3],
    ['press-plano-smith', 3], ['face-pull', 3], ['curl-martillo', 2], ['triceps-barra', 2]]),
  p2: dia('Pierna 2', 'clave', pierna, [['hack', 3], ['hip-thrust', 3], ['curl-femoral', 3],
    ['bulgara-smith', 2], ['gemelos-sentado', 3], ['crunch-maquina', 3]]),
  l2: dia('Ligero 2', 'ligero', ligero, [['aperturas', 3], ['pulldown-recto', 3], ['lateral-maquina', 3],
    ['martillo-polea', 3], ['triceps-inverso', 3], ['rueda', 3]], { cardio }),
  cc: dia('Cuerpo completo', 'extra', pierna, [['prensa', 2], ['jalon-pecho', 2], ['press-maquina', 2],
    ['curl-femoral', 2], ['remo-polea', 2], ['crunch-polea', 2]]),
}

export const ORDEN = ['t1', 'p1', 'l1', 't2', 'p2', 'l2']

const suave = f => f <= '2027-01-02' || (f >= '2027-02-08' && f <= '2027-02-13')

export function seriesDe(diaId, ejercicioId, fecha) {
  const { series } = DIAS[diaId].ejercicios.find(e => e.id === ejercicioId)
  return suave(fecha) ? Math.min(series, 2) : series
}
