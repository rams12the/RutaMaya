// Documentación y actualización de equipaje.

async function refresh() {
    const [tickets, rows] = await Promise.all([api('/boletos'), api('/equipajes')]);
    select('boleto', tickets, 'id_boleto', b => `#${b.id_boleto} · ${person(b.pasajero)} · ${b.estado}`);
    select('equipaje', rows, 'id_equipaje', e => `#${e.id_equipaje} · ${e.codigo_talon} · ${e.estado}`);
    table('list', ['ID', 'Boleto', 'Talón', 'Descripción', 'Peso', 'Estado', 'Acción'], rows.map(e => [e.id_equipaje, e.id_boleto, esc(e.codigo_talon), esc(e.descripcion), esc(e.peso), esc(e.estado), action('Detalle', e.id_equipaje)]));
}
submit('register', async () => {
    const r = await api('/boletos/' + num('boleto') + '/equipaje', 'POST', {
        codigo_talon: val('talon'), descripcion: val('descripcion'), peso: num('peso')
    });
    notice(r.mensaje);
    detail('result', r.equipaje);
    await refresh();
});
submit('update', async () => {
    const r = await api('/equipajes/' + num('equipaje') + '/estado', 'PATCH', {
        estado: val('estado'), ...(val('codigo') ? { codigo_talon: val('codigo') } : {}), observacion: val('observacion')
    });
    notice(r.mensaje);
    detail('result', r.equipaje);
    await refresh();
});
bindTable('list', async (id) => {
    $('equipaje').value = id;
    detail('result', await api('/equipajes/' + id));
});
run(refresh);
