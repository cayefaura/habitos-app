import { Habito } from './habitos';
import { nivelEnFecha, nivelGeneralEnFecha, resumir } from './calendario';

const agua: Habito = { tipo: 'conseguir', periodo: 'dia', metas: [{ desde: '2000-01-01', media: 0, meta: 8 }] };
const deporte: Habito = { tipo: 'conseguir', periodo: 'semana', metas: [{ desde: '2000-01-01', media: 0, meta: 3 }] };

test('un día de hábito semanal toma el color de su semana', () => {
  const r = resumir(deporte, { '2026-12-14': 1, '2026-12-16': 1, '2026-12-18': 1 }, '2026-12-27');
  expect(nivelEnFecha(r.unidades, '2026-12-15')).toBe('superverde');
  expect(nivelEnFecha(r.unidades, '2026-12-22')).toBe('sin_dato'); // semana sin datos
});
test('antes del primer registro no hay color', () => {
  const r = resumir(agua, { '2026-12-10': 8 }, '2026-12-27');
  expect(nivelEnFecha(r.unidades, '2026-12-01')).toBe('sin_dato');
});
test('General: media de los hábitos del día', () => {
  const a = resumir(agua, { '2026-12-10': 8 }, '2026-12-27');
  const b = resumir(agua, { '2026-12-10': 4 }, '2026-12-27');
  expect(nivelGeneralEnFecha([a, b], '2026-12-10')).toBe('superverde'); // (1 + 0,5) / 2 = 75 %
  expect(nivelGeneralEnFecha([a, b], '2026-12-02')).toBe('sin_dato');
});
