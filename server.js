require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const {
  PORT = 3000,
  TENANT_ID,
  CLIENT_ID,
  CLIENT_SECRET,
  ONEDRIVE_USER,
  DRIVE_ID,
  ITEM_ID
} = process.env;

// Mapeo exacto: Nombre de la sede -> Nombre de la Tabla en tu libro de Excel
const SEDE_TABLES = {
  'Centum': 'Tabla_Centum',
  'Twinsbay': 'Tabla_Twinsbay',
  'Seapor': 'Tabla_Seapor',
  'Torre del puerto': 'Tabla_TorreDelPuerto',
  'Torre Vitro': 'Tabla_TorreVitro',
  'Caracoli': 'Tabla_Caracoli',
  'Buena Vista': 'Tabla_BuenaVista',
  'Buro 25': 'Tabla_Buro25',
  'Buro 51': 'Tabla_Buro51',
  'Buro 4.0': 'Tabla_Buro40',
  'Self': 'Tabla_Self',
  'IBP': 'Tabla_IBP'
};

let tokenCache = { token: null, expiresAt: 0 };

async function getAccessToken() {
  if (tokenCache.token && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }
  const url = `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`;
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    scope: 'https://graph.microsoft.com/.default',
    grant_type: 'client_credentials'
  });

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || 'No se pudo obtener el token de Microsoft Graph');
  }
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000
  };
  return tokenCache.token;
}

function getWorkbookBaseUrl() {
  if (DRIVE_ID) {
    return `https://graph.microsoft.com/v1.0/drives/${encodeURIComponent(DRIVE_ID)}/items/${encodeURIComponent(ITEM_ID)}/workbook`;
  }
  return `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(ONEDRIVE_USER)}/drive/items/${encodeURIComponent(ITEM_ID)}/workbook`;
}

async function graphRequest(endpoint, options = {}) {
  const token = await getAccessToken();
  const res = await fetch(`${getWorkbookBaseUrl()}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || `Error Graph API (${res.status})`);
  }
  return data;
}

function mapRowToRegistro(row, fallbackSede) {
  const vals = row.values?.[0] || [];
  return {
    rowIndex: row.index,
    id: String(vals[0] || ''),
    nombre: String(vals[1] || ''),
    biostar: String(vals[2] || ''),
    fecha: String(vals[3] || ''),
    sede: String(vals[4] || fallbackSede),
    estado: String(vals[5] || 'Pendiente'),
    observaciones: String(vals[6] || '')
  };
}

async function fetchSedeRows(sedeNombre) {
  const tableName = SEDE_TABLES[sedeNombre];
  if (!tableName) throw new Error(`Sede no configurada: ${sedeNombre}`);
  const data = await graphRequest(`/tables/${encodeURIComponent(tableName)}/rows`);
  return (data.value || [])
    .map(r => mapRowToRegistro(r, sedeNombre))
    .filter(r => r.id !== '');
}

// GET /api/registros (?sede=Centum opcional)
app.get('/api/registros', async (req, res) => {
  try {
    const { sede } = req.query;
    if (sede) {
      const rows = await fetchSedeRows(sede);
      return res.json(rows.reverse());
    }
    const allArrays = await Promise.all(
      Object.keys(SEDE_TABLES).map(s => fetchSedeRows(s).catch(() => []))
    );
    const merged = allArrays.flat().reverse();
    return res.json(merged);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/registros
app.post('/api/registros', async (req, res) => {
  try {
    const { id, nombre, biostar, fecha, sede, estado, observaciones } = req.body;
    const tableName = SEDE_TABLES[sede];
    if (!tableName) return res.status(400).json({ error: `Sede inválida: ${sede}` });

    const payload = {
      values: [[id, nombre, biostar, fecha, sede, estado, observaciones]]
    };
    await graphRequest(`/tables/${encodeURIComponent(tableName)}/rows/add`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return res.status(201).json({ ok: true, id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/registros/:id
app.patch('/api/registros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { sede, estado } = req.body;
    const tableName = SEDE_TABLES[sede];
    if (!tableName) return res.status(400).json({ error: `Sede inválida: ${sede}` });

    const rows = await fetchSedeRows(sede);
    const target = rows.find(r => r.id === id);
    if (!target) return res.status(404).json({ error: 'Registro no encontrado en Excel' });

    const updatedRow = [[
      target.id,
      target.nombre,
      target.biostar,
      target.fecha,
      target.sede,
      estado,
      target.observaciones
    ]];

    await graphRequest(`/tables/${encodeURIComponent(tableName)}/rows/itemAt(index=${target.rowIndex})`, {
      method: 'PATCH',
      body: JSON.stringify({ values: updatedRow })
    });
    return res.json({ ok: true, id, estado });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE /api/registros/:id?sede=Centum
app.delete('/api/registros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { sede } = req.query;
    const tableName = SEDE_TABLES[sede];
    if (!tableName) return res.status(400).json({ error: `Sede inválida: ${sede}` });

    const rows = await fetchSedeRows(sede);
    const target = rows.find(r => r.id === id);
    if (!target) return res.status(404).json({ error: 'Registro no encontrado en Excel' });

    await graphRequest(`/tables/${encodeURIComponent(tableName)}/rows/itemAt(index=${target.rowIndex})`, {
      method: 'DELETE'
    });
    return res.json({ ok: true, id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
