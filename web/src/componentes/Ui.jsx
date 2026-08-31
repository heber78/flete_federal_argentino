import { X } from 'lucide-react';
import { ESTADOS } from '../lib/formato.js';

export function EstadoChip({ estado }) {
  const config = ESTADOS[estado] || { texto: estado, clase: 'bg-slate-100 text-slate-600' };
  return <span className={`chip ${config.clase}`}>{config.texto}</span>;
}

export function Campo({ etiqueta, error, children, className = '' }) {
  return (
    <div className={className}>
      <label className="label">{etiqueta}</label>
      {children}
      {error ? <p className="mt-1 text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

export function Alerta({ tipo = 'error', children }) {
  if (!children) return null;
  const clases = {
    error: 'border-red-200 bg-red-50 text-red-700',
    exito: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    info: 'border-federal-200 bg-federal-50 text-federal-700',
  };
  return <div className={`rounded-xl border px-3.5 py-2.5 text-sm ${clases[tipo]}`}>{children}</div>;
}

export function Modal({ abierto, titulo, onCerrar, children, ancho = 'max-w-lg' }) {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-federal-900/50 p-0 sm:items-center sm:p-4">
      <div className={`w-full ${ancho} max-h-[92vh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-2xl`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-federal-800">{titulo}</h2>
          <button type="button" onClick={onCerrar} className="rounded-lg p-1.5 text-federal-500 hover:bg-federal-50">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Vacio({ icono: Icono, titulo, detalle }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      {Icono ? <Icono className="text-federal-300" size={40} /> : null}
      <p className="text-base font-semibold text-federal-700">{titulo}</p>
      {detalle ? <p className="max-w-sm text-sm text-federal-400">{detalle}</p> : null}
    </div>
  );
}

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm font-medium text-federal-500">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-federal-200 border-t-federal-600" />
      {texto}
    </div>
  );
}
