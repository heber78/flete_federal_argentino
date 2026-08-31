import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../lib/api';
import { colores, fecha } from '../lib/tema';
import { Cargando, Tarjeta, Vacio, estilos } from '../componentes/Ui';

const VIGENCIA = {
  vigente: { texto: 'Vigente', fondo: '#d7f5e9', color: '#046c4e' },
  por_vencer: { texto: 'Por vencer', fondo: '#fdf0cd', color: '#8a6100' },
  vencido: { texto: 'Vencido', fondo: '#fde2e2', color: '#b91c1c' },
};

export default function Documentos() {
  const [documentos, setDocumentos] = useState(null);

  useFocusEffect(
    useCallback(() => {
      api('/documentos').then((datos) => setDocumentos(datos.documentos));
    }, []),
  );

  if (!documentos) return <Cargando />;

  return (
    <ScrollView style={{ backgroundColor: colores.arena }} contentContainerStyle={propios.contenedor}>
      <Text style={estilos.titulo}>Documentación</Text>
      {documentos.length === 0 ? (
        <Vacio titulo="Sin documentación" detalle="Cargá licencia, LiNTI y CNRT desde la web." />
      ) : (
        documentos.map((d) => {
          const estado = VIGENCIA[d.vigencia];
          return (
            <Tarjeta key={d.id} style={{ gap: 4 }}>
              <View style={propios.fila}>
                <Text style={propios.tipo}>{d.tipo}</Text>
                <View style={[propios.chip, { backgroundColor: estado.fondo }]}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: estado.color }}>{estado.texto}</Text>
                </View>
              </View>
              <Text style={propios.suave}>N° {d.numero}</Text>
              {d.categoria ? <Text style={propios.suave}>Categoría {d.categoria}</Text> : null}
              <Text style={propios.suave}>
                Vence {fecha(d.venceEn)} ·{' '}
                {d.diasParaVencer >= 0 ? `en ${d.diasParaVencer} días` : `hace ${Math.abs(d.diasParaVencer)} días`}
              </Text>
            </Tarjeta>
          );
        })
      )}
    </ScrollView>
  );
}

const propios = StyleSheet.create({
  contenedor: { padding: 16, gap: 12, paddingBottom: 32 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tipo: { fontSize: 16, fontWeight: '800', color: colores.federal800 },
  suave: { fontSize: 12, color: colores.federal500 },
  chip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
});
