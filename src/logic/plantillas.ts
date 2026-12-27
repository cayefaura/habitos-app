import { TipoHabito, Periodo } from './habitos';

export interface PlantillaHabito {
  clave: string;
  nombre: string;
  tipo: TipoHabito;
  periodo: Periodo;
  control: 'contador' | 'sino';
  unidad: string;
  media: number;
  meta: number;
}

/** Sugerencias para empezar. Son solo valores iniciales del formulario: la usuaria fija los suyos. */
export const PLANTILLAS: PlantillaHabito[] = [
  { clave: 'tabaco', nombre: 'Tabaco', tipo: 'evitar', periodo: 'dia', control: 'contador', unidad: 'cigarrillos', media: 8, meta: 3 },
  { clave: 'alcohol', nombre: 'Alcohol', tipo: 'evitar', periodo: 'semana', control: 'contador', unidad: 'consumiciones', media: 10, meta: 4 },
  { clave: 'agua', nombre: 'Agua', tipo: 'conseguir', periodo: 'dia', control: 'contador', unidad: 'vasos', media: 0, meta: 8 },
  { clave: 'deporte', nombre: 'Deporte', tipo: 'conseguir', periodo: 'semana', control: 'sino', unidad: 'días', media: 0, meta: 3 },
  { clave: 'hobby', nombre: 'Mi hobby', tipo: 'conseguir', periodo: 'semana', control: 'sino', unidad: 'días', media: 0, meta: 3 },
];
