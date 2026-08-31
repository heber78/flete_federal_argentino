export function pesos(monto) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(monto || 0);
}

export function kilos(kg) {
  return `${new Intl.NumberFormat('es-AR').format(kg || 0)} kg`;
}

export function numero(valor) {
  return new Intl.NumberFormat('es-AR').format(valor || 0);
}

export function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function fechaHora(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function fechaLarga(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function paraInput(valor) {
  if (!valor) return '';
  return new Date(valor).toISOString().slice(0, 10);
}

export const ESTADOS = {
  ofrecido: { texto: 'Ofrecido', clase: 'bg-sol-500/20 text-sol-600' },
  aceptado: { texto: 'Aceptado', clase: 'bg-federal-100 text-federal-700' },
  en_curso: { texto: 'En camino al retiro', clase: 'bg-federal-200 text-federal-800' },
  en_transito: { texto: 'En tránsito', clase: 'bg-emerald-100 text-emerald-700' },
  entregado: { texto: 'Entregado', clase: 'bg-emerald-600/15 text-emerald-700' },
  rechazado: { texto: 'Rechazado', clase: 'bg-red-100 text-red-600' },
  cancelado: { texto: 'Cancelado', clase: 'bg-slate-200 text-slate-600' },
};
