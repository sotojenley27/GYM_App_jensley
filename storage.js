/* Persistencia local. Cada navegador/dispositivo tiene sus propios registros.
   La clave original se conserva para poder importar respaldos anteriores. */
const STORE_KEY = 'jensley-gym-log-v1';
const defaultProfile = () => ({ name: '', weight: '', goal: '', references: false, guides: true });
const newDatabase = () => ({ version: 1, plan: '4', unit: 'lb', profile: defaultProfile(), sessions: {}, customRoutines: {} });
let storageOK = true;
// Los respaldos antiguos (v1.0/v1.1) no tenían plantillas ni identificadores.
function validTemplates(templates) {
    if (templates === undefined) return true;
    if (!templates || typeof templates !== 'object' || Array.isArray(templates)) return false;
    return Object.entries(templates).every(([key, list]) => {
        if (!/^(4\|[ABCD]|3\|[ABF])$/.test(key) || !Array.isArray(list) || list.length > 40) return false;
        const ids = new Set();
        return list.every(e => {
            if (!e || typeof e.id !== 'string' || !e.id || ids.has(e.id) || typeof e.name !== 'string' || !e.name.trim() || e.name.length > 100 || !Number.isInteger(e.sets) || e.sets < 1 || e.sets > 10 || !Number.isInteger(e.min) || !Number.isInteger(e.max) || e.min < 1 || e.max < e.min || e.max > 100 || typeof e.guide !== 'boolean') return false;
            ids.add(e.id);
            return true;
        });
    });
}
function normalizeDatabase(data) {
    data.profile = { ...defaultProfile(), ...data.profile };
    data.customRoutines ??= {};
    // Se añade metadato a los registros existentes sin cambiar pesos, repeticiones ni fechas.
    Object.values(data.sessions).forEach(s => s.ex.forEach((e, i) => {
        const original = originalExercises(s.workout).find(x => x.name === e.name);
        if (!e.id) e.id = original?.id ?? `legacy-${s.workout}-${i}`;
        if (e.min === undefined) e.min = original?.min ?? 8;
        if (e.max === undefined) e.max = original?.max ?? 12;
        if (e.old === undefined) e.old = original?.old ?? '';
        if (e.guide === undefined) e.guide = true;
    }));
    return data;
}
function validBackup(data) {
    return data && data.version === 1 && validTemplates(data.customRoutines) && ['3', '4'].includes(data.plan) && ['lb', 'kg'].includes(data.unit) && data.sessions && typeof data.sessions === 'object' && !Array.isArray(data.sessions) && Object.entries(data.sessions).every(([key, s]) => {
        return s && Object.hasOwn(workouts, s.workout) && ['3', '4'].includes(s.plan) && ['lb', 'kg'].includes(s.unit) && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && key === `${s.date}|${s.plan}|${s.workout}` && Array.isArray(s.ex) && s.ex.every(e => e && typeof e.name === 'string' && Array.isArray(e.sets) && e.sets.length >= 1 && e.sets.length <= 10 && e.sets.every(x => x && typeof x.w === 'string' && typeof x.r === 'string' && typeof x.done === 'boolean'));
    });
}
function loadDatabase() {
    try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
            const data = JSON.parse(raw);
            if (validBackup(data)) {
                return normalizeDatabase(data);
            }
        }
        localStorage.setItem(STORE_KEY, JSON.stringify(newDatabase()));
    }
    catch {
        storageOK = false;
    }
    return newDatabase();
}
let db = loadDatabase();
function saveDatabase() {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify(db));
        storageOK = true;
    }
    catch {
        storageOK = false;
    }
    return storageOK;
}
function downloadFile(name, data, type) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}
