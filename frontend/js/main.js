// Funciones compartidas: navegación, tablas, formularios y mensajes.

const $ = id => document.getElementById(id);
const page = document.body.dataset.page;
const names = {
    inicio: 'Inicio', corridas: 'Corridas', boletos: 'Boletos', conductores: 'Conductores', autobuses: 'Autobuses', andenes: 'Andenes', equipaje: 'Equipaje'
};
const root = page === 'inicio' ? '' : '../';
$('nav').innerHTML = Object.entries(names).map(([key, name]) => `<a class="${key === page ? 'active' : ''}" href="${root}${key === 'inicio' ? 'index.html' : 'pages/' + key + '.html'}">${name}</a>`).join('');
const esc = v => String(v ?? '—').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const date = v => v ? new Date(v).toLocaleString('es-MX') : '—';
const money = v => v == null ? '—' : Number(v).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
const person = p => p ? `${p.nombre} ${p.apellidos}` : '—';
const trip = c => `#${c.id_corrida} · ${c.ruta?.nombre || 'Ruta ' + c.id_ruta} · ${date(c.fecha_hora_salida_prog)} · ${c.estado}`;
function notice(message, type = 'success') {
    $('notice').hidden = false;
    $('notice').className = 'notice ' + type;
    $('notice').textContent = message;
}
function fail(e) {
    notice(e.message, 'error');
}
function select(id, rows, value, label, placeholder = 'Seleccionar…') {
    const el = $(id), old = el.value;
    el.replaceChildren(new Option(placeholder, ''));
    rows.forEach(r => el.add(new Option(label(r), r[value])));
    if ([...el.options].some(o => o.value === old))
        el.value = old;
}
function table(id, headers, rows) {
    $(id).innerHTML = `<div class="tablewrap"><table><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${headers.length}">Sin registros</td></tr>`}</tbody></table></div>`;
}
function action(label, id, kind = 'secondary') {
    return `<button type="button" class="${kind}" data-id="${Number(id)}">${esc(label)}</button>`;
}
function bindTable(id, fn) {
    $(id).addEventListener('click', e => {
        const b = e.target.closest('button[data-id]');
        if (b)
            run(() => fn(Number(b.dataset.id)), b);
    });
}
async function run(fn, button) {
    if (button)
        button.disabled = true;
    try {
        await fn();
    }
    catch (e) {
        fail(e);
    }
    finally {
        if (button)
            button.disabled = false;
    }
}
function submit(id, fn) {
    $(id).addEventListener('submit', e => {
        e.preventDefault();
        run(() => fn(e.target), e.submitter);
    });
}
const val = id => $(id).value;
const num = id => Number(val(id));
const iso = id => new Date(val(id)).toISOString();
function detail(id, data) {
    $(id).hidden = false;
    $(id).textContent = JSON.stringify(data, null, 2);
}
async function trips(id) {
    const rows = await api('/corridas');
    select(id, rows, 'id_corrida', trip);
    return rows;
}
api('/health').then(() => {
    $('health').textContent = 'API conectada';
    $('health').style.color = '#166534';
}).catch(() => {
    $('health').textContent = 'API desconectada';
    $('health').style.color = '#991b1b';
});
if (page === 'inicio')
    run(async () => {
        const paths = ['corridas', 'boletos', 'conductores', 'equipajes'];
        await Promise.all(paths.map(async (p) => {
            try {
                const rows = await api('/' + p);
                $(p + '-count').textContent = rows.length;
                if (p === 'corridas')
                    table('recent', ['ID', 'Ruta', 'Salida', 'Estado'], rows.slice(0, 8).map(c => [c.id_corrida, esc(c.ruta?.nombre), esc(date(c.fecha_hora_salida_prog)), esc(c.estado)]));
            }
            catch (e) {
                $(p + '-count').textContent = '—';
                fail(e);
            }
        }));
    });
async function scales() {
    select('origen', [], 'orden', () => '');
    select('destino', [], 'orden', () => '');
    const id = num('corrida');
    if (!id)
        return;
    const c = await api('/corridas/' + id);
    const rows = await api('/rutas/' + c.id_ruta + '/escalas');
    if (num('corrida') !== id)
        return;
    for (const key of ['origen', 'destino'])
        select(key, rows, 'orden', s => `${s.orden} · ${s.terminal?.nombre || s.terminal?.ciudad || s.id_terminal}`);
}
async function seats() {
    if (!num('corrida') || !num('origen') || num('destino') <= num('origen'))
        throw new Error('Selecciona una corrida y un tramo válido.');
    const q = new URLSearchParams({ origen: num('origen'), destino: num('destino') });
    if (val('unidad'))
        q.set('id_autobus', num('unidad'));
    return api('/corridas/' + num('corrida') + '/asientos?' + q);
}
