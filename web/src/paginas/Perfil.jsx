import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../contexto/AuthContexto.jsx';
import { Alerta, Campo, Cargando } from '../componentes/Ui.jsx';

export default function Perfil() {
  const { usuario, setUsuario } = useAuth();
  const [stats, setStats] = useState(null);
  const [provincias, setProvincias] = useState([]);
  const [form, setForm] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [passwords, setPasswords] = useState({ actual: '', nueva: '' });
  const [mensajePass, setMensajePass] = useState('');
  const [errorPass, setErrorPass] = useState('');

  useEffect(() => {
    Promise.all([api('/perfil'), api('/catalogos', { sinAuth: true })]).then(([p, c]) => {
      setStats(p.stats);
      setProvincias(c.provincias);
      setForm({
        nombre: p.usuario.nombre,
        apellido: p.usuario.apellido,
        telefono: p.usuario.telefono,
        cuit: p.usuario.cuit || '',
        provincia: p.usuario.provincia,
        localidad: p.usuario.localidad,
        direccion: p.usuario.direccion || '',
        disponible: p.usuario.disponible,
      });
    });
  }, []);

  if (!form) return <Cargando />;

  const cambiar = (campo) => (evento) =>
    setForm((prev) => ({
      ...prev,
      [campo]: evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value,
    }));

  const guardar = async (evento) => {
    evento.preventDefault();
    setError('');
    setMensaje('');
    try {
      const datos = await api('/perfil', { metodo: 'PUT', cuerpo: { ...form, cuit: form.cuit || null } });
      setUsuario(datos.usuario);
      setMensaje('Datos actualizados');
    } catch (e) {
      setError(e.message);
    }
  };

  const cambiarPassword = async (evento) => {
    evento.preventDefault();
    setErrorPass('');
    setMensajePass('');
    try {
      await api('/perfil/password', { metodo: 'PUT', cuerpo: passwords });
      setPasswords({ actual: '', nueva: '' });
      setMensajePass('Contraseña actualizada');
    } catch (e) {
      setErrorPass(e.message);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-federal-800">Mi perfil</h1>

      <div className="card flex items-center gap-4 p-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-federal-700 text-2xl font-extrabold text-white">
          {usuario.nombre[0]}
          {usuario.apellido[0]}
        </div>
        <div>
          <p className="text-lg font-bold text-federal-800">
            {usuario.nombre} {usuario.apellido}
          </p>
          <p className="text-sm text-federal-500">{usuario.email}</p>
          <p className="text-xs text-federal-400">DNI {usuario.dni}</p>
        </div>
      </div>

      {stats ? (
        <div className="grid grid-cols-3 gap-3">
          {[
            ['Viajes entregados', stats.entregados],
            ['Vehículos', stats.vehiculos],
            ['Documentos', stats.documentos],
          ].map(([titulo, valor]) => (
            <div key={titulo} className="card p-4 text-center">
              <p className="text-2xl font-extrabold text-federal-800">{valor}</p>
              <p className="text-xs text-federal-400">{titulo}</p>
            </div>
          ))}
        </div>
      ) : null}

      <form onSubmit={guardar} className="card space-y-3 p-5">
        <h2 className="text-base font-bold text-federal-800">Datos personales</h2>
        <Alerta>{error}</Alerta>
        <Alerta tipo="exito">{mensaje}</Alerta>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo etiqueta="Nombre">
            <input className="input" value={form.nombre} onChange={cambiar('nombre')} />
          </Campo>
          <Campo etiqueta="Apellido">
            <input className="input" value={form.apellido} onChange={cambiar('apellido')} />
          </Campo>
          <Campo etiqueta="Teléfono">
            <input className="input" value={form.telefono} onChange={cambiar('telefono')} />
          </Campo>
          <Campo etiqueta="CUIT / CUIL">
            <input className="input" value={form.cuit} onChange={cambiar('cuit')} placeholder="20-32456789-9" />
          </Campo>
          <Campo etiqueta="Provincia">
            <select className="input" value={form.provincia} onChange={cambiar('provincia')}>
              {provincias.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Localidad">
            <input className="input" value={form.localidad} onChange={cambiar('localidad')} />
          </Campo>
          <Campo etiqueta="Domicilio" className="sm:col-span-2">
            <input className="input" value={form.direccion} onChange={cambiar('direccion')} />
          </Campo>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-federal-700">
          <input type="checkbox" checked={form.disponible} onChange={cambiar('disponible')} />
          Disponible para recibir viajes
        </label>
        <button type="submit" className="btn-primary">
          Guardar cambios
        </button>
      </form>

      <form onSubmit={cambiarPassword} className="card space-y-3 p-5">
        <h2 className="text-base font-bold text-federal-800">Cambiar contraseña</h2>
        <Alerta>{errorPass}</Alerta>
        <Alerta tipo="exito">{mensajePass}</Alerta>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo etiqueta="Contraseña actual">
            <input
              type="password"
              className="input"
              value={passwords.actual}
              onChange={(e) => setPasswords({ ...passwords, actual: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Nueva contraseña">
            <input
              type="password"
              className="input"
              value={passwords.nueva}
              onChange={(e) => setPasswords({ ...passwords, nueva: e.target.value })}
            />
          </Campo>
        </div>
        <button type="submit" className="btn-secondary">
          Actualizar contraseña
        </button>
      </form>
    </div>
  );
}
