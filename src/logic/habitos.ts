/**
 * Lógica de colores y rachas (módulo puro: sin pantallas ni base de datos).
 * Fechas siempre como texto "AAAA-MM-DD". Las semanas van de lunes a domingo.
 */

export type TipoHabito = 'evitar' | 'conseguir';
export type Periodo = 'dia' | 'semana';
export type Nivel = 'superverde' | 'verde' | 'rojo' | 'sin_dato';

/** Una meta con la fecha desde la que vale (así el historial no se repinta). */
export interface Meta {
  desde: string;
  media: number; // lo que hacía la usuaria antes (solo importa en "evitar")
  meta: number;
}

export interface Habito {
  tipo: TipoHabito;
  periodo: Periodo; // lo elige la usuaria en cada widget
  metas: Meta[];
}

export interface Registro {
  fecha: string;
  valor: number;
}

export interface Unidad {
  inicio: string;
  fin: string;
  valor: number | null; // null = sin registros
  nivel: Nivel;
  enCurso: boolean;
}

export interface Rachas {
  actual: number;
  mejor: number;
  total: number;
}

// ---------- Fechas (aritmética en UTC para evitar problemas de zona horaria) ----------

const aDias = (iso: string): number => {
  const [a, m, d] = iso.split('-').map(Number);
  return Date.UTC(a, m - 1, d) / 86400000;
};
const deDias = (n: number): string => new Date(n * 86400000).toISOString().slice(0, 10);

export const sumarDias = (iso: string, n: number): string => deDias(aDias(iso) + n);

export const lunesDe = (iso: string): string => {
  const diaSemana = (new Date(aDias(iso) * 86400000).getUTCDay() + 6) % 7; // lunes = 0
  return sumarDias(iso, -diaSemana);
};

// ---------- Metas ----------

/** Meta que valía en una fecha: la más reciente con desde <= fecha. */
export const metaVigente = (metas: Meta[], fecha: string): Meta | undefined => {
  let elegida: Meta | undefined;
  for (const m of metas) {
    if (m.desde <= fecha && (!elegida || m.desde > elegida.desde)) elegida = m;
  }
  return elegida;
};

// ---------- Color de un valor ----------

export const evaluarValor = (tipo: TipoHabito, valor: number, media: number, meta: number): Nivel => {
  if (tipo === 'evitar') {
    if (valor <= meta) return 'superverde';
    if (valor <= media) return 'verde';
    return 'rojo';
  }
  if (meta <= 0 || valor >= meta) return 'superverde';
  if (valor * 2 >= meta) return 'verde';
  return 'rojo';
};

// ---------- Unidades (días o semanas) ----------

/**
 * Convierte los registros en una lista cronológica de unidades (días o semanas)
 * desde la primera con registros hasta hoy, cada una con su color.
 * En una semana todavía en curso solo se da un color definitivo si ya está decidido:
 *  - conseguir: meta ya cumplida -> súper verde.
 *  - evitar: ya se pasó de la media -> rojo.
 * Si no, queda "sin_dato" (pendiente) y no rompe ni suma.
 */
export const calcularUnidades = (habito: Habito, registros: Registro[], hoy: string): Unidad[] => {
  if (registros.length === 0) return [];
  const primera = registros.reduce((min, r) => (r.fecha < min ? r.fecha : min), registros[0].fecha);
  const porSemana = habito.periodo === 'semana';
  const inicioDe = (f: string) => (porSemana ? lunesDe(f) : f);
  const largo = porSemana ? 7 : 1;

  const unidades: Unidad[] = [];
  for (let ini = inicioDe(primera); ini <= hoy; ini = sumarDias(ini, largo)) {
    const fin = sumarDias(ini, largo - 1);
    const enCurso = porSemana && hoy <= fin;
    const delPeriodo = registros.filter((r) => r.fecha >= ini && r.fecha <= fin);
    const valor = delPeriodo.length ? delPeriodo.reduce((s, r) => s + r.valor, 0) : null;
    const m = metaVigente(habito.metas, fin < hoy ? fin : hoy);

    let nivel: Nivel = 'sin_dato';
    if (valor !== null && m) {
      const nivelFinal = evaluarValor(habito.tipo, valor, m.media, m.meta);
      if (!enCurso) nivel = nivelFinal;
      else if (habito.tipo === 'conseguir' && nivelFinal === 'superverde') nivel = 'superverde';
      else if (habito.tipo === 'evitar' && nivelFinal === 'rojo') nivel = 'rojo';
    }
    unidades.push({ inicio: ini, fin, valor, nivel, enCurso });
  }
  return unidades;
};

// ---------- Rachas ----------

/**
 * Verde y súper verde suman y continúan; rojo vuelve la racha a 0;
 * sin dato ni rompe ni suma. Se conservan la mejor racha y el total de unidades buenas.
 */
export const calcularRachas = (niveles: Nivel[]): Rachas => {
  let actual = 0;
  let mejor = 0;
  let total = 0;
  for (const n of niveles) {
    if (n === 'superverde' || n === 'verde') {
      actual += 1;
      total += 1;
      if (actual > mejor) mejor = actual;
    } else if (n === 'rojo') {
      actual = 0;
    }
  }
  return { actual, mejor, total };
};

// ---------- Pestaña "General" del calendario ----------

/** Súper verde = 1, verde = 0,5, rojo o sin dato = 0. Media >= 75 % súper verde, >= 40 % verde. */
export const nivelGeneral = (niveles: Nivel[]): Nivel => {
  if (niveles.length === 0) return 'sin_dato';
  const puntos = niveles.reduce(
    (s, n) => s + (n === 'superverde' ? 1 : n === 'verde' ? 0.5 : 0),
    0,
  );
  const media = puntos / niveles.length;
  if (media >= 0.75) return 'superverde';
  if (media >= 0.4) return 'verde';
  return 'rojo';
};

/** El formulario de edición avisa cuando la meta no deja sitio para el verde. */
export const metaDemasiadoAlta = (tipo: TipoHabito, media: number, meta: number): boolean =>
  tipo === 'evitar' && meta >= media;
