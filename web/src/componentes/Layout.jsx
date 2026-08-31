import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, FileText, Home, LogOut, Package, Truck, User } from 'lucide-react';
import { useAuth } from '../contexto/AuthContexto.jsx';
import { MarcaHorizontal } from './Marca.jsx';
import { api } from '../lib/api.js';

const NAV = [
  { a: '/', texto: 'Inicio', icono: Home, exacto: true },
  { a: '/viajes', texto: 'Viajes', icono: Package },
  { a: '/vehiculos', texto: 'Vehículos', icono: Truck },
  { a: '/documentos', texto: 'Documentos', icono: FileText },
  { a: '/perfil', texto: 'Perfil', icono: User },
];

export default function Layout() {
  const { usuario, salir } = useAuth();
  const navegar = useNavigate();
  const [sinLeer, setSinLeer] = useState(0);

  useEffect(() => {
    let vivo = true;
    const traer = () =>
      api('/notificaciones')
        .then((datos) => vivo && setSinLeer(datos.sinLeer))
        .catch(() => {});
    traer();
    const id = setInterval(traer, 30000);
    return () => {
      vivo = false;
      clearInterval(id);
    };
  }, []);

  const cerrarSesion = () => {
    salir();
    navegar('/ingresar');
  };

  return (
    <div className="min-h-screen bg-arena">
      <header className="sticky top-0 z-[900] border-b border-federal-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <MarcaHorizontal compacto />
          <div className="flex items-center gap-2">
            <NavLink
              to="/notificaciones"
              className="relative rounded-xl p-2.5 text-federal-600 transition hover:bg-federal-50"
              aria-label="Notificaciones"
            >
              <Bell size={20} />
              {sinLeer > 0 ? (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sol-500 px-1 text-[10px] font-bold text-federal-900">
                  {sinLeer}
                </span>
              ) : null}
            </NavLink>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-federal-800">
                {usuario?.nombre} {usuario?.apellido}
              </p>
              <p className="text-xs text-federal-400">{usuario?.localidad}</p>
            </div>
            <button
              type="button"
              onClick={cerrarSesion}
              className="rounded-xl p-2.5 text-federal-600 transition hover:bg-federal-50"
              aria-label="Cerrar sesión"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-5">
        <nav className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-24 space-y-1">
            {NAV.map(({ a, texto, icono: Icono, exacto }) => (
              <NavLink
                key={a}
                to={a}
                end={exacto}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive ? 'bg-federal-700 text-white' : 'text-federal-600 hover:bg-federal-50'
                  }`
                }
              >
                <Icono size={18} />
                {texto}
              </NavLink>
            ))}
          </div>
        </nav>

        <main className="min-w-0 flex-1 pb-24 lg:pb-6">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-[900] border-t border-federal-100 bg-white lg:hidden">
        <div className="mx-auto flex max-w-lg">
          {NAV.map(({ a, texto, icono: Icono, exacto }) => (
            <NavLink
              key={a}
              to={a}
              end={exacto}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition ${
                  isActive ? 'text-federal-700' : 'text-federal-400'
                }`
              }
            >
              <Icono size={20} />
              {texto}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
