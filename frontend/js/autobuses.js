// Consulta de asientos por unidad y tramo.

$('corrida').addEventListener('change', () => run(scales));
submit('search', async () => {
    const r = await seats();
    notice('Unidad consultada: #' + r.id_autobus);
    table('list', ['ID de asiento', 'Número', 'Disponibilidad'], r.asientos.map(a => [a.id_asiento, a.numero, a.disponible ? 'Disponible' : 'Ocupado']));
});
run(() => trips('corrida'));
