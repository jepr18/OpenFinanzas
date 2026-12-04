
import { useEffect, useState } from 'react';
import { SQLiteDBConnection } from '@capacitor-community/sqlite';
import { inicializarDatabase } from '../services/servicioDatabase';

interface SQLiteDatabaseState {
  db: SQLiteDBConnection | null;
  isLoading: boolean;
  error: string | null;
}

export const usarSqlDatabase = () => {
  const [state, setState] = useState<SQLiteDatabaseState>({
    db: null,
    isLoading: true,
    error: null
  });

  useEffect(() => {
    let active = true;

    const inicializar = async () => {
      try {
        const connection = await inicializarDatabase();

        if (active) {
          setState({
            db: connection,
            isLoading: false,
            error: null
          });
        }
      } catch (error) {
        if (active) {
          setState({
            db: null,
            isLoading: false,
            error: error instanceof Error
              ? error.message
              : 'Fallo al inicializar la base de datos.'
          });
        }
      }
    };

    inicializar();

    return () => {
      active = false;
    };
  }, []);

  return state;
};
