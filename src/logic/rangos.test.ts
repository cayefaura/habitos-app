import { evaluarValor } from './habitos';
import { rangosColor } from './rangos';

test('evitar: media 8 y meta 3', () => {
  expect(rangosColor('evitar', 8, 3)).toEqual({ superverde: '0 a 3', verde: '4 a 8', rojo: '9 o más' });
});
test('evitar: meta justo debajo de la media', () => {
  expect(rangosColor('evitar', 4, 3).verde).toBe('4');
});
test('evitar: meta igual o mayor que la media no deja verde', () => {
  expect(rangosColor('evitar', 5, 5).verde).toBe('ninguno');
  expect(rangosColor('evitar', 5, 7)).toEqual({ superverde: '0 a 7', verde: 'ninguno', rojo: '8 o más' });
});
test('conseguir: meta 8', () => {
  expect(rangosColor('conseguir', 0, 8)).toEqual({ superverde: '8 o más', verde: '4 a 7', rojo: '0 a 3' });
});
test('conseguir: metas pequeñas', () => {
  expect(rangosColor('conseguir', 0, 3)).toEqual({ superverde: '3 o más', verde: '2', rojo: '0 a 1' });
  expect(rangosColor('conseguir', 0, 1)).toEqual({ superverde: '1 o más', verde: 'ninguno', rojo: '0' });
});
test('los tramos coinciden con la función que colorea', () => {
  for (let v = 0; v <= 12; v++) {
    const n = evaluarValor('conseguir', v, 0, 5);
    const r = rangosColor('conseguir', 0, 5);
    // meta 5: súper verde 5 o más, verde 3 a 4, rojo 0 a 2
    expect(r).toEqual({ superverde: '5 o más', verde: '3 a 4', rojo: '0 a 2' });
    expect(n).toBe(v >= 5 ? 'superverde' : v >= 3 ? 'verde' : 'rojo');
  }
});
