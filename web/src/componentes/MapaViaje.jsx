import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';

function icono(color) {
  return L.divIcon({
    className: '',
    html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:${color};border:3px solid white;box-shadow:0 0 0 1px rgba(15,50,83,.35)"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

const ICONO_ORIGEN = icono('#123c66');
const ICONO_DESTINO = icono('#f0b429');
const ICONO_ACTUAL = icono('#059669');

export default function MapaViaje({ viaje, alto = 'h-72' }) {
  const origen = [viaje.origenLat, viaje.origenLng];
  const destino = [viaje.destinoLat, viaje.destinoLng];
  const posiciones = (viaje.posiciones || []).map((p) => [p.lat, p.lng]);
  const actual = posiciones.at(-1);
  const centro = [(origen[0] + destino[0]) / 2, (origen[1] + destino[1]) / 2];

  return (
    <div className={`${alto} overflow-hidden rounded-2xl border border-federal-100`}>
      <MapContainer center={centro} zoom={6} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline positions={[origen, destino]} pathOptions={{ color: '#75aadb', weight: 4, dashArray: '8 8' }} />
        {posiciones.length > 1 ? (
          <Polyline positions={posiciones} pathOptions={{ color: '#123c66', weight: 5 }} />
        ) : null}
        <Marker position={origen} icon={ICONO_ORIGEN}>
          <Popup>
            <strong>Retiro</strong>
            <br />
            {viaje.origenDireccion}, {viaje.origenLocalidad}
          </Popup>
        </Marker>
        <Marker position={destino} icon={ICONO_DESTINO}>
          <Popup>
            <strong>Entrega</strong>
            <br />
            {viaje.destinoDireccion}, {viaje.destinoLocalidad}
          </Popup>
        </Marker>
        {actual ? (
          <Marker position={actual} icon={ICONO_ACTUAL}>
            <Popup>Última posición reportada</Popup>
          </Marker>
        ) : null}
      </MapContainer>
    </div>
  );
}
