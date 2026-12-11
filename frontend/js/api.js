// Todas las solicitudes pasan por esta funcion. No se simulan respuestas.
const API_URL = 'http://localhost:3000/api';
async function api(path, method = 'GET', body) {
    let response;
    try {
        response = await fetch(API_URL + path, {
            method, headers: body === undefined ? {} : { 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) })
        });
    }
    catch {
        throw new Error('No se pudo conectar con la API. Comprueba que el backend este iniciado en el puerto 3000.');
    }
    const data = await response.json().catch(() => null);
    if (!response.ok)
        throw new Error(data?.mensaje || `Error HTTP ${response.status}`);
    return data;
}
