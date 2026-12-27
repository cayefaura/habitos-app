import { crearFecha, diasDelMes, fechaLarga, fechaLocal, huecosInicio, mesAnterior, mesSiguiente } from './fechas';

test('días de cada mes, también bisiestos', () => {
  expect(diasDelMes(2026, 12)).toBe(31);
  expect(diasDelMes(2026, 2)).toBe(28);
  expect(diasDelMes(2028, 2)).toBe(29);
});
test('huecos antes del día 1 (lunes = 0)', () => {
  expect(huecosInicio(2026, 12)).toBe(1); // 1/12/2026 es martes
  expect(huecosInicio(2026, 6)).toBe(0); // 1/6/2026 es lunes
});
test('cambio de mes y de año', () => {
  expect(mesAnterior(2026, 1)).toEqual({ anio: 2025, mes: 12 });
  expect(mesSiguiente(2026, 12)).toEqual({ anio: 2027, mes: 1 });
});
test('formatos', () => {
  expect(crearFecha(2026, 3, 5)).toBe('2026-03-05');
  expect(fechaLocal(new Date(2026, 11, 27))).toBe('2026-12-27');
  expect(fechaLarga('2026-12-27')).toBe('domingo, 27 de diciembre');
});
