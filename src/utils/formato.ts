import {
  busOutline,
  cartOutline,
  cashOutline,
  globeOutline,
  homeOutline,
  medkitOutline,
  restaurantOutline,
  walletOutline,
} from 'ionicons/icons';
import { Transaccion } from '../services/servicioTransacciones';

const formatoMoneda = new Intl.NumberFormat('es-DO', {
  style: 'currency',
  currency: 'DOP',
});

/** 248560 -> "RD$2,485.60" */
export const formatearMonto = (centavos: number) => formatoMoneda.format(centavos / 100);

/** "-RD$48.20" for gastos, "+RD$1,850.00" for ingresos */
export const formatearMontoConSigno = (t: Pick<Transaccion, 'tipo' | 'monto_centavos'>) =>
  `${t.tipo === 'ingreso' ? '+' : '-'}${formatearMonto(t.monto_centavos)}`;

/** Balance with its sign: "+RD$1,485.60" / "-RD$200.00" */
export const formatearBalance = (centavos: number) =>
  `${centavos < 0 ? '-' : '+'}${formatearMonto(Math.abs(centavos))}`;

/** "48.20" or "48,20" (user input) -> 4820. Returns null if invalid. */
export const aCentavos = (texto: string | number): number | null => {
  const numero = typeof texto === 'number' ? texto : Number(String(texto).replace(',', '.'));
  if (!Number.isFinite(numero) || numero < 0) return null;
  return Math.round(numero * 100);
};

export const esHoy = (iso: string) => {
  const fecha = new Date(iso);
  const hoy = new Date();
  return fecha.toDateString() === hoy.toDateString();
};

/** "Hoy, 10:45 a. m." or "28 nov 2026, 10:45 a. m." */
export const formatearFechaHora = (iso: string) => {
  const fecha = new Date(iso);
  const hora = fecha.toLocaleTimeString('es-DO', { hour: 'numeric', minute: '2-digit' });
  if (esHoy(iso)) return `Hoy, ${hora}`;
  const dia = fecha.toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${dia}, ${hora}`;
};

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** "Diciembre" */
export const nombreMes = (fecha = new Date()) =>
  capitalizar(fecha.toLocaleDateString('es-DO', { month: 'long' }));

/** "Diciembre 2026" */
export const mesYAnio = (fecha = new Date()) => `${nombreMes(fecha)} ${fecha.getFullYear()}`;

/** Start of this month (inclusive) and start of next month (exclusive), as ISO strings */
export const rangoMesActual = (fecha = new Date()) => ({
  desde: new Date(fecha.getFullYear(), fecha.getMonth(), 1).toISOString(),
  hasta: new Date(fecha.getFullYear(), fecha.getMonth() + 1, 1).toISOString(),
});

// Picks an icon from the category or concept. Adjust to your own categories.
const ICONOS: [RegExp, string][] = [
  [/super|aliment|compra|mercado/i, cartOutline],
  [/salario|sueldo|n[oó]mina|ingreso/i, cashOutline],
  [/alquiler|renta|vivienda|casa/i, homeOutline],
  [/internet|tel[eé]fono|servicio|luz|agua/i, globeOutline],
  [/restaurante|comida|caf[eé]/i, restaurantOutline],
  [/transporte|gasolina|taxi|bus/i, busOutline],
  [/salud|m[eé]dic|farmacia/i, medkitOutline],
];

export const iconoTransaccion = (t: Pick<Transaccion, 'categoria' | 'concepto'>) =>
  ICONOS.find(([patron]) => patron.test(t.categoria) || patron.test(t.concepto))?.[1] ??
  walletOutline;