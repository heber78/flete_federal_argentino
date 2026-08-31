import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoCompleto } from '../componentes/Marca.jsx';
import { Alerta, Campo } from '../componentes/Ui.jsx';
import { useAuth } from '../contexto/AuthContexto.jsx';

export default function Ingresar() {
  const { ingresar } = useAuth();
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await ingresar(email.trim(), password);
      navegar('/');
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-arena px-4 py-10">
      <LogoCompleto className="mb-2 w-full max-w-md" />
      <form onSubmit={enviar} className="card w-full max-w-md space-y-4 p-6">
        <div>
          <h1 className="text-xl font-bold text-federal-800">Ingresá a tu cuenta</h1>
          <p className="text-sm text-federal-400">Portal de conductores y transportistas</p>
        </div>

        <Alerta>{error}</Alerta>

        <Campo etiqueta="Email">
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="conductor@fletefederal.com.ar"
            autoComplete="email"
            required
          />
        </Campo>

        <Campo etiqueta="Contraseña">
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </Campo>

        <button type="submit" className="btn-primary w-full" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>

        <div className="flex items-center justify-between text-sm">
          <Link to="/recuperar" className="font-semibold text-federal-600 hover:underline">
            Olvidé mi contraseña
          </Link>
          <Link to="/registro" className="font-semibold text-federal-600 hover:underline">
            Crear cuenta
          </Link>
        </div>

        <div className="rounded-xl bg-federal-50 px-3.5 py-3 text-xs text-federal-600">
          <p className="font-semibold">Cuenta de prueba</p>
          <p>conductor@fletefederal.com.ar · flete1234</p>
        </div>
      </form>
      <p className="mt-6 text-xs text-federal-400">Logística Integral Nacional · Argentina</p>
    </div>
  );
}
