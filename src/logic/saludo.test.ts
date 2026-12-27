import { frase, limpiarNombre, titulo } from './saludo';

const HOY = '2026-12-28';

test('el título usa el nombre si lo hay', () => {
  expect(titulo('Caye')).toBe('Bienvenida, Caye!');
  expect(titulo('  Caye  ')).toBe('Bienvenida, Caye!');
  expect(titulo('')).toBe('Bienvenida!');
  expect(titulo(undefined)).toBe('Bienvenida!');
});

test('el nombre se limpia y se recorta', () => {
  expect(limpiarNombre('  Ana   María ')).toBe('Ana María');
  expect(limpiarNombre('x'.repeat(50)).length).toBe(20);
});

test('la frase depende de cómo va el día', () => {
  expect(frase({ habitos: 0, registradosHoy: 0, hayRojo: false }, HOY)).toContain('primer hábito');
  expect(frase({ habitos: 2, registradosHoy: 0, hayRojo: false }, HOY)).toMatch(/Lista para registrar|Cómo vas hoy|Un minuto/);
  expect(frase({ habitos: 2, registradosHoy: 1, hayRojo: false }, HOY)).toMatch(/Vas muy bien|Ya has dado/);
  expect(frase({ habitos: 2, registradosHoy: 2, hayRojo: false }, HOY)).toMatch(/muy bien|genial|constante/);
  expect(frase({ habitos: 2, registradosHoy: 2, hayRojo: true }, HOY)).toMatch(/anotado|apuntado/);
});

test('la frase es estable en el día y rota entre días', () => {
  const e = { habitos: 1, registradosHoy: 0, hayRojo: false };
  expect(frase(e, HOY)).toBe(frase(e, HOY));
  const dias = ['2026-12-28', '2026-12-29', '2026-12-30'];
  expect(new Set(dias.map((d) => frase(e, d))).size).toBe(3);
});
