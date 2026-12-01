import { SEDES } from './config.js';

export function exportExcel(registros, currentSede, onNotify) {
  const toSheetRows = (list) => list.map(r => ({
    ID: r.id,
    'Nombre Completo': r.nombre,
    'ID BioStar': r.biostar,
    Fecha: r.fecha,
    Sede: r.sede,
    Estado: r.estado,
    Observaciones: r.observaciones
  }));

  if (typeof window.XLSX !== 'undefined') {
    const wb = window.XLSX.utils.book_new();

    if (currentSede === 'CONSOLIDADO') {
      const wsMaster = window.XLSX.utils.json_to_sheet(toSheetRows(registros));
      window.XLSX.utils.book_append_sheet(wb, wsMaster, 'Consolidado');

      SEDES.forEach(s => {
        const rows = registros.filter(r => r.sede === s.nombre);
        const data = rows.length > 0
          ? toSheetRows(rows)
          : [{ ID: '', 'Nombre Completo': '', 'ID BioStar': '', Fecha: '', Sede: s.nombre, Estado: '', Observaciones: '' }];
        const ws = window.XLSX.utils.json_to_sheet(data);
        const sheetName = s.nombre.replace(/[\\/?*[\]:]/g, '').slice(0, 31);
        window.XLSX.utils.book_append_sheet(wb, ws, sheetName);
      });

      window.XLSX.writeFile(wb, 'Gestion_Tarjetas_Consolidado.xlsx');
      if (onNotify) onNotify('Excel consolidado multi-hoja descargado');
    } else {
      const data = registros.length > 0
        ? toSheetRows(registros)
        : [{ ID: '', 'Nombre Completo': '', 'ID BioStar': '', Fecha: '', Sede: currentSede, Estado: '', Observaciones: '' }];
      const ws = window.XLSX.utils.json_to_sheet(data);
      const sheetName = currentSede.replace(/[\\/?*[\]:]/g, '').slice(0, 31);
      window.XLSX.utils.book_append_sheet(wb, ws, sheetName);
      window.XLSX.writeFile(wb, `Tarjetas_${sheetName}.xlsx`);
      if (onNotify) onNotify(`Excel de ${currentSede} descargado`);
    }
  } else {
    const headers = ['ID', 'Nombre Completo', 'ID BioStar', 'Fecha', 'Sede', 'Estado', 'Observaciones'];
    const csv = [
      headers.join(','),
      ...registros.map(r => [
        r.id,
        `"${String(r.nombre).replace(/"/g, '""')}"`,
        r.biostar,
        r.fecha,
        r.sede,
        r.estado,
        `"${String(r.observaciones).replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentSede === 'CONSOLIDADO' ? 'Consolidado_Tarjetas.csv' : `Tarjetas_${currentSede}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    if (onNotify) onNotify('Archivo CSV descargado');
  }
}
