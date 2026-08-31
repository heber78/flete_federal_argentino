import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MarcaHorizontal } from '../componentes/Marca.jsx';
import { Alerta, Campo } from '../componentes/Ui.jsx';
import { useAuth } from '../contexto/AuthContexto.jsx';
import { api } from '../lib/api.js';

const INICIAL = {
  nombre: '',
  apellido: '',
  email: '',
  telefono: '',
  dni: '',
  cuit: '',
  password: '',
  provincia: 'Buenos Aires',
  localidad: '',
  direccion: '',
};

export default function Registro() {
  const { registrar } = useAuth();
  const navegar = useNavigate();
  const [form, setForm] = useState(INICIAL);
  const [provincias, setProvincias] = useState([]);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api('/catalogos', { sinAuth: true })
      .then((datos) => setProvincias(datos.provincias))
      .catch(() => setProvincias([]));
  }, []);

  const cambiar = (campo) => (evento) => setForm((prev) => ({ ...prev, [campo]: evento.target.value }));

  const enviar = async (evento) => {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await registrar({ ...form, cuit: form.cuit || null, direccion: form.direccion || null });
      navegar('/');
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-arena px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-5 flex justify-center">
          <MarcaHorizontal />
        </div>
        <form onSubmit={enviar} className="card space-y-4 p-6">
          <div>
            <h1 className="text-xl font-bold text-federal-800">Registrate como conductor</h1>
            <p className="text-sm text-federal-400">Cargá tus datos para recibir viajes en todo el país</p>
          </div>

          <Alerta>{error}</Alerta>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre">
              <input className="input" value={form.nombre} onChange={cambiar('nombre')} required />
            </Campo>
            <Campo etiqueta="Apellido">
              <input className="input" value={form.apellido} onChange={cambiar('apellido')} required />
            </Campo>
            <Campo etiqueta="DNI">
              <input className="input" value={form.dni} onChange={cambiar('dni')} placeholder="32456789" required />
            </Campo>
            <Campo etiqueta="CUIT / CUIL (opcional)">
              <input className="input" value={form.cuit} onChange={cambiar('cuit')} placeholder="20-32456789-9" />
            </Campo>
            <Campo etiqueta="Email">
              <input type="email" className="input" value={form.email} onChange={cambiar('email')} required />
            </Campo>
            <Campo etiqueta="Teléfono">
              <input className="input" value={form.telefono} onChange={cambiar('telefono')} placeholder="+54 9 11 5555-1234" required />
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
              <input className="input" value={form.localidad} onChange={cambiar('localidad')} required />
            </Campo>
            <Campo etiqueta="Domicilio (opcional)" className="sm:col-span-2">
              <input className="input" value={form.direccion} onChange={cambiar('direccion')} />
            </Campo>
            <Campo etiqueta="Contraseña" className="sm:col-span-2">
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={cambiar('password')}
                placeholder="Mínimo 6 caracteres"
                required
              />
            </Campo>
          </div>

          <button type="submit" className="btn-primary w-full" disabled={enviando}>
            {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>

          <p className="text-center text-sm text-federal-500">
            ¿Ya tenés cuenta?{' '}
            <Link to="/ingresar" className="font-semibold text-federal-700 hover:underline">
              Ingresá
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
