import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './componentes/Layout.jsx';
import { Cargando } from './componentes/Ui.jsx';
import { useAuth } from './contexto/AuthContexto.jsx';
import DetalleViaje from './paginas/DetalleViaje.jsx';
import Documentos from './paginas/Documentos.jsx';
import Ingresar from './paginas/Ingresar.jsx';
import Inicio from './paginas/Inicio.jsx';
import Notificaciones from './paginas/Notificaciones.jsx';
import Perfil from './paginas/Perfil.jsx';
import Recuperar from './paginas/Recuperar.jsx';
import Registro from './paginas/Registro.jsx';
import Vehiculos from './paginas/Vehiculos.jsx';
import Viajes from './paginas/Viajes.jsx';

export default function App() {
  const { usuario, cargando } = useAuth();

  if (cargando) return <Cargando texto="Cargando Flete Federal Argentino…" />;

  if (!usuario) {
    return (
      <Routes>
        <Route path="/ingresar" element={<Ingresar />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="*" element={<Navigate to="/ingresar" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/viajes" element={<Viajes />} />
        <Route path="/viajes/:id" element={<DetalleViaje />} />
        <Route path="/vehiculos" element={<Vehiculos />} />
        <Route path="/documentos" element={<Documentos />} />
        <Route path="/notificaciones" element={<Notificaciones />} />
        <Route path="/perfil" element={<Perfil />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
