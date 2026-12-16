/* Editor de rutinas personales. Trabaja sobre una copia temporal para que cancelar
   no modifique nada. Los registros de sesiones son instantáneas independientes. */
(() => {
    'use strict';
    const dialog = $('editorDialog');
    let draft = [], editingPlan, editingDay;
    const clone = list => list.map(e => ({ ...e }));
    const error = message => {
        $('editorError').textContent = message;
        $('editorError').hidden = !message;
    };
    // Detectar cualquier dato anotado, incluso una nota o un peso sin marcar.
    const hasRecords = s => s.saved || !!s.note || s.ex.some(e => e.note || e.sets.some(x => x.done || x.w !== '' || x.r !== ''));
    function draw() {
        const list = $('editorList');
        list.replaceChildren();
        if (!draft.length) list.append(el('p', 'muted editor-note', 'Día sin ejercicios. Añade uno para empezar.'));
        draft.forEach((item, index) => {
            const card = el('div', 'editor-card');
            const heading = el('div', 'editor-row');
            heading.append(el('strong', '', `Ejercicio ${index + 1}`));
            const del = el('button', 'editor-delete', 'Eliminar');
            del.onclick = () => { draft.splice(index, 1); draw(); };
            heading.append(del); card.append(heading);
            const name = el('input'); name.type = 'text'; name.maxLength = 100;
            name.value = item.name; name.placeholder = 'Nombre del ejercicio'; name.setAttribute('aria-label', `Nombre del ejercicio ${index + 1}`);
            name.oninput = () => { item.name = name.value; };
            card.append(name);
            const numbers = el('div', 'editor-numbers');
            for (const [prop, title, min, max] of [['sets','Series',1,10], ['min','Reps mín.',1,100], ['max','Reps máx.',1,100]]) {
                const label = el('label', '', title), input = el('input');
                input.type = 'number'; input.inputMode = 'numeric'; input.min = min; input.max = max; input.step = '1'; input.value = item[prop];
                input.oninput = () => { item[prop] = input.value === '' ? NaN : Number(input.value); };
                label.append(input); numbers.append(label);
            }
            card.append(numbers);
            const guide = el('label', 'editor-guide', 'Mostrar guía visual');
            const toggle = el('input'); toggle.type = 'checkbox'; toggle.checked = item.guide !== false;
            toggle.onchange = () => { item.guide = toggle.checked; }; guide.append(toggle); card.append(guide);
            list.append(card);
        });
        $('addExercise').disabled = draft.length >= 40;
    }
    $('editRoutine').onclick = () => {
        editingPlan = db.plan; editingDay = active;
        draft = clone(personalExercises(editingPlan, editingDay));
        $('editorContext').textContent = `${workouts[editingDay].name} · Plan de ${editingPlan} días`;
        error(''); draw(); dialog.showModal();
    };
    $('closeEditor').onclick = () => dialog.close();
    $('addExercise').onclick = () => {
        if (draft.length >= 40) return;
        draft.push({ id: makeExerciseId(), name: '', sets: 3, min: 8, max: 12, guide: false, old: '', tip: '' });
        draw(); $('editorList').lastElementChild?.querySelector('input')?.focus();
    };
    $('restoreRoutine').onclick = () => {
        if (!confirm('¿Volver a los ejercicios originales de este día? El historial no se elimina.')) return;
        draft = originalExercises(editingDay); error(''); draw();
    };
    $('saveRoutine').onclick = () => {
        const previous = personalExercises(editingPlan, editingDay);
        const cleaned = draft.map(e => ({ ...e, name: e.name.trim() }));
        // Las cargas de referencia solo corresponden al ejercicio original.
        for (const e of cleaned) {
            const old = previous.find(p => p.id === e.id);
            if (old && old.name !== e.name) { e.old = ''; e.tip = ''; }
        }
        const k = templateKey(editingPlan, editingDay);
        if (!validTemplates({ [k]: cleaned })) { error('Revisa los nombres, series (1–10) y rangos de repeticiones (1–100).'); return; }
        db.customRoutines[k] = cleaned;
        const sameDay = db.plan === editingPlan && active === editingDay;
        // Una sesión vacía se actualiza enseguida. Una con registros queda intacta.
        const applyNow = sameDay && !hasRecords(current);
        if (applyNow) { current = newSession(); db.sessions[key()] = current; }
        const ok = saveDatabase();
        dialog.close(); render();
        notice(!ok ? 'No se pudo guardar permanentemente. Exporta un respaldo.' : applyNow ? 'Rutina personalizada guardada.' : 'Rutina guardada. Se usará en las nuevas sesiones; esta conserva sus registros.', !ok);
    };
})();
