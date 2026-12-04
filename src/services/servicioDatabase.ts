import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection
} from '@capacitor-community/sqlite';

const sqlite = new SQLiteConnection(CapacitorSQLite);

const DB_NOMBRE = 'openFinanzas';
const DB_VERSION = 1;

let db: SQLiteDBConnection | null = null;
let inicializacionPromise: Promise<SQLiteDBConnection> | null = null;

// "transacciones" replaces the old "tareas" table (which had no amount or type).
// The old table is left untouched; drop it once you no longer need its data.
//
// - monto_centavos: amount in cents (RD$48.20 -> 4820) to avoid rounding errors
// - fecha: when the transaction happened
// - creado_en / modificado_en: ISO-8601 UTC; modificado_en decides sync conflicts
// - eliminado: soft delete, so deletions also reach the server
// - estado_sync: 'pendiente' until the server confirms it has this version
const crearSchema = async (conexion: SQLiteDBConnection) => {
  await conexion.execute(`
    CREATE TABLE IF NOT EXISTS transacciones (
      id TEXT PRIMARY KEY,
      tipo TEXT NOT NULL CHECK (tipo IN ('ingreso', 'gasto')),
      monto_centavos INTEGER NOT NULL CHECK (monto_centavos >= 0),
      concepto TEXT NOT NULL,
      categoria TEXT NOT NULL,
      cuenta TEXT NOT NULL,
      referencia TEXT,
      notas TEXT,
      fecha TEXT NOT NULL,
      creado_en TEXT NOT NULL,
      modificado_en TEXT NOT NULL,
      eliminado INTEGER NOT NULL DEFAULT 0,
      estado_sync TEXT NOT NULL DEFAULT 'pendiente'
        CHECK (estado_sync IN ('pendiente', 'sincronizado'))
    );

    CREATE INDEX IF NOT EXISTS idx_transacciones_sync
    ON transacciones(estado_sync);

    CREATE INDEX IF NOT EXISTS idx_transacciones_fecha
    ON transacciones(fecha);

    CREATE TABLE IF NOT EXISTS metadatos (
      clave TEXT PRIMARY KEY,
      valor TEXT NOT NULL
    );
  `);
};

export const inicializarDatabase =
  async (): Promise<SQLiteDBConnection> => {

    if (db) return db;

    if (inicializacionPromise) {
      return inicializacionPromise;
    }

    inicializacionPromise = (async () => {
      try {
        const consistencia = await sqlite.checkConnectionsConsistency();

        const isConnection = await sqlite.isConnection(
          DB_NOMBRE,
          false
        );

        if (consistencia.result && isConnection.result) {
          db = await sqlite.retrieveConnection(
            DB_NOMBRE,
            false
          );
        } else {
          db = await sqlite.createConnection(
            DB_NOMBRE,
            false,
            'no-encryption',
            DB_VERSION,
            false
          );
        }

        await db.open();

        await crearSchema(db);

        return db;
      } catch (error) {
        db = null;
        throw error;
      }
    })();

    try {
      return await inicializacionPromise;
    } finally {
      inicializacionPromise = null;
    }
  };

export const cerrarDatabase = async () => {
  if (!db) return;

  await sqlite.closeConnection(DB_NOMBRE, false);
  db = null;
};

// Small key/value store (e.g. the last time we downloaded changes)
export const leerMetadato = async (
  conexion: SQLiteDBConnection,
  clave: string
): Promise<string | null> => {
  const resultado = await conexion.query(
    'SELECT valor FROM metadatos WHERE clave = ?',
    [clave]
  );
  return resultado.values?.[0]?.valor ?? null;
};

export const guardarMetadato = async (
  conexion: SQLiteDBConnection,
  clave: string,
  valor: string
) => {
  await conexion.run(
    `INSERT INTO metadatos (clave, valor) VALUES (?, ?)
     ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor`,
    [clave, valor]
  );
};