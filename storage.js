/* Persistencia local. Cada navegador/dispositivo tiene sus propios registros.
   La clave original se conserva para poder importar respaldos anteriores. */
const STORE_KEY = 'jensley-gym-log-v1';
const defaultProfile = () => ({ name: '', weight: '', goal: '', references: false });
const newDatabase = () => ({ version: 1, plan: '4', unit: 'lb', profile: defaultProfile(), sessions: {} });
let storageOK = true;
function validBackup(data) {
    return data && data.version === 1 && ['3', '4'].includes(data.plan) && ['lb', 'kg'].includes(data.unit) && data.sessions && typeof data.sessions === 'object' && !Array.isArray(data.sessions) && Object.entries(data.sessions).every(([key, s]) => {
        return s && Object.hasOwn(workouts, s.workout) && ['3', '4'].includes(s.plan) && ['lb', 'kg'].includes(s.unit) && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && key === `${s.date}|${s.plan}|${s.workout}` && Array.isArray(s.ex) && s.ex.every(e => e && typeof e.name === 'string' && Array.isArray(e.sets) && e.sets.length >= 1 && e.sets.length <= 10 && e.sets.every(x => x && typeof x.w === 'string' && typeof x.r === 'string' && typeof x.done === 'boolean'));
    });
}
function loadDatabase() {
    try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
            const data = JSON.parse(raw);
            if (validBackup(data)) {
                data.profile = { ...defaultProfile(), ...data.profile };
                return data;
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
