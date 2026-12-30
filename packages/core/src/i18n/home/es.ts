import type { HomeCopy } from './en';

export const ES_HOME: HomeCopy = {
  title: 'DeepVocab: di la palabra justa y la imagen cambia',
  description:
    'Mira qué significan las palabras del oficio antes de ponerlas en un prompt de IA. Doce de ellas convierten un caracol de plástico en una imagen terminada, en vivo en tu navegador.',
  heading: '¿Ves lo que falla? Tiene nombre.',
  lead: 'Un diccionario de palabras exactas para imágenes, interfaces, juegos y sonido. Busca la palabra, mira qué hace y dísela a tu IA.',
  picture: {
    bare: 'Un caracol en una calle, un juguete de plástico bajo una luz plana.',
    words: 'Un caracol en una calle, con una luz de día plana. Palabras en uso: {words}.',
    night: 'Un caracol en una calle de noche. Palabras en uso: {words}.',
    hint: 'Arrastra o usa las flechas para mirar alrededor.',
  },
  words: {
    'motivated-lighting': {
      does: 'La luz viene de algo que se ve',
      note: 'La luz plana ha desaparecido. Ahora ilumina la calle la lámpara que hay tras la ventana.',
    },
    'kelvin-color-temperature': {
      does: 'Lámparas cálidas, cielo frío',
      note: 'La luz de una lámpara es naranja y el cielo nocturno es azul. Kelvin es la escala con la que los fotógrafos lo miden.',
    },
    'subsurface-scattering': {
      does: 'La luz penetra en la piel y la concha',
      note: 'La luz entra en la concha, se reparte y vuelve a salir. La piel, la cera y las hojas hacen esto. Al juguete del principio le falta.',
    },
    'contact-shadows': {
      does: 'Las cosas tocan el suelo',
      note: 'Se oscurece donde el pie toca la piedra. Sin eso, el caracol parece flotar.',
    },
    fresnel: {
      does: 'El suelo mojado refleja en ángulo bajo',
      note: 'Mira una calle mojada a ras de suelo y se vuelve un espejo. Mírala desde arriba y verás piedra.',
    },
    'parallax-occlusion-mapping': {
      does: 'Lo plano gana profundidad de verdad',
      note: 'Las piedras y los pliegues de la piel se levantan de una superficie plana, y las piedras de delante tapan lo que hay detrás.',
    },
    'microfacet-roughness': {
      does: 'Pulido aquí, áspero allá',
      note: 'El agua queda lisa, la piedra sigue áspera y la piel se ve húmeda. El mismo brillo en todas partes es lo que parecía plástico.',
    },
    'rim-light': {
      does: 'Una línea de luz por detrás',
      note: 'Una farola detrás del caracol dibuja un borde brillante y lo separa del fondo.',
    },
    'volumetric-fog': {
      does: 'Aire que atrapa la luz',
      note: 'El aire es tan denso que se ve. Las casas lejanas se borran y la lámpara ilumina la bruma a su alrededor.',
    },
    'bokeh-depth-of-field': {
      does: 'Algo nítido, el resto suave',
      note: 'La cámara enfoca al caracol y las luces del fondo se funden en discos.',
    },
    bloom: {
      does: 'Lo brillante resplandece un poco',
      note: 'La luz muy intensa se derrama fuera de su borde, como en un objetivo real y en tu ojo. Lo que gana el resplandor lo pierde el punto brillante.',
    },
    'tone-mapping': {
      does: 'Contraste de cine, sin blancos quemados',
      note: 'La luz se ajusta a tu pantalla como lo hace la película: negros profundos y detalle dentro de la lámpara.',
    },
  },
  now: {
    open: 'Doce palabras han hecho esta imagen. Esto es lo que hace cada una.',
    bare: 'Un juguete de plástico bajo una luz plana. No hay ninguna palabra encendida.',
    empty:
      'Aquí no hay nada que encender. Estas palabras dicen que quieres una buena imagen y dejan que la IA adivine cómo.',
    done: 'Pulsa una palabra para quitarla o volver a ponerla. Arrastra la imagen para mirar alrededor.',
    off: 'Apagada. Púlsala otra vez para ver qué hace.',
    watch: 'Ver las doce',
    lampOff: 'La lámpara está apagada. Toca la ventana para encenderla.',
    lampStored: 'La lámpara estaba apagada, pero aquí está encendida.',
    lampOn: 'La lámpara vuelve a estar encendida.',
    compare: 'Arrastra la línea. A la izquierda está la misma escena sin tus palabras.',
    loading: 'Preparando la escena en vivo.',
    stored:
      'Este navegador no puede ejecutar la escena en vivo, así que ves imágenes guardadas de ella. Solo van en este orden.',
    order:
      'Las imágenes guardadas solo van en este orden, así que otras palabras han cambiado con ella.',
    lost: 'El controlador gráfico se ha reiniciado. La escena vuelve enseguida.',
    missing: 'Esa imagen guardada no se ha cargado.',
    retry: 'Intentar otra vez',
  },
  prompt: 'Tu prompt',
  more: 'Saber más',
  copyPrompt: 'Copiar prompt',
  promptCopied: 'Prompt copiado',
  compare: 'Comparar',
  compareEnd: 'Dejar de comparar',
  seam: 'Posición de la línea de comparación',
  without: 'Sin tus palabras',
  with: 'Con tus palabras',
  save: 'Guardar imagen',
  saved: 'Imagen guardada',
  failed: 'El navegador no lo ha permitido',
  made: {
    text: 'El caracol, la calle y cada textura se calculan en tu navegador a partir de fórmulas.',
    stored:
      'Son imágenes guardadas de una escena que otros navegadores calculan en vivo a partir de fórmulas.',
    link: 'Código fuente',
  },
};
