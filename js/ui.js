import { SEDES, ESTADOS } from './config.js';

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

function getStatusClass(estado) {
  if (estado === 'Pendiente') return 'status-pendiente';
  if (estado === 'En proceso') return 'status-proceso';
  return 'status-entregado';
}

export function renderNav(currentSede) {
  const nav = document.getElementById('nav-sedes');
  if (!nav) return;

  const links = [
    `<a href="index.html" class="nav-link ${currentSede === 'CONSOLIDADO' ? 'active' : ''}">Consolidado</a>`,
    ...SEDES.map(s => `<a href="${s.archivo}" class="nav-link ${currentSede === s.nombre ? 'active' : ''}">${escapeHtml(s.nombre)}</a>`)
  ];
  nav.innerHTML = links.join('');
}

export function renderKPIs(registros, currentSede) {
  const base = currentSede === 'CONSOLIDADO'
    ? registros
    : registros.filter(r => r.sede === currentSede);

  document.getElementById('kpi-total').textContent = base.length;
  document.getElementById('kpi-pendiente').textContent = base.filter(r => r.estado === 'Pendiente').length;
  document.getElementById('kpi-proceso').textContent = base.filter(r => r.estado === 'En proceso').length;
  document.getElementById('kpi-entregado').textContent = base.filter(r => r.estado === 'Entregado').length;
}

export function renderTable(state) {
  const tbody = document.getElementById('tabla-body');
  const empty = document.getElementById('empty-state');
  const q = state.filtroTexto.trim().toLowerCase();

  const rows = state.registros.filter(r => {
    if (state.currentSede !== 'CONSOLIDADO' && r.sede !== state.currentSede) return false;
    if (state.currentSede === 'CONSOLIDADO' && state.filtroSede && state.filtroSede !== 'TODAS' && r.sede !== state.filtroSede) return false;
    if (state.filtroEstado !== 'TODOS' && r.estado !== state.filtroEstado) return false;
    if (q) {
      const hay = `${r.id} ${r.nombre} ${r.biostar} ${r.sede} ${r.observaciones}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (rows.length === 0) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td class="mono-id">${escapeHtml(r.id)}</td>
      <td><strong>${escapeHtml(r.nombre)}</strong></td>
      <td class="mono-id">${escapeHtml(r.biostar)}</td>
      <td>${escapeHtml(r.fecha)}</td>
      ${state.currentSede === 'CONSOLIDADO' ? `<td><span class="badge-sede">${escapeHtml(r.sede)}</span></td>` : ''}
      <td>
        <select data-status-id="${escapeHtml(r.id)}" class="status-select ${getStatusClass(r.estado)}">
          ${ESTADOS.map(est => `<option value="${est}" ${r.estado === est ? 'selected' : ''}>${est}</option>`).join('')}
        </select>
      </td>
      <td>${escapeHtml(r.observaciones)}</td>
      <td style="text-align:right;">
        <button type="button" data-delete-id="${escapeHtml(r.id)}" class="btn-icon-delete" title="Eliminar">Eliminar</button>
      </td>
    </tr>
  `).join('');
}
