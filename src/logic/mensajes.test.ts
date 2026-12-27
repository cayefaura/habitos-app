import { mensajeDelDia, nombreEnFrase, HabitoMensaje, Registros } from './mensajes';
import { sumarDias } from './habitos';

const HOY = '2026-12-16'; // miércoles

const tabaco: HabitoMensaje = {
  id: 'tabaco', nombre: 'Tabaco', tipo: 'evitar', periodo: 'dia',
  metas: [{ desde: '2000-01-01', media: 10, meta: 5 }],
};
const agua: HabitoMensaje = {
  id: 'agua', nombre: 'Agua', tipo: 'conseguir', periodo: 'dia',
  metas: [{ desde: '2000-01-01', media: 0, meta: 8 }],
};
const deporte: HabitoMensaje = {
  id: 'deporte', nombre: 'Deporte', tipo: 'conseguir', periodo: 'semana',
  metas: [{ desde: '2000-01-01', media: 0, meta: 3 }],
};

/** Registros de `valores` para días consecutivos que terminan en `fin` (el último valor es el de `fin`). */
const serie = (valores: number[], fin = HOY): Record<string, number> =>
  Object.fromEntries(valores.map((v, i) => [sumarDias(fin, i - (valores.length - 1)), v]));

const reg = (h: HabitoMensaje, valores: number[], fin = HOY): Registros => ({ [h.id]: serie(valores, fin) });

describe('situaciones de un solo hábito', () => {
  test('nada registrado nunca', () => {
    expect(mensajeDelDia([tabaco], {}, HOY)).toContain('Cuando quieras');
  });

  test('varios días sin registrar', () => {
    const m = mensajeDelDia([tabaco], reg(tabaco, [3, 3, 3, 3], sumarDias(HOY, -4)), HOY);
    expect(m).toMatch(/echamos de menos|Sin prisa|Hace unos días/);
  });

  test('uno o dos días sin registrar siguen con el mensaje normal', () => {
    expect(mensajeDelDia([tabaco], reg(tabaco, [3, 3], sumarDias(HOY, -2)), HOY)).toContain('Cuando quieras');
  });

  test('primer registro', () => {
    expect(mensajeDelDia([agua], reg(agua, [8]), HOY)).toMatch(/Primer|marcha/);
  });

  test('día cumplido evitar y conseguir', () => {
    const m = mensajeDelDia([tabaco], reg(tabaco, [4, 4, 5, 5], HOY), HOY);
    expect(m).toMatch(/tabaco/i);
    expect(m).toContain('4 días');
    expect(mensajeDelDia([agua], reg(agua, [8, 9, 8, 8], HOY), HOY)).toMatch(/4 seguidos|agua/i);
  });

  test('día en verde', () => {
    // racha de 5 con hoy en verde: ni hito ni récord (la mejor racha aún está en curso)
    const m = mensajeDelDia([tabaco], reg(tabaco, [3, 3, 3, 3, 8].slice(0, 5), HOY), HOY);
    expect(m).toMatch(/rozado|buen día|buen camino/);
  });

  test('hito de 3, 7, 14 y 30 días', () => {
    expect(mensajeDelDia([tabaco], reg(tabaco, [3, 3, 3]), HOY)).toContain('Tres días');
    expect(mensajeDelDia([tabaco], reg(tabaco, Array(7).fill(3)), HOY)).toContain('semana entera');
    expect(mensajeDelDia([tabaco], reg(tabaco, Array(14).fill(3)), HOY)).toContain('Dos semanas');
    expect(mensajeDelDia([tabaco], reg(tabaco, Array(30).fill(3)), HOY)).toContain('30 días');
  });

  test('día rojo en evitar: usa mejor racha y total', () => {
    const m = mensajeDelDia([tabaco], reg(tabaco, [3, 3, 3, 3, 15]), HOY);
    expect(m).toMatch(/4 días/);
    expect(m).not.toContain('{');
  });

  test('día rojo sin historia no menciona rachas vacías', () => {
    for (let d = 0; d < 6; d += 1) {
      const m = mensajeDelDia([tabaco], reg(tabaco, [15]), sumarDias(HOY, d));
      expect(m).not.toContain('{');
      expect(m).not.toContain('0 días');
    }
  });

  test('día rojo en conseguir', () => {
    expect(mensajeDelDia([agua], reg(agua, [1]), HOY)).toMatch(/cuesta arriba|mejor día/);
  });

  test('vuelta tras un día rojo', () => {
    const m = mensajeDelDia([agua], reg(agua, [8, 8, 8, 8, 1, 8]), HOY);
    expect(m).toMatch(/vuelto|después de uno difícil|otra vez/);
  });

  test('récord de racha', () => {
    // racha previa de 4, hhoy 5 con una racha anterior...
    const valores = [3, 3, 3, 3, 15, 3, 3, 3, 3, 3]; // mejor previa = 4, ahora 5
    const m = mensajeDelDia([tabaco], reg(tabaco, valores), HOY);
    expect(m).toMatch(/Récord|superado tu mejor racha/);
    expect(m).toContain('5 días');
  });

  test('tres días seguidos por encima de la meta: sugerencia amable de apoyo', () => {
    const m = mensajeDelDia([tabaco], reg(tabaco, [3, 3, 15, 15, 15]), HOY);
    expect(m).toMatch(/médico|centro de salud/);
    expect(m).not.toMatch(/diagn|tratamiento|medicaci/i);
  });

  test('dos días rojos todavía no activan el apoyo', () => {
    expect(mensajeDelDia([tabaco], reg(tabaco, [3, 3, 3, 15, 15]), HOY)).not.toMatch(/médico|centro de salud/);
  });

  test('el apoyo solo aplica a hábitos de evitar', () => {
    expect(mensajeDelDia([agua], reg(agua, [1, 1, 1, 1]), HOY)).not.toMatch(/médico|centro de salud/);
  });
});

describe('hábitos semanales', () => {
  test('semana cumplida', () => {
    const regs: Registros = { deporte: { '2026-12-14': 1, '2026-12-15': 1, '2026-12-16': 1 } };
    const m = mensajeDelDia([deporte], regs, HOY);
    expect(m).toMatch(/Semana cumplida|Meta de la semana|Meta semanal/);
  });

  test('semana en curso muestra lo hecho y la meta', () => {
    const regs: Registros = { deporte: { '2026-12-14': 1, '2026-12-16': 1 } };
    const m = mensajeDelDia([deporte], regs, HOY);
    expect(m).toContain('2 de 3');
  });

  test('día sin hacerlo en un hábito semanal', () => {
    const regs: Registros = { deporte: { '2026-12-14': 1, '2026-12-16': 0 } };
    const m = mensajeDelDia([deporte], regs, HOY);
    expect(m).toMatch(/descans|Un día sin|Descansar/i);
    expect(m).toContain('1 de 3');
  });
});

describe('varios hábitos', () => {
  test('todo en súper verde', () => {
    const regs = { ...reg(tabaco, [3, 3]), ...reg(agua, [9, 9]) };
    expect(mensajeDelDia([tabaco, agua], regs, HOY)).toMatch(/redondo|genial/);
  });

  test('mezcla de verdes', () => {
    const regs = { ...reg(tabaco, [3, 8]), ...reg(agua, [9, 9]) };
    expect(mensajeDelDia([tabaco, agua], regs, HOY)).toMatch(/buen camino|buen día/);
  });

  test('algún rojo: mensaje general', () => {
    const regs = { ...reg(tabaco, [3, 15]), ...reg(agua, [9, 9]) };
    expect(mensajeDelDia([tabaco, agua], regs, HOY)).toContain('un día no define tu camino');
  });

  test('hábitos sin registro hoy no cuentan', () => {
    const regs = { ...reg(agua, [9, 9]) };
    expect(mensajeDelDia([tabaco, agua], regs, HOY)).toMatch(/agua|seguidos|Ya van/i);
  });
});

describe('forma del texto', () => {
  test('nunca quedan huecos sin rellenar ni más de un emoji', () => {
    const escenarios: Registros[] = [
      reg(tabaco, [3]), reg(tabaco, [3, 3, 3]), reg(tabaco, [15]), reg(tabaco, [3, 15, 15, 15]),
      reg(tabaco, [3, 3, 3, 3, 15, 3, 3, 3, 3, 3]), reg(tabaco, [8, 8]), reg(tabaco, [3, 3], sumarDias(HOY, -5)),
    ];
    for (let d = 0; d < 10; d += 1) {
      const hoy = sumarDias(HOY, d);
      for (const e of escenarios) {
        const m = mensajeDelDia([tabaco, agua], e, hoy);
        expect(m).not.toMatch(/\{\w+\}/);
        expect((m.match(/\p{Extended_Pictographic}/gu) ?? []).length).toBeLessThanOrEqual(1);
      }
    }
  });

  test('es estable en el mismo día y cambia al siguiente', () => {
    const regs = reg(agua, [9, 9, 9, 9]);
    const a = mensajeDelDia([agua], regs, HOY);
    expect(mensajeDelDia([agua], regs, HOY)).toBe(a);
    const siguientes = new Set([0, 1, 2].map((d) => mensajeDelDia([agua], reg(agua, [9, 9, 9, 9], sumarDias(HOY, d)), sumarDias(HOY, d))));
    expect(siguientes.size).toBeGreaterThan(1);
  });

  test('el nombre queda natural dentro de la frase', () => {
    expect(nombreEnFrase('Tabaco')).toBe('tabaco');
    expect(nombreEnFrase('Yoga con Ana')).toBe('Yoga con Ana');
    expect(nombreEnFrase('  Agua ')).toBe('agua');
  });
});
