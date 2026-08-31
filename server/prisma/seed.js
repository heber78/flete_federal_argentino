import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CIUDADES = {
  'CABA': { localidad: 'Ciudad Autónoma de Buenos Aires', provincia: 'Ciudad Autónoma de Buenos Aires', lat: -34.6037, lng: -58.3816 },
  'La Plata': { localidad: 'La Plata', provincia: 'Buenos Aires', lat: -34.9215, lng: -57.9545 },
  'Rosario': { localidad: 'Rosario', provincia: 'Santa Fe', lat: -32.9442, lng: -60.6505 },
  'Córdoba': { localidad: 'Córdoba', provincia: 'Córdoba', lat: -31.4201, lng: -64.1888 },
  'Mendoza': { localidad: 'Mendoza', provincia: 'Mendoza', lat: -32.8895, lng: -68.8458 },
  'Mar del Plata': { localidad: 'Mar del Plata', provincia: 'Buenos Aires', lat: -38.0055, lng: -57.5426 },
  'Tucumán': { localidad: 'San Miguel de Tucumán', provincia: 'Tucumán', lat: -26.8083, lng: -65.2176 },
  'Neuquén': { localidad: 'Neuquén', provincia: 'Neuquén', lat: -38.9516, lng: -68.0591 },
  'Bahía Blanca': { localidad: 'Bahía Blanca', provincia: 'Buenos Aires', lat: -38.7183, lng: -62.2663 },
  'Salta': { localidad: 'Salta', provincia: 'Salta', lat: -24.7821, lng: -65.4232 },
  'Santa Fe': { localidad: 'Santa Fe', provincia: 'Santa Fe', lat: -31.6333, lng: -60.7 },
  'Posadas': { localidad: 'Posadas', provincia: 'Misiones', lat: -27.3671, lng: -55.8961 },
};

function horas(h) {
  return new Date(Date.now() + h * 60 * 60 * 1000);
}

function dias(d) {
  return new Date(Date.now() + d * 24 * 60 * 60 * 1000);
}

function hoyA(hora) {
  const d = new Date();
  d.setHours(hora, 0, 0, 0);
  return d;
}

function viaje({ codigo, estado, origen, destino, retiroDesde, entregaHasta, cliente, cuit, telefono, tipoCarga, pesoKg, volumenM3, distanciaKm, tarifa, peaje = 0, requiereFrio = false, observaciones = null, entregadoEn = null }) {
  const o = CIUDADES[origen];
  const d = CIUDADES[destino];
  return {
    codigo,
    estado,
    clienteNombre: cliente,
    clienteCuit: cuit,
    clienteTelefono: telefono,
    origenDireccion: `${['Av. Perito Moreno 1450', 'Ruta Nacional 9 Km 12', 'Av. Circunvalación 3200', 'Parque Industrial Lote 14', 'Av. San Martín 2870'][Math.floor(Math.random() * 5)]}`,
    origenLocalidad: o.localidad,
    origenProvincia: o.provincia,
    origenLat: o.lat,
    origenLng: o.lng,
    destinoDireccion: `${['Av. Belgrano 980', 'Ruta Provincial 5 Km 3', 'Parque Logístico Nave 7', 'Calle 44 N° 1200', 'Av. Colón 4100'][Math.floor(Math.random() * 5)]}`,
    destinoLocalidad: d.localidad,
    destinoProvincia: d.provincia,
    destinoLat: d.lat,
    destinoLng: d.lng,
    retiroDesde,
    entregaHasta,
    tipoCarga,
    pesoKg,
    volumenM3,
    distanciaKm,
    tarifa,
    peaje,
    requiereFrio,
    observaciones,
    entregadoEn,
  };
}

async function main() {
  await prisma.posicion.deleteMany();
  await prisma.eventoViaje.deleteMany();
  await prisma.viaje.deleteMany();
  await prisma.documento.deleteMany();
  await prisma.vehiculo.deleteMany();
  await prisma.notificacion.deleteMany();
  await prisma.usuario.deleteMany();

  const conductor = await prisma.usuario.create({
    data: {
      nombre: 'Catriel',
      apellido: 'Calderón',
      email: 'conductor@fletefederal.com.ar',
      telefono: '+54 9 11 5555-1234',
      dni: '32456789',
      cuit: '20-32456789-9',
      password: bcrypt.hashSync('flete1234', 10),
      provincia: 'Buenos Aires',
      localidad: 'Avellaneda',
      direccion: 'Av. Mitre 1450',
      rol: 'conductor',
    },
  });

  const scania = await prisma.vehiculo.create({
    data: {
      conductorId: conductor.id,
      patente: 'AF428MK',
      marca: 'Scania',
      modelo: 'R450 6x2',
      anio: 2021,
      tipo: 'Semirremolque',
      carroceria: 'Sider',
      capacidadKg: 28000,
      capacidadM3: 90,
      polizaNumero: 'SANC-884213',
      polizaCompania: 'Sancor Seguros',
      polizaVence: dias(120),
      rtoVence: dias(45),
      senasa: true,
    },
  });

  const iveco = await prisma.vehiculo.create({
    data: {
      conductorId: conductor.id,
      patente: 'AD731LP',
      marca: 'Iveco',
      modelo: 'Daily 70C17',
      anio: 2019,
      tipo: 'Furgón',
      carroceria: 'Térmico / Frigorífico',
      capacidadKg: 3500,
      capacidadM3: 18,
      polizaNumero: 'RUS-119002',
      polizaCompania: 'Río Uruguay Seguros',
      polizaVence: dias(210),
      rtoVence: dias(20),
    },
  });

  await prisma.documento.createMany({
    data: [
      { conductorId: conductor.id, tipo: 'Licencia Nacional de Conducir', numero: '32456789', categoria: 'E1', emitidoEn: dias(-700), venceEn: dias(400) },
      { conductorId: conductor.id, tipo: 'LiNTI', numero: 'LNT-559812', emitidoEn: dias(-300), venceEn: dias(25) },
      { conductorId: conductor.id, tipo: 'CNRT', numero: 'CNRT-77120', emitidoEn: dias(-500), venceEn: dias(180) },
      { conductorId: conductor.id, tipo: 'Póliza de seguro', numero: 'SANC-884213', emitidoEn: dias(-200), venceEn: dias(120) },
      { conductorId: conductor.id, tipo: 'RTO', numero: 'RTO-2024-4451', emitidoEn: dias(-320), venceEn: dias(-5) },
      { conductorId: conductor.id, tipo: 'Carga peligrosa', numero: 'CP-88231', emitidoEn: dias(-100), venceEn: dias(260) },
    ],
  });

  const ofrecidos = [
    viaje({ codigo: 'FFA-10231', estado: 'ofrecido', origen: 'CABA', destino: 'Rosario', retiroDesde: horas(20), entregaHasta: horas(32), cliente: 'Molinos Río de la Plata S.A.', cuit: '30-50014153-3', telefono: '+54 341 400-1122', tipoCarga: 'Alimentos secos paletizados', pesoKg: 24000, volumenM3: 78, distanciaKm: 300, tarifa: 980000, peaje: 42000, observaciones: 'Carga paletizada, descarga con autoelevador en planta.' }),
    viaje({ codigo: 'FFA-10232', estado: 'ofrecido', origen: 'Mendoza', destino: 'CABA', retiroDesde: dias(2), entregaHasta: dias(3), cliente: 'Bodega Los Andes S.R.L.', cuit: '30-71044219-8', telefono: '+54 261 455-8890', tipoCarga: 'Vino embotellado', pesoKg: 22000, volumenM3: 70, distanciaKm: 1050, tarifa: 2450000, peaje: 96000, observaciones: 'Precinto obligatorio. Control de temperatura recomendado.' }),
    viaje({ codigo: 'FFA-10233', estado: 'ofrecido', origen: 'Mar del Plata', destino: 'Córdoba', retiroDesde: dias(1), entregaHasta: dias(2), cliente: 'Pescados del Atlántico S.A.', cuit: '30-68112233-1', telefono: '+54 223 480-3311', tipoCarga: 'Pescado congelado', pesoKg: 3200, volumenM3: 16, distanciaKm: 1080, tarifa: 1380000, peaje: 58000, requiereFrio: true, observaciones: 'Mantener cadena de frío a -18 °C.' }),
    viaje({ codigo: 'FFA-10234', estado: 'ofrecido', origen: 'Salta', destino: 'Tucumán', retiroDesde: dias(3), entregaHasta: dias(3), cliente: 'Citrícola del Norte S.A.', cuit: '30-70991122-4', telefono: '+54 387 431-2200', tipoCarga: 'Limones en bins', pesoKg: 26000, volumenM3: 82, distanciaKm: 310, tarifa: 890000, peaje: 21000 }),
  ];

  const activos = [
    viaje({ codigo: 'FFA-10210', estado: 'en_transito', origen: 'CABA', destino: 'La Plata', retiroDesde: hoyA(7), entregaHasta: hoyA(13), cliente: 'Ferretería Industrial Sur S.R.L.', cuit: '30-71155884-2', telefono: '+54 221 489-7711', tipoCarga: 'Insumos metalúrgicos', pesoKg: 12000, volumenM3: 40, distanciaKm: 60, tarifa: 320000, peaje: 8000 }),
    viaje({ codigo: 'FFA-10211', estado: 'aceptado', origen: 'CABA', destino: 'Bahía Blanca', retiroDesde: hoyA(18), entregaHasta: dias(1), cliente: 'Agro Insumos Pampa S.A.', cuit: '30-70884411-6', telefono: '+54 291 455-0099', tipoCarga: 'Fertilizantes en big bags', pesoKg: 27000, volumenM3: 60, distanciaKm: 640, tarifa: 1650000, peaje: 47000, observaciones: 'Requiere lona y fajas. Ingreso a planta por Portón 3.' }),
    viaje({ codigo: 'FFA-10215', estado: 'aceptado', origen: 'Rosario', destino: 'Posadas', retiroDesde: dias(4), entregaHasta: dias(5), cliente: 'Maderas Guaraní S.A.', cuit: '30-71223344-9', telefono: '+54 376 442-1010', tipoCarga: 'Tableros de MDF', pesoKg: 25000, volumenM3: 85, distanciaKm: 1000, tarifa: 2100000, peaje: 63000 }),
  ];

  const historial = [
    viaje({ codigo: 'FFA-10180', estado: 'entregado', origen: 'CABA', destino: 'Córdoba', retiroDesde: dias(-12), entregaHasta: dias(-11), cliente: 'Distribuidora Centro S.A.', cuit: '30-70112233-5', telefono: '+54 351 470-1100', tipoCarga: 'Electrodomésticos', pesoKg: 18000, volumenM3: 88, distanciaKm: 700, tarifa: 1780000, peaje: 52000, entregadoEn: dias(-11) }),
    viaje({ codigo: 'FFA-10184', estado: 'entregado', origen: 'Santa Fe', destino: 'Neuquén', retiroDesde: dias(-8), entregaHasta: dias(-7), cliente: 'Petroquímica Comahue S.A.', cuit: '30-69884411-7', telefono: '+54 299 448-9911', tipoCarga: 'Tubos de acero', pesoKg: 26500, volumenM3: 55, distanciaKm: 1180, tarifa: 2550000, peaje: 71000, entregadoEn: dias(-7) }),
    viaje({ codigo: 'FFA-10190', estado: 'entregado', origen: 'Mar del Plata', destino: 'CABA', retiroDesde: dias(-4), entregaHasta: dias(-4), cliente: 'Supermercados del Este S.A.', cuit: '30-71009988-3', telefono: '+54 11 4300-5566', tipoCarga: 'Frutas y verduras', pesoKg: 3400, volumenM3: 17, distanciaKm: 400, tarifa: 620000, peaje: 19000, requiereFrio: true, entregadoEn: dias(-4) }),
    viaje({ codigo: 'FFA-10192', estado: 'rechazado', origen: 'CABA', destino: 'Salta', retiroDesde: dias(-3), entregaHasta: dias(-1), cliente: 'Minera Andes Norte S.A.', cuit: '30-70551122-8', telefono: '+54 387 422-3300', tipoCarga: 'Repuestos mineros', pesoKg: 21000, volumenM3: 64, distanciaKm: 1500, tarifa: 3100000, peaje: 88000 }),
  ];

  for (const datos of ofrecidos) {
    await prisma.viaje.create({ data: datos });
  }

  for (const datos of activos) {
    const creado = await prisma.viaje.create({
      data: { ...datos, conductorId: conductor.id, vehiculoId: datos.requiereFrio ? iveco.id : scania.id },
    });
    await prisma.eventoViaje.create({ data: { viajeId: creado.id, estado: 'aceptado', nota: 'Viaje aceptado por el conductor' } });
    if (creado.estado === 'en_transito') {
      await prisma.eventoViaje.create({ data: { viajeId: creado.id, estado: 'en_curso', nota: 'En camino al punto de retiro' } });
      await prisma.eventoViaje.create({ data: { viajeId: creado.id, estado: 'en_transito', nota: 'Carga retirada, remito 0001-00045821' } });
      await prisma.posicion.createMany({
        data: [
          { viajeId: creado.id, lat: -34.6037, lng: -58.3816, velocidad: 0 },
          { viajeId: creado.id, lat: -34.7206, lng: -58.2543, velocidad: 78 },
          { viajeId: creado.id, lat: -34.8412, lng: -58.0921, velocidad: 84 },
        ],
      });
    }
  }

  for (const datos of historial) {
    const creado = await prisma.viaje.create({
      data: {
        ...datos,
        conductorId: conductor.id,
        vehiculoId: datos.requiereFrio ? iveco.id : scania.id,
        motivoRechazo: datos.estado === 'rechazado' ? 'Sin disponibilidad de equipo en esa fecha' : null,
        receptorNombre: datos.estado === 'entregado' ? 'Jorge Ramírez' : null,
        receptorDni: datos.estado === 'entregado' ? '28994112' : null,
      },
    });
    if (creado.estado === 'entregado') {
      await prisma.eventoViaje.createMany({
        data: [
          { viajeId: creado.id, estado: 'aceptado', nota: 'Viaje aceptado por el conductor' },
          { viajeId: creado.id, estado: 'en_curso', nota: 'En camino al punto de retiro' },
          { viajeId: creado.id, estado: 'en_transito', nota: 'Carga retirada' },
          { viajeId: creado.id, estado: 'entregado', nota: 'Recibió Jorge Ramírez (DNI 28994112)' },
        ],
      });
    }
  }

  await prisma.notificacion.createMany({
    data: [
      { usuarioId: conductor.id, titulo: 'Nuevo viaje disponible', cuerpo: 'FFA-10231 CABA → Rosario, 24.000 kg. Tarifa $980.000.', tipo: 'viaje' },
      { usuarioId: conductor.id, titulo: 'Documento por vencer', cuerpo: 'Tu LiNTI vence en 25 días. Renovalo para seguir operando.', tipo: 'documento' },
      { usuarioId: conductor.id, titulo: 'RTO vencida', cuerpo: 'La RTO del semirremolque AF428MK está vencida.', tipo: 'documento' },
      { usuarioId: conductor.id, titulo: 'Pago acreditado', cuerpo: 'Se acreditó el pago del viaje FFA-10190 por $620.000.', tipo: 'pago', leida: true },
    ],
  });

  console.log('Base cargada. Usuario demo: conductor@fletefederal.com.ar / flete1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
