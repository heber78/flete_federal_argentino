import { useEffect, useState } from 'react';
import { Bell, Banknote, FileText, Package } from 'lucide-react';
import { api } from '../lib/api.js';
import { Cargando, Vacio } from '../componentes/Ui.jsx';
import { fechaHora } from '../lib/formato.js';

const ICONOS = { viaje: Package, documento: FileText, pago: Banknote, info: Bell };

export default function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState([]);
  const [cargando, setCargando] = useState(true);

  const traer = () => api('/notificaciones').then((datos) => setNotificaciones(datos.notificaciones));

  useEffect(() => {
    traer().finally(() => setCargando(false));
  }, []);

  const marcarTodas = async () => {
    await api('/notificaciones/leidas', { metodo: 'PUT' });
    traer();
  };

  const marcar = async (n) => {
    if (n.leida) return;
    await api(`/notificaciones/${n.id}/leida`, { metodo: 'PUT' });
    traer();
  };

  if (cargando) return <Cargando />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-federal-800">Notificaciones</h1>
        <button type="button" className="btn-secondary" onClick={marcarTodas}>
          Marcar todas como leídas
        </button>
      </div>

      {notificaciones.length === 0 ? (
        <Vacio icono={Bell} titulo="Sin novedades" detalle="Te avisamos cuando haya viajes u alertas." />
      ) : (
        <div className="space-y-2">
          {notificaciones.map((n) => {
            const Icono = ICONOS[n.tipo] || Bell;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => marcar(n)}
                className={`card flex w-full items-start gap-3 p-4 text-left transition hover:border-federal-300 ${
                  n.leida ? 'opacity-70' : ''
                }`}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-federal-50 text-federal-700">
                  <Icono size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-federal-800">{n.titulo}</span>
                    {!n.leida ? <span className="h-2 w-2 rounded-full bg-sol-500" /> : null}
                  </span>
                  <span className="block text-sm text-federal-600">{n.cuerpo}</span>
                  <span className="block text-xs text-federal-400">{fechaHora(n.creadoEn)}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
