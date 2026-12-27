import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { hoyISO } from '../logic/fechas';
import { Habito, Periodo, TipoHabito, metaVigente } from '../logic/habitos';
import { bd } from './bd';
import { cancelarRecordatorio } from './recordatorio';

export interface HabitoApp extends Habito {
  id: string;
  nombre: string;
  /** contador: botones − y +; sino: botones Sí / No */
  control: 'contador' | 'sino';
  unidad: string; // "cigarrillos", "vasos"... (opcional)
}

export type Registros = Record<string, Record<string, number>>; // habitoId -> fecha -> valor

export interface DatosHabito {
  id?: string; // sin id = hábito nuevo
  nombre: string;
  tipo: TipoHabito;
  periodo: Periodo;
  control: 'contador' | 'sino';
  unidad: string;
  media: number;
  meta: number;
}

interface Almacen {
  cargado: boolean;
  hoy: string;
  habitos: HabitoApp[];
  registros: Registros;
  setValor: (habitoId: string, fecha: string, valor: number) => Promise<void>;
  borrarValor: (habitoId: string, fecha: string) => Promise<void>;
  guardarHabito: (datos: DatosHabito) => Promise<void>;
  eliminarHabito: (id: string) => Promise<void>;
  ajustes: Record<string, string>;
  setAjuste: (clave: string, valor: string) => Promise<void>;
  exportarDatos: () => Promise<string>;
  borrarTodo: () => Promise<void>;
}

/** La primera meta de un hábito vale desde siempre, para poder registrar días anteriores. */
const DESDE_SIEMPRE = '2000-01-01';

const Contexto = createContext<Almacen | null>(null);

export function ProveedorDatos({ children }: { children: React.ReactNode }) {
  const [cargado, setCargado] = useState(false);
  const [hoy, setHoy] = useState(hoyISO());
  const [habitos, setHabitos] = useState<HabitoApp[]>([]);
  const [registros, setRegistros] = useState<Registros>({});
  const [ajustes, setAjustes] = useState<Record<string, string>>({});

  const cargar = useCallback(async () => {
    const db = await bd();
    const filasH = await db.getAllAsync<{ id: string; nombre: string; tipo: TipoHabito; periodo: Periodo; control: 'contador' | 'sino'; unidad: string }>(
      'SELECT id, nombre, tipo, periodo, control, unidad FROM habitos ORDER BY orden, id',
    );
    const filasM = await db.getAllAsync<{ habito_id: string; desde: string; media: number; meta: number }>(
      'SELECT habito_id, desde, media, meta FROM metas',
    );
    const filasR = await db.getAllAsync<{ habito_id: string; fecha: string; valor: number }>(
      'SELECT habito_id, fecha, valor FROM registros',
    );
    setHabitos(
      filasH.map((h) => ({
        ...h,
        metas: filasM.filter((m) => m.habito_id === h.id).map(({ desde, media, meta }) => ({ desde, media, meta })),
      })),
    );
    const r: Registros = {};
    for (const f of filasR) (r[f.habito_id] ??= {})[f.fecha] = f.valor;
    setRegistros(r);
    const filasA = await db.getAllAsync<{ clave: string; valor: string }>('SELECT clave, valor FROM ajustes');
    setAjustes(Object.fromEntries(filasA.map((a) => [a.clave, a.valor])));
    setCargado(true);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Si la app queda abierta pasada la medianoche, "hoy" se actualiza al volver a ella.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') setHoy(hoyISO());
    });
    return () => sub.remove();
  }, []);

  const setValor = useCallback(async (habitoId: string, fecha: string, valor: number) => {
    const v = Math.max(0, Math.round(valor));
    const db = await bd();
    await db.runAsync('INSERT OR REPLACE INTO registros (habito_id, fecha, valor) VALUES (?, ?, ?)', habitoId, fecha, v);
    setRegistros((prev) => ({ ...prev, [habitoId]: { ...prev[habitoId], [fecha]: v } }));
  }, []);

  const borrarValor = useCallback(async (habitoId: string, fecha: string) => {
    const db = await bd();
    await db.runAsync('DELETE FROM registros WHERE habito_id = ? AND fecha = ?', habitoId, fecha);
    setRegistros((prev) => {
      const { [fecha]: _quitado, ...resto } = prev[habitoId] ?? {};
      return { ...prev, [habitoId]: resto };
    });
  }, []);

  const guardarHabito = useCallback(
    async (d: DatosHabito) => {
      const db = await bd();
      const nombre = d.nombre.trim();
      const media = d.tipo === 'evitar' ? Math.max(0, Math.round(d.media)) : 0;
      const meta = Math.max(0, Math.round(d.meta));

      if (!d.id) {
        const id = `h${Date.now()}`;
        const orden = habitos.length;
        await db.runAsync(
          'INSERT INTO habitos (id, nombre, tipo, periodo, control, unidad, orden) VALUES (?, ?, ?, ?, ?, ?, ?)',
          id, nombre, d.tipo, d.periodo, d.control, d.unidad.trim(), orden,
        );
        await db.runAsync('INSERT INTO metas (habito_id, desde, media, meta) VALUES (?, ?, ?, ?)', id, DESDE_SIEMPRE, media, meta);
      } else {
        await db.runAsync(
          'UPDATE habitos SET nombre = ?, tipo = ?, periodo = ?, control = ?, unidad = ? WHERE id = ?',
          nombre, d.tipo, d.periodo, d.control, d.unidad.trim(), d.id,
        );
        const anterior = habitos.find((h) => h.id === d.id);
        const vigente = anterior ? metaVigente(anterior.metas, hoy) : undefined;
        // Un cambio de números vale desde hoy: el historial conserva la meta que tenía cada día.
        if (!vigente || vigente.media !== media || vigente.meta !== meta) {
          await db.runAsync('INSERT OR REPLACE INTO metas (habito_id, desde, media, meta) VALUES (?, ?, ?, ?)', d.id, hoy, media, meta);
        }
      }
      await cargar();
    },
    [habitos, hoy, cargar],
  );

  const eliminarHabito = useCallback(
    async (id: string) => {
      const db = await bd();
      await db.runAsync('DELETE FROM registros WHERE habito_id = ?', id);
      await db.runAsync('DELETE FROM metas WHERE habito_id = ?', id);
      await db.runAsync('DELETE FROM habitos WHERE id = ?', id);
      await cargar();
    },
    [cargar],
  );

  const setAjuste = useCallback(async (clave: string, valor: string) => {
    const db = await bd();
    await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', clave, valor);
    setAjustes((prev) => ({ ...prev, [clave]: valor }));
  }, []);

  /** Todos los datos de la usuaria en un texto JSON legible (derecho de acceso y portabilidad). */
  const exportarDatos = useCallback(async () => {
    const db = await bd();
    const datos = {
      exportadoEl: new Date().toISOString(),
      habitos: await db.getAllAsync('SELECT * FROM habitos ORDER BY orden, id'),
      metas: await db.getAllAsync('SELECT * FROM metas ORDER BY habito_id, desde'),
      registros: await db.getAllAsync('SELECT * FROM registros ORDER BY habito_id, fecha'),
      ajustes: await db.getAllAsync('SELECT * FROM ajustes'),
    };
    return JSON.stringify(datos, null, 2);
  }, []);

  /** Derecho de supresión: borra todo, también el consentimiento y el recordatorio. */
  const borrarTodo = useCallback(async () => {
    const db = await bd();
    await db.execAsync('DELETE FROM registros; DELETE FROM metas; DELETE FROM habitos; DELETE FROM ajustes;');
    await cancelarRecordatorio();
    await cargar();
  }, [cargar]);

  const valor = useMemo(
    () => ({ cargado, hoy, habitos, registros, setValor, borrarValor, guardarHabito, eliminarHabito, ajustes, setAjuste, exportarDatos, borrarTodo }),
    [cargado, hoy, habitos, registros, setValor, borrarValor, guardarHabito, eliminarHabito, ajustes, setAjuste, exportarDatos, borrarTodo],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDatos(): Almacen {
  const c = useContext(Contexto);
  if (!c) throw new Error('useDatos debe usarse dentro de ProveedorDatos');
  return c;
}
