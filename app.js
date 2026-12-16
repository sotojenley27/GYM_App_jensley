/* Controlador de la interfaz. Los datos se manejan en storage.js;
   las rutinas en routine.js y las guías visuales en guides.js. */
'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls)
        e.className = cls;
    if (text !== undefined)
        e.textContent = text;
    return e;
};
const isoDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayOptions = () => db.plan === '3' ? [['A', 'Lun'], ['B', 'Jue'], ['F', 'Vie']] : [['A', 'Lun'], ['B', 'Mar'], ['C', 'Jue'], ['D', 'Vie']];
let date = isoDate(), active = (db.plan === '3' ? { 1: 'A', 4: 'B', 5: 'F' } : { 1: 'A', 2: 'B', 4: 'C', 5: 'D' })[new Date().getDay()] || 'A';
const key = () => `${date}|${db.plan}|${active}`;
const blankSet = () => ({ w: '', r: '', done: false });
// Crear una sesión con las series del plan seleccionado.
function newSession() {
    return { date, plan: db.plan, workout: active, unit: db.unit, note: '', saved: false, ex: personalExercises(db.plan, active).map(e => ({ id: e.id, name: e.name, min: e.min, max: e.max, old: e.old || "", guide: e.guide, note: '', sets: Array.from({ length: e.sets }, blankSet) })) };
}
let current = db.sessions[key()] || newSession();
function persist() {
    db.sessions[key()] = current;
    const ok = saveDatabase();
    $('saveState').textContent = ok ? 'Guardado en este dispositivo' : 'No se pudo guardar. Exporta un respaldo.';
}
function notice(message, error = false) {
    $('notice').textContent = message;
    $('notice').classList.toggle('error', error);
    $('notice').hidden = false;
}
function clearNotice() {
    $('notice').hidden = true;
}
function switchSession() {
    current = db.sessions[key()] || newSession();
    clearNotice();
    render();
}
// Mostrar el perfil y la rutina activa.
function renderProfile() {
    const p = db.profile;
    $('profileLabel').textContent = p.name ? `HOLA, ${p.name.toUpperCase()}` : 'BITÁCORA PERSONAL';
    $('reference').textContent = p.weight || '—';
    $('goal').textContent = p.goal || '—';
    $('profileName').value = p.name || '';
    $('profileWeight').value = p.weight || '';
    $('profileGoal').value = p.goal || '';
    $('showReferences').checked = !!p.references;
    $('showGuides').checked = p.guides !== false;
}
function count(s) {
    const sets = s.ex.flatMap(e => e.sets);
    return { done: sets.filter(x => x.done).length, total: sets.length };
}
function refreshProgress() {
    const c = count(current), pct = c.total ? Math.round(100 * c.done / c.total) : 0;
    $('progressCount').textContent = `${c.done}/${c.total}`;
    $('progressFill').style.width = pct + '%';
    $('progressFill').parentElement.setAttribute('aria-valuenow', pct);
    $('percent').textContent = pct + '%';
}
function render() {
    renderProfile();
    $('version').textContent = 'v' + CONFIG.version;
    $('date').value = date;
    $('plan').value = db.plan;
    $('unit').value = current.unit;
    $('dayLabel').textContent = db.plan === '3' && active === 'B' ? 'JUEVES' : workouts[active].day.toUpperCase();
    $('workoutName').textContent = workouts[active].name;
    $('muscles').textContent = workouts[active].desc;
    $('exerciseCount').textContent = current.ex.length + ' ejercicios';
    $('sessionNote').value = current.note || '';
    $('saveState').textContent = storageOK ? 'Guardado automático' : 'Almacenamiento no disponible';
    renderTabs();
    renderExercises();
    refreshProgress();
    renderHistory();
}
function renderTabs() {
    const tabs = $('tabs');
    tabs.replaceChildren();
    tabs.style.gridTemplateColumns = `repeat(${dayOptions().length},1fr)`;
    for (const [id, day] of dayOptions()) {
        const b = el('button', id === active ? 'active' : '', day);
        b.append(el('small', '', workouts[id].name));
        b.setAttribute('aria-pressed', String(id === active));
        b.onclick = () => {
            active = id;
            switchSession();
        };
        tabs.append(b);
    }
}
// Crear tarjetas, campos y eventos de cada ejercicio.
function renderExercises() {
    const root = $('exercises');
    root.replaceChildren();
    current.ex.forEach((exercise, i) => {
        const definition = exercise;
        const card = el('article', 'exercise');
        const head = el('div', 'exercise-head'), info = el('div');
        info.append(el('h3', '', `${i + 1}. ${exercise.name}`));
        if (definition) {
            info.append(el('p', 'range', `${definition.min}–${definition.max} reps`));
            if (db.profile.references && definition.old)
                info.append(el('p', 'muted', definition.old));
        }
        const guide = el('button', 'guide-button', '▷');
        guide.setAttribute('aria-label', 'Ver guía: ' + exercise.name);
        guide.onclick = () => openGuide(exercise.name);
        head.append(info);
        if (db.profile.guides !== false && exercise.guide !== false) head.append(guide);
        card.append(head);
        const labels = el('div', 'set-row labels');
        ['Serie', current.unit === 'lb' ? 'Peso (lb)' : 'Peso (kg)', 'Reps', 'Hecha'].forEach(t => labels.append(el('span', '', t)));
        card.append(labels);
        exercise.sets.forEach((s, j) => {
            const row = el('div', 'set-row' + (s.done ? ' done' : ''));
            row.append(el('span', 'set-index', j + 1));
            for (const [prop, label, step] of [['w', 'Peso', '0.1'], ['r', 'Repeticiones', '1']]) {
                const input = el('input');
                input.type = 'number';
                input.min = '0';
                input.step = step;
                input.inputMode = prop === 'r' ? 'numeric' : 'decimal';
                input.placeholder = '—';
                input.value = s[prop];
                input.setAttribute('aria-label', `${exercise.name} serie ${j + 1} ${label}`);
                input.oninput = () => {
                    s[prop] = input.value;
                    persist();
                };
                row.append(input);
            }
            const wrap = el('label', 'check'), check = el('input');
            check.type = 'checkbox';
            check.checked = s.done;
            check.setAttribute('aria-label', `${exercise.name} serie ${j + 1} completada`);
            check.onchange = () => {
                s.done = check.checked;
                row.classList.toggle('done', s.done);
                persist();
                refreshProgress();
                // Solo una serie recién marcada inicia el descanso automático.
                if (s.done) restTimer.onSetComplete();
            };
            wrap.append(check);
            row.append(wrap);
            card.append(row);
        });
        const detail = el('details'), summary = el('summary', '', 'Opciones');
        detail.append(summary);
        const note = el('textarea');
        note.rows = 2;
        note.placeholder = 'Nota del ejercicio…';
        note.value = exercise.note || '';
        note.oninput = () => {
            exercise.note = note.value;
            persist();
        };
        detail.append(note);
        const actions = el('div', 'extra-actions');
        const add = el('button', 'quiet', '+ Serie'), remove = el('button', 'quiet', '− Última serie');
        add.disabled = exercise.sets.length >= 10;
        remove.disabled = exercise.sets.length <= 1;
        add.onclick = () => {
            exercise.sets.push(blankSet());
            persist();
            renderExercises();
            refreshProgress();
        };
        remove.onclick = () => {
            const last = exercise.sets.at(-1);
            if ((last.done || last.w || last.r) && !confirm('¿Eliminar esta serie y sus datos?'))
                return;
            exercise.sets.pop();
            persist();
            renderExercises();
            refreshProgress();
        };
        actions.append(add, remove);
        detail.append(actions);
        card.append(detail);
        root.append(card);
    });
}
// Recuperar las cargas de una sesión anterior.
function priorSession() {
    return Object.values(db.sessions).filter(s => s.workout === active && s.date < date && s.ex.some(e => e.sets.some(x => x.w !== '' || x.r !== ''))).sort((a, b) => b.date.localeCompare(a.date))[0];
}
function convert(w, from, to) {
    return w === '' ? '' : String(Math.round(Number(w) * (from === to ? 1 : to === 'kg' ? 0.45359237 : 2.20462262) * 100) / 100);
}
$('copyPrevious').onclick = () => {
    const prior = priorSession();
    if (!prior) {
        notice('Aún no hay cargas anteriores para esta rutina.');
        return;
    }
    if (current.ex.some(e => e.sets.some(s => s.w || s.r || s.done)) && !confirm('¿Reemplazar las cargas y repeticiones de esta sesión?'))
        return;
    current.ex.forEach(e => {
        const old = prior.ex.find(p => p.id === e.id);
        if (old)
            e.sets = e.sets.map((_, i) => old.sets[i] ? { w: convert(old.sets[i].w, prior.unit, current.unit), r: old.sets[i].r, done: false } : blankSet());
    });
    persist();
    renderExercises();
    refreshProgress();
    notice('Cargas anteriores copiadas.');
};
// Navegación e historial.
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== id);
    document.querySelectorAll('[data-screen]').forEach(b => {
        if (b.dataset.screen === id)
            b.setAttribute('aria-current', 'page');
        else
            b.removeAttribute('aria-current');
    });
    clearNotice();
    if (id === 'historyScreen')
        renderHistory();
    window.scrollTo(0, 0);
}
function renderHistory() {
    const list = $('history');
    list.replaceChildren();
    const sessions = Object.values(db.sessions).filter(s => s.saved || s.ex.some(e => e.sets.some(x => x.done))).sort((a, b) => b.date.localeCompare(a.date));
    $('historyCount').textContent = sessions.length + ' sesiones';
    if (!sessions.length)
        list.append(el('p', 'panel muted', 'Todavía no tienes sesiones guardadas.'));
    sessions.forEach(s => {
        const item = el('div', 'panel history-item'), info = el('div'), c = count(s);
        info.append(el('h3', '', workouts[s.workout].name), el('p', 'muted', `${s.date} · ${c.done}/${c.total} series`));
        const b = el('button', '', 'Abrir');
        b.onclick = () => {
            db.plan = s.plan;
            active = s.workout;
            date = s.date;
            switchSession();
            showScreen('training');
        };
        item.append(info, b);
        list.append(item);
    });
}
// Eventos de edición de sesión y preferencias.
$('date').onchange = () => {
    if ($('date').value) {
        date = $('date').value;
        switchSession();
    }
};
$('plan').onchange = () => {
    db.plan = $('plan').value;
    saveDatabase();
    if (!dayOptions().some(([id]) => id === active))
        active = 'A';
    switchSession();
};
$('unit').onchange = () => {
    const u = $('unit').value;
    current.ex.forEach(e => e.sets.forEach(s => s.w = convert(s.w, current.unit, u)));
    current.unit = u;
    db.unit = u;
    persist();
    renderExercises();
};
$('sessionNote').oninput = () => {
    current.note = $('sessionNote').value;
    persist();
};
$('resetChecks').onclick = () => {
    current.ex.forEach(e => e.sets.forEach(x => x.done = false));
    persist();
    renderExercises();
    refreshProgress();
};
$('finish').onclick = () => {
    current.saved = true;
    persist();
    renderHistory();
    notice(storageOK ? 'Sesión guardada.' : 'No se pudo guardar. Exporta un respaldo.', !storageOK);
};
$('copySession').onclick = async () => {
    const text = `${date} · ${workouts[active].name}\n` + current.ex.map(e => e.name + '\n' + e.sets.map(x => `${x.done ? '✓' : '○'} ${x.w || '—'} ${current.unit} × ${x.r || '—'}`).join('\n')).join('\n\n');
    try {
        await navigator.clipboard.writeText(text);
        notice('Resumen copiado.');
    }
    catch {
        downloadFile('sesion-' + date + '.txt', text, 'text/plain');
    }
};
// Perfil personal: no se publica en GitHub ni se envía a ningún servidor.
for (const [id, prop] of [['profileName', 'name'], ['profileWeight', 'weight'], ['profileGoal', 'goal']])
    $(id).onchange = () => {
        db.profile[prop] = $(id).value;
        saveDatabase();
        renderProfile();
    };
$('showReferences').onchange = () => {
    db.profile.references = $('showReferences').checked;
    saveDatabase();
    renderExercises();
};
$('showGuides').onchange = () => {
    db.profile.guides = $('showGuides').checked;
    saveDatabase();
    renderExercises();
};
// Respaldos y exportación de datos personales.
$('exportJson').onclick = () => {
    persist();
    downloadFile('gym-respaldo-' + isoDate() + '.json', JSON.stringify(db, null, 2), 'application/json');
};
$('importJson').onclick = () => $('fileInput').click();
$('fileInput').onchange = async () => {
    try {
        const f = $('fileInput').files[0];
        if (!f)
            return;
        const data = JSON.parse(await f.text());
        if (!validBackup(data))
            throw Error('Formato no válido');
        if (!confirm('¿Importar este respaldo? Las sesiones coincidentes se reemplazarán.'))
            return;
        db = normalizeDatabase({ ...data, customRoutines: { ...db.customRoutines, ...data.customRoutines }, sessions: { ...db.sessions, ...data.sessions } });
        saveDatabase();
        if (!dayOptions().some(([id]) => id === active))
            active = 'A';
        switchSession();
        notice('Respaldo importado.');
    }
    catch {
        notice('No se pudo importar el respaldo.', true);
    }
    finally {
        $('fileInput').value = '';
    }
};
$('exportCsv').onclick = () => {
    persist();
    const rows = [['Fecha', 'Rutina', 'Ejercicio', 'Serie', 'Peso', 'Unidad', 'Reps', 'Hecha']];
    Object.values(db.sessions).forEach(s => s.ex.forEach(e => e.sets.forEach((x, i) => rows.push([s.date, workouts[s.workout].name, e.name, i + 1, x.w, s.unit, x.r, x.done ? 'Sí' : 'No']))));
    const cell = v => '"' + String(v).replaceAll('"', '""') + '"';
    downloadFile('gym-' + isoDate() + '.csv', '\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n'), 'text/csv;charset=utf-8');
};
document.querySelectorAll('[data-screen]').forEach(b => b.onclick = () => showScreen(b.dataset.screen));
$('closeGuide').onclick = () => $('guideDialog').close();
$('guideDialog').onclick = e => {
    if (e.target === $('guideDialog'))
        $('guideDialog').close();
};
// El service worker conserva la app sin conexión y se actualiza al publicar cambios.
if ('serviceWorker' in navigator && location.protocol !== 'file:')
    navigator.serviceWorker.register('./sw.js').catch(() => {
    });
render();
