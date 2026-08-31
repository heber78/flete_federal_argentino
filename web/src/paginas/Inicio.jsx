import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Banknote, Package, Route, Truck } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../contexto/AuthContexto.jsx';
import { Cargando, Vacio } from '../componentes/Ui.jsx';
import TarjetaViaje from '../componentes/TarjetaViaje.jsx';
import { fecha, numero, pesos } from '../lib/formato.js';

function Metrica({ icono: Icono, titulo, valor, detalle }) {
  return (
    <div className="card p-4">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-federal-50 text-federal-700">
        <Icono size={18} />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-federal-400">{titulo}</p>
      <p className="text-xl font-extrabold text-federal-800">{valor}</p>
      {detalle ? <p className="text-xs text-federal-400">{detalle}</p> : null}
    </div>
  );
}

export default function Inicio() {
  const { usuario } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [viajesHoy, setViajesHoy] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([api('/viajes/resumen'), api('/viajes?filtro=hoy')])
      .then(([r, v]) => {
        setResumen(r);
        setViajesHoy(v.viajes);
      })
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <Cargando />;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-federal-800 to-federal-600 p-5 text-white">
        <p className="text-sm text-federal-100">Hola, {usuario?.nombre}</p>
        <h1 className="text-2xl font-extrabold">Tu jornada de hoy</h1>
        <p className="mt-1 text-sm text-federal-100">
          {resumen.viajesHoy > 0
            ? `Tenés ${resumen.viajesHoy} viaje(s) activos y ${resumen.ofrecidos} oferta(s) esperando respuesta.`
            : `No tenés viajes para hoy. Hay ${resumen.ofrecidos} oferta(s) disponibles.`}
        </p>
        <Link to="/viajes?filtro=ofrecidos" className="btn-sol mt-4">
          Ver viajes disponibles
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metrica icono={Package} titulo="Viajes del mes" valor={numero(resumen.entregadosMes)} detalle="Entregados" />
        <Metrica icono={Banknote} titulo="Facturado" valor={pesos(resumen.facturadoMes)} detalle="Mes en curso" />
        <Metrica icono={Route} titulo="Kilómetros" valor={`${numero(resumen.kilometrosMes)} km`} detalle="Mes en curso" />
        <Metrica icono={Truck} titulo="Ofertas" valor={numero(resumen.ofrecidos)} detalle="Sin responder" />
      </div>

      {resumen.documentosPorVencer.length > 0 ? (
        <div className="card border-sol-500/40 bg-sol-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 font-semibold text-federal-800">
            <AlertTriangle size={18} className="text-sol-600" />
            Documentación por vencer
          </div>
          <ul className="space-y-1 text-sm text-federal-600">
            {resumen.documentosPorVencer.map((d) => (
              <li key={d.tipo}>
                {d.tipo} · vence {fecha(d.venceEn)}
              </li>
            ))}
          </ul>
          <Link to="/documentos" className="btn-secondary mt-3">
            Revisar documentos
          </Link>
        </div>
      ) : null}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-federal-800">Viajes de hoy</h2>
          <Link to="/viajes" className="text-sm font-semibold text-federal-600 hover:underline">
            Ver todos
          </Link>
        </div>
        {viajesHoy.length === 0 ? (
          <Vacio icono={Package} titulo="Sin viajes para hoy" detalle="Aceptá una oferta para empezar la jornada." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {viajesHoy.map((viaje) => (
              <TarjetaViaje key={viaje.id} viaje={viaje} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
