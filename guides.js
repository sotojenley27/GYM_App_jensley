/* Guías originales: esquemas de dos posiciones, no videos de terceros.
   Cada ficha incluye una variante visual, una indicación y una búsqueda externa.
   Para usar un video propio autorizado, se puede añadir un reproductor aquí. */
const GUIDES = {
    'Press de banca con mancuernas': ['bench', 'Mantén los pies firmes y baja las mancuernas con control; empuja hacia arriba sin chocarlas.', 'dumbbell bench press técnica'],
    'Chest Press inclinado': ['incline', 'Ajusta el asiento para que los agarres queden a la altura del pecho superior. Empuja sin elevar los hombros.', 'incline chest press machine técnica'],
    'Lateral Raise en máquina': ['lateral', 'Con los hombros relajados, eleva los brazos hacia los lados hasta una altura cómoda; vuelve despacio.', 'machine lateral raise técnica'],
    'Tríceps en polea con barra doblada': ['pushdown', 'Mantén los codos junto al torso y extiéndelos sin balancearte.', 'triceps pushdown EZ bar técnica'],
    'Prensa de piernas': ['legpress', 'Mantén espalda y pelvis apoyadas, rodillas alineadas con los pies. No bloquees las rodillas.', 'leg press técnica'],
    'Jalón dorsal al pecho': ['pulldown', 'Lleva la barra hacia la parte superior del pecho, con el torso estable. No tires detrás de la nuca.', 'lat pulldown técnica'],
    'Remo dorsal abierto': ['row', 'Lleva los codos hacia atrás con el torso estable. Regresa sin encorvarte.', 'wide grip seated row machine técnica'],
    'Bíceps con barra': ['curl', 'Con codos cerca del cuerpo, flexiona y extiende los brazos sin impulso del torso.', 'barbell biceps curl técnica'],
    'Bíceps martillo': ['curl', 'Mantén las palmas enfrentadas y sube las mancuernas sin mover los hombros.', 'hammer curl técnica'],
    'Curl femoral en máquina': ['legcurl', 'Alinea la rodilla con el eje de la máquina. Flexiona las rodillas despacio sin levantar la pelvis.', 'seated leg curl machine técnica'],
    'Pantorrillas': ['calf', 'Eleva los talones y desciende con control hasta un rango cómodo.', 'standing calf raise técnica'],
    'Press inclinado con mancuernas': ['incline', 'Apoya la espalda en el banco inclinado, baja las mancuernas con control y empuja hacia arriba.', 'incline dumbbell press técnica'],
    'Fly en máquina': ['fly', 'Con los codos ligeramente flexionados, acerca los brazos frente al pecho sin forzar el estiramiento.', 'pec deck fly machine técnica'],
    'Press de hombros en máquina': ['shoulder', 'Con la espalda apoyada, empuja hacia arriba en un recorrido cómodo sin arquear la zona lumbar.', 'machine shoulder press técnica'],
    'Elevaciones laterales con mancuernas': ['lateral', 'Eleva las mancuernas a los lados con los codos ligeramente flexionados, sin balancearte.', 'dumbbell lateral raise técnica'],
    'Tríceps con cuerda detrás de la cabeza': ['overhead', 'Con los brazos cerca de la cabeza, extiende los codos sin arquear la espalda.', 'cable overhead triceps extension rope técnica'],
    'Extensión de cuádriceps': ['legext', 'Alinea las rodillas con el eje de la máquina y extiéndelas con control.', 'leg extension machine técnica'],
    'Jalón dorsal con agarre neutro': ['pulldown', 'Con las palmas enfrentadas, baja el agarre hacia el pecho sin balancear el torso.', 'neutral grip lat pulldown técnica'],
    'Remo con apoyo de pecho': ['chestrow', 'Mantén el pecho apoyado en el banco y lleva los codos hacia atrás sin despegarte.', 'chest supported row técnica'],
    'Rear Delt — hombros posteriores': ['rear', 'Mantén el pecho apoyado; abre los brazos hacia atrás sin encoger los hombros.', 'reverse pec deck rear delt técnica'],
    'Bíceps predicador': ['preacher', 'Apoya los brazos en el banco predicador y flexiona los codos sin despegar los brazos.', 'preacher curl técnica'],
    'Bíceps en polea con cuerda': ['curl', 'Sujeta la cuerda con las palmas enfrentadas; flexiona los codos sin mover el torso.', 'cable rope hammer curl técnica'],
    'Peso muerto rumano con mancuernas': ['hinge', 'Lleva la cadera hacia atrás con rodillas ligeramente flexionadas y espalda neutra; mantén las mancuernas cerca de las piernas.', 'dumbbell romanian deadlift técnica'],
    'Trapecio con barra (opcional)': ['shrug', 'Eleva los hombros verticalmente, baja con control y evita girarlos.', 'barbell shrug técnica']
};
/* Coordenadas de los esquemas. Los puntos representan cabeza, hombro, cadera,
   codo, mano, rodilla y pie. Los movimientos de frente dibujan ambos brazos. */
const pose = (h, s, p, e, w, k, f) => ({ h, s, p, e, w, k, f });
const standing = (e, w) => pose([80, 25], [80, 46], [80, 94], e, w, [80, 122], [80, 151]);
const seated = (e, w) => pose([65, 25], [65, 46], [65, 98], e, w, [103, 98], [103, 147]);
const poses = {
    bench: [pose([37, 80], [58, 90], [110, 90], [65, 108], [65, 67], [132, 112], [132, 148]), pose([37, 80], [58, 90], [110, 90], [60, 55], [60, 24], [132, 112], [132, 148])],
    incline: [pose([39, 28], [51, 48], [82, 100], [91, 66], [95, 36], [120, 110], [120, 150]), pose([39, 28], [51, 48], [82, 100], [72, 32], [96, 13], [120, 110], [120, 150])],
    lateral: [standing([88, 76], [90, 105]), standing([113, 51], [142, 50])],
    pushdown: [standing([85, 82], [115, 62]), standing([85, 82], [88, 113])],
    legpress: [pose([36, 47], [49, 62], [74, 110], [53, 84], [65, 105], [101, 73], [135, 86]), pose([36, 47], [49, 62], [74, 110], [53, 84], [65, 105], [113, 91], [145, 72])],
    pulldown: [seated([91, 25], [111, 10]), seated([98, 71], [108, 44])],
    row: [seated([95, 62], [132, 64]), seated([38, 67], [74, 68])],
    curl: [standing([84, 83], [85, 114]), standing([84, 83], [105, 48])],
    legcurl: [pose([60, 25], [60, 46], [60, 95], [78, 71], [95, 88], [102, 95], [141, 100]), pose([60, 25], [60, 46], [60, 95], [78, 71], [95, 88], [102, 95], [102, 140])],
    calf: [standing([85, 79], [85, 111]), pose([80, 17], [80, 38], [80, 86], [85, 71], [85, 103], [80, 114], [91, 145])],
    fly: [seated([112, 60], [140, 61]), seated([95, 65], [81, 65])],
    shoulder: [seated([91, 68], [91, 37]), seated([88, 30], [88, 7])],
    overhead: [standing([82, 17], [109, 40]), standing([82, 17], [83, 2])],
    legext: [seated([80, 80], [92, 96]), pose([65, 25], [65, 46], [65, 98], [80, 80], [92, 96], [103, 98], [149, 97])],
    chestrow: [pose([105, 36], [91, 52], [62, 100], [110, 84], [125, 105], [106, 116], [106, 148]), pose([105, 36], [91, 52], [62, 100], [63, 66], [98, 80], [106, 116], [106, 148])],
    rear: [seated([96, 60], [82, 60]), seated([115, 57], [144, 55])],
    preacher: [seated([99, 82], [130, 99]), seated([99, 82], [81, 49])],
    hinge: [standing([85, 81], [85, 113]), pose([128, 55], [110, 67], [53, 95], [112, 103], [112, 132], [78, 122], [82, 151])],
    shrug: [standing([85, 80], [85, 112]), pose([80, 25], [80, 38], [80, 94], [85, 72], [85, 104], [80, 122], [80, 151])]
};
const frontTypes = new Set(['lateral', 'fly', 'rear', 'shoulder', 'pulldown']);
const segment = (a, b, color = '#b8c8e0', width = 7) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
function figure(type, p) {
    const { h, s, p: hip, e, w, k, f } = p;
    const front = frontTypes.has(type);
    const mirror = a => [2 * s[0] - a[0], a[1]];
    let equipment = '';
    if (type === 'bench')
        equipment = '<path d="M22 104H119M48 104V145M106 104V145"/>';
    else if (['incline', 'chestrow'].includes(type))
        equipment = '<path d="M42 49L82 106H118M81 106V149M114 106V149"/>';
    else if (['legpress'].includes(type))
        equipment = '<path d="M31 61L68 124H92M118 57L151 87M131 49L161 80"/>';
    else if (['legcurl', 'legext', 'row', 'preacher'].includes(type) || front && type !== 'lateral')
        equipment = '<path d="M51 108H92M55 108V149M50 48V108"/>';
    if (type === 'pulldown')
        equipment += '<path d="M19 144V8H137V144M65 8H112"/>';
    if (['pushdown', 'overhead'].includes(type))
        equipment += '<path d="M145 148V8H125M125 8V48"/>';
    if (type === 'calf')
        equipment += '<path d="M67 154H112V160H67Z"/>';
    let arms = segment(s, e, '#84b9ff', 6) + segment(e, w, '#84b9ff', 6);
    let legs = segment(hip, k) + segment(k, f);
    if (front) {
        arms += segment(s, mirror(e), '#84b9ff', 6) + segment(mirror(e), mirror(w), '#84b9ff', 6);
        legs = segment([hip[0] - 7, hip[1]], [hip[0] - 14, k[1]]) + segment([hip[0] - 14, k[1]], [hip[0] - 14, f[1]]) + segment([hip[0] + 7, hip[1]], [hip[0] + 14, k[1]]) + segment([hip[0] + 14, k[1]], [hip[0] + 14, f[1]]);
    }
    const weight = type === 'bench' || type === 'incline' || type === 'curl' || type === 'hinge' || type === 'shrug' || type === 'lateral' ? `<rect x="${w[0] - 9}" y="${w[1] - 4}" width="18" height="8" rx="2" fill="#5684cb"/>` : '';
    return `<svg viewBox="-14 -10 186 180" role="img" aria-label="Esquema del movimiento"><g fill="none" stroke="#617899" stroke-width="3" stroke-linecap="round">${equipment}</g><path d="M10 158H155" stroke="#425775" stroke-width="1.5"/>${legs}${segment(s, hip, '#b8c8e0', 11)}${arms}<circle cx="${h[0]}" cy="${h[1]}" r="10" fill="#b8c8e0"/>${weight}</svg>`;
}
function openGuide(name) {
    const data = Object.hasOwn(GUIDES, name) ? GUIDES[name] : null;
    document.getElementById('guideTitle').textContent = name;
    const visual = document.getElementById('guideVisual');
    visual.replaceChildren();
    if (data) {
        const [type, tip, query] = data;
        const [a, b] = poses[type];
        visual.innerHTML = `<div class="guide-frames"><div>${figure(type, a)}<span>Inicio</span></div><div>${figure(type, b)}<span>Movimiento</span></div></div>`;
        document.getElementById('guideTip').textContent = tip;
        document.getElementById('guideVideo').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
    }
    else {
        document.getElementById('guideTip').textContent = 'Consulta la técnica con un entrenador.';
        document.getElementById('guideVideo').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name + ' técnica');
    }
    document.getElementById('guideDialog').showModal();
}
