import { TEXTO_POLITICA, VERSION_CONSENTIMIENTO } from './privacidad';

test('la política tiene secciones y la versión del consentimiento', () => {
  expect(VERSION_CONSENTIMIENTO).toBeTruthy();
  expect(TEXTO_POLITICA.length).toBeGreaterThan(5);
  expect(TEXTO_POLITICA.every((b) => b.titulo && b.texto)).toBe(true);
});
