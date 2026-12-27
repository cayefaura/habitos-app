import {
  Habito,
  Registro,
  calcularRachas,
  calcularUnidades,
  evaluarValor,
  lunesDe,
  metaDemasiadoAlta,
  metaVigente,
  nivelGeneral,
} from './habitos';

describe('evaluarValor: evitar (media 8, meta 3)', () => {
  test.each([
    [0, 'superverde'],
    [3, 'superverde'],
    [4, 'verde'],
    [8, 'verde'],
    [9, 'rojo'],
  ])('%i cigarrillos -> %s', (valor, esperado) => {
    expect(evaluarValor('evitar', valor, 8, 3)).toBe(esperado);
  });
});

describe('evaluarValor: conseguir (meta 8)', () => {
  test.each([
    [8, 'superverde'],
    [10, 'superverde'],
    [4, 'verde'],
    [7, 'verde'],
    [3, 'rojo'],
    [0, 'rojo'],
  ])('%i vasos -> %s', (valor, esperado) => {
    expect(evaluarValor('conseguir', valor, 0, 8)).toBe(esperado);
  });
});

describe('metaVigente', () => {
  const metas = [
    { desde: '2026-12-01', media: 8, meta: 5 },
    { desde: '2026-12-20', media: 8, meta: 3 },
  ];
  test('antes del cambio vale la antigua y después la nueva', () => {
    expect(metaVigente(metas, '2026-12-15')?.meta).toBe(5);
    expect(metaVigente(metas, '2026-12-20')?.meta).toBe(3);
    expect(metaVigente(metas, '2026-12-21')?.meta).toBe(3);
  });
  test('antes de la primera meta no hay ninguna', () => {
    expect(metaVigente(metas, '2026-11-30')).toBeUndefined();
  });
});

describe('metaDemasiadoAlta', () => {
  test('avisa si meta >= media en evitar', () => {
    expect(metaDemasiadoAlta('evitar', 8, 8)).toBe(true);
    expect(metaDemasiadoAlta('evitar', 8, 3)).toBe(false);
    expect(metaDemasiadoAlta('conseguir', 0, 8)).toBe(false);
  });
});

describe('lunesDe', () => {
  test('cualquier día devuelve su lunes, también entre meses y años', () => {
    expect(lunesDe('2026-12-28')).toBe('2026-12-28'); // lunes
    expect(lunesDe('2027-01-03')).toBe('2026-12-28'); // domingo, otro año
    expect(lunesDe('2026-12-26')).toBe('2026-12-21'); // sábado
  });
});

describe('rachas', () => {
  test('rojo vuelve a 0 pero se conservan mejor racha y total', () => {
    const r = calcularRachas(['superverde', 'verde', 'verde', 'rojo', 'superverde', 'verde']);
    expect(r).toEqual({ actual: 2, mejor: 3, total: 5 });
  });
  test('sin dato ni rompe ni suma', () => {
    const r = calcularRachas(['verde', 'sin_dato', 'verde']);
    expect(r).toEqual({ actual: 2, mejor: 2, total: 2 });
  });
  test('sin unidades todo es 0', () => {
    expect(calcularRachas([])).toEqual({ actual: 0, mejor: 0, total: 0 });
  });
});

describe('hábito diario (tabaco, media 8, meta 3)', () => {
  const tabaco: Habito = {
    tipo: 'evitar',
    periodo: 'dia',
    metas: [{ desde: '2026-12-01', media: 8, meta: 3 }],
  };
  const registros: Registro[] = [
    { fecha: '2026-12-01', valor: 2 },
    { fecha: '2026-12-02', valor: 6 },
    { fecha: '2026-12-03', valor: 10 },
    { fecha: '2026-12-05', valor: 0 },
  ];
  const unidades = calcularUnidades(tabaco, registros, '2026-12-05');

  test('cada día lleva su color y el día sin registro queda sin dato', () => {
    expect(unidades.map((u) => u.nivel)).toEqual([
      'superverde',
      'verde',
      'rojo',
      'sin_dato',
      'superverde',
    ]);
  });
  test('la racha se reinicia tras el rojo', () => {
    expect(calcularRachas(unidades.map((u) => u.nivel))).toEqual({ actual: 1, mejor: 2, total: 3 });
  });
});

describe('cambiar la meta no repinta el pasado', () => {
  const h: Habito = {
    tipo: 'evitar',
    periodo: 'dia',
    metas: [
      { desde: '2026-12-01', media: 8, meta: 5 },
      { desde: '2026-12-20', media: 8, meta: 3 },
    ],
  };
  const r: Registro[] = [
    { fecha: '2026-12-15', valor: 4 },
    { fecha: '2026-12-21', valor: 4 },
  ];
  test('4 cigarrillos: súper verde con la meta antigua y verde con la nueva', () => {
    const u = calcularUnidades(h, r, '2026-12-21');
    expect(u[0].nivel).toBe('superverde');
    expect(u[u.length - 1].nivel).toBe('verde');
  });
});

describe('hábito semanal (deporte, meta 3 días por semana)', () => {
  const deporte: Habito = {
    tipo: 'conseguir',
    periodo: 'semana',
    metas: [{ desde: '2026-12-01', media: 0, meta: 3 }],
  };
  // Semanas: 30/11-06/12, 07/12-13/12, 14/12-20/12, 21/12-27/12
  const dias = (...f: string[]): Registro[] => f.map((fecha) => ({ fecha, valor: 1 }));
  const registros = [
    ...dias('2026-12-01', '2026-12-03', '2026-12-05'), // 3 -> cumplida
    ...dias('2026-12-08'), // 1 -> rojo
    ...dias('2026-12-15', '2026-12-17', '2026-12-19'), // 3 -> cumplida
    ...dias('2026-12-21', '2026-12-22'), // semana en curso, 2 de 3
  ];

  test('los días sueltos sin deporte no rompen nada; cuenta la semana', () => {
    const u = calcularUnidades(deporte, registros, '2026-12-23');
    expect(u.map((x) => x.nivel)).toEqual(['superverde', 'rojo', 'superverde', 'sin_dato']);
  });
  test('la semana en curso queda pendiente hasta cumplir la meta', () => {
    const u = calcularUnidades(deporte, registros, '2026-12-23');
    expect(u[3].enCurso).toBe(true);
    expect(calcularRachas(u.map((x) => x.nivel))).toEqual({ actual: 1, mejor: 1, total: 2 });
  });
  test('en cuanto se cumple la meta, la semana en curso ya cuenta', () => {
    const u = calcularUnidades(deporte, [...registros, ...dias('2026-12-23')], '2026-12-23');
    expect(u[3].nivel).toBe('superverde');
  });
  test('una semana que cruza de año se agrupa bien', () => {
    const r = dias('2026-12-29', '2027-01-01', '2027-01-02');
    const u = calcularUnidades(deporte, r, '2027-01-04');
    expect(u[0]).toMatchObject({ inicio: '2026-12-28', fin: '2027-01-03', valor: 3, nivel: 'superverde' });
  });
});

describe('hábito semanal de tipo evitar (alcohol, media 10, meta 4 a la semana)', () => {
  const alcohol: Habito = {
    tipo: 'evitar',
    periodo: 'semana',
    metas: [{ desde: '2026-12-01', media: 10, meta: 4 }],
  };
  test('semana en curso: pasarse de la media ya es rojo; si no, queda pendiente', () => {
    const pasada = calcularUnidades(alcohol, [{ fecha: '2026-12-22', valor: 11 }], '2026-12-23');
    expect(pasada[0].nivel).toBe('rojo');
    const bien = calcularUnidades(alcohol, [{ fecha: '2026-12-22', valor: 2 }], '2026-12-23');
    expect(bien[0].nivel).toBe('sin_dato');
  });
  test('semana cerrada: se evalúa con el total', () => {
    const u = calcularUnidades(alcohol, [{ fecha: '2026-12-15', valor: 3 }], '2026-12-23');
    expect(u[0].nivel).toBe('superverde');
  });
});

describe('calendario General', () => {
  test('ejemplo del documento: 1 + 0,5 + 0 + 1 = 62,5 % -> verde', () => {
    expect(nivelGeneral(['superverde', 'verde', 'rojo', 'superverde'])).toBe('verde');
  });
  test('umbrales', () => {
    expect(nivelGeneral(['superverde', 'superverde', 'superverde', 'verde'])).toBe('superverde'); // 87,5 %
    expect(nivelGeneral(['rojo', 'rojo', 'verde', 'sin_dato'])).toBe('rojo'); // 12,5 %
  });
  test('sin hábitos registrados no hay color', () => {
    expect(nivelGeneral([])).toBe('sin_dato');
  });
});

describe('casos límite', () => {
  test('sin registros no hay unidades', () => {
    const h: Habito = { tipo: 'conseguir', periodo: 'dia', metas: [{ desde: '2026-12-01', media: 0, meta: 8 }] };
    expect(calcularUnidades(h, [], '2026-12-10')).toEqual([]);
  });
  test('un registro anterior a cualquier meta queda sin dato', () => {
    const h: Habito = { tipo: 'conseguir', periodo: 'dia', metas: [{ desde: '2026-12-10', media: 0, meta: 8 }] };
    expect(calcularUnidades(h, [{ fecha: '2026-12-01', valor: 9 }], '2026-12-01')[0].nivel).toBe('sin_dato');
  });
});
