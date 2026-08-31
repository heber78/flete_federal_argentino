import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, MapPin, Snowflake, Weight } from 'lucide-react';
import { EstadoChip } from './Ui.jsx';
import { fechaHora, kilos, numero, pesos } from '../lib/formato.js';

export default function TarjetaViaje({ viaje }) {
  return (
    <Link to={`/viajes/${viaje.id}`} className="card block p-4 transition hover:border-federal-300 hover:shadow-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-federal-400">{viaje.codigo}</p>
          <p className="text-sm font-semibold text-federal-800">{viaje.clienteNombre}</p>
        </div>
        <EstadoChip estado={viaje.estado} />
      </div>

      <div className="mb-3 flex items-center gap-2 text-sm">
        <MapPin size={16} className="shrink-0 text-federal-600" />
        <span className="font-semibold text-federal-800">{viaje.origenLocalidad}</span>
        <ArrowRight size={14} className="shrink-0 text-federal-300" />
        <span className="font-semibold text-federal-800">{viaje.destinoLocalidad}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-federal-500 sm:grid-cols-4">
        <span className="flex items-center gap-1.5">
          <CalendarClock size={14} /> {fechaHora(viaje.retiroDesde)}
        </span>
        <span className="flex items-center gap-1.5">
          <Weight size={14} /> {kilos(viaje.pesoKg)}
        </span>
        <span>{numero(viaje.distanciaKm)} km</span>
        {viaje.requiereFrio ? (
          <span className="flex items-center gap-1.5 text-federal-600">
            <Snowflake size={14} /> Frío
          </span>
        ) : (
          <span>{viaje.tipoCarga}</span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-federal-50 pt-3">
        <span className="text-xs text-federal-400">Peajes {pesos(viaje.peaje)}</span>
        <span className="text-base font-extrabold text-federal-800">{pesos(viaje.tarifa)}</span>
      </div>
    </Link>
  );
}
