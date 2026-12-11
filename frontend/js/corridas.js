// Programación y cancelación de corridas.

async function refresh() {
    const [routes, rows] = await Promise.all([api('/rutas'), api('/corridas')]);
    select('ruta', routes, 'id_ruta', r => r.nombre);
    table('list', ['ID', 'Ruta', 'Servicio', 'Salida', 'Llegada', 'Estado', 'Acción'], rows.map(c => [c.id_corrida, esc(c.ruta?.nombre), esc(c.tipo_servicio?.nombre), esc(date(c.fecha_hora_salida_prog)), esc(date(c.fecha_hora_llegada_prog)), esc(c.estado), ['CANCELADA', 'FINALIZADA'].includes(c.estado) ? '—' : action('Cancelar', c.id_corrida, 'danger')]));
}
submit('create', async () => {
    const r = await api('/corridas', 'POST', {
        id_ruta: num('ruta'), id_tipo_servicio: num('servicio'), fecha_hora_salida_prog: iso('salida')
    });
    notice(r.mensaje);
    detail('result', r.corrida);
    await refresh();
});
bindTable('list', async (id) => {
    if (!confirm('¿Cancelar la corrida #' + id + '? Se liberarán los recursos relacionados.'))
        return;
    const r = await api('/corridas/' + id + '/cancelar', 'PATCH');
    notice(r.mensaje);
    detail('result', r.cambios_automaticos);
    await refresh();
});
run(refresh);
