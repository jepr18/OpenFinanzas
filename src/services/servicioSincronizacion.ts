import { SQLiteDBConnection } from '@capacitor-community/sqlite';
import { enviarTransacciones, obtenerCambios } from './servicioApi';
import { guardarMetadato, leerMetadato } from './servicioDatabase';
import {
  aplicarCambiosServidor,
  marcarSincronizadas,
  obtenerPendientes,
  Transaccion,
  TransaccionServidor,
} from './servicioTransacciones';

const TAMANO_LOTE = 100;
const CLAVE_ULTIMA_DESCARGA = 'ultima_descarga';

export interface ResultadoSync {
  enviadas: number;
  recibidas: number;
}

// Drop the phone-only field before sending
const paraServidor = ({ estado_sync: _omitido, ...resto }: Transaccion): TransaccionServidor => resto;

let enCurso: Promise<ResultadoSync> | null = null;

// 1. Upload pending local changes in batches (one request per batch, not per row)
// 2. Download whatever changed on the server since the last download
// Only one sync runs at a time; extra calls share the running one.
export const sincronizar = (db: SQLiteDBConnection): Promise<ResultadoSync> => {
  if (!enCurso) {
    enCurso = ejecutarSincronizacion(db).finally(() => {
      enCurso = null;
    });
  }
  return enCurso;
};

const ejecutarSincronizacion = async (db: SQLiteDBConnection): Promise<ResultadoSync> => {
  // --- Upload ---
  const pendientes = await obtenerPendientes(db);
  let enviadas = 0;

  for (let i = 0; i < pendientes.length; i += TAMANO_LOTE) {
    const lote = pendientes.slice(i, i + TAMANO_LOTE);
    const respuesta = await enviarTransacciones(lote.map(paraServidor));

    // Only mark as synced after the server confirms
    const aceptadas = new Set(respuesta.sincronizadas);
    await marcarSincronizadas(db, lote.filter((t) => aceptadas.has(t.id)));
    enviadas += aceptadas.size;
  }

  // --- Download ---
  const desde = await leerMetadato(db, CLAVE_ULTIMA_DESCARGA);
  const { data, serverTime } = await obtenerCambios(desde);
  await aplicarCambiosServidor(db, data);
  await guardarMetadato(db, CLAVE_ULTIMA_DESCARGA, serverTime);

  return { enviadas, recibidas: data.length };
};