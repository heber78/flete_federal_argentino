import { useCallback, useEffect, useState } from 'react';
import { Linking, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api } from '../lib/api';
import { colores, fechaHora, kilos, pesos } from '../lib/tema';
import { Alerta, Boton, Cargando, EstadoChip, Tarjeta, estilos } from '../componentes/Ui';
import PadFirma from '../componentes/PadFirma';

const SIGUIENTE = {
  aceptado: 'Iniciar viaje',
  en_curso: 'Confirmar carga retirada',
  en_transito: 'Registrar entrega',
};

function Dato({ etiqueta, valor }) {
  return (
    <View style={propios.dato}>
      <Text style={propios.datoEtiqueta}>{etiqueta}</Text>
      <Text style={propios.datoValor}>{valor ?? '—'}</Text>
    </View>
  );
}

export default function DetalleViaje({ route, navigation }) {
  const { id } = route.params;
  const [viaje, setViaje] = useState(null);
  const [vehiculos, setVehiculos] = useState([]);
  const [vehiculoId, setVehiculoId] = useState(null);
  const [error, setError] = useState('');
  const [modalEntrega, setModalEntrega] = useState(false);
  const [modalRechazo, setModalRechazo] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [entrega, setEntrega] = useState({ receptorNombre: '', receptorDni: '', firmaBase64: null });

  const traer = useCallback(() => api(`/viajes/${id}`).then((datos) => setViaje(datos.viaje)), [id]);

  useEffect(() => {
    traer();
    api('/vehiculos').then((datos) => {
      setVehiculos(datos.vehiculos);
      setVehiculoId(datos.vehiculos[0]?.id || null);
    });
  }, [traer]);

  if (!viaje) return <Cargando />;

  const accion = async (ruta, cuerpo) => {
    setError('');
    try {
      await api(`/viajes/${id}/${ruta}`, { metodo: 'POST', cuerpo });
      await traer();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  const aceptar = () => accion('aceptar', { vehiculoId });
  const avanzar = () => accion('avanzar', {});

  const rechazar = async () => {
    const ok = await accion('rechazar', { motivo });
    if (ok) {
      setModalRechazo(false);
      navigation.goBack();
    }
  };

  const entregar = async () => {
    if (!entrega.firmaBase64) return setError('Falta la firma del receptor');
    const ok = await accion('entregar', entrega);
    if (ok) setModalEntrega(false);
  };

  const navegar = (lat, lon) => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`);

  return (
    <ScrollView style={{ backgroundColor: colores.arena }} contentContainerStyle={propios.contenedor}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={estilos.titulo}>{viaje.codigo}</Text>
        <EstadoChip estado={viaje.estado} />
      </View>

      <Alerta>{error}</Alerta>

      <Tarjeta style={{ gap: 10 }}>
        <Text style={propios.seccion}>Retiro</Text>
        <Text style={propios.texto}>
          {viaje.origenDireccion}, {viaje.origenLocalidad}, {viaje.origenProvincia}
        </Text>
        <Text style={propios.datoEtiqueta}>Desde {fechaHora(viaje.retiroDesde)}</Text>
        <TouchableOpacity onPress={() => navegar(viaje.origenLat, viaje.origenLon)}>
          <Text style={propios.enlace}>Cómo llegar</Text>
        </TouchableOpacity>

        <View style={propios.divisor} />

        <Text style={propios.seccion}>Entrega</Text>
        <Text style={propios.texto}>
          {viaje.destinoDireccion}, {viaje.destinoLocalidad}, {viaje.destinoProvincia}
        </Text>
        <Text style={propios.datoEtiqueta}>Hasta {fechaHora(viaje.entregaHasta)}</Text>
        <TouchableOpacity onPress={() => navegar(viaje.destinoLat, viaje.destinoLon)}>
          <Text style={propios.enlace}>Cómo llegar</Text>
        </TouchableOpacity>
      </Tarjeta>

      <Tarjeta style={{ gap: 4 }}>
        <Text style={propios.seccion}>Carga</Text>
        <Dato etiqueta="Tipo" valor={viaje.tipoCarga} />
        <Dato etiqueta="Peso" valor={kilos(viaje.pesoKg)} />
        <Dato etiqueta="Volumen" valor={viaje.volumenM3 ? `${viaje.volumenM3} m³` : '—'} />
        <Dato etiqueta="Distancia" valor={viaje.distanciaKm ? `${viaje.distanciaKm} km` : '—'} />
        <Dato etiqueta="Requiere frío" valor={viaje.requiereFrio ? 'Sí' : 'No'} />
        <Dato etiqueta="Peajes" valor={pesos(viaje.peajes)} />
        <Dato etiqueta="Tarifa" valor={pesos(viaje.tarifa)} />
      </Tarjeta>

      <Tarjeta style={{ gap: 4 }}>
        <Text style={propios.seccion}>Cliente</Text>
        <Dato etiqueta="Razón social" valor={viaje.clienteNombre} />
        <Dato etiqueta="CUIT" valor={viaje.clienteCuit} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
          <TouchableOpacity onPress={() => Linking.openURL(`tel:${viaje.clienteTelefono}`)}>
            <Text style={propios.enlace}>Llamar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL(`https://wa.me/${(viaje.clienteTelefono || '').replace(/\D/g, '')}`)}
          >
            <Text style={propios.enlace}>WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </Tarjeta>

      {viaje.estado === 'ofrecido' ? (
        <Tarjeta style={{ gap: 10 }}>
          <Text style={propios.seccion}>Vehículo a asignar</Text>
          {vehiculos.map((v) => (
            <TouchableOpacity
              key={v.id}
              onPress={() => setVehiculoId(v.id)}
              style={[propios.opcion, vehiculoId === v.id && { borderColor: colores.federal700, backgroundColor: colores.federal50 }]}
            >
              <Text style={propios.texto}>
                {v.patente} · {v.marca} {v.modelo}
              </Text>
              <Text style={propios.datoEtiqueta}>
                {v.carroceria} · {kilos(v.capacidadKg)}
              </Text>
            </TouchableOpacity>
          ))}
          <Boton titulo="Aceptar viaje" onPress={aceptar} deshabilitado={!vehiculoId} />
          <Boton titulo="Rechazar" variante="secundario" onPress={() => setModalRechazo(true)} />
        </Tarjeta>
      ) : null}

      {SIGUIENTE[viaje.estado] ? (
        <Boton
          titulo={SIGUIENTE[viaje.estado]}
          variante="sol"
          onPress={() => (viaje.estado === 'en_transito' ? setModalEntrega(true) : avanzar())}
        />
      ) : null}

      {viaje.eventos?.length ? (
        <Tarjeta style={{ gap: 8 }}>
          <Text style={propios.seccion}>Seguimiento</Text>
          {viaje.eventos.map((e) => (
            <View key={e.id}>
              <Text style={propios.texto}>{e.detalle || e.estado}</Text>
              <Text style={propios.datoEtiqueta}>{fechaHora(e.creadoEn)}</Text>
            </View>
          ))}
        </Tarjeta>
      ) : null}

      {viaje.estado === 'entregado' ? (
        <Tarjeta style={{ gap: 4 }}>
          <Text style={propios.seccion}>Remito conformado</Text>
          <Dato etiqueta="Recibió" valor={viaje.receptorNombre} />
          <Dato etiqueta="DNI" valor={viaje.receptorDni} />
          <Dato etiqueta="Fecha" valor={fechaHora(viaje.entregadoEn)} />
        </Tarjeta>
      ) : null}

      <Modal visible={modalRechazo} transparent animationType="slide" onRequestClose={() => setModalRechazo(false)}>
        <View style={propios.fondoModal}>
          <View style={propios.hojaModal}>
            <Text style={estilos.titulo}>Rechazar viaje</Text>
            <Text style={estilos.etiqueta}>Motivo</Text>
            <TextInput style={estilos.input} value={motivo} onChangeText={setMotivo} placeholder="Sin disponibilidad" />
            <Boton titulo="Confirmar rechazo" variante="peligro" onPress={rechazar} />
            <Boton titulo="Cancelar" variante="secundario" onPress={() => setModalRechazo(false)} />
          </View>
        </View>
      </Modal>

      <Modal visible={modalEntrega} transparent animationType="slide" onRequestClose={() => setModalEntrega(false)}>
        <View style={propios.fondoModal}>
          <ScrollView contentContainerStyle={propios.hojaModal}>
            <Text style={estilos.titulo}>Registrar entrega</Text>
            <Alerta>{error}</Alerta>
            <View>
              <Text style={estilos.etiqueta}>Nombre de quien recibe</Text>
              <TextInput
                style={estilos.input}
                value={entrega.receptorNombre}
                onChangeText={(t) => setEntrega({ ...entrega, receptorNombre: t })}
              />
            </View>
            <View>
              <Text style={estilos.etiqueta}>DNI</Text>
              <TextInput
                style={estilos.input}
                keyboardType="number-pad"
                value={entrega.receptorDni}
                onChangeText={(t) => setEntrega({ ...entrega, receptorDni: t })}
              />
            </View>
            <View>
              <Text style={estilos.etiqueta}>Firma del receptor</Text>
              <PadFirma onCambio={(firma) => setEntrega((prev) => ({ ...prev, firmaBase64: firma }))} />
            </View>
            <Boton titulo="Confirmar entrega" onPress={entregar} />
            <Boton titulo="Cancelar" variante="secundario" onPress={() => setModalEntrega(false)} />
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const propios = StyleSheet.create({
  contenedor: { padding: 16, gap: 12, paddingBottom: 40 },
  seccion: { fontSize: 15, fontWeight: '800', color: colores.federal800 },
  texto: { fontSize: 14, color: colores.federal700 },
  enlace: { fontSize: 13, fontWeight: '700', color: colores.federal500 },
  dato: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  datoEtiqueta: { fontSize: 12, color: colores.federal500 },
  datoValor: { fontSize: 13, fontWeight: '600', color: colores.federal800, flexShrink: 1, textAlign: 'right' },
  divisor: { height: 1, backgroundColor: colores.federal100 },
  opcion: { borderWidth: 1, borderColor: colores.federal100, borderRadius: 12, padding: 12 },
  fondoModal: { flex: 1, backgroundColor: 'rgba(7,26,51,0.5)', justifyContent: 'flex-end' },
  hojaModal: {
    backgroundColor: colores.arena,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
});
