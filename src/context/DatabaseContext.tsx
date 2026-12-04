import { SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Network } from '@capacitor/network';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { sincronizar as sincronizarServicio } from '../services/servicioSincronizacion';

interface DatabaseContextValue {
  db: SQLiteDBConnection;
  /** Increases whenever local data changes; pages reload when it does. */
  version: number;
  /** Call after any local write: refreshes the screens and syncs in the background. */
  notificarCambio: () => void;
  /** Upload pending changes and download new ones. Never throws. */
  sincronizar: () => Promise<void>;
  sincronizando: boolean;
  enLinea: boolean;
  errorSync: string | null;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export const DatabaseProvider: React.FC<{ db: SQLiteDBConnection; children: ReactNode }> = ({
  db,
  children,
}) => {
  const [version, setVersion] = useState(0);
  const [sincronizando, setSincronizando] = useState(false);
  const [enLinea, setEnLinea] = useState(true);
  const [errorSync, setErrorSync] = useState<string | null>(null);
  const enLineaRef = useRef(true);

  const sincronizar = useCallback(async () => {
    if (!enLineaRef.current) return;
    setSincronizando(true);
    try {
      const { recibidas } = await sincronizarServicio(db);
      setErrorSync(null);
      if (recibidas > 0) setVersion((v) => v + 1);
    } catch (error) {
      // Data stays pending locally and is retried on the next sync
      console.error('Sincronización fallida:', error);
      setErrorSync(error instanceof Error ? error.message : 'Error de sincronización');
    } finally {
      setSincronizando(false);
    }
  }, [db]);

  const notificarCambio = useCallback(() => {
    setVersion((v) => v + 1);
    void sincronizar();
  }, [sincronizar]);

  // Sync on startup and every time the connection comes back
  useEffect(() => {
    let listener: Awaited<ReturnType<typeof Network.addListener>> | undefined;
    let activo = true;

    const iniciar = async () => {
      const estado = await Network.getStatus();
      if (!activo) return;
      enLineaRef.current = estado.connected;
      setEnLinea(estado.connected);
      if (estado.connected) void sincronizar();

      listener = await Network.addListener('networkStatusChange', (nuevo) => {
        const volvio = nuevo.connected && !enLineaRef.current;
        enLineaRef.current = nuevo.connected;
        setEnLinea(nuevo.connected);
        if (volvio) void sincronizar();
      });
    };

    iniciar();

    return () => {
      activo = false;
      listener?.remove();
    };
  }, [sincronizar]);

  return (
    <DatabaseContext.Provider
      value={{ db, version, notificarCambio, sincronizar, sincronizando, enLinea, errorSync }}
    >
      {children}
    </DatabaseContext.Provider>
  );
};

export const useDatabase = () => {
  const contexto = useContext(DatabaseContext);
  if (!contexto) throw new Error('useDatabase must be used inside <DatabaseProvider>');
  return contexto;
};

/**
 * Runs a query against the local database and re-runs it whenever data changes
 * (local writes or a sync that downloaded something) or when `deps` change.
 */
export function useConsultaLocal<T>(
  consulta: (db: SQLiteDBConnection) => Promise<T>,
  inicial: T,
  deps: unknown[] = []
) {
  const { db, version } = useDatabase();
  const [datos, setDatos] = useState<T>(inicial);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Keep the latest function without re-running on every render
  const consultaRef = useRef(consulta);
  consultaRef.current = consulta;

  useEffect(() => {
    let activo = true;
    consultaRef
      .current(db)
      .then((resultado) => {
        if (activo) {
          setDatos(resultado);
          setError(null);
        }
      })
      .catch((e) => {
        if (activo) setError(e instanceof Error ? e.message : 'Error al leer los datos');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, version, ...deps]);

  return { datos, cargando, error };
}