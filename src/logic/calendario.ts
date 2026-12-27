import { Habito, Nivel, Registro, Unidad, calcularRachas, calcularUnidades, nivelGeneral } from './habitos';

/** Color de un día: el de su día (hábitos diarios) o el de su semana (hábitos semanales). */
export const nivelEnFecha = (unidades: Unidad[], fecha: string): Nivel =>
  unidades.find((u) => u.inicio <= fecha && fecha <= u.fin)?.nivel ?? 'sin_dato';

export const aRegistros = (porFecha: Record<string, number>): Registro[] =>
  Object.entries(porFecha).map(([fecha, valor]) => ({ fecha, valor }));

export interface ResumenHabito {
  unidades: Unidad[];
  rachas: ReturnType<typeof calcularRachas>;
  nivelActual: Nivel;
}

export const resumir = (habito: Habito, porFecha: Record<string, number>, hoy: string): ResumenHabito => {
  const unidades = calcularUnidades(habito, aRegistros(porFecha), hoy);
  const niveles = unidades.map((u) => u.nivel);
  return {
    unidades,
    rachas: calcularRachas(niveles),
    nivelActual: unidades.length ? unidades[unidades.length - 1].nivel : 'sin_dato',
  };
};

/** Color de un día en la pestaña General: media de todos los hábitos ese día. */
export const nivelGeneralEnFecha = (resumenes: ResumenHabito[], fecha: string): Nivel => {
  const niveles = resumenes.map((r) => nivelEnFecha(r.unidades, fecha));
  if (niveles.every((n) => n === 'sin_dato')) return 'sin_dato';
  return nivelGeneral(niveles);
};
