import { TipoHabito } from './habitos';

export interface Rangos {
  superverde: string;
  verde: string;
  rojo: string;
}

/** Texto de los tramos de cada color, para la vista previa del formulario de edición. */
export const rangosColor = (tipo: TipoHabito, media: number, meta: number): Rangos => {
  const tramo = (desde: number, hasta: number): string =>
    desde > hasta ? 'ninguno' : desde === hasta ? `${desde}` : `${desde} a ${hasta}`;

  if (tipo === 'evitar') {
    return {
      superverde: tramo(0, meta),
      verde: tramo(meta + 1, media),
      rojo: `${Math.max(media, meta) + 1} o más`,
    };
  }
  if (meta <= 0) return { superverde: '0 o más', verde: 'ninguno', rojo: 'ninguno' };
  const minimoVerde = Math.ceil(meta / 2);
  return {
    superverde: `${meta} o más`,
    verde: tramo(minimoVerde, meta - 1),
    rojo: tramo(0, minimoVerde - 1),
  };
};
