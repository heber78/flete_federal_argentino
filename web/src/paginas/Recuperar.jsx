import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MarcaHorizontal } from '../componentes/Marca.jsx';
import { Alerta, Campo } from '../componentes/Ui.jsx';
import { api } from '../lib/api.js';

export default function Recuperar() {
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const enviar = async (evento) => {
    evento.preventDefault();
    setError('');
    setMensaje('');
    try {
      const datos = await api('/auth/recuperar', { metodo: 'POST', cuerpo: { email }, sinAuth: true });
      setMensaje(datos.mensaje);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-arena px-4">
      <div className="mb-5">
        <MarcaHorizontal />
      </div>
      <form onSubmit={enviar} className="card w-full max-w-md space-y-4 p-6">
        <div>
          <h1 className="text-xl font-bold text-federal-800">Recuperar contraseña</h1>
          <p className="text-sm text-federal-400">Te enviamos un enlace para restablecerla</p>
        </div>
        <Alerta>{error}</Alerta>
        <Alerta tipo="exito">{mensaje}</Alerta>
        <Campo etiqueta="Email">
          <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Campo>
        <button type="submit" className="btn-primary w-full">
          Enviar enlace
        </button>
        <p className="text-center text-sm">
          <Link to="/ingresar" className="font-semibold text-federal-600 hover:underline">
            Volver a ingresar
          </Link>
        </p>
      </form>
    </div>
  );
}
