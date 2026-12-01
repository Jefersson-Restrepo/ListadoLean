export const STORAGE_PREFIX = 'tarjetas_sede_lean_v2_';

export const SEDES = [
  { nombre: 'Centum', slug: 'centum', archivo: 'centum.html' },
  { nombre: 'Twinsbay', slug: 'twinsbay', archivo: 'twinsbay.html' },
  { nombre: 'Seapor', slug: 'seapor', archivo: 'seapor.html' },
  { nombre: 'Torre del puerto', slug: 'torre-del-puerto', archivo: 'torre-del-puerto.html' },
  { nombre: 'Torre Vitro', slug: 'torre-vitro', archivo: 'torre-vitro.html' },
  { nombre: 'Caracoli', slug: 'caracoli', archivo: 'caracoli.html' },
  { nombre: 'Buena Vista', slug: 'buena-vista', archivo: 'buena-vista.html' },
  { nombre: 'Buro 25', slug: 'buro-25', archivo: 'buro-25.html' },
  { nombre: 'Buro 51', slug: 'buro-51', archivo: 'buro-51.html' },
  { nombre: 'Buro 4.0', slug: 'buro-4-0', archivo: 'buro-4-0.html' },
  { nombre: 'Self', slug: 'self', archivo: 'self.html' },
  { nombre: 'IBP', slug: 'ibp', archivo: 'ibp.html' }
];

export const ESTADOS = ['Pendiente', 'En proceso', 'Entregado'];

export const DEFAULT_POR_SEDE = {
  'Centum': [
    { id: 'TAR-101', nombre: 'Camila Restrepo', biostar: '104523', fecha: '2026-11-25', sede: 'Centum', estado: 'Pendiente', observaciones: 'Tarjeta nueva para ingreso a recepción' }
  ],
  'Twinsbay': [
    { id: 'TAR-201', nombre: 'Andrés Mejía', biostar: '104890', fecha: '2026-11-25', sede: 'Twinsbay', estado: 'En proceso', observaciones: 'Reposición por pérdida de tarjeta anterior' }
  ],
  'Torre del puerto': [
    { id: 'TAR-401', nombre: 'Valentina Ríos', biostar: '103211', fecha: '2026-11-24', sede: 'Torre del puerto', estado: 'Entregado', observaciones: 'Activación de acceso piso 4 completada' }
  ]
};
