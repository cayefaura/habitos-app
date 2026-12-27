/** Versión del texto de consentimiento: si cambia, se vuelve a pedir. */
export const VERSION_CONSENTIMIENTO = '2026-12-borrador-2';

export const TEXTO_POLITICA: { titulo: string; texto: string }[] = [
  {
    titulo: 'Borrador',
    texto:
      'Este texto es un borrador de trabajo y no es asesoramiento jurídico. Antes de publicar la app hay que revisarlo con fuentes oficiales (Agencia Española de Protección de Datos, aepd.es, y el texto del RGPD) y completar los datos del responsable.',
  },
  {
    titulo: 'Quién es el responsable',
    texto: '[Nombre del responsable y contacto: pendiente de completar antes de publicar].',
  },
  {
    titulo: 'Qué datos se guardan',
    texto:
      'Los hábitos que tú creas (nombre, tipo, meta), lo que registras cada día (por ejemplo, cuántos cigarrillos o vasos de agua), el nombre o apodo con el que quieres que te saludemos (opcional) y tus ajustes. Estos datos pueden revelar información sobre tu salud, que la ley trata como una categoría especial. No se piden apellidos, peso, calorías ni ubicación; el nombre puede ser un apodo.',
  },
  {
    titulo: 'Dónde se guardan',
    texto:
      'Solo en tu teléfono. En esta versión no se envía nada a ningún servidor. Si en el futuro se añaden mensajes generados con inteligencia artificial, se te explicará antes qué resumen mínimo y anónimo se enviaría y tendrás que aceptarlo de nuevo.',
  },
  {
    titulo: 'Para qué se usan',
    texto: 'Para mostrarte tus colores, tus rachas y mensajes motivacionales. No se usan para publicidad ni se venden.',
  },
  {
    titulo: 'Con qué base',
    texto: 'Con tu consentimiento explícito, que puedes retirar en cualquier momento borrando tus datos desde Ajustes.',
  },
  {
    titulo: 'Tus derechos',
    texto:
      'Puedes exportar todos tus datos y borrarlos desde la pestaña Ajustes. Como los datos están en tu teléfono, al desinstalar la app también se eliminan.',
  },
  {
    titulo: 'Edad mínima',
    texto: 'La app es para personas de 16 años o más.',
  },
  {
    titulo: 'Esta app no da consejo médico',
    texto:
      'Los mensajes son de ánimo y no sustituyen a un profesional sanitario. Si te preocupa tu consumo de tabaco o alcohol, habla con tu médico o médica.',
  },
];
