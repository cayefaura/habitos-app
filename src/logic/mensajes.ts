import { Habito, Nivel, Unidad, metaVigente } from './habitos';
import { ResumenHabito, resumir } from './calendario';

/**
 * Mensajes con plantillas (fase 1, sin IA). Tono de la guía: siempre amable y motivador,
 * sin consejos médicos ni culpa. Los textos vienen del documento "APP: propuestas de mensajes".
 *
 * Para cada situación hay varias frases; se elige una según el día, de modo que cambia de un día
 * a otro (sin repetir seguidas) pero no parpadea al volver a pintar la pantalla.
 */

export interface HabitoMensaje extends Habito {
  id: string;
  nombre: string;
}

export type Registros = Record<string, Record<string, number>>; // habitoId -> fecha -> valor

// ---------- Textos ----------

const PRIMER_DIA = [
  'Primer registro de {habito}, ¡ya está! Lo más difícil es arrancar y lo acabas de hacer 🌱',
  '¡Ya estás en marcha con {habito}! Sin prisa, ve sumando un día tras otro.',
  'Primer paso dado. Aquí nadie te juzga, solo vamos sumando lo que consigues ✨',
];

const DIA_CUMPLIDO_EVITAR = [
  '¡{racha} dentro de tu meta con {habito}! Se nota el esfuerzo. Mañana, a por otro 💪',
  'Hoy lo has bordado. Ya van {racha} y sigues sumando.',
  'Día redondo con {habito}. {racha} seguidos, y se construye justo con días como el de hoy ✨',
];

const DIA_CUMPLIDO_CONSEGUIR = [
  '¡Meta de {habito} cumplida hoy! Así da gusto 🙌',
  'Hoy has llegado a tu meta de {habito}, y ya llevas {racha} seguidos. ¡Qué bien!',
  'Objetivo cumplido. Ya van {racha} y cada día se te hace un poco más natural 🌿',
];

const DIA_VERDE = [
  'Hoy has rozado tu meta de {habito} y tu racha de {racha} sigue en pie. ¡Muy bien!',
  'No ha sido el día más redondo, pero ha sido un buen día. Lo que cuenta es la constancia: {racha} y subiendo.',
  'Vas por buen camino con {habito}. Si te apetece, mañana puedes apuntar un poquito más alto, a tu ritmo.',
];

const HITOS: Record<number, string> = {
  3: '¡Tres días seguidos con {habito}! Ya se empieza a notar el ritmo 🌱',
  7: '¡Una semana entera! Siete días seguidos: esto ya va pareciéndose a un hábito de verdad ✨',
  14: 'Dos semanas seguidas con {habito}. Y eso no es suerte, ¡es constancia tuya! 💪',
  30: '¡30 días! Un mes entero cuidándote a tu manera. Párate un momento y siéntete orgullosa: te lo has ganado.',
};

const SEMANA_CUMPLIDA = [
  '¡Semana cumplida! {hecho} de {meta} en {habito}, y ya llevas {racha} seguidas 🌿',
  'Meta de la semana conseguida. Lo que queda de semana, a disfrutarlo: ya está hecho.',
  '¡Meta semanal en el bolsillo! {racha} seguidas, y cada una cuenta ✨',
];

const SEMANA_EN_CURSO = [
  'Llevas {hecho} de {meta} esta semana en {habito}. Vas bien y aún te queda tiempo.',
  '{hecho} de {meta} y la semana todavía no ha terminado. Sin agobios: lo que importa es el conjunto.',
];

const DIA_SIN_SEMANAL = [
  'Hoy toca descansar y no pasa nada. Lo que cuenta es la semana: llevas {hecho} de {meta}. ¡Mañana, con calma!',
  'Un día sin {habito} no rompe nada. Tu semana sigue abierta y tú vas a tu ritmo 🤍',
  'Descansar también forma parte del plan. Esta semana llevas {hecho} de {meta}.',
];

const ROJO_EVITAR = [
  'Hoy no ha salido como querías, y no pasa nada. Tu mejor racha sigue siendo {mejor} y llevas {total} en total. Mañana, a empezar de nuevo 🌱',
  'Un día no borra todo lo que has conseguido: {total} en total y una mejor racha de {mejor}. Aquí seguimos.',
  'Lo de hoy se queda en hoy. Lo importante es que sigues aquí, y eso vale mucho 🤍',
];

const ROJO_CONSEGUIR = [
  'Hoy se ha hecho cuesta arriba llegar a tu meta de {habito}, y no pasa nada. Mañana es un día nuevo 🌿',
  'Hoy no ha sido tu mejor día con {habito}, pero tu mejor racha ({mejor}) sigue ahí, esperándote.',
];

const VUELTA_TRAS_ROJO = [
  '¡Has vuelto a tu meta de {habito}! Retomarlo también tiene mucho mérito 💪',
  'Día en verde después de uno difícil: esa es la clave, seguir. Nueva racha: {racha}.',
  'Qué alegría verte otra vez en tu meta. Un tropiezo no te define, lo que haces después sí ✨',
];

const MEJOR_RACHA = [
  '¡Récord personal con {habito}: {racha}! Nunca habías llegado tan lejos 🎉',
  '¡Has superado tu mejor racha! {racha} seguidas y con ganas de más.',
];

const APOYO = [
  'Estos días se ha hecho más difícil con {habito}, y es normal. Si notas que te cuesta mucho, hablar con tu médico o médica puede ayudarte. Aquí seguimos contigo 🤍',
  'Gracias por seguir anotando, también en los días difíciles. Si te apetece un empujoncito extra, tu centro de salud puede orientarte. Un paso pequeño hoy también cuenta.',
];

const RESUMEN_TODO_SUPERVERDE = [
  '¡Menudo día redondo! Todo en su sitio. Disfruta de lo que estás construyendo ✨',
  'Hoy lo has hecho todo genial. Descansa con la cabeza tranquila 🌿',
];

const RESUMEN_MEZCLA = [
  'Vas por muy buen camino. Cada pequeño paso cuenta, y hoy has dado unos cuantos.',
  'Un buen día. No hace falta que sea perfecto para que sume.',
];

const RESUMEN_ALGUN_ROJO = [
  'No pasa nada, un día no define tu camino. Mañana será otro y tu mejor racha sigue ahí.',
];

const SIN_REGISTRAR = [
  'Cuando quieras, cuéntame qué tal va tu día. Aquí nadie juzga, solo se suma.',
];

const VARIOS_DIAS_SIN_REGISTRAR = [
  'Te echamos de menos 🤍 Cuando te apetezca, retomamos. Cualquier día es bueno para volver.',
  'Sin prisa: tu progreso sigue aquí. Anota hoy lo que quieras, aunque sea poco.',
  'Hace unos días que no te vemos por aquí. No pasa nada, tu mejor racha de {mejor} sigue guardada 🌱',
];

// ---------- Utilidades ----------

const numeroDeDia = (iso: string): number => {
  const [a, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(a, m - 1, d) / 86_400_000);
};

const hash = (texto: string): number => {
  let h = 0;
  for (let i = 0; i < texto.length; i += 1) h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  return h;
};

/** "Tabaco" -> "tabaco" (solo si la única mayúscula es la inicial; "Yoga con Ana" se queda igual). */
export const nombreEnFrase = (nombre: string): string => {
  const n = nombre.trim();
  if (!n) return n;
  const resto = n.slice(1);
  return resto === resto.toLowerCase() ? n[0].toLowerCase() + resto : n;
};

const num = (n: number): string => String(Math.round(n * 100) / 100).replace('.', ',');

const cuenta = (n: number, periodo: 'dia' | 'semana'): string => {
  const [uno, varios] = periodo === 'semana' ? ['semana', 'semanas'] : ['día', 'días'];
  return `${n} ${n === 1 ? uno : varios}`;
};

interface Huecos {
  habito?: string;
  racha?: string;
  mejor?: string;
  total?: string;
  hecho?: string;
  meta?: string;
}

/** Elige una variante según el día (rota sin repetir seguidas) y rellena los huecos. */
const elegir = (variantes: string[], hoy: string, clave: string, huecos: Huecos = {}): string => {
  const validas = variantes.filter((v) =>
    Object.entries(huecos).every(([k, valor]) => !v.includes(`{${k}}`) || valor !== undefined),
  );
  const lista = validas.length ? validas : variantes;
  const texto = lista[(numeroDeDia(hoy) + hash(clave)) % lista.length];
  return texto.replace(/\{(\w+)\}/g, (hueco, k: string) => huecos[k as keyof Huecos] ?? hueco);
};

// ---------- Selección de la situación ----------

interface Fila {
  h: HabitoMensaje;
  r: ResumenHabito;
  u: Unidad; // la unidad (día o semana) que contiene hoy
  i: number;
  valorHoy: number;
  meta: number;
}

const hechoYMeta = (f: Fila) => ({ hecho: num(f.u.valor ?? 0), meta: num(f.meta) });

const rachaTexto = (f: Fila, n: number) => cuenta(n, f.h.periodo);

const tresDiasEnRojo = (f: Fila, hoy: string): boolean => {
  if (f.h.tipo !== 'evitar' || f.h.periodo !== 'dia') return false;
  const base = numeroDeDia(hoy);
  return [0, 1, 2].every((atras) => {
    const u = f.r.unidades.find((x) => numeroDeDia(x.inicio) === base - atras);
    return u?.nivel === 'rojo';
  });
};

const esBueno = (n: Nivel) => n === 'verde' || n === 'superverde';

/** Mejor racha de las ya terminadas por un rojo (la racha en curso no cuenta como "récord anterior"). */
const mejorRachaCerrada = (niveles: Nivel[]): number => {
  let actual = 0;
  let mejor = 0;
  for (const n of niveles) {
    if (esBueno(n)) actual += 1;
    else if (n === 'rojo') {
      mejor = Math.max(mejor, actual);
      actual = 0;
    }
  }
  return mejor;
};

/** Días desde el último registro de cualquier hábito (0 si no hay ninguno). */
const diasSinRegistrar = (registros: Registros, hoy: string): number => {
  let ultima = '';
  for (const porFecha of Object.values(registros)) {
    for (const fecha of Object.keys(porFecha)) if (fecha <= hoy && fecha > ultima) ultima = fecha;
  }
  return ultima ? numeroDeDia(hoy) - numeroDeDia(ultima) : 0;
};

export const mensajeDelDia = (habitos: HabitoMensaje[], registros: Registros, hoy: string): string => {
  const resumenes = habitos.map((h) => resumir(h, registros[h.id] ?? {}, hoy));

  const filas: Fila[] = [];
  habitos.forEach((h, k) => {
    const valorHoy = registros[h.id]?.[hoy];
    const r = resumenes[k];
    const i = r.unidades.findIndex((x) => x.inicio <= hoy && hoy <= x.fin);
    if (valorHoy === undefined || i < 0) return;
    filas.push({ h, r, u: r.unidades[i], i, valorHoy, meta: metaVigente(h.metas, hoy)?.meta ?? 0 });
  });

  // Nada registrado hoy
  if (filas.length === 0) {
    const dias = diasSinRegistrar(registros, hoy);
    const mejor = Math.max(0, ...resumenes.map((r) => r.rachas.mejor));
    if (dias >= 3) {
      return elegir(VARIOS_DIAS_SIN_REGISTRAR, hoy, 'varios', { mejor: mejor > 0 ? num(mejor) : undefined });
    }
    return elegir(SIN_REGISTRAR, hoy, 'sin');
  }

  const huecosDe = (f: Fila): Huecos => ({
    habito: nombreEnFrase(f.h.nombre),
    racha: rachaTexto(f, f.r.rachas.actual),
    mejor: f.r.rachas.mejor > 0 ? rachaTexto(f, f.r.rachas.mejor) : undefined,
    total: f.r.rachas.total > 0 ? rachaTexto(f, f.r.rachas.total) : undefined,
    ...hechoYMeta(f),
  });

  // 1. Varios días seguidos por encima de la meta: sugerencia amable de apoyo
  const apoyo = filas.find((f) => tresDiasEnRojo(f, hoy));
  if (apoyo) return elegir(APOYO, hoy, `apoyo${apoyo.h.id}`, huecosDe(apoyo));

  // 2. Varios hábitos y alguno en rojo: mensaje general, sin señalar ninguno
  if (filas.length >= 2 && filas.some((f) => f.u.nivel === 'rojo')) {
    return elegir(RESUMEN_ALGUN_ROJO, hoy, 'rojo');
  }

  // 3. Un solo hábito registrado y en rojo
  const rojo = filas.find((f) => f.u.nivel === 'rojo');
  if (rojo) {
    const variantes = rojo.h.tipo === 'evitar' ? ROJO_EVITAR : ROJO_CONSEGUIR;
    return elegir(variantes, hoy, `rojo${rojo.h.id}`, huecosDe(rojo));
  }

  // 4. Momentos especiales
  for (const f of filas) {
    const huecos = huecosDe(f);
    const diario = f.h.periodo === 'dia';
    const bueno = esBueno(f.u.nivel);
    const mejorAntes = mejorRachaCerrada(f.r.unidades.slice(0, f.i).map((x) => x.nivel));
    if (bueno && f.r.rachas.actual > mejorAntes && mejorAntes >= 3) {
      return elegir(MEJOR_RACHA, hoy, `mejor${f.h.id}`, huecos);
    }
    if (diario && bueno && HITOS[f.r.rachas.actual]) {
      return HITOS[f.r.rachas.actual].replace(/\{(\w+)\}/g, (hueco, k: string) => huecos[k as keyof Huecos] ?? hueco);
    }
    const ayer = f.r.unidades[f.i - 1];
    if (diario && bueno && ayer?.nivel === 'rojo' && numeroDeDia(ayer.fin) === numeroDeDia(hoy) - 1) {
      return elegir(VUELTA_TRAS_ROJO, hoy, `vuelta${f.h.id}`, huecos);
    }
    if (!diario && f.u.nivel === 'superverde') {
      return elegir(SEMANA_CUMPLIDA, hoy, `semana${f.h.id}`, huecos);
    }
    if (f.r.unidades.length === 1 && bueno) {
      return elegir(PRIMER_DIA, hoy, `primer${f.h.id}`, huecos);
    }
  }

  // 5. Varios hábitos: resumen del día
  if (filas.length >= 2) {
    const todoSuper = filas.every((f) => f.u.nivel === 'superverde');
    return todoSuper
      ? elegir(RESUMEN_TODO_SUPERVERDE, hoy, 'todo')
      : elegir(RESUMEN_MEZCLA, hoy, 'mezcla');
  }

  // 6. Un solo hábito
  const f = filas[0];
  const huecos = huecosDe(f);
  if (f.h.periodo === 'dia') {
    if (f.u.nivel === 'superverde') {
      return elegir(f.h.tipo === 'evitar' ? DIA_CUMPLIDO_EVITAR : DIA_CUMPLIDO_CONSEGUIR, hoy, `dia${f.h.id}`, huecos);
    }
    return elegir(DIA_VERDE, hoy, `verde${f.h.id}`, huecos);
  }
  if (f.h.tipo === 'conseguir') {
    return f.valorHoy === 0
      ? elegir(DIA_SIN_SEMANAL, hoy, `sin${f.h.id}`, huecos)
      : elegir(SEMANA_EN_CURSO, hoy, `curso${f.h.id}`, huecos);
  }
  return elegir(RESUMEN_MEZCLA, hoy, 'mezcla');
};
