import { SQLiteDBConnection } from '@capacitor-community/sqlite';

// Replaces servicioTareas.ts

export type TipoTransaccion = 'ingreso' | 'gasto';
export type EstadoSync = 'pendiente' | 'sincronizado';

export interface Transaccion {
  id: string;
  tipo: TipoTransaccion;
  monto_centavos: number;
  concepto: string;
  categoria: string;
  cuenta: string;
  referencia: string | null;
  notas: string | null;
  fecha: string;
  creado_en: string;
  modificado_en: string;
  eliminado: boolean;
  estado_sync: EstadoSync;
}

// Shape the API sends and receives (no estado_sync, which only exists on the phone)
export type TransaccionServidor = Omit<Transaccion, 'estado_sync'>;

export interface DatosTransaccion {
  tipo: TipoTransaccion;
  monto_centavos: number;
  concepto: string;
  categoria: string;
  cuenta: string;
  referencia?: string | null;
  notas?: string | null;
  fecha?: string; // defaults to now
}

export interface Resumen {
  ingresos: number; // cents
  gastos: number; // cents
  balance: number; // cents
}

export interface FiltroTransacciones {
  tipo?: TipoTransaccion;
  desde?: string; // ISO, inclusive
  hasta?: string; // ISO, exclusive
  limite?: number;
}

// SQLite returns eliminado as 0/1
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const desdeFila = (fila: any): Transaccion => ({
  ...fila,
  eliminado: fila.eliminado === 1 || fila.eliminado === true,
});

const ahoraIso = () => new Date().toISOString();

export const crearTransaccion = async (
  db: SQLiteDBConnection,
  datos: DatosTransaccion
): Promise<Transaccion> => {
  const ahora = ahoraIso();
  const transaccion: Transaccion = {
    id: crypto.randomUUID(),
    tipo: datos.tipo,
    monto_centavos: datos.monto_centavos,
    concepto: datos.concepto.trim(),
    categoria: datos.categoria.trim(),
    cuenta: datos.cuenta.trim(),
    referencia: datos.referencia ?? null,
    notas: datos.notas ?? null,
    fecha: datos.fecha ?? ahora,
    creado_en: ahora,
    modificado_en: ahora,
    eliminado: false,
    estado_sync: 'pendiente',
  };

  await db.run(
    `INSERT INTO transacciones
      (id, tipo, monto_centavos, concepto, categoria, cuenta, referencia, notas,
       fecha, creado_en, modificado_en, eliminado, estado_sync)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'pendiente')`,
    [
      transaccion.id,
      transaccion.tipo,
      transaccion.monto_centavos,
      transaccion.concepto,
      transaccion.categoria,
      transaccion.cuenta,
      transaccion.referencia,
      transaccion.notas,
      transaccion.fecha,
      transaccion.creado_en,
      transaccion.modificado_en,
    ]
  );

  return transaccion;
};

export const actualizarTransaccion = async (
  db: SQLiteDBConnection,
  id: string,
  cambios: Partial<DatosTransaccion>
) => {
  const actual = await obtenerTransaccion(db, id);
  if (!actual) throw new Error('Transacción no encontrada');

  const t = { ...actual, ...cambios };

  await db.run(
    `UPDATE transacciones
     SET tipo = ?, monto_centavos = ?, concepto = ?, categoria = ?, cuenta = ?,
         referencia = ?, notas = ?, fecha = ?,
         modificado_en = ?, estado_sync = 'pendiente'
     WHERE id = ?`,
    [
      t.tipo,
      t.monto_centavos,
      t.concepto,
      t.categoria,
      t.cuenta,
      t.referencia ?? null,
      t.notas ?? null,
      t.fecha,
      ahoraIso(),
      id,
    ]
  );
};

// Soft delete: hidden from the app, but still sent to the server
export const eliminarTransaccion = async (
  db: SQLiteDBConnection,
  id: string
) => {
  await db.run(
    `UPDATE transacciones
     SET eliminado = 1, modificado_en = ?, estado_sync = 'pendiente'
     WHERE id = ?`,
    [ahoraIso(), id]
  );
};

export const obtenerTransacciones = async (
  db: SQLiteDBConnection,
  filtro: FiltroTransacciones = {}
): Promise<Transaccion[]> => {
  const condiciones = ['eliminado = 0'];
  const valores: (string | number)[] = [];

  if (filtro.tipo) {
    condiciones.push('tipo = ?');
    valores.push(filtro.tipo);
  }
  if (filtro.desde) {
    condiciones.push('fecha >= ?');
    valores.push(filtro.desde);
  }
  if (filtro.hasta) {
    condiciones.push('fecha < ?');
    valores.push(filtro.hasta);
  }

  let sql = `SELECT * FROM transacciones
             WHERE ${condiciones.join(' AND ')}
             ORDER BY fecha DESC, creado_en DESC`;
  if (filtro.limite) {
    sql += ' LIMIT ?';
    valores.push(filtro.limite);
  }

  const resultado = await db.query(sql, valores);
  return (resultado.values ?? []).map(desdeFila);
};

export const obtenerTransaccion = async (
  db: SQLiteDBConnection,
  id: string
): Promise<Transaccion | null> => {
  const resultado = await db.query(
    'SELECT * FROM transacciones WHERE id = ? AND eliminado = 0',
    [id]
  );
  const fila = resultado.values?.[0];
  return fila ? desdeFila(fila) : null;
};

export const obtenerResumen = async (
  db: SQLiteDBConnection,
  rango: { desde?: string; hasta?: string } = {}
): Promise<Resumen> => {
  const condiciones = ['eliminado = 0'];
  const valores: string[] = [];
  if (rango.desde) {
    condiciones.push('fecha >= ?');
    valores.push(rango.desde);
  }
  if (rango.hasta) {
    condiciones.push('fecha < ?');
    valores.push(rango.hasta);
  }

  const resultado = await db.query(
    `SELECT
       COALESCE(SUM(CASE WHEN tipo = 'ingreso' THEN monto_centavos END), 0) AS ingresos,
       COALESCE(SUM(CASE WHEN tipo = 'gasto'   THEN monto_centavos END), 0) AS gastos
     FROM transacciones
     WHERE ${condiciones.join(' AND ')}`,
    valores
  );

  const fila = resultado.values?.[0] ?? { ingresos: 0, gastos: 0 };
  const ingresos = Number(fila.ingresos) || 0;
  const gastos = Number(fila.gastos) || 0;
  return { ingresos, gastos, balance: ingresos - gastos };
};

// ---------- Used by the sync service ----------

// Includes soft-deleted rows, so deletions reach the server
export const obtenerPendientes = async (
  db: SQLiteDBConnection
): Promise<Transaccion[]> => {
  const resultado = await db.query(
    `SELECT * FROM transacciones
     WHERE estado_sync = 'pendiente'
     ORDER BY modificado_en ASC`
  );
  return (resultado.values ?? []).map(desdeFila);
};

// Only marks the exact version that was sent. If the user edited the row while
// the request was in flight, modificado_en changed and it stays pending.
export const marcarSincronizadas = async (
  db: SQLiteDBConnection,
  enviadas: Pick<Transaccion, 'id' | 'modificado_en'>[]
) => {
  if (enviadas.length === 0) return;

  await db.executeSet(
    enviadas.map((t) => ({
      statement: `UPDATE transacciones
                  SET estado_sync = 'sincronizado'
                  WHERE id = ? AND modificado_en = ?`,
      values: [t.id, t.modificado_en],
    })),
    true
  );
};

// Saves rows downloaded from the server. A server row wins if it is newer
// than the local one; a local row with unsent, newer edits is kept.
export const aplicarCambiosServidor = async (
  db: SQLiteDBConnection,
  filas: TransaccionServidor[]
) => {
  if (filas.length === 0) return;

  await db.executeSet(
    filas.map((t) => ({
      statement: `
        INSERT INTO transacciones
          (id, tipo, monto_centavos, concepto, categoria, cuenta, referencia, notas,
           fecha, creado_en, modificado_en, eliminado, estado_sync)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sincronizado')
        ON CONFLICT(id) DO UPDATE SET
          tipo = excluded.tipo,
          monto_centavos = excluded.monto_centavos,
          concepto = excluded.concepto,
          categoria = excluded.categoria,
          cuenta = excluded.cuenta,
          referencia = excluded.referencia,
          notas = excluded.notas,
          fecha = excluded.fecha,
          modificado_en = excluded.modificado_en,
          eliminado = excluded.eliminado,
          estado_sync = 'sincronizado'
        WHERE excluded.modificado_en > transacciones.modificado_en
           OR (transacciones.estado_sync = 'sincronizado'
               AND excluded.modificado_en >= transacciones.modificado_en)`,
      values: [
        t.id,
        t.tipo,
        t.monto_centavos,
        t.concepto,
        t.categoria,
        t.cuenta,
        t.referencia ?? null,
        t.notas ?? null,
        t.fecha,
        t.creado_en,
        t.modificado_en,
        t.eliminado ? 1 : 0,
      ],
    })),
    true
  );
};