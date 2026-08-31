import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package } from 'lucide-react';
import { api } from '../lib/api.js';
import TarjetaViaje from '../componentes/TarjetaViaje.jsx';
import { Cargando, Vacio } from '../componentes/Ui.jsx';

const FILTROS = [
  { clave: 'ofrecidos', texto: 'Disponibles' },
  { clave: 'hoy', texto: 'Hoy' },
  { clave: 'proximos', texto: 'Próximos' },
  { clave: 'historial', texto: 'Historial' },
];

const VACIOS = {
  ofrecidos: 'Por ahora no hay ofertas de carga para tu zona.',
  hoy: 'No tenés viajes programados para hoy.',
  proximos: 'No tenés viajes agendados para los próximos días.',
  historial: 'Todavía no completaste viajes.',
};

export default function Viajes() {
  const [params, setParams] = useSearchParams();
  const filtro = params.get('filtro') || 'ofrecidos';
  const [viajes, setViajes] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setCargando(true);
    api(`/viajes?filtro=${filtro}`)
      .then((datos) => setViajes(datos.viajes))
      .catch(() => setViajes([]))
      .finally(() => setCargando(false));
  }, [filtro]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-federal-800">Viajes</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTROS.map((f) => (
          <button
            key={f.clave}
            type="button"
            onClick={() => setParams({ filtro: f.clave })}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
              filtro === f.clave ? 'bg-federal-700 text-white' : 'border border-federal-200 bg-white text-federal-600'
            }`}
          >
            {f.texto}
          </button>
        ))}
      </div>

      {cargando ? (
        <Cargando />
      ) : viajes.length === 0 ? (
        <Vacio icono={Package} titulo="Sin viajes" detalle={VACIOS[filtro]} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {viajes.map((viaje) => (
            <TarjetaViaje key={viaje.id} viaje={viaje} />
          ))}
        </div>
      )}
    </div>
  );
}
