// Consulta y asignación de conductores.

async function refresh() {
    const [people, rows] = await Promise.all([api('/conductores'), api('/asignaciones-conductor'), trips('corrida')]);
    select('conductor', people, 'id_conductor', p => `${person(p)} · ${p.fecha_vencimiento_licencia}`);
    table('people', ['ID', 'Nombre', 'Licencia', 'Tipo', 'Vencimiento', 'Activo'], people.map(p => [p.id_conductor, esc(person(p)), esc(p.numero_licencia), esc(p.tipo_licencia), esc(p.fecha_vencimiento_licencia), p.activo ? 'Sí' : 'No']));
    table('list', ['Corrida', 'Conductor', 'Rol', 'Estado'], rows.map(r => [r.id_corrida, esc(person(r.conductor)), esc(r.rol), esc(r.estado_asignacion)]));
}
submit('assign', async () => {
    const r = await api('/corridas/' + num('corrida') + '/asignar-conductor', 'POST', { id_conductor: num('conductor'), rol: val('rol') });
    notice(r.mensaje);
    await refresh();
});
run(refresh);
