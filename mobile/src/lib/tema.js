export const colores = {
  federal900: '#071a33',
  federal800: '#0b2545',
  federal700: '#13315c',
  federal500: '#3f6392',
  federal300: '#8ea9cc',
  federal100: '#dbe6f4',
  federal50: '#eef4fb',
  celeste: '#74acdf',
  sol: '#f6b40e',
  arena: '#f7f5ef',
  blanco: '#ffffff',
  rojo: '#dc2626',
  verde: '#059669',
};

export const ESTADOS = {
  ofrecido: { texto: 'Ofrecido', fondo: '#fdf0cd', color: '#8a6100' },
  aceptado: { texto: 'Aceptado', fondo: '#dbe6f4', color: '#13315c' },
  en_curso: { texto: 'En curso', fondo: '#dcf1ff', color: '#0b5c8f' },
  en_transito: { texto: 'En tránsito', fondo: '#dcf1ff', color: '#0b5c8f' },
  entregado: { texto: 'Entregado', fondo: '#d7f5e9', color: '#046c4e' },
  rechazado: { texto: 'Rechazado', fondo: '#fde2e2', color: '#b91c1c' },
  cancelado: { texto: 'Cancelado', fondo: '#e7e5e4', color: '#57534e' },
};

export function pesos(monto) {
  if (monto === null || monto === undefined) return '—';
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(monto);
}

export function kilos(kg) {
  if (kg === null || kg === undefined) return '—';
  return `${new Intl.NumberFormat('es-AR').format(kg)} kg`;
}

export function fechaHora(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-AR');
}
