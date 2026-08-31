import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Truck } from 'lucide-react';
import { api } from '../lib/api.js';
import { Alerta, Campo, Cargando, Modal, Vacio } from '../componentes/Ui.jsx';
import { fecha, kilos, paraInput } from '../lib/formato.js';

const INICIAL = {
  patente: '',
  marca: '',
  modelo: '',
  anio: new Date().getFullYear(),
  tipo: '',
  carroceria: '',
  capacidadKg: '',
  capacidadM3: '',
  polizaNumero: '',
  polizaCompania: '',
  polizaVence: '',
  rtoVence: '',
  senasa: false,
};

export default function Vehiculos() {
  const [vehiculos, setVehiculos] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [carrocerias, setCarrocerias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(INICIAL);
  const [error, setError] = useState('');

  const traer = () =>
    api('/vehiculos').then((datos) => {
      setVehiculos(datos.vehiculos);
      setTipos(datos.tipos);
      setCarrocerias(datos.carrocerias);
      if (!form.tipo) setForm((prev) => ({ ...prev, tipo: datos.tipos[0] }));
    });

  useEffect(() => {
    traer().finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrirNuevo = () => {
    setEditando(null);
    setForm({ ...INICIAL, tipo: tipos[0] || '' });
    setError('');
    setModal(true);
  };

  const abrirEdicion = (vehiculo) => {
    setEditando(vehiculo);
    setForm({
      ...vehiculo,
      carroceria: vehiculo.carroceria || '',
      capacidadM3: vehiculo.capacidadM3 ?? '',
      polizaNumero: vehiculo.polizaNumero || '',
      polizaCompania: vehiculo.polizaCompania || '',
      polizaVence: paraInput(vehiculo.polizaVence),
      rtoVence: paraInput(vehiculo.rtoVence),
    });
    setError('');
    setModal(true);
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    setError('');
    const cuerpo = {
      ...form,
      carroceria: form.carroceria || null,
      capacidadM3: form.capacidadM3 === '' ? null : Number(form.capacidadM3),
      polizaVence: form.polizaVence || null,
      rtoVence: form.rtoVence || null,
      senasa: Boolean(form.senasa),
    };
    delete cuerpo.id;
    delete cuerpo.conductorId;
    delete cuerpo.creadoEn;
    delete cuerpo.activo;
    delete cuerpo.fotoUrl;
    try {
      if (editando) await api(`/vehiculos/${editando.id}`, { metodo: 'PUT', cuerpo });
      else await api('/vehiculos', { metodo: 'POST', cuerpo });
      await traer();
      setModal(false);
    } catch (e) {
      setError(e.message);
    }
  };

  const eliminar = async (vehiculo) => {
    if (!window.confirm(`¿Eliminar el vehículo ${vehiculo.patente}?`)) return;
    await api(`/vehiculos/${vehiculo.id}`, { metodo: 'DELETE' });
    traer();
  };

  const cambiar = (campo) => (evento) =>
    setForm((prev) => ({
      ...prev,
      [campo]: evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value,
    }));

  if (cargando) return <Cargando />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-federal-800">Mis vehículos</h1>
        <button type="button" className="btn-primary" onClick={abrirNuevo}>
          <Plus size={16} /> Agregar
        </button>
      </div>

      {vehiculos.length === 0 ? (
        <Vacio icono={Truck} titulo="Todavía no cargaste vehículos" detalle="Necesitás al menos uno para aceptar viajes." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {vehiculos.map((v) => (
            <div key={v.id} className="card p-4">
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <p className="text-lg font-extrabold tracking-wide text-federal-800">{v.patente}</p>
                  <p className="text-sm text-federal-600">
                    {v.marca} {v.modelo} · {v.anio}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => abrirEdicion(v)} className="rounded-lg p-2 text-federal-500 hover:bg-federal-50">
                    <Pencil size={16} />
                  </button>
                  <button type="button" onClick={() => eliminar(v)} className="rounded-lg p-2 text-red-500 hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-federal-500">
                <span>{v.tipo}</span>
                <span>{v.carroceria || 'Sin carrocería'}</span>
                <span>{kilos(v.capacidadKg)}</span>
                <span>{v.capacidadM3 ? `${v.capacidadM3} m³` : '—'}</span>
                <span>Póliza vence {fecha(v.polizaVence)}</span>
                <span>RTO vence {fecha(v.rtoVence)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal abierto={modal} titulo={editando ? 'Editar vehículo' : 'Nuevo vehículo'} onCerrar={() => setModal(false)}>
        <form onSubmit={guardar} className="space-y-3">
          <Alerta>{error}</Alerta>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo etiqueta="Patente">
              <input className="input uppercase" value={form.patente} onChange={cambiar('patente')} placeholder="AF428MK" required />
            </Campo>
            <Campo etiqueta="Año">
              <input type="number" className="input" value={form.anio} onChange={cambiar('anio')} required />
            </Campo>
            <Campo etiqueta="Marca">
              <input className="input" value={form.marca} onChange={cambiar('marca')} required />
            </Campo>
            <Campo etiqueta="Modelo">
              <input className="input" value={form.modelo} onChange={cambiar('modelo')} required />
            </Campo>
            <Campo etiqueta="Tipo">
              <select className="input" value={form.tipo} onChange={cambiar('tipo')}>
                {tipos.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Carrocería">
              <select className="input" value={form.carroceria} onChange={cambiar('carroceria')}>
                <option value="">Sin especificar</option>
                {carrocerias.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Capacidad (kg)">
              <input type="number" className="input" value={form.capacidadKg} onChange={cambiar('capacidadKg')} required />
            </Campo>
            <Campo etiqueta="Volumen (m³)">
              <input type="number" step="0.1" className="input" value={form.capacidadM3} onChange={cambiar('capacidadM3')} />
            </Campo>
            <Campo etiqueta="Compañía de seguro">
              <input className="input" value={form.polizaCompania} onChange={cambiar('polizaCompania')} />
            </Campo>
            <Campo etiqueta="N° de póliza">
              <input className="input" value={form.polizaNumero} onChange={cambiar('polizaNumero')} />
            </Campo>
            <Campo etiqueta="Vencimiento de póliza">
              <input type="date" className="input" value={form.polizaVence} onChange={cambiar('polizaVence')} />
            </Campo>
            <Campo etiqueta="Vencimiento de RTO">
              <input type="date" className="input" value={form.rtoVence} onChange={cambiar('rtoVence')} />
            </Campo>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-federal-700">
            <input type="checkbox" checked={Boolean(form.senasa)} onChange={cambiar('senasa')} />
            Habilitado SENASA (transporte de alimentos)
          </label>
          <button type="submit" className="btn-primary w-full">
            Guardar vehículo
          </button>
        </form>
      </Modal>
    </div>
  );
}
