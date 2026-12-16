/* Configuración editable de las rutinas. */
// Cada ejercicio: nombre, series, repeticiones mínimas/máximas, carga de referencia y nota.
const E = (name, sets, min, max, old, tip = '') => ({ name, sets, min, max, old, tip });
// Plan original: no se modifican los ejercicios ni los rangos.
const workouts = { A: { day: 'Lunes', name: 'Push A', desc: 'Pecho · hombros · tríceps · cuádriceps', ex: [E('Press de banca con mancuernas', 3, 8, 12, '30 lb por mancuerna'),
            E('Chest Press inclinado', 3, 8, 12, '25 / 35 / 45 lb en tu máquina anterior'),
            E('Lateral Raise en máquina', 3, 12, 15, '30 lb'),
            E('Tríceps en polea con barra doblada', 3, 10, 12, '15–20 lb; Matrix 27.5 lb'),
            E('Prensa de piernas', 3, 10, 12, '45 + 25 + 45 lb', 'Registra la carga con el mismo criterio cada vez.')] },
    B: { day: 'Martes', name: 'Pull A', desc: 'Espalda · bíceps · femorales · pantorrillas', ex: [E('Jalón dorsal al pecho', 3, 8, 12, '55–85 lb; otras máquinas hasta 100 lb'),
            E('Remo dorsal abierto', 3, 8, 12, '55 lb; Row 70 lb'),
            E('Bíceps con barra', 3, 8, 12, '30–40 lb'),
            E('Bíceps martillo', 3, 10, 12, '12.5 lb por mancuerna'),
            E('Curl femoral en máquina', 3, 10, 15, 'Sin referencia', 'Empieza ligero.'),
            E('Pantorrillas', 3, 12, 15, '35 lb')] },
    C: { day: 'Jueves', name: 'Push B', desc: 'Pecho superior · hombros · tríceps · cuádriceps', ex: [E('Press inclinado con mancuernas', 3, 8, 12, 'Sin referencia específica'),
            E('Fly en máquina', 3, 10, 15, '60 lb; Naco 70 lb'),
            E('Press de hombros en máquina', 3, 8, 12, '25–30 lb'),
            E('Elevaciones laterales con mancuernas', 2, 12, 15, 'Sin referencia específica'),
            E('Tríceps con cuerda detrás de la cabeza', 3, 10, 12, '30 lb'),
            E('Extensión de cuádriceps', 3, 12, 15, '50 lb')] },
    D: { day: 'Viernes', name: 'Pull B', desc: 'Espalda · bíceps · hombro posterior · femorales', ex: [E('Jalón dorsal con agarre neutro', 3, 8, 12, 'Sin referencia específica'),
            E('Remo con apoyo de pecho', 3, 8, 12, '30–50 lb en remo acostado'),
            E('Rear Delt — hombros posteriores', 3, 12, 15, 'Sin referencia específica'),
            E('Bíceps predicador', 3, 10, 12, '20 lb'),
            E('Bíceps en polea con cuerda', 2, 10, 12, '17.5 lb'),
            E('Peso muerto rumano con mancuernas', 3, 8, 12, 'Sin referencia', 'Aprende la técnica con poco peso.'),
            E('Trapecio con barra (opcional)', 2, 12, 15, '60 lb')] },
    F: { day: 'Viernes', name: 'Cuerpo completo', desc: 'Torso prioritario · cuádriceps · femorales', ex: [E('Press inclinado con mancuernas', 3, 8, 12, 'Sin referencia específica'),
            E('Remo dorsal abierto', 3, 8, 12, '55 lb'),
            E('Elevaciones laterales con mancuernas', 2, 12, 15, 'Sin referencia específica'),
            E('Bíceps predicador', 2, 10, 12, '20 lb'),
            E('Extensión de cuádriceps', 3, 12, 15, '50 lb'),
            E('Curl femoral en máquina', 3, 10, 15, 'Sin referencia')] } };
const CONFIG = { referenceWeight: 130, goalWeight: 140, version: "1.3.0" };

// Identificadores estables: cambiar el nombre no rompe la recuperación de cargas.
// Los planes de tres y cuatro días tienen personalizaciones independientes.
function originalExercises(workout) {
    return workouts[workout].ex.map((e, i) => ({ ...e, id: `${workout}-${i}`, guide: true }));
}
function templateKey(plan, workout) { return `${plan}|${workout}`; }
function personalExercises(plan, workout) {
    return db.customRoutines[templateKey(plan, workout)] ?? originalExercises(workout);
}
function makeExerciseId() {
    return 'custom-' + (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);
}
