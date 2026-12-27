/**
 * Saludo de la pantalla Hoy: "Bienvenida, Caye!" y una frase corta que cambia con el día
 * y con cómo va la jornada. Tono de la guía: amable, sin presión.
 */

export interface EstadoDia {
  habitos: number; // hábitos creados
  registradosHoy: number; // de esos, los que ya tienen registro hoy
  hayRojo: boolean; // alguno de los registrados de hoy está en rojo
}

const MAX_NOMBRE = 20;

/** Limpia lo que escribe la usuaria: sin espacios sobrantes y de longitud razonable. */
export const limpiarNombre = (texto: string): string =>
  texto.replace(/\s+/g, ' ').trim().slice(0, MAX_NOMBRE).trim();

export const titulo = (nombre?: string): string => {
  const n = limpiarNombre(nombre ?? '');
  return n ? `Bienvenida, ${n}!` : 'Bienvenida!';
};

const SIN_HABITOS = ['Empieza cuando quieras: tu primer hábito te está esperando.'];

const NADA_REGISTRADO = [
  '¿Lista para registrar tu progreso?',
  '¿Cómo vas hoy?',
  'Un minuto para anotar tu día y ya está.',
];

const A_MEDIAS = [
  'Vas muy bien. ¿Cómo llevas el resto del día?',
  'Ya has dado un paso hoy. ¿Qué tal el resto?',
];

const TODO_BIEN = [
  'Lo estás haciendo muy bien. ¿Cómo vas hoy?',
  'Lo estás haciendo genial: cada día suma.',
  'Qué gusto verte tan constante.',
];

const TODO_ANOTADO_CON_ROJO = [
  'Hoy lo has anotado todo, y eso ya cuenta mucho.',
  'Estás aquí y lo has apuntado: eso es lo importante.',
];

const numeroDeDia = (iso: string): number => {
  const [a, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(a, m - 1, d) / 86_400_000);
};

export const frase = (estado: EstadoDia, hoy: string): string => {
  const lista =
    estado.habitos === 0
      ? SIN_HABITOS
      : estado.registradosHoy === 0
        ? NADA_REGISTRADO
        : estado.registradosHoy < estado.habitos
          ? A_MEDIAS
          : estado.hayRojo
            ? TODO_ANOTADO_CON_ROJO
            : TODO_BIEN;
  return lista[numeroDeDia(hoy) % lista.length];
};
