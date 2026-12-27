import { mensajeDelDia } from './mensajes';

test('según la situación del día', () => {
  expect(mensajeDelDia(['sin_dato', 'sin_dato'])).toContain('Cuando quieras');
  expect(mensajeDelDia(['rojo', 'superverde'])).toContain('No pasa nada');
  expect(mensajeDelDia(['superverde', 'superverde'])).toContain('redondo');
  expect(mensajeDelDia(['verde', 'superverde'])).toContain('buen camino');
});
