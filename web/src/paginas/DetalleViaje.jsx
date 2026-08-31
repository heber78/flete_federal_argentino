import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Snowflake,
  Truck,
} from 'lucide-react';
import { api } from '../lib/api.js';
import MapaViaje from '../componentes/MapaViaje.jsx';
import PadFirma from '../componentes/PadFirma.jsx';
import { Alerta, Campo, Cargando, EstadoChip, Modal } from '../componentes/Ui.jsx';
import { ESTADOS, fechaHora, kilos, numero, pesos } from '../lib/formato.js';

const ACCION_SIGUIENTE = {
  aceptado: { texto: 'Iniciar viaje al retiro', proximo: 'en_curso' },
  en_curso: { texto: 'Confirmar carga retirada', proximo: 'en_transito' },
};

function Dato({ etiqueta, valor }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-federal-400">{etiqueta}</p>
      <p className="text-sm font-semibold text-federal-800">{valor}</p>
    </div>
  );
}

export default function DetalleViaje() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [viaje, setViaje] = useState(null);
  const [vehiculos, setVehiculos] = useState([]);
  const [vehiculoId, setVehiculoId] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [modalEntrega, setModalEntrega] = useState(false);
  const [modalRechazo, setModalRechazo] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [entrega, setEntrega] = useState({ receptorNombre: '', receptorDni: '', firmaBase64: null });

  const traer = useCallback(
    () =>
      api(`/viajes/${id}`)
        .then((datos) => setViaje(datos.viaje))
        .catch((e) => setError(e.message)),
    [id],
  );

  useEffect(() => {
    traer();
    api('/vehiculos').then((datos) => {
      setVehiculos(datos.vehiculos);
      if (datos.vehiculos[0]) setVehiculoId(datos.vehiculos[0].id);
    });
  }, [traer]);

  if (!viaje) return error ? <Alerta>{error}</Alerta> : <Cargando texto="Cargando viaje…" />;

  const accion = async (ruta, cuerpo) => {
    setError('');
    setOcupado(true);
    try {
      await api(`/viajes/${id}/${ruta}`, { metodo: 'POST', cuerpo });
      await traer();
      setModalEntrega(false);
      setModalRechazo(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  const siguiente = ACCION_SIGUIENTE[viaje.estado];
  const whatsapp = viaje.clienteTelefono
    ? `https://api.whatsapp.com/send/?phone=${viaje.clienteTelefono.replace(/[^\d]/g, '')}&text=${encodeURIComponent(
        `Hola, soy el conductor del viaje ${viaje.codigo} de Flete Federal Argentino.`,
      )}`
    : null;
  const comoLlegar = `https://www.google.com/maps/dir/?api=1&destination=${
    viaje.estado === 'en_transito' ? `${viaje.destinoLat},${viaje.destinoLng}` : `${viaje.origenLat},${viaje.origenLng}`
  }`;

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => navegar(-1)} className="flex items-center gap-1.5 text-sm font-semibold text-federal-600">
        <ArrowLeft size={16} /> Volver
      </button>

      <Alerta>{error}</Alerta>

      <div className="card p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-federal-400">{viaje.codigo}</p>
            <h1 className="text-xl font-extrabold text-federal-800">
              {viaje.origenLocalidad} → {viaje.destinoLocalidad}
            </h1>
            <p className="text-sm text-federal-500">
              {viaje.origenProvincia} · {viaje.destinoProvincia}
            </p>
          </div>
          <EstadoChip estado={viaje.estado} />
        </div>

        <MapaViaje viaje={viaje} />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-federal-50 p-3.5">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-federal-600">
              <MapPin size={14} /> Retiro
            </p>
            <p className="text-sm font-semibold text-federal-800">{viaje.origenDireccion}</p>
            <p className="text-sm text-federal-500">
              {viaje.origenLocalidad}, {viaje.origenProvincia}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-federal-500">
              <CalendarClock size={13} /> Desde {fechaHora(viaje.retiroDesde)}
            </p>
          </div>
          <div className="rounded-xl bg-sol-500/10 p-3.5">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-sol-600">
              <MapPin size={14} /> Entrega
            </p>
            <p className="text-sm font-semibold text-federal-800">{viaje.destinoDireccion}</p>
            <p className="text-sm text-federal-500">
              {viaje.destinoLocalidad}, {viaje.destinoProvincia}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-federal-500">
              <CalendarClock size={13} /> Hasta {fechaHora(viaje.entregaHasta)}
            </p>
          </div>
        </div>
      </div>

      <div className="card grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
        <Dato etiqueta="Carga" valor={viaje.tipoCarga} />
        <Dato etiqueta="Peso" valor={kilos(viaje.pesoKg)} />
        <Dato etiqueta="Volumen" valor={viaje.volumenM3 ? `${viaje.volumenM3} m³` : '—'} />
        <Dato etiqueta="Distancia" valor={`${numero(viaje.distanciaKm)} km`} />
        <Dato etiqueta="Tarifa" valor={pesos(viaje.tarifa)} />
        <Dato etiqueta="Peajes" valor={pesos(viaje.peaje)} />
        <Dato etiqueta="Cliente" valor={viaje.clienteNombre} />
        <Dato etiqueta="CUIT" valor={viaje.clienteCuit || '—'} />
      </div>

      {viaje.requiereFrio ? (
        <div className="card flex items-center gap-2 border-federal-200 bg-federal-50 p-3.5 text-sm font-semibold text-federal-700">
          <Snowflake size={16} /> Carga refrigerada: mantené la cadena de frío durante todo el trayecto.
        </div>
      ) : null}

      {viaje.observaciones ? (
        <div className="card p-4">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-federal-400">Observaciones</p>
          <p className="text-sm text-federal-700">{viaje.observaciones}</p>
        </div>
      ) : null}

      {viaje.vehiculo ? (
        <div className="card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-federal-50 text-federal-700">
            <Truck size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-federal-800">
              {viaje.vehiculo.marca} {viaje.vehiculo.modelo}
            </p>
            <p className="text-xs text-federal-500">
              Patente {viaje.vehiculo.patente} · {kilos(viaje.vehiculo.capacidadKg)}
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <a href={comoLlegar} target="_blank" rel="noreferrer" className="btn-secondary">
          <Navigation size={16} /> Cómo llegar
        </a>
        {viaje.clienteTelefono ? (
          <a href={`tel:${viaje.clienteTelefono}`} className="btn-secondary">
            <Phone size={16} /> Llamar al cliente
          </a>
        ) : null}
        {whatsapp ? (
          <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-secondary">
            <MessageCircle size={16} /> WhatsApp
          </a>
        ) : null}
      </div>

      {viaje.estado === 'ofrecido' ? (
        <div className="card space-y-3 p-5">
          <h2 className="text-base font-bold text-federal-800">¿Tomás este viaje?</h2>
          <Campo etiqueta="Vehículo asignado">
            <select className="input" value={vehiculoId} onChange={(e) => setVehiculoId(e.target.value)}>
              <option value="">Sin asignar</option>
              {vehiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.patente} · {v.marca} {v.modelo} ({kilos(v.capacidadKg)})
                </option>
              ))}
            </select>
          </Campo>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-primary flex-1"
              disabled={ocupado}
              onClick={() => accion('aceptar', { vehiculoId: vehiculoId || null })}
            >
              Aceptar viaje
            </button>
            <button type="button" className="btn-peligro" disabled={ocupado} onClick={() => setModalRechazo(true)}>
              Rechazar
            </button>
          </div>
        </div>
      ) : null}

      {siguiente ? (
        <button type="button" className="btn-primary w-full" disabled={ocupado} onClick={() => accion('avanzar', {})}>
          {siguiente.texto}
        </button>
      ) : null}

      {viaje.estado === 'en_transito' ? (
        <button type="button" className="btn-sol w-full" onClick={() => setModalEntrega(true)}>
          <CheckCircle2 size={18} /> Registrar entrega
        </button>
      ) : null}

      {viaje.estado === 'entregado' ? (
        <div className="card space-y-2 p-5">
          <h2 className="text-base font-bold text-federal-800">Remito conformado</h2>
          <Dato etiqueta="Recibió" valor={`${viaje.receptorNombre} · DNI ${viaje.receptorDni}`} />
          <Dato etiqueta="Fecha" valor={fechaHora(viaje.entregadoEn)} />
          {viaje.firmaBase64 ? (
            <img src={viaje.firmaBase64} alt="Firma del receptor" className="h-28 rounded-xl border border-federal-100 bg-white" />
          ) : null}
        </div>
      ) : null}

      {viaje.motivoRechazo ? (
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-federal-400">Motivo del rechazo</p>
          <p className="text-sm text-federal-700">{viaje.motivoRechazo}</p>
        </div>
      ) : null}

      <div className="card p-5">
        <h2 className="mb-3 text-base font-bold text-federal-800">Seguimiento</h2>
        {viaje.eventos.length === 0 ? (
          <p className="text-sm text-federal-400">Todavía no hay movimientos registrados.</p>
        ) : (
          <ol className="space-y-3">
            {viaje.eventos.map((evento) => (
              <li key={evento.id} className="flex gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-federal-600" />
                <div>
                  <p className="text-sm font-semibold text-federal-800">
                    {ESTADOS[evento.estado]?.texto || evento.estado}
                  </p>
                  <p className="text-xs text-federal-500">{fechaHora(evento.creadoEn)}</p>
                  {evento.nota ? <p className="text-sm text-federal-600">{evento.nota}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <Modal abierto={modalRechazo} titulo="Rechazar viaje" onCerrar={() => setModalRechazo(false)}>
        <div className="space-y-3">
          <Campo etiqueta="Motivo">
            <textarea
              className="input h-24"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Sin disponibilidad de equipo, tarifa insuficiente, etc."
            />
          </Campo>
          <button type="button" className="btn-peligro w-full" disabled={ocupado} onClick={() => accion('rechazar', { motivo })}>
            Confirmar rechazo
          </button>
        </div>
      </Modal>

      <Modal abierto={modalEntrega} titulo="Registrar entrega" onCerrar={() => setModalEntrega(false)}>
        <div className="space-y-3">
          <Campo etiqueta="Nombre de quien recibe">
            <input
              className="input"
              value={entrega.receptorNombre}
              onChange={(e) => setEntrega({ ...entrega, receptorNombre: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="DNI">
            <input
              className="input"
              value={entrega.receptorDni}
              onChange={(e) => setEntrega({ ...entrega, receptorDni: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Firma del receptor">
            <PadFirma onCambio={(firma) => setEntrega((prev) => ({ ...prev, firmaBase64: firma }))} />
          </Campo>
          <button type="button" className="btn-primary w-full" disabled={ocupado} onClick={() => accion('entregar', entrega)}>
            Confirmar entrega
          </button>
        </div>
      </Modal>
    </div>
  );
}
