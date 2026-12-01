    import { SEDES } from './config.js';
import {
  loadSedeData,
  loadAllSedesData,
  insertRegistro,
  updateEstadoRegistro,
  deleteRegistro
} from './storage.js';
import { renderNav, renderKPIs, renderTable, showToast } from './ui.js';
import { exportExcel } from './export.js';

document.addEventListener('DOMContentLoaded', async () => {
  if (window.location.port === '5500') {
    window.location.href = `http://localhost:3000${window.location.pathname}`;
    return;
  }
  const currentSede = document.body.dataset.sede || 'CONSOLIDADO';
  const isConsolidado = currentSede === 'CONSOLIDADO';

  const state = {
    currentSede,
    registros: [],
    filtroTexto: '',
    filtroSede: 'TODAS',
    filtroEstado: 'TODOS',
    pendingDeleteId: null,
    pendingDeleteSede: null
  };

  const render = () => {
    if (isConsolidado) renderNav(state.currentSede);
    renderKPIs(state.registros, state.currentSede);
    renderTable(state);
  };

  const refreshData = async () => {
    try {
      state.registros = isConsolidado
        ? await loadAllSedesData()
        : await loadSedeData(currentSede);
      render();
    } catch (err) {
      showToast(`Error conectando con Excel: ${err.message}`);
    }
  };

  const fechaInput = document.getElementById('f-fecha');
  if (fechaInput) fechaInput.value = new Date().toISOString().split('T')[0];

  const sedeInput = document.getElementById('f-sede');
  if (sedeInput && !isConsolidado) {
    sedeInput.value = currentSede;
  }

  render();
  await refreshData();

  const form = document.getElementById('registro-form');
  if (form && !isConsolidado) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const nombre = document.getElementById('f-nombre').value.trim();
      const fecha = document.getElementById('f-fecha').value;
      const biostar = document.getElementById('f-biostar').value.trim();
      const estado = document.getElementById('f-estado').value;
      const observaciones = document.getElementById('f-observaciones').value.trim();

      if (!nombre || !biostar) return;

      const sedePrefix = currentSede.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase();
      const id = `${sedePrefix}-${Date.now().toString().slice(-5)}`;

      try {
        btn.disabled = true;
        btn.textContent = 'Guardando en Excel...';
        await insertRegistro({ id, nombre, biostar, fecha, sede: currentSede, estado, observaciones });
        document.getElementById('f-nombre').value = '';
        document.getElementById('f-biostar').value = '';
        document.getElementById('f-observaciones').value = '';
        await refreshData();
        showToast(`Registro ${id} guardado en Excel (${currentSede})`);
      } catch (err) {
        showToast(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Enviar';
      }
    });
  }

  document.getElementById('filtro-texto').addEventListener('input', (e) => {
    state.filtroTexto = e.target.value;
    renderTable(state);
  });

  const filtroSedeEl = document.getElementById('filtro-sede');
  if (filtroSedeEl && isConsolidado) {
    filtroSedeEl.innerHTML = '<option value="TODAS">Todas las sedes</option>' + SEDES.map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('');
    filtroSedeEl.addEventListener('change', (e) => {
      state.filtroSede = e.target.value;
      renderTable(state);
    });
  }

  document.getElementById('filtro-estado').addEventListener('change', (e) => {
    state.filtroEstado = e.target.value;
    renderTable(state);
  });

  document.getElementById('tabla-body').addEventListener('change', async (e) => {
    const sel = e.target.closest('select[data-status-id]');
    if (!sel) return;
    const id = sel.dataset.statusId;
    const target = state.registros.find(r => r.id === id);
    if (!target) return;

    const sedeTarget = isConsolidado ? target.sede : currentSede;
    try {
      await updateEstadoRegistro(id, sedeTarget, sel.value);
      await refreshData();
      showToast(`Estado de ${id} actualizado en Excel`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('tabla-body').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-delete-id]');
    if (!btn) return;
    const id = btn.dataset.deleteId;
    const target = state.registros.find(r => r.id === id);
    if (!target) return;
    state.pendingDeleteId = id;
    state.pendingDeleteSede = isConsolidado ? target.sede : currentSede;
    document.getElementById('texto-eliminar').textContent = `Se eliminará el registro ${id} de Excel (${state.pendingDeleteSede}).`;
    document.getElementById('modal-eliminar').classList.remove('hidden');
  });

  document.getElementById('cancelar-eliminar').addEventListener('click', () => {
    state.pendingDeleteId = null;
    state.pendingDeleteSede = null;
    document.getElementById('modal-eliminar').classList.add('hidden');
  });

  document.getElementById('confirmar-eliminar').addEventListener('click', async () => {
    if (!state.pendingDeleteId || !state.pendingDeleteSede) return;
    try {
      await deleteRegistro(state.pendingDeleteId, state.pendingDeleteSede);
      showToast(`Registro ${state.pendingDeleteId} eliminado de Excel`);
      state.pendingDeleteId = null;
      state.pendingDeleteSede = null;
      document.getElementById('modal-eliminar').classList.add('hidden');
      await refreshData();
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('btn-exportar-excel').addEventListener('click', () => {
    exportExcel(state.registros, currentSede, showToast);
  });
});
