export const PROVINCIAS = [
  'Buenos Aires',
  'Ciudad Autónoma de Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
];

export const TIPOS_VEHICULO = [
  'Chasis liviano',
  'Chasis pesado',
  'Balancín',
  'Semirremolque',
  'Acoplado',
  'Furgón',
  'Utilitario',
  'Portacontenedor',
];

export const CARROCERIAS = [
  'Furgón seco',
  'Térmico / Frigorífico',
  'Sider',
  'Playo',
  'Tolva cerealera',
  'Tanque',
  'Jaula hacienda',
  'Carretón',
];

export const TIPOS_DOCUMENTO = [
  'Licencia Nacional de Conducir',
  'LiNTI',
  'CNRT',
  'Cédula Verde',
  'Cédula Azul',
  'Póliza de seguro',
  'RTO',
  'Carga peligrosa',
  'Libreta sanitaria',
];

export const CATEGORIAS_LICENCIA = ['C1', 'C2', 'C3', 'D1', 'D2', 'E1', 'E2'];

// Patentes argentinas: AAA123 (viejo) o AA123AA (Mercosur)
const PATENTE_VIEJA = /^[A-Z]{3}\d{3}$/;
const PATENTE_MERCOSUR = /^[A-Z]{2}\d{3}[A-Z]{2}$/;

export function normalizarPatente(valor) {
  return String(valor || '')
    .toUpperCase()
    .replace(/[\s-]/g, '');
}

export function esPatenteValida(valor) {
  const p = normalizarPatente(valor);
  return PATENTE_VIEJA.test(p) || PATENTE_MERCOSUR.test(p);
}

// CUIT/CUIL con dígito verificador (módulo 11)
export function esCuitValido(valor) {
  const cuit = String(valor || '').replace(/[^\d]/g, '');
  if (cuit.length !== 11) return false;
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const suma = pesos.reduce((acc, peso, i) => acc + peso * Number(cuit[i]), 0);
  const resto = suma % 11;
  const verificador = resto === 0 ? 0 : resto === 1 ? 9 : 11 - resto;
  return verificador === Number(cuit[10]);
}

export function formatearPesos(monto) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(monto || 0);
}
