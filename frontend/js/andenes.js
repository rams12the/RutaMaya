// Consulta y reserva de andenes.

async function refresh() {
    const [platforms, rows] = await Promise.all([api('/andenes'), api('/asignaciones-anden'), trips('corrida')]);
    select('anden', platforms, 'id_anden', a => `${a.terminal?.nombre || ''} · Andén ${a.numero} · Cupo ${a.cupo_maximo}`);
    table('platforms', ['ID', 'Terminal', 'Número', 'Tipo', 'Cupo', 'Activo'], platforms.map(a => [a.id_anden, esc(a.terminal?.nombre), a.numero, esc(a.tipo), a.cupo_maximo, a.activo ? 'Sí' : 'No']));
    table('list', ['Corrida', 'Andén', 'Inicio', 'Fin', 'Estado'], rows.map(a => [a.id_corrida, a.id_anden, esc(date(a.hora_inicio_prog)), esc(date(a.hora_fin_prog)), esc(a.estado_ocupacion)]));
}
submit('assign', async () => {
    const r = await api('/corridas/' + num('corrida') + '/asignar-anden', 'POST', {
        id_anden: num('anden'), hora_inicio_prog: iso('inicio'), hora_fin_prog: iso('fin')
    });
    notice(r.mensaje);
    await refresh();
});
run(refresh);
