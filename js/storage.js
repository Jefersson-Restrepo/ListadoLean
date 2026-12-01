const API_URL = '/api/registros';

async function requestApi(url, options, fallbackError) {
  const res = await fetch(url, options);
  const body = await res.text();
  let data = null;

  if (body.trim()) {
    try {
      data = JSON.parse(body);
    } catch {
      if (!res.ok) {
        throw new Error(`${fallbackError} (HTTP ${res.status}): ${body.trim().slice(0, 300)}`);
      }
      throw new Error(`El servidor devolvió una respuesta no válida (HTTP ${res.status}; se esperaba JSON).`);
    }
  }

  if (!res.ok) {
    const message = data && typeof data === 'object' && data.error;
    throw new Error(message || `${fallbackError} (HTTP ${res.status})`);
  }

  return data;
}

async function requestRegistros(url, fallbackError) {
  const data = await requestApi(url, undefined, fallbackError);
  if (data === null) return [];
  if (!Array.isArray(data)) {
    throw new Error('El servidor devolvió un formato inválido para los registros.');
  }
  return data;
}

export async function loadSedeData(sedeNombre) {
  return requestRegistros(
    `${API_URL}?sede=${encodeURIComponent(sedeNombre)}`,
    'Error cargando datos de la sede'
  );
}

export async function loadAllSedesData() {
  return requestRegistros(API_URL, 'Error cargando consolidado');
}

export async function insertRegistro(registro) {
  return requestApi(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registro)
  }, 'Error guardando en Excel');
}

export async function updateEstadoRegistro(id, sede, nuevoEstado) {
  return requestApi(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sede, estado: nuevoEstado })
  }, 'Error actualizando estado en Excel');
}

export async function deleteRegistro(id, sede) {
  return requestApi(`${API_URL}/${encodeURIComponent(id)}?sede=${encodeURIComponent(sede)}`, {
    method: 'DELETE'
  }, 'Error eliminando registro en Excel');
}
