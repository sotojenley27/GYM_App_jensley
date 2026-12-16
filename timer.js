/* Cronómetro de descanso. No modifica ni reemplaza la base de datos de sesiones.
   El tiempo se calcula con Date.now() para resistir la suspensión de la página. */
const restTimer = (() => {
    'use strict';
    const KEY = 'jensley-gym-rest-v1';
    // Duraciones válidas: desde 00:01 hasta 99:59. Mantiene la misma clave local.
    const validDuration = n => Number.isInteger(n) && n >= 1 && n <= 5999;
    const byId = id => document.getElementById(id);
    const dock = byId('restDock');
    const minutes = byId('restMinutes');
    const secondsInput = byId('restSeconds');
    const auto = byId('restAuto');
    const sound = byId('restSound');
    let prefs = { seconds: 90, auto: true, sound: true };
    // Estado: null, en marcha (end), pausado (remaining) o terminado.
    let state = null;
    let audio = null;
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (saved) {
            if (validDuration(saved.prefs?.seconds)) prefs.seconds = saved.prefs.seconds;
            if (typeof saved.prefs?.auto === 'boolean') prefs.auto = saved.prefs.auto;
            if (typeof saved.prefs?.sound === 'boolean') prefs.sound = saved.prefs.sound;
            const s = saved.state;
            if (s && ['running','paused','finished'].includes(s.mode) && Number.isFinite(s.total) && s.total > 0 && Number.isFinite(s.end) && Number.isFinite(s.remaining)) state = s;
        }
    } catch { /* Si el navegador bloquea el almacenamiento, el reloj sigue funcionando. */ }
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify({ prefs, state })); } catch {}
    }
    // iOS y otros navegadores requieren una interacción para habilitar Web Audio.
    function unlockAudio() {
        if (!prefs.sound) return;
        try {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return;
            audio ||= new Audio();
            if (audio.state === 'suspended') audio.resume().catch(() => {});
        } catch {}
    }
    function alertEnd() {
        if (!prefs.sound || !audio || audio.state !== 'running' || document.hidden) return;
        try {
            [0, .23].forEach(offset => {
                const t = audio.currentTime + offset;
                const osc = audio.createOscillator(), gain = audio.createGain();
                osc.type = 'sine'; osc.frequency.value = 740;
                gain.gain.setValueAtTime(.0001, t);
                gain.gain.exponentialRampToValueAtTime(.13, t + .025);
                gain.gain.exponentialRampToValueAtTime(.0001, t + .17);
                osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t + .18);
            });
        } catch {}
    }
    function remaining() {
        if (!state || state.mode === 'finished') return 0;
        return Math.max(0, state.mode === 'running' ? state.end - Date.now() : state.remaining);
    }
    function draw(allowSound = true) {
        dock.hidden = !state;
        document.body.classList.toggle('rest-visible', !!state);
        if (!state) return;
        let ms = remaining();
        if (state.mode === 'running' && ms === 0) {
            state.mode = 'finished'; state.remaining = 0; save();
            if (allowSound) alertEnd();
        }
        const seconds = Math.ceil(ms / 1000);
        const display = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
        byId('restTime').textContent = display;
        const status = state.mode === 'finished' ? '¡DESCANSO LISTO!' : state.mode === 'paused' ? 'EN PAUSA' : 'DESCANSO';
        if (byId('restStatus').textContent !== status) byId('restStatus').textContent = status;
        dock.classList.toggle('finished', state.mode === 'finished');
        byId('restFill').style.width = `${Math.min(100, ms / state.total * 100)}%`;
        const toggle = byId('restToggle');
        toggle.textContent = state.mode === 'running' ? 'Ⅱ' : state.mode === 'finished' ? '↻' : '▶';
        toggle.setAttribute('aria-label', state.mode === 'running' ? 'Pausar descanso' : state.mode === 'finished' ? 'Reiniciar descanso' : 'Reanudar descanso');
    }
    function start(seconds = prefs.seconds) {
        unlockAudio();
        const ms = seconds * 1000;
        state = { mode:'running', total:ms, remaining:ms, end:Date.now()+ms };
        save(); draw();
    }
    // Al editar, se conserva la última duración válida para los inicios automáticos.
    minutes.value = String(Math.floor(prefs.seconds / 60));
    secondsInput.value = String(prefs.seconds % 60).padStart(2, '0');
    auto.checked = prefs.auto; sound.checked = prefs.sound;
    function updateDuration(showError = false) {
        const m = Number(minutes.value), s = Number(secondsInput.value);
        const mOK = minutes.value !== '' && Number.isInteger(m) && m >= 0 && m <= 99;
        const sOK = secondsInput.value !== '' && Number.isInteger(s) && s >= 0 && s <= 59;
        minutes.setCustomValidity(mOK ? '' : 'Escribe minutos entre 0 y 99.');
        secondsInput.setCustomValidity(!sOK ? 'Escribe segundos entre 0 y 59.' : mOK && !validDuration(m * 60 + s) ? 'El descanso debe durar al menos un segundo.' : '');
        const valid = mOK && sOK && validDuration(m * 60 + s);
        if (valid) { prefs.seconds = m * 60 + s; save(); }
        if (!valid && showError) (mOK ? secondsInput : minutes).reportValidity();
        return valid;
    }
    for (const field of [minutes, secondsInput]) {
        field.addEventListener('input', () => updateDuration());
        field.addEventListener('change', () => {
            if (updateDuration() && field === secondsInput) field.value = String(Number(field.value)).padStart(2, '0');
        });
        field.addEventListener('keydown', event => {
            if (event.key === 'Enter') { event.preventDefault(); if (updateDuration(true)) { field.blur(); start(); } }
        });
    }
    auto.onchange = () => { prefs.auto = auto.checked; save(); };
    sound.onchange = () => { prefs.sound = sound.checked; unlockAudio(); save(); };
    byId('restStart').onclick = () => { if (updateDuration(true)) start(); };
    byId('restToggle').onclick = () => {
        if (!state) return;
        unlockAudio();
        if (state.mode === 'finished') return start();
        if (state.mode === 'running') {
            const ms = remaining();
            if (!ms) { draw(); return; }
            state.remaining = ms; state.mode = 'paused';
        } else { state.end = Date.now() + state.remaining; state.mode = 'running'; }
        save(); draw();
    };
    byId('restAdd').onclick = () => {
        if (!state) return;
        unlockAudio();
        if (state.mode === 'finished') return start(15);
        const ms = remaining() + 15000;
        state.total += 15000; state.remaining = ms;
        if (state.mode === 'running') state.end = Date.now()+ms;
        save(); draw();
    };
    byId('restStop').onclick = () => { state = null; save(); draw(); };
    // No se promete una alarma del sistema: al volver se recalcula el tiempo real.
    setInterval(draw, 250);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
    window.addEventListener('pageshow', () => draw(false));
    draw(false);
    return { onSetComplete() { if (prefs.auto) start(); } };
})();
