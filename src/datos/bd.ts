import * as SQLite from 'expo-sqlite';

/** Base de datos local del móvil. Todo lo que la usuaria registra vive solo aquí. */
let abierta: Promise<SQLite.SQLiteDatabase> | null = null;

export const bd = (): Promise<SQLite.SQLiteDatabase> => {
  if (!abierta) {
    abierta = (async () => {
      const db = await SQLite.openDatabaseAsync('habitos.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS habitos (
          id TEXT PRIMARY KEY NOT NULL,
          nombre TEXT NOT NULL,
          tipo TEXT NOT NULL,
          periodo TEXT NOT NULL,
          control TEXT NOT NULL,
          unidad TEXT NOT NULL DEFAULT '',
          orden INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS metas (
          habito_id TEXT NOT NULL,
          desde TEXT NOT NULL,
          media INTEGER NOT NULL,
          meta INTEGER NOT NULL,
          PRIMARY KEY (habito_id, desde)
        );
        CREATE TABLE IF NOT EXISTS ajustes (
          clave TEXT PRIMARY KEY NOT NULL,
          valor TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS registros (
          habito_id TEXT NOT NULL,
          fecha TEXT NOT NULL,
          valor INTEGER NOT NULL,
          PRIMARY KEY (habito_id, fecha)
        );
      `);
      return db;
    })();
  }
  return abierta;
};
