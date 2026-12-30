// La rutina. Se puede editar sin tocar el historial, mientras no cambien los ids.

const G = 120, P = 90 // descanso en segundos: ejercicio grande / pequeño
const ej = (nombre, foto, descanso, unidad = 'kg', asistido = false, lado = false) =>
  ({ nombre, foto, video: `cómo hacer ${nombre} técnica`, unidad, asistido, descanso, lado })
// Mancuernas y barras: se anota un solo lado
const porLado = (nombre, foto, descanso) => ej(nombre, foto, descanso, 'kg', false, true)

export const EJERCICIOS = {
  'press-inclinado-smith': porLado('Press inclinado en Smith', 'Smith_Machine_Incline_Bench_Press', G),
  'remo-polea': ej('Remo sentado en polea', 'Seated_Cable_Rows', G),
  'press-maquina': ej('Press de pecho en máquina', 'Leverage_Chest_Press', G),
  'jalon-pecho': ej('Jalón al pecho agarre amplio', 'Wide-Grip_Lat_Pulldown', G),
  'lateral-mancuerna': porLado('Elevación lateral con mancuernas', 'Side_Lateral_Raise', P),
  'curl-z': porLado('Curl con barra Z', 'EZ-Bar_Curl', P),
  'triceps-cuerda': ej('Tríceps en polea con cuerda', 'Triceps_Pushdown_-_Rope_Attachment', P),

  'prensa': porLado('Prensa de piernas', 'Leg_Press', G),
  'rumano': porLado('Peso muerto rumano', 'Romanian_Deadlift', G),
  'extension-cuadriceps': ej('Extensión de cuádriceps', 'Leg_Extensions', P),
  'curl-femoral': ej('Curl femoral en máquina', 'Seated_Leg_Curl', P),
  'gemelos-maquina': ej('Gemelos en máquina', 'Standing_Calf_Raises', P),
  'crunch-polea': ej('Crunch en polea', 'Cable_Crunch', P),

  'lateral-polea': ej('Elevación lateral en polea', 'Cable_Seated_Lateral_Raise', P),
  'posterior-maquina': ej('Hombro posterior en máquina', 'Reverse_Machine_Flyes', P),
  'curl-inclinado': porLado('Curl inclinado con mancuernas', 'Incline_Dumbbell_Curl', P),
  'triceps-sobre-cabeza': ej('Tríceps sobre la cabeza con cuerda', 'Triceps_Overhead_Extension_with_Rope', P),
  'piernas-colgado': ej('Elevación de piernas colgado', 'Hanging_Leg_Raise', P, 'corporal'),

  'dominadas': ej('Dominadas', 'Pullups', G, 'kg', true),
  'press-hombros': ej('Press de hombros en máquina', 'Machine_Shoulder_Military_Press', G),
  'remo-hammer': ej('Remo en máquina Hammer', 'Leverage_Iso_Row', G),
  'press-plano-smith': porLado('Press plano en Smith', 'Smith_Machine_Bench_Press', G),
  'face-pull': ej('Face pull', 'Face_Pull', P),
  'curl-martillo': porLado('Curl martillo', 'Hammer_Curls', P),
  'triceps-barra': ej('Tríceps en polea con barra', 'Triceps_Pushdown', P),

  'hack': porLado('Hack squat', 'Hack_Squat', G),
  'hip-thrust': porLado('Hip thrust en máquina', 'Barbell_Hip_Thrust', G),
  'bulgara-smith': porLado('Zancada búlgara en Smith', 'Smith_Single-Leg_Split_Squat', G),
  'gemelos-sentado': ej('Gemelos sentado', 'Seated_Calf_Raise', P),
  'crunch-maquina': ej('Crunch en máquina', 'Ab_Crunch_Machine', P),

  'aperturas': ej('Aperturas en máquina', 'Butterfly', P),
  'pulldown-recto': ej('Pulldown con brazos rectos', 'Straight-Arm_Pulldown', P),
  'lateral-maquina': ej('Elevación lateral en máquina', null, P),
  'martillo-polea': ej('Curl martillo en polea', 'Cable_Hammer_Curls_-_Rope_Attachment', P),
  'triceps-inverso': ej('Tríceps en polea agarre inverso', 'Reverse_Grip_Triceps_Pushdown', P),
  'rueda': ej('Rueda abdominal', 'Ab_Roller', P, 'corporal'),

  // Solo como alternativa
  'press-inclinado-barra': porLado('Press inclinado con barra', 'Barbell_Incline_Bench_Press_-_Medium_Grip', G),
  'press-plano-barra': porLado('Press plano con barra', 'Barbell_Bench_Press_-_Medium_Grip', G),
  'press-hombros-acostado': ej('Press de hombros en máquina, algo acostado', 'Leverage_Shoulder_Press', G),
  'press-hombros-smith': porLado('Press de hombros en Smith', 'Smith_Machine_Overhead_Shoulder_Press', G),
  'curl-predicador': porLado('Curl en banca predicador', 'Preacher_Curl', P),
  'fondos-maquina': ej('Fondos sentado en máquina', 'Dip_Machine', P),
  'aperturas-polea': porLado('Aperturas en polea', 'Cable_Crossover', P),
  'prensa-lado': porLado('Prensa, un brazo por pierna', null, G),
  'curl-femoral-acostado': ej('Curl femoral acostado', 'Lying_Leg_Curls', P),
  'gluteo-maquina': ej('Glúteo en máquina, una pierna', null, P),
  'hip-thrust-barra': porLado('Hip thrust con barra', 'Barbell_Hip_Thrust', G),
  'gemelos-prensa': porLado('Gemelos en la prensa', 'Calf_Press_On_The_Leg_Press_Machine', P),
}

// Si está ocupado: mismo músculo, con lo que hay en el gimnasio de Ibarra. Sin presses con mancuernas ni remo libre.
export const ALTERNATIVAS = {
  'press-inclinado-smith': ['press-inclinado-barra', 'press-hombros-acostado'],
  'remo-polea': ['remo-hammer'],
  'remo-hammer': ['remo-polea'],
  'press-maquina': ['press-plano-smith', 'aperturas'],
  'press-plano-smith': ['press-maquina', 'press-plano-barra'],
  'jalon-pecho': ['dominadas', 'pulldown-recto'],
  'dominadas': ['jalon-pecho'],
  'press-hombros': ['press-hombros-acostado', 'press-hombros-smith'],
  'lateral-mancuerna': ['lateral-polea', 'lateral-maquina'],
  'lateral-polea': ['lateral-mancuerna', 'lateral-maquina'],
  'lateral-maquina': ['lateral-mancuerna', 'lateral-polea'],
  'posterior-maquina': ['face-pull'],
  'face-pull': ['posterior-maquina'],
  'curl-z': ['curl-martillo', 'curl-inclinado', 'curl-predicador'],
  'curl-martillo': ['martillo-polea', 'curl-z', 'curl-predicador'],
  'curl-inclinado': ['curl-z', 'curl-martillo', 'curl-predicador'],
  'martillo-polea': ['curl-martillo', 'curl-z', 'curl-predicador'],
  'triceps-cuerda': ['triceps-barra', 'fondos-maquina'],
  'triceps-barra': ['triceps-cuerda', 'fondos-maquina'],
  'triceps-sobre-cabeza': ['triceps-cuerda', 'fondos-maquina'],
  'triceps-inverso': ['triceps-barra', 'fondos-maquina'],
  'prensa': ['prensa-lado', 'hack'],
  'hack': ['prensa', 'prensa-lado'],
  'rumano': ['curl-femoral-acostado'],
  'curl-femoral': ['curl-femoral-acostado'],
  'extension-cuadriceps': ['prensa-lado'],
  'hip-thrust': ['gluteo-maquina', 'hip-thrust-barra'],
  'bulgara-smith': ['prensa-lado'],
  'gemelos-maquina': ['gemelos-prensa'],
  'crunch-polea': ['rueda', 'piernas-colgado'],
  'rueda': ['crunch-polea', 'piernas-colgado'],
  'piernas-colgado': ['crunch-polea', 'rueda'],
  'aperturas': ['aperturas-polea'],
  'pulldown-recto': ['jalon-pecho'],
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
    ['bulgara-smith', 2], ['gemelos-maquina', 3], ['crunch-polea', 3]]),
  l2: dia('Ligero 2', 'ligero', ligero, [['aperturas', 3], ['pulldown-recto', 3], ['lateral-maquina', 3],
    ['martillo-polea', 3], ['triceps-inverso', 3], ['rueda', 3]], { cardio }),
  cc: dia('Cuerpo completo', 'extra', pierna, [['prensa', 2], ['jalon-pecho', 2], ['press-maquina', 2],
    ['curl-femoral', 2], ['remo-polea', 2], ['crunch-polea', 2]]),
}

export const ORDEN = ['t1', 'p1', 'l1', 't2', 'p2', 'l2']

const suave = f => f <= '2027-01-02' || (f >= '2027-02-08' && f <= '2027-02-13')

export function seriesDe(diaId, ejercicioId, fecha) {
  const series = DIAS[diaId]?.ejercicios.find(e => e.id === ejercicioId)?.series ?? 3 // 3: la rutina cambió después de esa sesión
  return suave(fecha) ? Math.min(series, 2) : series
}
