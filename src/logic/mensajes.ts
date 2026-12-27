import { Nivel } from './habitos';

/**
 * Mensajes con plantillas (fase 1, sin IA). Tono de la guía: siempre amable y motivador,
 * sin consejos médicos ni culpa.
 */
export const mensajeDelDia = (niveles: Nivel[]): string => {
  const registrados = niveles.filter((n) => n !== 'sin_dato');
  if (registrados.length === 0) {
    return 'Cuando quieras, cuéntame cómo va tu día. Aquí no se juzga nada, solo se suma.';
  }
  if (registrados.includes('rojo')) {
    return 'No pasa nada, un día no define tu camino. Mañana empiezas de nuevo y tu mejor racha sigue ahí.';
  }
  if (registrados.every((n) => n === 'superverde')) {
    return '¡Qué día tan redondo! Todo en su sitio. Disfruta de lo que estás construyendo.';
  }
  return 'Vas por muy buen camino. Cada pequeño paso cuenta, y hoy has dado varios.';
};
