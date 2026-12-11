// Venta de boletos y cambios de asiento o tramo.

let chosen = null;
let version = 0;
function clearSeats() {
    version++;
    chosen = null;
    $('seats').replaceChildren();
    $('selected').textContent = 'Ningún asiento seleccionado.';
}
$('corrida').addEventListener('change', () => {
    clearSeats();
    run(scales);
});
for (const id of ['origen', 'destino', 'unidad'])
    $(id).addEventListener('change', clearSeats);
$('loadSeats').addEventListener('click', () => run(async () => {
    clearSeats();
    const current = version;
    const r = await seats();
    if (current !== version)
        return;
    for (const a of r.asientos) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = a.numero;
        b.className = a.disponible ? '' : 'occupied';
        b.title = `ID ${a.id_asiento} · ${a.disponible ? 'Disponible' : 'Ocupado (permite probar el rechazo del servidor)'}`;
        b.addEventListener('click', () => {
            chosen = a.id_asiento;
            for (const x of $('seats').children)
                x.classList.remove('selected');
            b.classList.add('selected');
            $('selected').textContent = `Asiento ${a.numero} (ID ${a.id_asiento}) · ${a.disponible ? 'Disponible' : 'Ocupado; el servidor debe validar'}`;
        });
        $('seats').append(b);
    }
    if (!r.asientos.length)
        $('selected').textContent = 'No hay asientos activos.';
}, $('loadSeats')));
async function refresh() {
    const [passengers, rows] = await Promise.all([api('/pasajeros'), api('/boletos'), trips('corrida')]);
    select('pasajero', passengers, 'id_pasajero', person, 'Nuevo pasajero');
    select('boleto', rows, 'id_boleto', b => `#${b.id_boleto} · ${person(b.pasajero)} · ${b.estado}`);
    table('list', ['ID', 'Corrida', 'Pasajero', 'Asiento', 'Tramo', 'Total', 'Estado', 'Acción'], rows.map(b => [b.id_boleto, b.id_corrida, esc(person(b.pasajero)), esc(b.asiento?.numero ?? b.id_asiento), `${b.orden_escala_origen} → ${b.orden_escala_destino}`, esc(money(b.precio_total)), esc(b.estado), action('Detalle', b.id_boleto)]));
}
submit('sell', async () => {
    if (chosen === null)
        throw new Error('Consulta y selecciona un asiento.');
    const data = {
        id_corrida: num('corrida'),
        id_asiento: chosen,
        orden_escala_origen: num('origen'),
        orden_escala_destino: num('destino'),
        metodo_pago: val('pago'),
        ...(val('descuento') ? { id_descuento: num('descuento') } : {}), ...(val('referencia') ? { referencia: val('referencia') } : {}), ...(val('pasajero') ? { id_pasajero: num('pasajero') } : { pasajero: {
                nombre: val('nombre'), apellidos: val('apellidos'), fecha_nacimiento: val('nacimiento')
            } })
    };
    const r = await api('/boletos', 'POST', data);
    notice(r.mensaje + ' Total: ' + money(r.boleto.precio_total));
    detail('result', r.boleto);
    clearSeats();
    await refresh();
});
submit('change', async () => {
    const data = { motivo: val('motivo') };
    for (const [id, key] of [['newSeat', 'id_asiento'], ['newOrigin', 'orden_escala_origen'], ['newDestination', 'orden_escala_destino']])
        if (val(id))
            data[key] = num(id);
    const r = await api('/boletos/' + num('boleto') + '/cambiar-asiento', 'PATCH', data);
    notice(r.mensaje);
    detail('result', await api('/boletos/' + num('boleto')));
    clearSeats();
    await refresh();
});
bindTable('list', async (id) => {
    $('boleto').value = id;
    detail('result', await api('/boletos/' + id));
});
run(refresh);
