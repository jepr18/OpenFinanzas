import { TransaccionServidor } from './servicioTransacciones';

// Set in the project's .env file (restart `ionic serve` after changing it):
//   VITE_API_URL=http://192.168.1.50:3000/api
// - Browser on the same computer: http://localhost:3000/api
// - Real phone (same Wi-Fi): http://<your computer's IP>:3000/api
// - Android emulator: http://10.0.2.2:3000/api
const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

const TIEMPO_LIMITE_MS = 10_000;

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RespuestaApi {
  success: boolean;
  message?: string;
  error?: string;
}

// fetch with JSON, a timeout and readable errors
async function solicitud<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const temporizador = setTimeout(() => controller.abort(), TIEMPO_LIMITE_MS);

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: { 'Content-Type': 'application/json', ...opciones.headers },
      signal: controller.signal,
    });

    const cuerpo = (await respuesta.json().catch(() => ({}))) as RespuestaApi & T;

    if (!respuesta.ok || cuerpo.success === false) {
      throw new ApiError(
        cuerpo.error || cuerpo.message || `Error del servidor (${respuesta.status})`,
        respuesta.status
      );
    }
    return cuerpo;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('El servidor tardó demasiado en responder');
    }
    // Wrong IP, server off, no network, or HTTP blocked on Android
    throw new ApiError('No se pudo conectar con el servidor');
  } finally {
    clearTimeout(temporizador);
  }
}

export interface RespuestaSync {
  sincronizadas: string[];
  aplicadas: string[];
  omitidas: string[];
  serverTime: string;
}

export interface RespuestaCambios {
  data: TransaccionServidor[];
  serverTime: string;
}

// Upload new/edited/deleted transactions
export const enviarTransacciones = (transacciones: TransaccionServidor[]) =>
  solicitud<RespuestaSync>('/transacciones/sync', {
    method: 'POST',
    body: JSON.stringify({ transacciones }),
  });

// Download everything that changed on the server since `desde` (or everything if null)
export const obtenerCambios = (desde: string | null) =>
  solicitud<RespuestaCambios>(
    desde ? `/transacciones?desde=${encodeURIComponent(desde)}` : '/transacciones'
  );