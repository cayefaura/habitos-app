/** Utilidades de fechas con texto "AAAA-MM-DD" (hora local del móvil). */

export const NOMBRES_MES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
export const NOMBRES_DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

const dos = (n: number) => String(n).padStart(2, '0');

export const fechaLocal = (d: Date): string =>
  `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;

export const hoyISO = (): string => fechaLocal(new Date());

/** mes de 1 a 12 */
export const diasDelMes = (anio: number, mes: number): number => new Date(Date.UTC(anio, mes, 0)).getUTCDate();

/** Huecos antes del día 1 en una cuadrícula que empieza en lunes (0 a 6). */
export const huecosInicio = (anio: number, mes: number): number =>
  (new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay() + 6) % 7;

export const crearFecha = (anio: number, mes: number, dia: number): string =>
  `${anio}-${dos(mes)}-${dos(dia)}`;

export const mesAnterior = (anio: number, mes: number) => (mes === 1 ? { anio: anio - 1, mes: 12 } : { anio, mes: mes - 1 });
export const mesSiguiente = (anio: number, mes: number) => (mes === 12 ? { anio: anio + 1, mes: 1 } : { anio, mes: mes + 1 });

/** "domingo, 27 de diciembre" */
export const fechaLarga = (iso: string): string => {
  const [a, m, d] = iso.split('-').map(Number);
  const dia = (new Date(Date.UTC(a, m - 1, d)).getUTCDay() + 6) % 7;
  return `${NOMBRES_DIA[dia]}, ${d} de ${NOMBRES_MES[m - 1]}`;
};
