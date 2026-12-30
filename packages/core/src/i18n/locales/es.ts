/**
 * Español · paquete de localización completo.
 *
 * Los términos canónicos de oficio (`VocabTerm.term`) se mantienen en inglés
 * para que funcionen directamente en prompts de IA y búsquedas; toda la
 * interfaz, explicaciones, quejas cotidianas, especímenes y recetas están
 * redactados en español natural e internacional.
 */
import type { LocalePack } from '../types';
import { ES_EYE } from '../eye/es';

export const localePack: LocalePack = {
  locale: 'es',
  ui: {
    meta: { appName: 'DeepVocab', title: 'DeepVocab: las palabras para lo que se ve mal' },
    nav: {
      source: 'Código fuente',
    },
    wall: {
      groups: {
        graphics: 'Luz y 3D',
        gamefeel: 'Game Feel',
        design: 'UI y tipografía',
        motion: 'Movimiento',
        audio: 'Audio',
      },
    },
    word: {
      specimen: 'Ejemplar en vivo',
      copy: 'Copiar prompt',
      copied: 'Prompt copiado',
      copyCode: 'Copiar para código',
      copyImage: 'Copiar para imagen',
      addPack: 'Añadir al paquete',
      inPack: 'En tu paquete',
      proof: 'Verla en una prueba A/B a ciegas',
      proofImages: 'Comparar dos imágenes de IA',
      live: 'Volver al ejemplar',
      related: 'Por dónde seguir',
      how: 'Cómo funciona',
      pitfall: 'Cuándo no usarla',
      math: 'Las matemáticas',
      aliases: 'También se llama',
      walk: 'Otras palabras',
      previous: 'Palabra anterior',
      next: 'Palabra siguiente',
    },
    scene: {
      before: 'Antes',
      after: 'Después',
      reset: 'Restablecer vista',
      drag: 'Arrastra la línea para comparar y la imagen para mirar alrededor.',
      compare: 'Arrastra la línea para comparar.',
      handle: 'Arrastra el control redondo.',
      orbit: 'Arrastra o usa las flechas para mirar alrededor',
      retry: 'Reintentar 3D',
      stored: 'Este navegador no puede ejecutar la escena en vivo; estas son imágenes guardadas',
    },
    pack: {
      title: 'Paquete de prompts',
      lead: 'Las palabras que has reunido, en una sola instrucción precisa.',
      copy: 'Copiar paquete',
      share: 'Copiar enlace',
      clear: 'Vaciar',
      remove: 'Quitar',
      empty: 'Aquí no hay nada todavía. Añade palabras desde sus páginas o elige una receta.',
      shared: 'Estas palabras venían en el enlace. Tu paquete sigue guardado.',
      overloadWarning:
        'Más de {max} términos. De tres a seis es un buen comienzo: quita los que no cambien el resultado.',
      recipes: 'Abrir las recetas',
    },
    routes: {
      title: 'Recetas',
      lead: 'Algunas quejas necesitan varias palabras. Una receta las da en el orden que funciona.',
      verify: 'Verificar',
      back: 'Todas las recetas',
    },
    common: {
      close: 'Cerrar',
      copied: 'Copiado ✓',
      failed: 'El navegador no lo ha permitido',
    },
    eye: ES_EYE,
    ab: {
      title: 'Pruebas A/B a ciegas',
      split: 'Comparar',
      plainTag: 'Prompt simple',
      deepTag: 'Con las palabras del oficio',
      without: 'Sin ellas',
      with: 'Con ellas',
      score: 'Nota a ciegas: {before} sin las palabras, {after} con ellas',
      basePrompt: 'Lo que se pidió en ambos',
      verdict: 'Lo que dijo {judge}',
      openPlain: 'Abrir la versión sin las palabras',
      openDeep: 'Abrir la versión con las palabras',
      loading: 'Cargando app en vivo…',
      compare: 'Comparativa prompt simple vs +DeepVocab. Usa las flechas izquierda y derecha.',
      explain:
        'Un modelo hizo cada encargo dos veces, con y sin las palabras del oficio. Otro puntuó ambos sin saber cuál era cuál. De {total} pares, {wins} salieron mejor con las palabras, {ties} quedó en empate y {losses} salieron peor.',
      plainLine: 'Lo que se dijo en su lugar en el simple',
      record: 'Todos los pares puntuados',
      recordNote:
        'Cada par se hizo una sola vez, y los puntos premiaban justo el oficio que piden las palabras. Una nota más alta indica que las palabras se entendieron, no que toda la aplicación sea mejor. Son dos pruebas distintas. En {skillTotal} pares el modelo tenía el archivo de skill completo: {skillWins} mejores, {skillLosses} peor. En los otros {lineTotal} tenía de una a tres líneas: {lineWins} mejores, {lineTies} empate, {lineLosses} peores.',
      recordSkill: 'Con el archivo de skill completo',
      recordLines: 'Con una a tres líneas',
    },
  },
  domains: {
    graphics: {
      name: 'Gráficos 3D y renderizado en tiempo real',
      shortName: 'Gráficos 3D',
      tagline:
        'Sigue un brillo desde la fuente de luz hasta el píxel final y encájalo en el presupuesto de un fotograma.',
      categories: {
        'lighting-gi': {
          name: 'Iluminación e iluminación global',
          description: 'Coloca las fuentes y sigue la luz mientras rebota por toda la habitación.',
        },
        'shadows-occlusion': {
          name: 'Sombras y oclusión',
          description:
            'Lee la distancia bajo un pie a partir del ancho y la posición de su sombra.',
        },
        reflections: {
          name: 'Reflejos',
          description:
            'Mantén los objetos reflejados en su sitio cuando la cámara pasa junto a ellos.',
        },
        'pbr-materials': {
          name: 'Materiales PBR y superficies',
          description:
            'Moldea los brillos, el relieve y el desgaste que distinguen el latón del plástico pintado.',
        },
        'geometry-culling': {
          name: 'Geometría y descarte',
          description: 'Invierte triángulos en siluetas visibles y aristas que atrapen la luz.',
        },
        'atmosphere-sky': {
          name: 'Atmósfera y cielo',
          description: 'Lleva la luz del sol a través de bruma, nubes y haces de polvo.',
        },
        water: {
          name: 'Agua',
          description: 'Conecta el oleaje de la superficie con los patrones de luz en el fondo.',
        },
        'post-camera': {
          name: 'Posprocesado y cámara',
          description:
            'Controla el enfoque y la exposición desde un interior en penumbra hasta una ventana soleada.',
        },
        composition: {
          name: 'Composición y contornos',
          description:
            'Ordena lo oscuro, lo claro y los contornos antes de dedicar tiempo al detalle.',
        },
      },
    },
    design: {
      name: 'UI, tipografía y diseño visual',
      shortName: 'Diseño',
      tagline:
        'Las palabras que separan un «haz que destaque» de interfaces que se leen de un vistazo.',
      categories: {
        'layout-geometry': {
          name: 'Composición y geometría',
          description:
            'Dónde se coloca cada elemento, cómo se alinea al ojo en lugar de a la regla y qué espacio lo rodea.',
        },
        'hierarchy-contrast': {
          name: 'Jerarquía y contraste',
          description:
            'Qué ve el ojo primero, qué ve después y qué ignora, diseñado con valor, peso y agrupación.',
        },
        'typography-rhythm': {
          name: 'Tipografía y ritmo',
          description:
            'Longitud de línea, escala, espaciado y los pequeños detalles que hacen que leer sea sin esfuerzo.',
        },
        'surfaces-color': {
          name: 'Superficies y color',
          description:
            'Elevación, capas tonales, bordes y un sistema de color donde cada tono comunica algo.',
        },
        'interaction-systems': {
          name: 'Sistemas de interacción',
          description:
            'Las leyes y estados que hacen una interfaz predecible al apuntar, elegir y deshacer.',
        },
        'structure-findability': {
          name: 'Estructura y búsqueda',
          description:
            'Cómo se agrupan, se nombran y se ponen lado a lado las cosas para encontrar una y comparar muchas.',
        },
        'mistake-proofing': {
          name: 'A prueba de errores',
          description:
            'Controles, alarmas y estados dispuestos para que el gesto equivocado sea difícil de hacer y fácil de ver.',
        },
      },
    },
    gamefeel: {
      name: 'Game Feel, animación y construcción de mundos',
      shortName: 'Game Feel',
      tagline: 'Mide un salto, siente un golpe, lee un mundo.',
      categories: {
        'controls-kinesthetics': {
          name: 'Controles y movimiento',
          description: 'Desde que pulsas el botón hasta el arco completo del salto.',
        },
        'impact-camera': {
          name: 'Impacto y cámara',
          description: 'Dale peso a cada golpe y mantén despejado el camino por delante.',
        },
        'world-building-kits': {
          name: 'Construcción de mundos y kits modulares',
          description:
            'Bloquea, encaja y distribuye escenarios que se leen bien y escalan sin esfuerzo.',
        },
        'space-wayfinding': {
          name: 'Espacio y orientación',
          description: 'Qué se siente al recorrer un lugar y cómo indica el camino sin carteles.',
        },
        'rules-fairness': {
          name: 'Reglas y justicia',
          description: 'Reglas que nunca dejan tirado al jugador y un azar que se siente justo.',
        },
      },
    },
    motion: {
      name: 'Movimiento y física de interacción',
      shortName: 'Movimiento',
      tagline: 'Cambia «hazlo más suave» por resortes, velocidad y umbrales que se sienten vivos.',
      categories: {
        'physics-curves': {
          name: 'Física y curvas',
          description:
            'Resortes, amortiguación, inercia y curvas: la matemática que da peso real al movimiento.',
        },
        'interruptibility-input': {
          name: 'Interrumpibilidad y entrada',
          description:
            'Movimiento que obedece a tu mano: redirección en vuelo, umbrales, gestos y límites.',
        },
        'character-animation': {
          name: 'Animación de personajes',
          description:
            'Qué mantiene viva a una figura: cómo se reparten el trabajo sus partes y qué hace cuando se detiene.',
        },
      },
    },
    audio: {
      name: 'Audio y atmósfera sonora',
      shortName: 'Audio',
      tagline:
        'Espacio, peso y claridad que se escuchan: el vocabulario del sonido profesional en juegos y apps.',
      categories: {
        'spatial-acoustics': {
          name: 'Acústica espacial',
          description:
            'Dónde está el sonido, qué se interpone entre la fuente y tu oído, y en qué habitación vive.',
        },
        'mix-dynamics': {
          name: 'Mezcla y dinámica',
          description:
            'Nivel, sonoridad, espectro y campo estéreo para que cada capa se escuche sin saturar.',
        },
      },
    },
  },

  terms: {
    'motivated-lighting': {
      label: 'Luz motivada',
      summary:
        'Cada luz de la escena tiene un origen creíble, como una ventana, una lámpara o una pantalla.',
      explanation:
        'En una buena escena de cine siempre sabes de dónde viene la luz: el brillo cálido de una lámpara de escritorio, el azul de un televisor o el recorte luminoso de una ventana. La luz motivada explica cada fuente a partir de algo visible en el entorno, aunque el foco real esté fuera de plano; las sombras y los brillos en los ojos siguen apuntando hacia allí.',
      naiveVsCraft: {
        naive: 'Una luz frontal persigue a la cámara a todas partes.',
        craft: 'El rostro entra en penumbra cuando el actor se aparta de la ventana.',
      },
      insteadOf: [
        'la luz se siente falsa',
        '¿de dónde sale esa luz?',
        'todo está iluminado por igual',
        'luz muy plana',
      ],
      promptFragment:
        'Usa motivated lighting desde lámparas o ventanas visibles con atenuación cuadrática inversa y mantén el relleno ambiental por debajo de 0.15.',
      imagePrompt:
        'Aplica motivated lighting: cada brillo y cada sombra nacen de una fuente visible en la escena, sin relleno plano.',
      triggerHighlight: 'motivated lighting',
      pitfall:
        'Una segunda luz principal demasiado fuerte puede sugerir una ventana en un muro ciego.',
    },
    'rim-light': {
      label: 'Luz de contorno',
      summary:
        'Una luz trasera que perfila el borde del sujeto para despegarlo limpiamente del fondo.',
      explanation:
        'Piensa en alguien frente a un atardecer: el pelo y los hombros dibujan una línea brillante que lo separa del fondo oscuro. La luz de contorno coloca una fuente detrás del sujeto; la franja luminosa aparece justo en las aristas que miran hacia ella, y su grosor depende de la curvatura de la superficie y del tamaño del foco.',
      naiveVsCraft: {
        naive: 'Un borde blanco rodea toda la figura como una pegatina.',
        craft: 'La línea de luz se interrumpe en el cuello y reaparece en el cabello.',
      },
      insteadOf: [
        'el personaje se pierde en el fondo',
        'la silueta no se lee',
        'parece recortado con borde de pegatina',
      ],
      promptFragment:
        'Añade un SpotLight trasero estrecho (145° detrás de cámara) para un rim light nítido que separe la silueta de la oscuridad.',
      imagePrompt:
        'Añade un rim light nítido desde atrás para delinear la silueta y separar al sujeto del fondo oscuro.',
      triggerHighlight: 'rim light',
      pitfall:
        'Un contorno basado solo en el ángulo de visión, sin comprobar sombras, brilla a través del cuello.',
    },
    'volumetric-fog': {
      label: 'Niebla volumétrica',
      summary: 'Niebla 3D real que atrapa haces de linterna y proyecta sombras a través del aire.',
      explanation:
        'A diferencia de la niebla clásica que solo pega un velo gris sobre lo lejano, la niebla volumétrica divide el aire frente a la cámara en una rejilla 3D de celdas («froxels»). Cada celda sabe cuán densa es la bruma y qué luces la atraviesan, así que unos faros o un rayo de sol esculpen conos luminosos reales en el aire.',
      naiveVsCraft: {
        naive: 'Un velo blanco lava y apaga todas las lámparas.',
        craft: 'Solo se ilumina el aire que cae dentro del haz de luz.',
      },
      insteadOf: [
        'la niebla parece un filtro blanco plano',
        'el aire se ve vacío y clínico',
        'la linterna deja estela sucia',
      ],
      promptFragment:
        'Añade volumetric fog anisotrópica (Henyey-Greenstein g≈0.65) con rayos de luz sombreados para separar planos de profundidad.',
      imagePrompt:
        'Añade volumetric fog sutil con haces de luz direccionales y perspectiva aérea para separar los planos.',
      triggerHighlight: 'volumetric fog',
      pitfall: 'Acumular demasiados fotogramas anteriores emborrona las linternas en movimiento.',
    },
    gobos: {
      label: 'Gobos y sombras proyectadas',
      summary:
        'Una plantilla delante de la luz que proyecta hojas, persianas o nubes sobre la escena.',
      explanation:
        'En cine, los técnicos colocan una placa recortada («gobo», goes before optics) delante de un foco para proyectar sombras de follaje o franjas de persiana, sugiriendo todo un mundo fuera de cámara. En 3D, una simple máscara en la luz aporta esa atmósfera al instante con un coste casi nulo en GPU.',
      naiveVsCraft: {
        naive: 'Un círculo de foco uniforme y aburrido sobre el suelo.',
        craft:
          'Una máscara de hojas mecidas por el viento rompe la luz principal en motas de un árbol fuera de plano.',
      },
      insteadOf: [
        'la pared se ve demasiado vacía',
        'la luz es muy limpia y aburrida',
        'el foco parece un círculo de linterna',
        'falta contexto fuera de cámara',
      ],
      promptFragment:
        'Asigna una máscara gobo monocroma a la luz principal con un suave desplazamiento UV para romper superficies planas.',
      imagePrompt:
        'Proyecta sombras gobo sutiles (follaje, persianas o marcos arquitectónicos) sobre superficies lisas para romper la luz uniforme.',
      triggerHighlight: 'gobo',
      pitfall:
        'Un gobo igual de nítido a cualquier distancia parece una calcomanía pintada, no la sombra de un objeto real.',
    },
    'color-bleeding': {
      label: 'Sangrado de color',
      summary:
        'Una pared de color tiñe sutilmente los objetos cercanos mediante la luz que rebota en ella.',
      explanation:
        'Pon un jarrón blanco junto a una pared roja y el lado que mira al muro se vuelve suavemente rosado. La luz choca contra la pintura roja, absorbe su tono y rebota sobre el jarrón. Ese reflejo difuso es lo que hace que los objetos parezcan compartir el mismo espacio en lugar de estar pegados encima.',
      naiveVsCraft: {
        naive: 'Un filtro rojo tiñe todo el jarrón por igual.',
        craft: 'Solo se entibia la cara orientada hacia la pared iluminada.',
      },
      insteadOf: [
        'la alfombra roja no afecta a la habitación',
        'los objetos parecen pegados aparte',
        'todo alrededor se vuelve rosa neón',
      ],
      promptFragment:
        'Activa iluminación global difusa con múltiples rebotes (lightmaps, DDGI o sondas SH) para lograr color bleeding realista en las sombras vecinas.',
      imagePrompt:
        'Añade color bleeding natural para que las superficies de color iluminadas tiñan suavemente las sombras cercanas con su rebote.',
      triggerHighlight: 'color bleeding',
      pitfall:
        'Un albedo demasiado saturado y brillante convierte un reflejo sutil en un manchón fluorescente.',
    },
    'contact-shadows': {
      label: 'Sombras de contacto',
      summary:
        'Sombras diminutas y nítidas justo donde el objeto toca la superficie, para que nunca parezca flotar.',
      explanation:
        'Mira un zapato sobre el suelo: hay una línea oscura finísima justo donde la suela toca el pavimento. Los mapas de sombras normales son demasiado gruesos para capturarla, y por eso los personajes parecen levitar un par de centímetros. Las sombras de contacto trazan unos pocos pasos cortos en pantalla hacia la luz para recuperar ese punto de apoyo.',
      naiveVsCraft: {
        naive: 'Una rendija brillante recorre la base de la bota.',
        craft: 'El talón apoya firme mientras la punta levantada deja una pequeña holgura.',
      },
      insteadOf: [
        'los pies parecen flotar',
        'los objetos se ven pegados encima',
        'la taza levita sobre la mesa',
      ],
      promptFragment:
        'Añade contact shadows cortas en espacio de pantalla hacia la luz principal (0.05–0.25 m) para que los objetos apoyados nunca floten.',
      imagePrompt:
        'Asienta cada objeto con contact shadows oscuras y ceñidas justo donde su base toca la superficie.',
      triggerHighlight: 'contact shadows',
      pitfall:
        'Trazos demasiado largos inventan sombras entre capas de profundidad que no tienen nada que ver.',
    },
    'bevel-edges': {
      label: 'Bisel y chaflán',
      summary:
        'Sustituye las esquinas imposibles de 90° por pequeños biseles que atrapan una línea fina de luz.',
      explanation:
        'Mira el borde de tu escritorio, teléfono o portátil: casi nada en el mundo real termina en un filo matemático perfecto. Incluso un bisel de un milímetro atrapa un destello finísimo que separa un plano del siguiente y convierte al instante un cubo genérico en una pieza fabricada con peso real.',
      naiveVsCraft: {
        naive: 'Dos paneles se juntan en una arista matemáticamente afilada.',
        craft: 'Un hilo de reflejo recorre el borde y separa ambos planos.',
      },
      insteadOf: [
        'los bordes se ven demasiado 3D',
        'las cajas no tienen brillo en las aristas',
        'parece un cubo por defecto',
      ],
      promptFragment:
        'Añade beveled edges de 1–3 mm o chaflanes con normales ponderadas en superficies duras para atrapar líneas especulares limpias.',
      imagePrompt:
        'Dale a las superficies duras beveled edges precisos que atrapen hilos de luz en cada esquina en lugar de aristas filosas de CG.',
      triggerHighlight: 'beveled edges',
      pitfall:
        'Un radio demasiado grande en todas partes hace que la chapa metálica parezca gomaespuma.',
    },
    'microfacet-roughness': {
      label: 'Rugosidad microfacética',
      summary:
        'La rugosidad decide si un reflejo se ve nítido como un espejo o suave como metal cepillado.',
      explanation:
        'Una cuchara pulida refleja la ventana con nitidez; una sartén de acero cepillado solo muestra una franja difusa. De cerca, las superficies rugosas están cubiertas de microarañazos orientados en todas direcciones. Los modelos microfacéticos (normalmente GGX) resumen esa dispersión en un mapa de rugosidad para que cada material responda distinto.',
      naiveVsCraft: {
        naive: 'Un único valor de brillo hace que toda la puerta parezca de plástico moldeado.',
        craft: 'El roce cotidiano pule únicamente la zona donde apoya el pulgar.',
      },
      insteadOf: [
        'se ve de plástico',
        'todo parece mojado',
        'todos los brillos son iguales',
        'material sin personalidad',
      ],
      promptFragment:
        'Controla la microfacet roughness PBR con mapas de rugosidad pintados (nunca un solo escalar) para separar zonas pulidas, satinadas y mates.',
      imagePrompt:
        'Combina microfacet roughness variada entre materiales: destellos nítidos en detalles pulidos junto a acabados satinados y mates.',
      triggerHighlight: 'microfacet roughness',
      pitfall:
        'En muchos flujos un mapa de gloss usa la convención invertida respecto a roughness: compruébalo antes de empaquetar canales.',
    },
    'specular-occlusion': {
      label: 'Oclusión especular',
      summary:
        'Impide que las superficies brillantes reflejen el cielo dentro de grietas profundas o bajo techos.',
      explanation:
        'Mira debajo de una estantería metálica en un garaje: no debería brillar un cielo azul en su cara inferior porque la propia estantería lo tapa. La oclusión especular comprueba si la dirección del reflejo realmente ve el entorno o está bloqueada por geometría cercana, eliminando esas grietas brillantes tan falsas en el metal.',
      naiveVsCraft: {
        naive: 'El cielo brilla por debajo de una balda cerrada.',
        craft: 'El destello aparece solo en el borde expuesto al exterior.',
      },
      insteadOf: [
        'el metal brilla dentro de las grietas',
        'se cuelan reflejos del cielo en interiores',
        'las ranuras parecen iluminadas por dentro',
      ],
      promptFragment:
        'Calcula specular occlusion a partir del AO de cavidades y la rugosidad (fórmula de Lagarde) para que las ranuras nunca filtren reflejos del cielo.',
      imagePrompt:
        'Aplica specular occlusion realista dentro de ranuras, rejillas y voladizos para que los huecos profundos bloqueen reflejos falsos.',
      triggerHighlight: 'specular occlusion',
      pitfall:
        'Aplicar AO difuso a ciegas puede borrar un reflejo legítimo que sí se cuela por una rendija.',
    },
    'edge-wear': {
      label: 'Desgaste en aristas',
      summary:
        'Detecta esquinas y crestas expuestas donde la pintura salta y asoma el metal desnudo.',
      explanation:
        'Coge una caja de herramientas vieja o una cámara usada: la pintura no se gasta igual en los paneles planos, sino justo en las aristas sobresalientes y alrededor del cierre donde apoyan las manos. Los mapas de curvatura localizan esos bordes y, combinados con una máscara de uso, aportan historia creíble sin ensuciar toda la pieza.',
      naiveVsCraft: {
        naive: 'Cada bisel lleva un contorno plateado idéntico.',
        craft: 'El metal desnudo asoma sobre todo junto al cierre y las aristas que se golpean.',
      },
      insteadOf: [
        'el objeto parece recién salido de fábrica',
        'todos los bordes están rayados igual',
        'se ve demasiado limpio y estéril',
      ],
      promptFragment:
        'Enmascara desconchones y pulido con curvature-based edge wear horneada en aristas convexas en lugar de suciedad uniforme.',
      imagePrompt:
        'Añade curvature-based edge wear sutil: microdesconchones y pulido solo en crestas expuestas y zonas de roce, manteniendo los planos limpios.',
      triggerHighlight: 'curvature-based edge wear',
      pitfall: 'Un mapa de curvatura horneado puede delatar costuras UV y marcas de triangulación.',
    },
    'height-stratified-wear': {
      label: 'Desgaste estratificado por altura',
      summary:
        'Sitúa marcas de humedad en la base, brillo pulido al tacto y chorretones de gravedad en franjas físicas de altura en lugar de repartir suciedad uniforme por todas partes.',
      explanation:
        'Recorre cualquier pasillo o calle real y verás que el envejecimiento obedece a la gravedad y al alcance humano. Los 25 cm inferiores junto al suelo acumulan salpicaduras oscuras de humedad y rozaduras de calzado; la franja entre la cintura y el hombro alrededor de puertas e interruptores queda pulida por miles de manos; las cornisas superiores recogen chorretones de agua hacia abajo y hollín del aire cálido ascendente. Las paredes reales cuentan una historia vertical en vez de llevar una capa plana de ruido aleatorio.',
      naiveVsCraft: {
        naive: 'Un ruido Perlin uniforme ensucia toda la pared por igual.',
        craft:
          'Base húmeda y oscura, brillo pulido a mano a media altura y chorretones por gravedad bajo las cornisas.',
      },
      insteadOf: [
        'la suciedad parece pegada por igual',
        'la pared parece puro ruido de grunge aleatorio',
        'el envejecimiento se ve falso y plano',
      ],
      promptFragment:
        'Controla el envejecimiento de superficies en espacio de mundo con height-stratified wear: franja oscura y húmeda de salpicaduras junto al suelo, rugosidad satinada pulida a mano a altura de alcance y chorretones por gravedad bajo voladizos en lugar de suciedad uniforme.',
      imagePrompt:
        'Muestra height-stratified wear realista en muros y estructuras: marcas oscuras de humedad y salpicaduras en la base, sutil brillo pulido al tacto a la altura de la cintura y finos chorretones descendentes bajo cornisas en vez de suciedad uniforme.',
      triggerHighlight: 'height-stratified wear',
      pitfall:
        'Subir todas las franjas al máximo convierte un edificio vivido en una casa encantada; mantén el desgaste sutil y motivado por el contacto con el suelo, las zonas de roce y los voladizos.',
    },
    'macro-waviness': {
      label: 'Macro-ondulación superficial',
      summary:
        'Añade suaves ondas de baja frecuencia a planos grandes para que la luz rasante ondule con naturalidad sobre yeso, vidrio y metal en vez de delatar un polígono CG plano.',
      explanation:
        'Ninguna pared, cristal de ventana o panel metálico real es matemáticamente plano. El yeso aplicado a llana se comba unos milímetros por metro; el vidrio templado se alabea sutilmente entre montantes; el aluminio estampado sufre ligeras deformaciones entre juntas. Apenas se nota de frente, pero en cuanto la luz rasante barre la superficie, esas amplias ondulaciones de normales de baja frecuencia convierten un plano estéril de ordenador en algo inconfundiblemente físico.',
      naiveVsCraft: {
        naive:
          'Un polígono matemáticamente plano proyecta un reflejo rígido y recto como un láser.',
        craft:
          'Suaves ondas de baja frecuencia hacen ondular la luz rasante sobre la pared y el vidrio.',
      },
      insteadOf: [
        'las paredes parecen polígonos planos',
        'las superficies grandes se sienten matemáticamente muertas',
        'el reflejo del cristal se ve demasiado rígido y CG',
      ],
      promptFragment:
        'Perturba las normales de grandes superficies arquitectónicas y metálicas con sutil macro-waviness de baja frecuencia (inclinación de 0.3–1.5° en longitudes de onda de 0.4–2 m) para que la luz rasante y los reflejos ondulen con naturalidad en lugar de verse como planos muertos.',
      imagePrompt:
        'Da a grandes muros, cristales y paneles pintados una sutil macro-waviness que ondule suavemente bajo luz rasante en lugar de verse matemáticamente planos y sintéticos.',
      triggerHighlight: 'macro-waviness',
      pitfall:
        'El ruido bump de alta frecuencia parece plástico abollado o arcilla húmeda; mantén amplitudes diminutas y longitudes de onda amplias para que la superficie se vea plana de frente y revele sus ondas solo en ángulos rasantes.',
    },
    fresnel: {
      label: 'Efecto Fresnel',
      summary: 'Las superficies se vuelven más espejo cuanto más de refilón las miras.',
      explanation:
        'Mira hacia abajo en un estanque y verás el fondo; mira hacia el horizonte y el agua se convierte en un espejo del cielo. El vidrio, la pintura de un coche, el asfalto húmedo y hasta la piel hacen lo mismo. Los shaders lo modelan con la aproximación de Schlick: el reflejo parte de F₀ de frente y sube hasta el 100 % en ángulos rasantes.',
      naiveVsCraft: {
        naive: 'El cristal refleja la misma fracción desde cualquier ángulo.',
        craft: 'El vidrio se ve transparente de frente y refleja la habitación de perfil.',
      },
      insteadOf: [
        'se ve de plástico',
        'el vidrio parece pintado',
        'el agua refleja igual desde arriba que de lado',
      ],
      promptFragment:
        'Aplica Fresnel reflections físicamente precisas de Schlick (dieléctrico F0 ≈ 0.04) para que los bordes rasantes ganen reflejo de forma natural.',
      imagePrompt:
        'Muestra Fresnel reflections físicamente creíbles: suaves de frente y cada vez más nítidas y especulares en ángulos rasantes.',
      triggerHighlight: 'Fresnel reflections',
      pitfall:
        'Sumar un borde Fresnel extra encima de un shader PBR duplica la respuesta en las aristas.',
    },
    'tone-mapping': {
      label: 'Mapeo tonal HDR',
      summary:
        'Comprime luces muy intensas dentro de lo que muestra la pantalla sin quemarlas a blanco plano.',
      explanation:
        'La luz del sol es miles de veces más intensa que una bombilla, pero tu monitor tiene un techo fijo. Sin mapeo tonal, todo lo brillante se recorta en el mismo parche blanco sin detalle. Una curva fílmica suaviza las altas luces como una cámara real, conservando el color y los pliegues incluso junto a una ventana soleada.',
      naiveVsCraft: {
        naive: 'Toda la ventana se quema en un bloque blanco plano.',
        craft: 'La cortina conserva sus pliegues frente a un cielo luminoso.',
      },
      insteadOf: [
        'todo se quema a blanco',
        'los colores brillantes se vuelven manchas planas',
        'las altas luces están reventadas',
      ],
      promptFragment:
        'Aplica filmic tone mapping con AgX o ACES en espacio HDR lineal para que las altas luces caigan con suavidad sin virar el tono ni quemarse.',
      imagePrompt:
        'Etalona las altas luces con filmic tone mapping rico: transición aterciopelada en brillos intensos y contraste limpio en sombras.',
      triggerHighlight: 'filmic tone mapping',
      pitfall: 'Una curva RGB ajustada por sí sola no reproduce toda la tubería de color ACES.',
    },
    'subsurface-scattering': {
      label: 'Dispersión subsuperficial',
      summary:
        'La luz penetra en la piel, la cera o las hojas y vuelve a salir con un resplandor cálido.',
      explanation:
        'Pon una linterna detrás de tus dedos y brillan en rojo; una vela se ilumina suavemente cerca del borde. Eso ocurre porque la luz entra en el material, rebota en su interior y sale por otro punto. Sin dispersión subsuperficial, la piel parece plástico gris o piedra; como la luz roja viaja más lejos en ella, el borde de la sombra se entibia.',
      naiveVsCraft: {
        naive: 'Todo el rostro recibe un desenfoque artificial tipo filtro de belleza.',
        craft: 'La luz se suaviza al cruzar la nariz, pero los poros siguen atrapando brillos.',
      },
      insteadOf: [
        'la piel parece de cera',
        'las orejas parecen piedra sólida',
        'los personajes se ven como muñecos de plástico',
      ],
      promptFragment:
        'Activa subsurface scattering calibrada físicamente (Burley SSS + mapa de grosor) para lograr un brillo orgánico cálido a contraluz.',
      imagePrompt:
        'Añade subsurface scattering delicada para que la luz atraviese bordes finos y translúcidos con un resplandor interno cálido.',
      triggerHighlight: 'subsurface scattering',
      pitfall: 'Un desajuste en la escala de la escena puede convertir la piel en cera de vela.',
    },
    'bokeh-depth-of-field': {
      label: 'Profundidad de campo y bokeh',
      summary:
        'Mantiene nítido al sujeto y funde el fondo en discos suaves de luz, como una lente real.',
      explanation:
        'En una foto de retrato, el rostro queda nítido y las luces de la ciudad detrás se convierten en círculos luminosos suaves. Una lente real solo enfoca a una distancia; cuanto más lejos queda un objeto de ese plano, más se desenfoca. La profundidad de campo recrea ese efecto y el bokeh define la forma óptica de esos brillos.',
      naiveVsCraft: {
        naive: 'Un desenfoque uniforme recorta el contorno del sujeto.',
        craft: 'Las farolas toman la forma del diafragma mientras los ojos permanecen nítidos.',
      },
      insteadOf: [
        'el desenfoque parece recorte de modo retrato',
        'las luces del fondo se ven embarradas',
        'todo está demasiado nítido como CG viejo',
      ],
      promptFragment:
        'Calcula bokeh depth of field física por círculo de confusión con separación cercano/lejano para que las luces desenfocadas formen discos ópticos limpios.',
      imagePrompt:
        'Enfoca con nitidez al sujeto con bokeh depth of field reducida que funda las luces del fondo en discos suaves y cremosos.',
      triggerHighlight: 'bokeh depth of field',
      pitfall:
        'Una sola muestra de profundidad por píxel no puede reconstruir el fondo oculto detrás de un desenfoque fuerte en primer plano.',
    },
    bloom: {
      label: 'Resplandor HDR',
      summary: 'Un halo suave alrededor de fuentes muy brillantes, como una farola en la noche.',
      explanation:
        'Cuando miras una farola de noche ves un halo suave derramándose sobre la oscuridad: tanto tu ojo como una lente dispersan un poco de toda la luz que les llega. El bloom recrea eso. Cada píxel reparte un pequeño porcentaje de su luz a su alrededor, pero solo las fuentes más brillantes dan lo suficiente para que lo veas: un núcleo compacto y brillante y una neblina amplia y tenue.',
      naiveVsCraft: {
        naive: 'Un umbral duro pinta un anillo neón alrededor de cada bombilla.',
        craft:
          'El resplandor cae progresivamente con la distancia y respeta las superficies mates.',
      },
      insteadOf: [
        'todo tiene un halo neón barato',
        'las luces intensas no brillan nada',
        'la escena se ve lechosa por el glow',
      ],
      promptFragment:
        'Usa physically plausible bloom multimip que conserve energía (mezcla baja 0.03–0.06, sin umbral duro) para que solo brillen emisores HDR reales.',
      imagePrompt:
        'Añade physically plausible bloom contenido: un halo óptico suave solo alrededor de las fuentes más intensas, sin neblina lechosa.',
      triggerHighlight: 'physically plausible bloom',
      pitfall:
        'Un desenfoque aditivo sin normalizar levanta toda la imagen y arruina la exposición.',
    },
    pcss: {
      label: 'Sombras suaves PCSS',
      summary:
        'Sombras nítidas justo donde el objeto toca el suelo y más difusas cuanto más se alejan.',
      explanation:
        'Apoya un lápiz vertical sobre un escritorio bajo una lámpara: la sombra es afilada en la punta que toca la mesa y borrosa en el extremo opuesto. Cuanto más grande es la luz y mayor la separación entre objeto y suelo, más ancha es la penumbra. PCSS mide esa distancia por píxel y ensancha el desenfoque en proporción.',
      naiveVsCraft: {
        naive: 'Las patas de la silla y el asiento proyectan sombras igual de borrosas.',
        craft: 'Los apoyos marcan una sombra nítida mientras el asiento proyecta una mancha suave.',
      },
      insteadOf: [
        'las sombras parecen pintadas con aerógrafo',
        'toda la sombra es igual de dura',
        'las sombras parecen pegatinas borrosas',
      ],
      promptFragment:
        'Usa búsqueda de oclusores PCSS para contact-hardening soft shadows: nítidas en el punto de contacto y suaves con la distancia.',
      imagePrompt:
        'Renderiza contact-hardening soft shadows naturales que se mantengan nítidas al tocar el suelo y se difuminen al alejarse.',
      triggerHighlight: 'contact-hardening soft shadows',
      pitfall: 'Usar profundidad no lineal en el cociente de distancias deforma la penumbra.',
    },
    gtao: {
      label: 'Oclusión ambiental GTAO',
      summary:
        'Oscurecimiento suave en esquinas y debajo de objetos donde llega menos luz del entorno.',
      explanation:
        'Fíjate en la esquina donde se juntan dos paredes o en el suelo bajo un sofá: es un poco más oscuro porque entra menos luz difusa del resto de la habitación. La oclusión ambiental añade ese sombreado sutil para asentar los volúmenes. GTAO lo estima desde el búfer de profundidad midiendo cuánta geometría rodea cada punto.',
      naiveVsCraft: {
        naive: 'Cada contorno acaba rodeado de un halo gris sucio.',
        craft: 'Solo los recovecos estrechos pierden relleno difuso.',
      },
      insteadOf: [
        'las esquinas se ven sucias',
        'las ranuras no tienen profundidad',
        'los muebles parecen flotar en la habitación',
      ],
      promptFragment:
        'Calcula ambient occlusion GTAO basada en horizonte con albedo multibote para oscurecer rincones sin halos grises turbios.',
      imagePrompt:
        'Profundiza grietas, esquinas y bajos con ambient occlusion sutil para que los volúmenes se sientan firmemente asentados.',
      triggerHighlight: 'ambient occlusion',
      pitfall: 'Multiplicar la imagen final por el AO también oscurece la luz directa del sol.',
    },
    'multi-bounce-gi': {
      label: 'Iluminación global multibote',
      summary: 'Luz que rebota varias veces por la habitación, llenando sombras y rincones.',
      explanation:
        'El sol que entra por una ventana golpea el suelo, rebota al techo y llega hasta el pasillo; por eso una estancia nunca es negro absoluto fuera del rayo directo. Cada rebote pierde algo de energía porque las superficies absorben parte de la luz. La iluminación global multibote simula varios rebotes en vez de quedarse en el primero.',
      naiveVsCraft: {
        naive: 'La escalera cae en negro absoluto nada más doblar la esquina.',
        craft: 'El rellano aún recibe un baño tenue rebotado desde la pared.',
      },
      insteadOf: [
        'las esquinas son agujeros negros',
        'la luz se corta en seco en la puerta',
        'las sombras están completamente muertas',
      ],
      promptFragment:
        'Activa multi-bounce indirect light (3 o más rebotes difusos) con conservación de energía para que los recovecos sigan siendo legibles.',
      imagePrompt:
        'Rellena los rincones con multi-bounce indirect light suave para que las sombras tengan luz y capas en lugar de ser negro plano.',
      triggerHighlight: 'multi-bounce indirect light',
      pitfall:
        'Reinyectar toda la luz acumulada en cada paso hace que la habitación gane energía de la nada.',
    },
    'kelvin-color-temperature': {
      label: 'Temperatura de color Kelvin',
      summary:
        'Un número que indica cuán cálida (naranja) o fría (azul) se percibe una fuente de luz.',
      explanation:
        'Una vela es naranja intenso, una lámpara casera es ámbar cálido, el mediodía es neutro y un cielo cubierto tira a azul. La escala Kelvin cuantifica eso: unos 1900 K para una vela, 2700 K para una lámpara y 6500 K para luz de día. Combinar fuentes cálidas y frías en la misma escena crea contraste, profundidad y hora del día al instante.',
      naiveVsCraft: {
        naive: 'Un filtro naranja calienta todo el encuadre por igual.',
        craft: 'La lámpara cálida convive con la luz fría de la ventana sobre la misma página.',
      },
      insteadOf: [
        'todas las luces son del mismo blanco',
        'la habitación se siente clínica',
        'falta contraste cálido y frío',
      ],
      promptFragment:
        'Configura cada luz según su Kelvin color temperature física (2700K–3200K cálidas frente a 6500K–9000K de cielo frío) para lograr contraste limpio.',
      imagePrompt:
        'Separa zonas cálidas y frías con Kelvin color temperature realista: brillo ámbar en lámparas frente a relleno azul frío en sombras.',
      triggerHighlight: 'Kelvin color temperature',
      pitfall: 'La temperatura por sí sola no describe el tinte verdoso de un tubo fluorescente.',
    },
    'parallax-occlusion-mapping': {
      label: 'Oclusión por paralaje',
      summary:
        'Hace que una textura plana tenga relieve real, con ladrillos que sobresalen y tapan las juntas.',
      explanation:
        'Camina junto a un muro de ladrillo real y verás cómo las juntas profundas se esconden detrás de los ladrillos al cambiar de ángulo; en una textura plana eso nunca ocurre. El mapeo de oclusión por paralaje (POM) lee un mapa de alturas y desplaza qué punto de la textura ves según la cámara, creando profundidad convincente sin añadir geometría.',
      naiveVsCraft: {
        naive: 'El mortero parece impreso sobre un cartón plano.',
        craft: 'Los bordes del ladrillo tapan las juntas hundidas cuando la cámara se desplaza.',
      },
      insteadOf: [
        'los ladrillos parecen papel pintado',
        'el relieve desaparece de lado',
        'las grietas se ven planas',
      ],
      promptFragment:
        'Traza mapas de altura con POM autosombreado para lograr parallax occlusion depth real en superficies arquitectónicas planas.',
      imagePrompt:
        'Talla parallax occlusion depth profunda en ladrillo, baldosas y relieves para que las juntas se oculten tras los bordes salientes.',
      triggerHighlight: 'parallax occlusion depth',
      pitfall:
        'La silueta de la malla sigue siendo plana: modela cortes profundos en las aristas expuestas.',
    },
    'gerstner-waves': {
      label: 'Olas de Gerstner',
      summary: 'Olas oceánicas con crestas afiladas y valles anchos, como el mar real.',
      explanation:
        'Observa un corcho flotando: no solo sube y baja, describe un pequeño círculo, avanzando en la cresta y retrocediendo en el valle. Ese movimiento lateral apila el agua arriba formando crestas picudas y la estira abajo en valles amplios. Las olas de Gerstner mueven cada vértice en esa órbita sumando varias direcciones de oleaje.',
      naiveVsCraft: {
        naive: 'Ondas senoidales paralelas suben y bajan como pistones.',
        craft: 'Crestas irregulares se inclinan empujadas por el oleaje.',
      },
      insteadOf: [
        'las olas parecen tubos rodando',
        'el agua solo sube y baja en vertical',
        'el mar parece gelatina de dibujos animados',
      ],
      promptFragment:
        'Desplaza los vértices del agua con Gerstner waves multidireccionales sumadas y normales analíticas para crestas picudas y valles amplios.',
      imagePrompt:
        'Da forma al mar abierto con Gerstner waves naturales: crestas ligeramente afiladas, valles amplios y reflejos rasantes del cielo.',
      triggerHighlight: 'Gerstner waves',
      pitfall: 'Demasiada pendiente combinada hace que la superficie se pliegue sobre sí misma.',
    },
    'concentric-border-radius': {
      label: 'Radios concéntricos',
      summary:
        'Las esquinas anidadas comparten centro: radio interior = radio exterior − relleno, manteniendo el margen parejo.',
      explanation:
        'Cuando una tarjeta redondeada contiene un botón o una imagen con el mismo radio, el margen se abomba en la diagonal y se estrecha en los lados rectos, haciendo que el bloque interno parezca pegado a la fuerza. Las esquinas concéntricas restan el relleno: una tarjeta de 24 px con 8 px de padding lleva un hijo de 16 px. Ambos arcos comparten centro y el conjunto parece mecanizado de una sola pieza.',
      naiveVsCraft: {
        naive:
          'Tarjeta, panel interior y chip repiten un radio de 16 px y el hueco se abomba en cada esquina.',
        craft:
          'Exterior 24 px, padding 8 px → interior 16 px → chip 8 px: los arcos comparten centro y el margen es constante.',
      },
      insteadOf: [
        'las esquinas se ven raras',
        'las tarjetas anidadas se ven torpes',
        'los bordes redondeados parecen hinchados',
        'las esquinas interiores no encajan',
      ],
      promptFragment:
        'Usa concentric border radius en cada superficie anidada: calcula radio interior = radio exterior − padding (mínimo 0) desde tokens compartidos para mantener huecos uniformes.',
      imagePrompt:
        'Paneles redondeados anidados con concentric border radius, cada esquina interior compartiendo centro con la exterior para un margen uniforme.',
      triggerHighlight: 'concentric border radius',
      pitfall:
        'Si el relleno supera al radio exterior, el borde interior debe quedar recto (0), nunca negativo; y no fuerces concentricidad en elementos muy separados.',
    },
    'tonal-layering': {
      label: 'Capas tonales',
      summary:
        'Marca la profundidad escalonando tonos de fondo en lugar de apilar bordes y sombras pesadas.',
      explanation:
        'Compara una app moderna y serena con un panel antiguo lleno de recuadros: en lugar de tarjetas blancas con borde gris sobre fondo blanco, el lienzo es un blanco roto suave, las tarjetas son blanco puro y los campos hundidos son un punto más oscuros. En modo oscuro ocurre al revés: cuanto más alta la capa, ligeramente más clara.',
      naiveVsCraft: {
        naive: 'Tarjetas blanco puro sobre fondo blanco puro, separadas solo por bordes grises.',
        craft:
          'Lienzo blanco roto (L 0.97), tarjetas blancas (L 1.0) y campos hundidos (L 0.95): profundidad obvia sin dibujar líneas.',
      },
      insteadOf: [
        'el modo oscuro se ve sucio',
        'hay demasiados bordes y cajas',
        'todo parece una caja dentro de otra caja',
      ],
      promptFragment:
        'Construye profundidad con tonal layering: una rampa neutra OKLCH de 3–4 pasos (base → tarjeta → hundido → popover, ΔL ≈ 0.02–0.04) y líneas de 1 px sutiles en lugar de bordes pesados.',
      imagePrompt:
        'Crea profundidad mediante tonal layering sereno usando escalones neutros sutiles entre lienzo, tarjetas elevadas y campos hundidos.',
      triggerHighlight: 'tonal layering',
      pitfall:
        'Un fondo negro puro (#000) no deja margen por debajo para campos hundidos y arruina las capas tonales en oscuro; empieza cerca de L 0.15–0.2.',
    },
    'dark-mode-halation': {
      label: 'Elevación en modo oscuro',
      summary:
        'Da profundidad en oscuro aclarando las capas elevadas y perfilando su borde superior con un hilo de luz.',
      explanation:
        'Las sombras desaparecen sobre fondos oscuros, así que el modo oscuro necesita su propio lenguaje de altura. Parte de una tinta profunda en lugar de #000, aclara un poco cada nivel elevado (tarjeta, menú, diálogo) y añade un borde superior especular de 1 px. Usa texto blanco roto: el #FFF puro sobre #000 produce halo y cansa la vista (halación).',
      naiveVsCraft: {
        naive:
          'Fondo #000 puro, texto #FFF y las mismas sombras que en claro: las capas se funden y el texto deslumbra.',
        craft:
          'Base de tinta (L ≈ 0.16), cada nivel +0.03 L, filo superior de 1 px al ~8 % de blanco y texto blanco roto en L 0.92.',
      },
      insteadOf: [
        'el modo oscuro se ve plano',
        'las tarjetas desaparecen en oscuro',
        'el texto en modo oscuro deslumbra',
        'las sombras no se ven en modo oscuro',
      ],
      promptFragment:
        'Construye dark mode elevation sobre tinta profunda (nunca #000): texto blanco roto (~L 0.92), capas más claras al elevarse y un filo especular superior de 1 px.',
      imagePrompt:
        'Interfaz oscura serena con dark mode elevation: lienzo tinta profunda, paneles elevados ligeramente más claros, filo superior tenue y texto blanco roto.',
      triggerHighlight: 'dark mode elevation',
      pitfall:
        'No inviertas sin más el tema claro ni recicles sus sombras; y mantén el filo sutil o parecerá un borde blanco barato.',
    },
    'tabular-numerals': {
      label: 'Números tabulares',
      summary:
        'Cifras donde cada dígito ocupa exactamente el mismo ancho, para que columnas y contadores nunca tiemblen.',
      explanation:
        '¿Has visto un cronómetro o un precio en vivo temblar a izquierda y derecha cada segundo? Pasa porque el «1» es más estrecho que el «8» en la mayoría de las fuentes. Con una sola línea CSS (`font-variant-numeric: tabular-nums`), cada dígito comparte caja: los contadores quedan clavados y los decimales se alinean en vertical.',
      naiveVsCraft: {
        naive: 'Un contador que baila de lado cada segundo y una columna de precios en zigzag.',
        craft:
          '`tabular-nums` en cada contador, métrica y tabla, alineados a la derecha para clavar los decimales.',
      },
      insteadOf: [
        'el contador tiembla al cambiar',
        'los números de la tabla se ven desordenados',
        'las columnas de precios bailan',
      ],
      promptFragment:
        'Renderiza toda cifra viva o comparativa con tabular numerals (font-variant-numeric: tabular-nums), alineada a la derecha en decimales fijos para evitar temblores.',
      imagePrompt:
        'Muestra tabular numerals en tablas financieras, contadores KPI y cronómetros para que cada dígito se alinee en columnas verticales limpias.',
      triggerHighlight: 'tabular numerals',
      pitfall:
        'En texto corrido los números tabulares dejan huecos raros alrededor del «1»; mantén cifras proporcionales en párrafos.',
    },
    'fitts-law': {
      label: 'Ley de Fitts',
      summary:
        'Los botones más grandes y cercanos se pulsan más rápido; los diminutos y lejanos provocan fallos.',
      explanation:
        'Intenta tocar una «×» de 16 px en la esquina opuesta de un móvil mientras caminas: fallas dos veces y cierras lo que no era. Eso es la ley de Fitts: acertar cuesta más cuanto menor y más lejano es el objetivo. Haz áreas táctiles de al menos 44×44 pt (el icono puede seguir siendo pequeño con área invisible ampliada) y acerca las acciones frecuentes.',
      naiveVsCraft: {
        naive:
          'Un icono de cierre de 16 px con una caja clicable exacta de 16 px escondida en la esquina.',
        craft:
          'El mismo icono nítido de 16 px dentro de un área de toque de 40–44 px y acciones principales al alcance de la mano.',
      },
      insteadOf: [
        'cuesta acertar al botón',
        'siempre fallo al hacer clic',
        'los controles se sienten incómodos',
        'botones demasiado pequeños',
      ],
      promptFragment:
        'Dimensiona y ubica cada control según Fitts’s law: áreas clicables ≥ 44 px con padding invisible, acciones primarias en la trayectoria del cursor y acciones destructivas bien separadas.',
      triggerHighlight: 'Fitts’s law',
      pitfall:
        'Hacer enormes y cercanos los botones destructivos acelera errores: la ley de Fitts también sirve para alejar «Eliminar».',
    },
    'optical-alignment': {
      label: 'Alineación óptica',
      summary:
        'Colocar formas para que parezcan centradas al ojo, aunque las coordenadas digan otra cosa.',
      explanation:
        'Centra un triángulo de reproducción ▶ exactamente en medio de un botón circular y parecerá desplazado a la izquierda, porque casi todo su peso visual está en la base plana. La alineación óptica lo empuja un poco hacia la derecha hasta que el ojo lo ve centrado. Pasa lo mismo con iconos redondos junto a cuadrados: ajústalo una vez y guárdalo dentro del componente.',
      naiveVsCraft: {
        naive:
          'Icono centrado con flexbox por su viewBox: el triángulo de play se cae a la izquierda y la flecha se pega al texto.',
        craft:
          'Triángulo desplazado ~1/6 de su ancho a la derecha, separación icono-texto afinada por glifo y compensación integrada en el componente.',
      },
      insteadOf: [
        'los botones se ven descentrados',
        'el icono de play no parece en medio',
        'los iconos no cuadran con el texto',
      ],
      promptFragment:
        'Usa optical alignment en lugar de centrado bruto por caja: desplaza triángulos direccionales ~w/6 hacia su punta y equilibra las líneas base de icono y texto.',
      imagePrompt:
        'Aplica optical alignment precisa en iconos direccionales y botones para que las formas se equilibren por peso visual y no por caja.',
      triggerHighlight: 'optical alignment',
      pitfall:
        'No ajustes cada instancia a mano con márgenes; la corrección debe vivir en el glifo o componente para no romperse al refactorizar.',
    },
    'visual-hierarchy': {
      label: 'Jerarquía visual',
      summary: 'Dejar clarísimo qué mirar primero, qué mirar después y qué queda en segundo plano.',
      explanation:
        'Mira un buen cartel: tus ojos van al titular, luego a la imagen y al final a la letra pequeña. La jerarquía visual diseña ese recorrido con contraste, tamaño, peso, posición y aire. Cada pantalla necesita un único protagonista; si todo grita en negrita, nada destaca. A menudo funciona mejor bajar el volumen a lo secundario que agrandar lo principal.',
      naiveVsCraft: {
        naive:
          'Título, precio, botón e insignias todos en negrita y saturados: la vista rebota sin saber dónde aterrizar.',
        craft:
          'Una acción principal de alto contraste, un título claro y metadatos al 60 %: incluso desenfocada se entiende el orden.',
      },
      insteadOf: [
        'haz que destaque más',
        'no sé adónde mirar primero',
        'todo parece igual de importante',
        'la pantalla se siente ruidosa',
      ],
      promptFragment:
        'Aplica visual hierarchy estricta: un único punto focal dominante por vista, 2–3 anclas secundarias y metadatos discretos que superen la prueba de desenfoque.',
      imagePrompt:
        'Construye una visual hierarchy clara con una acción focal inconfundible, titular firme y metadatos secundarios serenos.',
      triggerHighlight: 'visual hierarchy',
      pitfall:
        'Intentar arreglar la jerarquía añadiendo más color es una trampa; casi siempre se resuelve quitando énfasis.',
    },
    'typographic-measure': {
      label: 'Medida tipográfica',
      summary:
        'El ancho de una línea de texto: entre 10 y 12 palabras por línea se lee sin esfuerzo.',
      explanation:
        'Leer una columna de periódico es cómodo; leer un texto que cruza de punta a punta un monitor ancho agota porque el ojo pierde el renglón al volver. Las líneas demasiado cortas también entrecortan el ritmo. La medida ideal ronda los 45–75 caracteres (~66 es el punto dulce): en web, limita el texto corrido con `max-width: 65ch`.',
      naiveVsCraft: {
        naive: 'El artículo ocupa los 1440 px completos de la pantalla: 180 caracteres por línea.',
        craft:
          'Prosa acotada a 65ch con interlineado 1.5–1.6; tablas e imágenes anchas rompen la columna cuando lo necesitan.',
      },
      insteadOf: [
        'es un muro de texto',
        'cansa mucho leer este bloque',
        'pierdo la línea al bajar de renglón',
      ],
      promptFragment:
        'Ajusta el cuerpo de texto a una typographic measure de 60–75 caracteres (max-width: 66ch) con interlineado 1.5–1.6 en rejilla de 4 px, bajando a ~45ch en móvil.',
      imagePrompt:
        'Configura una typographic measure cómoda con columnas editoriales de ancho medio que nunca se estiren de borde a borde.',
      triggerHighlight: 'typographic measure',
      pitfall:
        'Esta regla es para lectura continua: aplicar 65ch a celdas de tabla, etiquetas o bloques de código desperdicia espacio.',
    },
    'apca-perceptual-contrast': {
      label: 'Contraste perceptual APCA',
      summary:
        'Una medida de contraste que refleja cuán legible se ve realmente un texto para el ojo humano.',
      explanation:
        'Las reglas antiguas (WCAG 2) aprueban texto gris sobre negro que apenas se distingue y suspenden blanco sobre naranja que se lee sin problema. APCA evalúa el contraste como lo percibe el ojo: distingue claro sobre oscuro de oscuro sobre claro y tiene en cuenta tamaño y peso. Da una puntuación Lc (~90 lectura larga, ≥75 cuerpo, ≥60 UI grande, ≥30 placeholders).',
      naiveVsCraft: {
        naive:
          'Todo se revisa contra «4.5:1»: un gris fino de 13 px sobre oscuro aprueba en papel pero es ilegible en pantalla.',
        craft:
          'Cada rol tipográfico tiene su Lc objetivo según tamaño y peso, ajustando tokens de modo oscuro por separado.',
      },
      insteadOf: [
        'pasa contraste pero cuesta leerlo',
        'el texto en modo oscuro se ve apagado',
        'las etiquetas grises desaparecen',
      ],
      promptFragment:
        'Valida todo texto con APCA perceptual contrast (Lc ≥75 cuerpo, ≥60 etiquetas UI, ≥45 titulares), evaluando polaridad clara y oscura por separado.',
      imagePrompt:
        'Asegura legibilidad sin esfuerzo con APCA perceptual contrast para que cuerpo, etiquetas y titulares se lean nítidos en claro y oscuro.',
      triggerHighlight: 'APCA perceptual contrast',
      pitfall:
        'APCA aún no sustituye el requisito legal: en proyectos de cumplimiento mantén WCAG 2.x AA y usa APCA encima como filtro perceptual.',
    },
    'oklch-color-space': {
      label: 'Espacio de color OKLCH',
      summary:
        'Una forma de definir colores donde el mismo valor de luminosidad realmente se ve igual de brillante.',
      explanation:
        'Pon amarillo y azul al «50 % de luminosidad» en HSL: el amarillo brilla como neón y el azul se hunde oscuro. OKLCH corrige eso separando luminosidad percibida (L), croma (C) y tono (H). Así puedes crear escalas uniformes variando L, equilibrar insignias de distintos colores y generar degradados sin una franja gris sucia en el medio.',
      naiveVsCraft: {
        naive:
          'Colores de estado con hsl(…, 70%, 50%): el amarillo grita, el azul se apaga y los degradados se ensucian en el centro.',
        craft:
          'Tokens en oklch(L C H) con L igualada por paso, degradados `in oklch` y croma acotado por tono dentro del gamut.',
      },
      insteadOf: [
        'la paleta se ve descompensada',
        'el degradado se vuelve gris en medio',
        'el amarillo brilla demasiado frente al azul',
      ],
      promptFragment:
        'Define las rampas en OKLCH color space: escalona L de forma uniforme, iguala L entre tonos semánticos equivalentes e interpola degradados in oklch.',
      imagePrompt:
        'Armoniza la paleta en OKLCH color space perceptual para que insignias y acentos de igual peso compartan el mismo brillo visual.',
      triggerHighlight: 'OKLCH color space',
      pitfall:
        'Los valores OKLCH de croma muy alto se recortan silenciosamente fuera de sRGB en pantallas antiguas: verifica el gamut y da respaldo.',
    },
    'modular-assets': {
      label: 'Assets modulares',
      summary:
        'Piezas de escenario diseñadas sobre una misma rejilla para encajar entre sí como LEGO.',
      explanation:
        'Las piezas de LEGO encajan porque comparten la misma métrica. El arte modular de niveles funciona igual: muros, suelos, puertas y esquinas se modelan sobre una rejilla común (por ejemplo 4 m) con pivotes en las esquinas, permitiendo construir barrios enteros con un kit de 40 piezas sin rendijas y rompiendo la repetición con variantes.',
      naiveVsCraft: {
        naive: 'Mallas hechas a medida para cada sala con rendijas visibles.',
        craft: 'Kits que encajan al milímetro con costuras ocultas y piezas rompedoras.',
      },
      insteadOf: [
        'cajas grises repetitivas',
        'es imposible iterar sobre los niveles',
        'las piezas no encajan entre sí',
        'todo parece copiado y pegado',
      ],
      promptFragment:
        'Usa global modular assets sobre una rejilla compartida con piezas de esquina, remates y variantes rompedoras para ensamblar escenarios sin costuras.',
      imagePrompt:
        'Construye el escenario con global modular assets: piezas arquitectónicas ajustadas a una misma rejilla con variación sutil y cero costuras.',
      triggerHighlight: 'global modular assets',
      pitfall:
        'Pocas piezas rompedoras hacen que el patrón de la rejilla cante en un solo pasillo.',
    },
    'negative-fill': {
      label: 'Relleno negativo',
      summary:
        'Algo negro junto al sujeto absorbe la luz rebotada, y el lado en sombra se oscurece sin tocar ninguna lámpara.',
      explanation:
        'En una habitación clara las paredes funcionan como lámparas débiles: devuelven luz a cada sombra y la cara queda plana. En los rodajes se coloca una bandera negra o una tela negra justo fuera de cuadro, en el lado de la sombra. La pared de detrás deja de iluminar la cara, la sombra se hace más profunda y aparece el pómulo. El lado iluminado apenas cambia, porque su luz viene de la lámpara. Empieza unos dos pasos por debajo del lado iluminado y acerca o aleja el negro para ajustar.',
      naiveVsCraft: {
        naive: 'Las paredes rellenan la sombra y las dos mejillas tienen casi el mismo valor.',
        craft:
          'La mejilla en sombra queda dos pasos por debajo de la iluminada; esta y la pared siguen igual.',
      },
      insteadOf: [
        'la cara no tiene volumen',
        'la luz es plana aunque añadí más lámparas',
        'las sombras se ven grises y lechosas',
      ],
      promptFragment:
        'Añade negative fill en el lado de la sombra: un panel negro grande y mate, justo fuera de cuadro, que bloquee la luz ambiente y los rebotes; la luz principal no cambia y no se añade ninguna lámpara.',
      imagePrompt:
        'Usa negative fill: una superficie negra justo fuera de cuadro absorbe la luz rebotada, así que el lado en sombra queda profundo y con volumen mientras el lado iluminado sigue igual.',
      triggerHighlight: 'negative fill',
      pitfall:
        'Bajar la luz ambiente oscurece toda la imagen. El negative fill actúa solo en un lado y necesita luz rebotada que quitar: en una habitación negra no hace nada.',
    },
    'family-of-angles': {
      label: 'Familia de ángulos',
      summary:
        'El conjunto de posiciones desde las que una lámpara se refleja en una superficie brillante directamente hacia la cámara.',
      explanation:
        'El metal pulido no tiene brillo propio. Muestra lo que haya donde llega la mirada de la cámara después de rebotar. Traza esa línea desde la cámara hasta los dos extremos de la superficie, refléjala, y obtienes una cuña en el espacio: la familia de ángulos. Una lámpara dentro de la cuña hace brillar el metal. Fuera de ella, por potente que sea, no se refleja en el metal plano y pulido, que muestra el resto de la sala. Planifica desde la cámara hacia atrás: llena la cuña con una fuente grande y suave para un metal luminoso, déjala vacía para quitar reflejos o haz que el borde de la fuente termine dentro para lograr un degradado suave.',
      naiveVsCraft: {
        naive:
          'Una lámpara potente está fuera de la cuña: la hoja sigue negra aunque el limón de al lado está bien iluminado.',
        craft: 'La misma lámpara entra en la cuña y la hoja se ilumina de punta a punta.',
      },
      insteadOf: [
        'el metal se ve apagado y gris',
        'hay un reflejo feo y mover la luz no ayuda',
        'la pantalla está llena de reflejos',
      ],
      promptFragment:
        'Ilumina la superficie brillante según su family of angles: calcula qué ve la cámara reflejado en ella, coloca una softbox grande cuyo borde caiga dentro de esa zona para un degradado suave y deja las demás luces fuera.',
      imagePrompt:
        'Ilumina la superficie brillante según su family of angles: una sola softbox grande se refleja en ella como un degradado claro y suave, con una caída limpia y sin brillos sueltos.',
      triggerHighlight: 'family of angles',
      pitfall:
        'La zona se mueve con la cámara. Un brillo ajustado para una vista desaparece en la siguiente, y una superficie curva ve casi toda la habitación, así que necesita fuentes muy grandes.',
    },
    'shift-lens': {
      label: 'Objetivo descentrable',
      summary:
        'La lente sube mientras la cámara sigue nivelada, y los edificios altos quedan rectos en vez de caer hacia atrás.',
      explanation:
        'Apunta la cámara hacia arriba ante un edificio alto y sus muros se inclinan uno hacia el otro, porque el sensor ya no es paralelo a ellos. Un objetivo descentrable deja la cámara nivelada y desliza la lente hacia arriba: el tejado entra en el encuadre y cada vertical sigue vertical. Así trabajan los fotógrafos de arquitectura, y por eso sus imágenes transmiten calma. En 3D es una matriz de proyección descentrada: inclinación cero, cámara a unos 1,6 m y el frustum desplazado hacia arriba.',
      naiveVsCraft: {
        naive:
          'La cámara se inclina para que quepa el tejado, y la casa parece caerse hacia atrás.',
        craft: 'La cámara sigue nivelada, la lente sube y los muros quedan paralelos al encuadre.',
      },
      insteadOf: [
        'parece que el edificio se cae',
        'el render de arquitectura se ve de aficionado',
        'la habitación sale deformada aunque el modelo está bien',
      ],
      promptFragment:
        'Encuadra como con un shift lens: cámara nivelada a unos 1,6 m, inclinación cero y el edificio llevado al cuadro con un desplazamiento vertical de la proyección (frustum descentrado), para que todas las verticales queden paralelas al encuadre; sin desenfoque de miniatura.',
      imagePrompt:
        'Fotografíalo como con un shift lens: vista a la altura de los ojos, cámara perfectamente nivelada, todas las verticales rectas y paralelas a los bordes, todo enfocado, sin efecto miniatura.',
      triggerHighlight: 'shift lens',
      pitfall:
        'Mucha gente conoce el tilt-shift como el desenfoque que convierte las calles en maquetas; eso es la inclinación, no el desplazamiento. Un desplazamiento muy grande estira la parte alta del edificio, y un contrapicado dramático quizá quiera sus muros convergentes.',
    },
    'primary-secondary-tertiary-forms': {
      label: 'Formas primarias, secundarias y terciarias',
      summary:
        'Primero la gran masa, después las formas medianas que se apoyan en ella y solo al final el detalle fino.',
      explanation:
        'Los escultores trabajan en tres pasadas. Las formas primarias son las grandes masas que dibujan la silueta. Las secundarias son las medianas, las que explican cómo está construido: placas, pliegues, cejas, articulaciones. Las terciarias son la superficie fina: escamas, poros, arañazos. Los modelos hechos con código o IA suelen saltar de la primera pasada a la tercera: una masa lisa cubierta de ruido. Lo que los hace parecer baratos es ese término medio que falta, y añadir más detalle fino no lo sustituye.',
      naiveVsCraft: {
        naive: 'Un cuerpo liso con escamas y arañazos por todas partes.',
        craft: 'Placas, cejas, pliegues del cuello y dedos unen la gran forma con la textura fina.',
      },
      insteadOf: [
        'mucho detalle y aun así parece barato',
        'parece una masa lisa con ruido encima',
        'parece una primitiva con una textura pegada',
      ],
      promptFragment:
        'Modela esto en primary, secondary and tertiary forms: fija primero la silueta, añade luego las formas estructurales medianas y después el detalle fino solo en zonas elegidas; no saltes de una primitiva al ruido de superficie.',
      imagePrompt:
        'Muestra primary, secondary and tertiary forms claras: una silueta simple y fuerte, formas medianas que expliquen cómo está construido y detalle fino solo en unos pocos sitios elegidos.',
      triggerHighlight: 'primary, secondary and tertiary forms',
      pitfall:
        'El detalle fino por todas partes vuelve a esconder las formas medianas. Deja zonas tranquilas y juzga las dos primeras pasadas en arcilla gris, antes de poner texturas.',
    },
    notan: {
      label: 'Notan',
      summary:
        'Reduce toda la imagen a formas planas oscuras y claras, y sigue solo si esa disposición ya funciona.',
      explanation:
        'Notan es una palabra japonesa para el equilibrio entre oscuro y claro. Los pintores lo usan como plan: antes del color y el detalle, cada zona se asigna a lo oscuro o a lo claro, y las zonas vecinas del mismo tono se unen en unas pocas formas grandes. Si ese boceto de dos tonos ya resulta interesante, el cuadro se leerá desde el otro lado de la sala y en miniatura. Si se deshace en migas, ningún color lo salvará. Comprueba igual una imagen terminada: córtala por un nivel de brillo y cuenta las formas.',
      naiveVsCraft: {
        naive: 'La luz del mediodía rompe la vista en decenas de islas pequeñas, oscuras y claras.',
        craft:
          'Contra el sol bajo, árboles y orilla se unen en una forma oscura, y el agua y el cielo en una clara.',
      },
      insteadOf: [
        'en miniatura es una papilla',
        'hay mucho, pero nada destaca',
        'los colores son bonitos, pero la imagen es floja',
      ],
      promptFragment:
        'Parte de un notan de dos valores: unas pocas formas grandes y conectadas, oscuras y claras, con un tono dominante; añade después color y detalle sin romper esos grupos y enséñame la versión con umbral.',
      imagePrompt:
        'Compón a partir de un notan de dos valores: unas pocas formas oscuras grandes y conectadas contra unas pocas claras, un tono claramente dominante, legible en miniatura.',
      triggerHighlight: 'notan',
      pitfall:
        'Es un plan previo a la imagen, no un filtro puesto después. Mitad oscuro y mitad claro suele verse inquieto, así que deja ganar a un lado.',
    },
    'lost-and-found-edges': {
      label: 'Bordes perdidos y encontrados',
      summary:
        'Partes del contorno se funden con el fondo y reaparecen en otro sitio: el ojo completa la forma.',
      explanation:
        'Un contorno igual de nítido en todo el perímetro parece recortado con tijeras. Los pintores lo sueltan donde sujeto y fondo tienen el mismo valor, y lo recuperan, nítido, donde hay que mirar. El ojo completa solo la parte que falta, y la figura queda dentro del espacio en vez de encima. Para lograrlo, ilumina de lado e iguala el fondo al valor del lado en sombra.',
      naiveVsCraft: {
        naive:
          'La luz desde la cámara dibuja un contorno uniforme alrededor de toda la cabeza, como una pegatina.',
        craft:
          'El perfil iluminado es nítido; la nuca y el hombro del fondo se hunden en la oscuridad.',
      },
      insteadOf: [
        'parece recortado y pegado',
        'todo está igual de nítido',
        'parece una pegatina y no parte de la escena',
      ],
      promptFragment:
        'Usa lost and found edges: deja que el lado en sombra se funda con un fondo del mismo valor y guarda el borde más nítido y contrastado para el punto de interés; sin contorno uniforme alrededor.',
      imagePrompt:
        'Píntalo con lost and found edges: el lado en sombra se disuelve en un fondo igual de oscuro, mientras el borde del punto de interés sigue nítido y luminoso.',
      triggerHighlight: 'lost and found edges',
      pitfall:
        'Resérvalo para imágenes y escenas principales. Quien juega o usa una interfaz y debe encontrar un objeto al instante necesita el contorno entero, y para eso está el rim light.',
    },
    tangents: {
      label: 'Tangencias',
      summary:
        'Contornos que apenas se tocan o se alinean: aplastan la profundidad y hacen que cosas separadas parezcan unidas.',
      explanation:
        'Cuando el borde de un objeto solo roza el de otro, el ojo no sabe cuál está delante y los pega: una lámpara se vuelve sombrero, un horizonte sostiene una pelota. Los ilustradores lo llaman tangente y lo buscan en cada boceto. La solución es decidir: o se solapan con claridad o queda un hueco claro. Suele bastar con un paso de la cámara hacia un lado, porque lo cercano y lo lejano se desplazan distinto.',
      naiveVsCraft: {
        naive: 'La pantalla de la lámpara se apoya justo en su pelo, como si la llevara puesta.',
        craft:
          'Un paso hacia un lado deja pared entre las dos, y la habitación recupera la profundidad.',
      },
      insteadOf: [
        'parece que la lámpara le sale de la cabeza',
        'algo del encuadre me molesta y no sé qué es',
        'no se sabe qué está delante',
      ],
      promptFragment:
        'Revisa si hay visual tangents en esta composición: donde dos contornos, o un contorno y el borde del cuadro, apenas se toquen o se alineen, mueve el objeto o la cámara hasta que se solapen o se separen con claridad; haz una lista de los que corregiste.',
      imagePrompt:
        'Evita los visual tangents: ningún contorno que apenas se toque o se alinee; cada objeto se solapa con claridad con el de detrás o queda claramente separado de él y del borde de la imagen.',
      triggerHighlight: 'visual tangents',
      pitfall:
        'Escribe «visual tangents»; si no, un agente de código se irá a la trigonometría. Y vuelve a mirar después de cada movimiento de cámara, porque arreglar una puede crear la siguiente.',
    },
    counterchange: {
      label: 'Contraste alternado',
      summary:
        'Un mismo objeto pasa de claro sobre oscuro a oscuro sobre claro a lo largo de su altura, y se lee entero.',
      explanation:
        'Un objeto alto suele cruzar dos fondos: bosque oscuro abajo y cielo luminoso arriba. Si tiene el mismo valor de arriba abajo, desaparecerá sin remedio contra uno de ellos. El counterchange lo invierte: claro donde el fondo es oscuro, oscuro donde el fondo es claro, con un cambio corto y suave entre ambos. Los pintores buscan un motivo en la escena, como la sombra de una nube. Hace el trabajo de un contorno sin dibujarlo.',
      naiveVsCraft: {
        naive: 'La torre blanca destaca sobre el bosque y desaparece en el cielo pálido.',
        craft:
          'La sombra de una nube oscurece la parte alta, y la torre se ve clara contra el bosque y contra el cielo.',
      },
      insteadOf: [
        'el sujeto desaparece a media altura',
        'tuve que añadir un contorno para que se viera',
        'es plano, todo está en el mismo plano',
      ],
      promptFragment:
        'Usa counterchange en la forma vertical principal: clara contra el fondo oscuro en la base, oscura contra el cielo luminoso arriba, con una sola transición corta y suave; no añadas contorno.',
      imagePrompt:
        'Usa counterchange: el sujeto principal es claro donde el fondo es oscuro y oscuro donde el fondo es claro, con una sola transición corta y suave a lo largo y sin contorno.',
      triggerHighlight: 'counterchange',
      pitfall:
        'Describe el cambio junto a la palabra: fuera de la pintura se conoce poco, y en heráldica nombra un patrón de colores intercambiados. Un cambio en mitad de una cara o un logotipo estropea justo lo que quieres mostrar.',
    },
    hitstop: {
      label: 'Pausa de impacto',
      summary:
        'El juego se congela unos pocos fotogramas al conectar un golpe para darle peso real.',
      explanation:
        'Piensa en un bate golpeando una pelota: hay un instante mínimo donde todo parece detenerse al chocar. Los ataques rápidos pueden cruzar al enemigo entre dos fotogramas sin que el ojo lea el contacto. El hitstop congela a atacante y objetivo entre 3 y 10 fotogramas antes de lanzar la reacción, vendiendo resistencia y contundencia.',
      naiveVsCraft: {
        naive: 'El enemigo sale volando antes de que el ojo lea el contacto.',
        craft: 'La pose aguanta un instante bajo carga y luego libera toda la fuerza.',
      },
      insteadOf: [
        'el combate no tiene peso',
        'los golpes se sienten flojos',
        'parece que pegas al aire',
      ],
      promptFragment:
        'Añade hitstop de 4 fotogramas (65 ms de congelación en atacante y objetivo) manteniendo vivas las chispas y el trauma amortiguado de cámara.',
      imagePrompt:
        'Congela el fotograma clave del golpe con una pose marcada de hitstop, destello de contacto, onda expansiva y chispas volando.',
      triggerHighlight: 'hitstop',
      pitfall:
        'Colisiones repetidas en fotogramas seguidos pueden reiniciar la pausa indefinidamente.',
    },
    'coyote-time': {
      label: 'Tiempo coyote',
      summary: 'Te permite saltar todavía una fracción de segundo después de salirte de un borde.',
      explanation:
        'Como el Coyote de los dibujos animados corriendo un instante en el aire antes de caer, el jugador recibe unos fotogramas de gracia al abandonar una plataforma. Todo el mundo pulsa el salto un pelo tarde; sin coyote time el juego parece comerse tus pulsaciones. Arranca un temporizador corto (~0.1 s) al perder suelo y permite un salto durante esa ventana.',
      naiveVsCraft: {
        naive: 'Un fotograma tarde equivale a caer al vacío.',
        craft: 'La última zancada aún cuenta como salto limpio.',
      },
      insteadOf: [
        'saltar se siente injusto',
        'el juego me come el salto en los bordes',
        'los controles no perdonan nada',
        'se siente flojo y frustrante',
      ],
      promptFragment:
        'Añade 100 ms de coyote time tras dejar el borde combinados con un búfer de entrada de salto de 100 ms antes de aterrizar.',
      imagePrompt:
        'Captura un salto en el aire con coyote time justo pasado el borde de la plataforma y una nubecita de polvo tras el talón.',
      triggerHighlight: 'coyote time',
      pitfall: 'Activar el temporizador tras un salto voluntario regala un doble salto accidental.',
    },
    mece: {
      label: 'Sin huecos ni repeticiones',
      summary:
        'Dividir un todo para que cada cosa caiga en un solo grupo: nada contado dos veces, nada olvidado.',
      explanation:
        'MECE significa «mutuamente excluyente, colectivamente exhaustivo». Piensa en entradas con precio por edad. Si «Niño» llega a los 17 y «Adulto» empieza a los 11, algunos visitantes tienen dos precios; si «Adulto» acaba a los 59 y «Mayor» empieza a los 67, otros no tienen ninguno. Para lograrlo, haz una lista de todo lo que hay, elige una sola pregunta para dividir y da a cada cosa su único sitio. Lo que suele romperlo es mezclar preguntas: «Estudiantes, Padres, Jubilados» hace tres a la vez, así que una jubilada con hijos está en dos grupos y un trabajador sin hijos en ninguno, y mover los bordes no lo arregla. La prueba es una tabla de cosas por grupos con exactamente una marca en cada fila.',
      naiveVsCraft: {
        naive:
          'Ajustes repartidos en Cuenta, Privacidad, Móvil y Avanzado: las notificaciones caben en tres, y lo que sobra acaba en «Otros».',
        craft:
          'Una pregunta por nivel, como «¿qué quieres cambiar?», y una lista donde cada ajuste tiene un solo sitio.',
      },
      insteadOf: [
        'nunca sé en qué menú está',
        'las categorías parecen puestas al azar',
        'la mitad acabó en «Otros»',
        'el mismo ajuste podría estar en tres sitios',
      ],
      promptFragment:
        'Haz que la agrupación sea MECE: una sola pregunta para dividir por nivel, cada elemento en una lista con su único sitio, cada solape y cada hueco que encuentres con su solución, y nada escondido en «Otros».',
      triggerHighlight: 'MECE',
      pitfall:
        'Un solo sitio no significa un solo camino: un enlace desde otro lugar está bien. Y las etiquetas, los filtros y los estados de ánimo pueden solaparse, no los metas a la fuerza en cajas.',
    },
    'information-scent': {
      label: 'Rastro de información',
      summary:
        'Las pistas de un enlace que permiten juzgar, antes de hacer clic, si detrás está lo que buscas.',
      explanation:
        'La gente busca información como los animales buscan comida: sigue el olor más fuerte y se va cuando se pierde. Un enlace «Soluciones» no huele a nada, así que el visitante adivina, vuelve y adivina otra vez. «Cambios y devoluciones» se delata solo. Para reforzar el rastro, escribe a qué viene la gente con sus propias palabras, lee solo los textos visibles y reescribe los que no apunten a su página. Luego repite la promesa arriba en la página. La prueba es el primer clic: alguien que tiene el objetivo y solo ve los textos elige el correcto.',
      naiveVsCraft: {
        naive:
          'Un menú ordenado con Descubrir, Soluciones, Recursos y Nosotros que no dice nada de devoluciones.',
        craft:
          'Textos hechos con las palabras de la página de destino: «Cambios y devoluciones», «Tallas y cuidado».',
      },
      insteadOf: [
        'tuve que pulsarlo todo para encontrarlo',
        'el menú se ve limpio pero nadie encuentra nada',
        'la gente entra y se vuelve enseguida',
      ],
      promptFragment:
        'Refuerza el information scent: para cada objetivo principal haz que el enlace correcto se reconozca solo por su texto, cambia palabras genéricas como «Soluciones» o «Recursos» por las de la página de destino y dame una tabla de objetivo a primer clic.',
      triggerHighlight: 'information scent',
      pitfall:
        'El rastro es una promesa. Un texto que huele bien y abre la página equivocada cuesta más confianza que uno vago, y si metes todas las palabras clave en todos, todos huelen igual.',
    },
    'small-multiples': {
      label: 'Gráficos pequeños repetidos',
      summary:
        'El mismo gráfico pequeño para cada grupo y a la misma escala, para que el ojo compare formas en vez de desenredar líneas.',
      explanation:
        'A partir de cinco o seis líneas un gráfico se vuelve un plato de espaguetis: se acaban los colores y vuelves una y otra vez a la leyenda. Aquí cada línea tiene su propio cuadro, dibujado igual y a la misma escala. Una caída o un pico pasa a ser una forma que se ve de un vistazo. Cuatro cosas lo hacen funcionar: ejes comunes, un orden con sentido, el nombre en el cuadro y no en una leyenda, y las demás líneas tenues detrás. La prueba: el mismo valor está a la misma altura en todos los cuadros.',
      naiveVsCraft: {
        naive:
          'Dieciséis líneas de colores en un gráfico y una leyenda de dieciséis filas al lado.',
        craft:
          'Dieciséis gráficos pequeños a la misma escala, de la mayor subida a la mayor caída, cada uno con su nombre.',
      },
      insteadOf: [
        'es un gráfico de espaguetis',
        'vuelvo una y otra vez a la leyenda',
        'no consigo seguir mi línea',
        'demasiados colores en el gráfico',
      ],
      promptFragment:
        'Redibuja esto como small multiples: un cuadro por serie con ejes comunes idénticos, ordenados por cambio y no por orden alfabético, con el nombre directo y sin leyenda, y las demás series tenues al fondo de cada cuadro.',
      imagePrompt:
        'Una página editorial de datos en small multiples: una cuadrícula tranquila de gráficos de líneas iguales a la misma escala, una línea marcada en cada uno y las demás tenues detrás.',
      triggerHighlight: 'small multiples',
      pitfall:
        'Si cada cuadro tiene su propia escala, una línea plana y un desplome se parecen, y eso es peor que el enredo. Para leer la diferencia exacta entre dos líneas, pon solo esas dos juntas.',
    },
    'poka-yoke': {
      label: 'A prueba de despistes',
      summary:
        'Dar a la cosa una forma que haga imposible el error, en vez de pedir a la gente que tenga cuidado.',
      explanation:
        'Poka-yoke es «evitar despistes» en japonés y viene de las fábricas de Toyota. La esquina cortada de una tarjeta SIM es eso: sin ella la tarjeta entraría de cuatro maneras, tres de ellas mal, y te enterarías solo cuando el teléfono no encuentra red. Con ella, al revés simplemente no entra. En una interfaz significa recorrer el camino, apuntar cada despiste y quitarlo con el propio control: un periodo cuyo final no puede ir antes del inicio, una cantidad que se detiene en lo que hay en almacén. Lo que quede, cázalo en el momento. La prueba: intenta cometer cada error de la lista.',
      naiveVsCraft: {
        naive:
          'Dos campos de fecha libres, un aviso rojo después de enviar y una nota que pide revisar las fechas.',
        craft:
          'Un selector de periodo donde el final no puede caer antes del inicio, así que no queda ningún error que explicar.',
      },
      insteadOf: [
        'los usuarios lo escriben mal todo el tiempo',
        'pusimos un aviso y lo siguen haciendo',
        'eligen una fecha final anterior a la inicial',
        'es demasiado fácil de romper',
      ],
      promptFragment:
        'Aplica Poka-yoke a este flujo: enumera los errores probables, haz que cada uno sea imposible con el propio control y deja los mensajes de error solo para lo que no se pueda evitar.',
      triggerHighlight: 'Poka-yoke',
      pitfall:
        'Una restricción un poco equivocada deja fuera a gente real: nombres de una letra, direcciones sin calle. Bloquea solo lo que nunca puede ser válido y deja un deshacer para lo demás.',
    },
    'natural-mapping': {
      label: 'Correspondencia natural',
      summary:
        'Colocar los controles como las cosas que controlan, para que nadie necesite una etiqueta.',
      explanation:
        'Todos hemos encendido el fuego equivocado de la cocina. Los fuegos forman un cuadrado y los mandos una fila, así que hay que leer o recordar. Pon cuatro reguladores en los mismos sitios que las cuatro lámparas y la pregunta desaparece. Lo mismo con el sentido: arriba es más, y el panel de la izquierda se maneja con el control de la izquierda. Compara la disposición de los controles con la de lo que cambian y muévelos para que coincidan, o ponlos encima. La prueba es dura y rápida: tapa las etiquetas y mira si alguien nuevo acierta a la primera.',
      naiveVsCraft: {
        naive:
          'Cuatro interruptores iguales en fila, cada uno con una etiqueta para saber qué lámpara es.',
        craft:
          'Cuatro interruptores colocados como las lámparas de la habitación; tapa las etiquetas y la gente sigue acertando.',
      },
      insteadOf: [
        'siempre enciendo el que no es',
        'tengo que leer las etiquetas cada vez',
        'qué botón es de qué panel',
        'el deslizador va al revés',
      ],
      promptFragment:
        'Usa natural mapping: coloca los controles en la misma disposición y sentido que las cosas que cambian, o encima de ellas, para que el panel funcione con las etiquetas tapadas.',
      imagePrompt:
        'Un panel de control con natural mapping: los mandos están colocados igual que las lámparas que controlan, y sin etiquetas se sabe qué mando es de cada lámpara.',
      triggerHighlight: 'natural mapping',
      pitfall:
        'Muchos ajustes no tienen lugar ni dirección; forzar una disposición espacial en «Idioma» o «Moneda» solo confunde. Y no todo el mundo lee de izquierda a derecha: refleja la disposición para quien lee al revés.',
    },
    'dark-cockpit': {
      label: 'Cabina a oscuras',
      summary:
        'Cuando todo va bien el panel está apagado, así que cualquier luz significa que haces falta.',
      explanation:
        'Sobre la cabeza de los pilotos hay decenas de botones, y en vuelo normal casi todos están apagados. Nada dice «OK», por eso la única luz que se enciende no se puede pasar por alto. La mayoría de los paneles hace lo contrario: cuarenta marcas verdes y una ámbar. Define qué es normal en cada lectura, quita color, insignias y marcas a todo lo que esté dentro, enciende solo lo que se sale, por urgencia, y da a cada luz una acción. En pantalla hay que añadir algo: un monitor muerto también está a oscuras, así que muestra con discreción cuándo fue la última comprobación. La prueba: mete solo datos normales y cuenta los elementos de color. Deben ser cero.',
      naiveVsCraft: {
        naive: 'Cada servicio lleva su marca verde y un aviso ámbar se pierde entre cuarenta.',
        craft:
          'Los servicios normales son texto gris corriente; el que se sale es el único color de la página, con un botón para arreglarlo.',
      },
      insteadOf: [
        'el panel parece un árbol de Navidad',
        'todo está verde pero tengo que revisarlo igual',
        'se me pasó el único rojo',
        'demasiadas insignias',
      ],
      promptFragment:
        'Diseña este panel como un dark cockpit: las lecturas normales quedan neutras y calladas, solo se encienden las desviaciones, por urgencia y cada una con su acción, y una hora discreta de última comprobación demuestra que el monitor sigue vivo. Se trata de alertas, no de modo oscuro.',
      imagePrompt:
        'Un panel de control diseñado como dark cockpit: filas de teclas iguales apagadas y una sola luz ámbar en la que necesita atención.',
      triggerHighlight: 'dark cockpit',
      pitfall:
        'El silencio solo sirve si la gente se fía de él. Sin la hora de la última comprobación no se distingue «todo bien» de «el monitor murió», y unos límites demasiado estrechos traen de vuelta el árbol de Navidad.',
    },
    'make-illegal-states-unrepresentable': {
      label: 'Estados imposibles fuera',
      summary:
        'Describir las situaciones posibles con tanta precisión que una contradictoria ni siquiera se pueda escribir.',
      explanation:
        'Una pantalla con un indicador de carga encima de un error no es un fallo suelto, es un diseño que lo permite. Guarda cuatro interruptores separados: cargando, error, vacío y datos. Cuatro interruptores dan dieciséis combinaciones y solo cuatro significan algo, así que tarde o temprano la pantalla cae en una de las otras doce. Cámbialos por un solo selector que apunte a un estado con nombre cada vez, cada uno con sus propios datos, y dibuja una vista por estado. Ya no queda nada que arreglar, porque la pantalla rota no se puede describir. La prueba: tantos estados posibles como vistas diseñadas.',
      naiveVsCraft: {
        naive:
          'isLoading, hasError, isEmpty y data cambian uno a uno, y un reinicio olvidado deja la carga encima del error.',
        craft:
          'Un solo estado: «cargando», «falló», «vacío» o «listo»; el mensaje existe solo en «falló» y la lista solo en «listo».',
      },
      insteadOf: [
        'muestra la carga y un error a la vez',
        'dice que no hay resultados mientras aún carga',
        'la pantalla entra en estados raros',
        'arreglamos el mismo fallo una y otra vez',
      ],
      promptFragment:
        'Make illegal states unrepresentable: cambia los indicadores separados de carga, error, vacío y datos por una sola unión discriminada, que cada estado lleve solo sus datos, y muestra exactamente una vista diseñada por estado.',
      triggerHighlight: 'Make illegal states unrepresentable',
      pitfall:
        'No borres una situación real por error. «Mostrar datos viejos mientras se actualiza» es un estado de verdad: ponle nombre en vez de recuperar el indicador. Y los datos de fuera hay que comprobarlos igualmente al entrar.',
    },
    'state-architecture': {
      label: 'Arquitectura de estados',
      summary:
        'Decide qué momentos tiene un producto antes de dibujarlo, y dale a cada uno su propia pantalla.',
      explanation:
        'Un robot corta el césped de un campo de fútbol por la noche. Durante horas no necesita a nadie, hasta que un erizo se le pone delante y le hace falta una respuesta. La mayoría de las apps muestran los dos momentos en el mismo panel y cambian una palabra pequeña, así que el cortacésped se queda parado hasta la mañana. Antes de maquetar nada, haz una lista de los momentos: calma cuando nadie te necesita, trabajo en marcha, una decisión pendiente y una mirada de cerca a lo que pasó. Anota qué es lo más importante en cada uno y cuánto más puede haber en pantalla. La calma puede estar casi vacía. Una decisión es una imagen, una pregunta y las respuestas. Solo la mirada de cerca puede ser densa. La prueba: desenfoca las cuatro pantallas y ponlas juntas. Deberías seguir sabiendo cuál es cuál.',
      naiveVsCraft: {
        naive:
          'Un panel para todos los momentos. Cuando el cortacésped para por un erizo, en una esquina «Trabajando» pasa a «En espera».',
        craft:
          'Cuando el cortacésped para, toda la pantalla es el erizo, una pregunta y dos respuestas. Cuando todo va bien, es una imagen tranquila del campo.',
      },
      insteadOf: [
        'se paró y no me enteré',
        'se ve igual si trabaja que si me está esperando',
        'lo abro y tengo que averiguar qué pasa',
        'siempre está todo en una sola pantalla',
      ],
      promptFragment:
        'Diseña la state architecture antes que la maquetación: calma cuando nada me necesita, trabajo en marcha, una decisión pendiente y una mirada de cerca son cuatro pantallas distintas en densidad y énfasis, y cada una tiene una cosa que importa más que el resto.',
      imagePrompt:
        'Cuatro pantallas de una misma app, una al lado de otra, muestran su state architecture: una tranquila y casi vacía, una con trabajo en marcha, una pregunta a pantalla completa con dos respuestas grandes y un historial denso.',
      triggerHighlight: 'state architecture',
      pitfall:
        'Las cuatro pantallas tienen que seguir siendo un solo producto. Conserva el nombre, la tipografía y el lugar de la acción principal, y cambia lo que llena la pantalla. No le des una pantalla a cada pequeño estado: solo merece la pena cuando la persona tiene que hacer algo distinto.',
    },
    'compression-and-release': {
      label: 'Compresión y liberación',
      summary:
        'Haz pasar a la gente por un sitio bajo y oscuro justo antes de un gran espacio, y ese espacio parecerá enorme.',
      explanation:
        'Frank Lloyd Wright hacía entradas bajas y oscuras para que el salón que venía después pareciera estallar. Juzgamos el tamaño comparándolo con el lugar donde estábamos hace un momento. Así que, si una sala no impresiona, déjala como está y encoge lo que hay antes: baja el techo, acerca las paredes, atenúa la luz y luego abre las tres cosas en un solo umbral. Para comprobarlo, dibuja cuánto espacio ve una persona en cada paso. La línea debería hundirse y después dar un salto.',
      naiveVsCraft: {
        naive:
          'La sala no impresiona, así que la hacen más alta y más ancha, y sigue sin impresionar.',
        craft:
          'La sala mantiene su tamaño. El trabajo lo hace un pasillo bajo, estrecho y oscuro delante de ella.',
      },
      insteadOf: [
        'la sala grande no se siente grande',
        'agrandé la habitación y sigue sin impresionar',
        'caminar por ahí se siente igual en todas partes',
        'no hay ningún momento de asombro',
      ],
      promptFragment:
        'Usa compression and release antes del espacio principal: un pasillo bajo, estrecho y oscuro que lo oculta, y luego altura, anchura y luz se abren en un solo umbral, sin agrandar el espacio principal.',
      imagePrompt:
        'Muestra compression and release: en primer plano, un pasillo bajo, oscuro y estrecho que enmarca una única abertura luminosa hacia un espacio alto, ancho y soleado, con una figura diminuta para dar la escala.',
      triggerHighlight: 'compression and release',
      pitfall:
        'No todas las salas grandes pueden ser una revelación; deja tramos tranquilos entre ellas. En un juego de combate, lo que asusta puede ser el lado abierto, y un pasillo demasiado largo o angosto solo molesta.',
    },
    weenie: {
      label: 'Hito que atrae',
      summary:
        'Un punto de referencia visible desde lejos que atrae a la gente y le dice dónde está.',
      explanation:
        'Así llamaba Walt Disney al castillo del final de Main Street, por la salchicha con la que un adiestrador guía a un perro por el plató. La gente camina hacia lo interesante que alcanza a ver. Dale un solo hito que destaque de todo lo que lo rodea, comprueba que se ve desde la entrada y desde cada cruce, y encontrará el camino sin flechas. Deja que se oculte un momento y reaparezca más cerca, y al llegar enseña el siguiente.',
      naiveVsCraft: {
        naive:
          'Todas las calles se parecen, así que se añaden encima flechas, un minimapa y un rastro luminoso.',
        craft:
          'Una torre sobresale por encima de los tejados. En cada cruce la gente levanta la vista y sabe por dónde girar.',
      },
      insteadOf: [
        'me pierdo todo el rato',
        'no sabía adónde ir después',
        'el mapa es grande, pero nada me atrae',
        'tuvimos que poner flechas por todas partes',
      ],
      promptFragment:
        'Guía a la gente con un level-design weenie en lugar de marcadores: un hito con contraste, visible desde la entrada y desde cada cruce, que se oculta un momento y reaparece más cerca, con el siguiente ya a la vista al llegar.',
      imagePrompt:
        'Compón el lugar alrededor de un level-design weenie: un hito alto y con contraste que se eleva claramente por encima de todo al final del camino principal, con un entorno bajo y sencillo.',
      triggerHighlight: 'level-design weenie',
      pitfall:
        'Dos hitos con la misma fuerza se anulan. Además, un hito solo lleva a la gente hasta allí: el lugar tiene que merecer el paseo. Escribe «level-design weenie», porque la palabra sola tiene otros significados.',
    },
    softlock: {
      label: 'Callejón sin salida',
      summary: 'Todo sigue funcionando y respondiendo, pero ya no se puede llegar a la meta.',
      explanation:
        'Saltas de una repisa y solo entonces te das cuenta de que la llave estaba arriba. El juego no se ha colgado. La música suena, puedes correr y saltar cuanto quieras, y ya nunca podrás ganar. Para encontrar estos casos, haz una lista de todos los estados a los que se puede llegar, luego retrocede desde la meta y marca los que todavía permiten terminar. Lo que quede sin marcar es un softlock. La misma comprobación sirve para un proceso de compra, un registro o una pantalla de ajustes, aunque ahí la palabra la tomamos prestada de los juegos.',
      naiveVsCraft: {
        naive:
          'Los testers siguen la ruta prevista, funciona, y quien toma el otro desvío se queda atrapado.',
        craft:
          'Los estados alcanzables menos los que aún pueden terminar dan cero: cada callejón tiene una vuelta atrás.',
      },
      insteadOf: [
        'me quedé atascado y tuve que empezar de nuevo',
        'el formulario no me deja seguir y no dice por qué',
        'no se colgó, pero ya no había nada que hacer',
        'la única salida fue recargar la página',
      ],
      promptFragment:
        'Audita este flujo en busca de cada softlock: enumera todos los estados alcanzables desde los que ya no se puede llegar a la meta, nombra el movimiento que lo provoca y dale una salida a cada uno.',
      triggerHighlight: 'softlock',
      pitfall:
        'Un callejón sin salida que el jugador eligió y entiende es una derrota, y una derrota está bien si se anuncia. En algunos juegos «soft lock» también es un fijado de blanco suave, así que define la palabra cuando la uses.',
    },
    'shuffle-bag': {
      label: 'Bolsa sin reposición',
      summary:
        'Elecciones al azar que no se devuelven hasta que la bolsa queda vacía, para que la suerte se sienta justa.',
      explanation:
        'Tira un dado por cada pieza que cae y, tarde o temprano, la que necesitas tardará cuarenta turnos en salir. Es azar honrado y parece trampa. Una shuffle bag funciona como una bolsa de fichas: mete una de cada, saca hasta vaciarla, rellena y agita. El orden sigue siendo una sorpresa, pero la mala suerte ahora tiene un tope. Con siete piezas, nunca habrá más de doce distintas entre dos iguales. Los juegos modernos de bloques que caen reparten las piezas así.',
      naiveVsCraft: {
        naive:
          'Cada elección ignora la anterior, así que el mismo sonido suena tres veces y el objeto raro no sale nunca.',
        craft:
          'Saca sin devolver, rellena al vaciarse, y podrás decir la espera más larga con un número.',
      },
      insteadOf: [
        'el azar está amañado',
        'sonó el mismo sonido tres veces seguidas',
        'hace siglos que no sale la pieza que necesito',
        'el modo aleatorio me pone siempre al mismo artista',
      ],
      promptFragment:
        'Usa una shuffle bag en lugar de elecciones aleatorias independientes: saca sin reponer, rellena al vaciarse e indica la espera más larga posible para cualquier elemento. Si se notarían dos iguales seguidos, como con los sonidos, evita también que se repita algo justo tras rellenar.',
      triggerHighlight: 'shuffle bag',
      pitfall:
        'Una bolsa pequeña se puede contar: cerca del final el jugador sabe lo que queda. Usa una más grande si eso importa, y tiradas realmente independientes para dados, loterías y todo lo que lleve dinero.',
    },
    'spring-damper': {
      label: 'Física de resorte y amortiguador',
      summary:
        'Mueve los elementos como si estuvieran unidos a un resorte real en vez de a un temporizador fijo.',
      explanation:
        'Toca un tope de puerta con muelle y míralo oscilar hasta detenerse: nadie le programó «300 ms». La animación por resorte funciona igual: ajustas rigidez, amortiguación y masa, y la física decide cuándo reposar. Al no depender de una duración rígida, hereda sin cortes la velocidad de tu dedo o cambia de rumbo en el aire.',
      naiveVsCraft: {
        naive:
          'Un panel deslizable con transition: 300ms ease-in-out que tira a la basura la velocidad de tu gesto y arranca de cero.',
        craft:
          'Un resorte ágil (ζ ≈ 0.9, respuesta 0.35 s) que recoge exactamente la velocidad al soltar el dedo.',
      },
      insteadOf: [
        'la UI se siente robótica',
        'la animación parece falsa',
        'haz que se sienta más natural',
      ],
      promptFragment:
        'Impulsa el movimiento con spring-damper physics (respuesta 0.3–0.5 s, ζ 0.75–1.0) alimentada con la velocidad viva en vez de temporizadores fijos.',
      imagePrompt:
        'Anima superficies de UI con spring-damper physics mostrando aceleración orgánica, frenada limpia y cero paradas mecánicas.',
      triggerHighlight: 'spring-damper physics',
      pitfall:
        'Los resortes con mucho rebote en menús y avisos cotidianos parecen de juguete; reserva el rebote visible para objetos que agarras y lanzas.',
    },
    'interruptible-transitions': {
      label: 'Transiciones interrumpibles',
      summary:
        'Animaciones que puedes atrapar, invertir o redirigir a mitad de camino sin saltos ni bloqueos.',
      explanation:
        '¿Has empezado a cerrar un cajón, cambiado de idea a medias y pulsado otra vez, solo para verlo dar un tirón o ignorarte? Un cajón real en tu mano simplemente invierte el rumbo desde donde está. El movimiento interrumpible lee la posición y velocidad actuales del elemento y lo dirige con suavidad hacia el nuevo destino.',
      naiveVsCraft: {
        naive:
          'El menú ignora clics durante sus 300 ms de apertura y pulsar rápido dos veces lo hace saltar.',
        craft:
          'Cada clic redirige el resorte desde su posición y velocidad vivas, logrando una respuesta sedosa.',
      },
      insteadOf: [
        'la animación falla si hago clic rápido',
        'la interfaz se traba mientras anima',
        'la animación da tirones al cancelar',
      ],
      promptFragment:
        'Implementa transiciones de UI con interruptible motion basada en resortes que conserven la velocidad en vez de temporizadores bloqueantes.',
      imagePrompt:
        'Muestra paneles táctiles de UI en interruptible motion fluida con respuesta elástica y continuidad direccional limpia.',
      triggerHighlight: 'interruptible motion',
      pitfall:
        'Las transiciones CSS normales invierten la posición pero pierden la velocidad, y @keyframes reinicia desde cero: usa resortes o WAAPI con velocidad.',
    },
    hysteresis: {
      label: 'Histéresis antiparpadeo',
      summary:
        'Usa un umbral para activar algo y otro ligeramente distinto para desactivarlo, eliminando el parpadeo.',
      explanation:
        'El termostato de casa puesto a 20 °C no enciende y apaga la calefacción cada segundo: arranca a 19,5 °C y corta a 20,5 °C. Ese margen es la histéresis. En UI, si una cabecera se encoge y crece en el mismo píxel de scroll (80 px), detenerse ahí la hace temblar. Separar los umbrales de entrada y salida mantiene el estado firme.',
      naiveVsCraft: {
        naive:
          'La cabecera se encoge en scrollY > 80 y crece en < 80: quedarse cerca de 80 px la hace saltar sin parar.',
        craft:
          'Se encoge al pasar 120 px y vuelve a crecer bajo 40 px; los menús suman 300 ms de gracia y triángulo seguro.',
      },
      insteadOf: [
        'el hover parpadea sin parar',
        'la cabecera salta al hacer scroll',
        'el submenú se cierra cuando muevo el cursor hacia él',
      ],
      promptFragment:
        'Estabiliza cambios de estado con hysteresis: separa los umbrales de entrada y salida por encima del ruido, más 120 ms de intención de hover y 300 ms de gracia.',
      imagePrompt:
        'Demuestra transiciones de UI firmes gobernadas por hysteresis, serenas ante el temblor del cursor y sin parpadeos nerviosos.',
      triggerHighlight: 'hysteresis',
      pitfall:
        'Si haces la banda demasiado ancha, la interfaz se siente pegajosa o terca: ajústala justo lo necesario para absorber el ruido real.',
    },
    twinning: {
      label: 'Movimiento gemelo',
      summary:
        'Los dos brazos, o varias cosas a la vez, hacen el mismo movimiento en el mismo instante, y queda mecánico.',
      explanation:
        'Levanta los dos brazos de alegría y grábate. Uno llega antes, otro sube un poco más, la cabeza se inclina hacia un lado. Refleja un brazo en el otro con código y la alegría se convierte en una máquina que se abre. En animación este fallo se llama twinning, y está tanto en la pose como en el tiempo. Elige el lado que manda, arranca el otro unos fotogramas después y deja que termine en una forma algo distinta. A 24 por segundo, tres fotogramas bastan de sobra.',
      naiveVsCraft: {
        naive:
          'El brazo izquierdo es el derecho con el signo cambiado: mismo inicio, mismo final, mismos ángulos.',
        craft:
          'Un brazo manda. El otro empieza y para unos fotogramas después y acaba en otra pose.',
      },
      insteadOf: [
        'el personaje se mueve como un robot',
        'el personaje está rígido',
        'todo se mueve a la vez',
        'parece un maniquí',
      ],
      promptFragment:
        'Elimina el twinning: dos extremidades o elementos no pueden compartir pose, fotograma inicial y fotograma final salvo que la simetría sea deliberada; elige uno que mande y desfasa el resto unos fotogramas.',
      imagePrompt:
        'Coloca la figura sin twinning: los brazos a distinta altura y ángulo, el peso en una pierna, hombros y caderas inclinados en sentidos opuestos, la cabeza un poco girada hacia un lado.',
      triggerHighlight: 'twinning',
      pitfall:
        'La simetría funciona cuando se busca fuerza o ceremonia: dos puños sobre la mesa, un saludo militar, un coro. Con demasiado retraso, el segundo brazo parece olvidado.',
    },
    'moving-hold': {
      label: 'Pausa viva',
      summary:
        'Cuando un personaje se detiene, sigue moviéndose muy poquito, porque una figura congelada parece muerta al instante.',
      explanation:
        'Nadie confunde la foto de un gato con un gato sentado sin moverse. El de verdad respira, parpadea y sus orejas nunca están quietas del todo. Cuando un personaje hecho con código llega a su pose, la curva se aplana y se convierte en una foto. Un moving hold se pasa un poco de la pose, vuelve y luego conserva una deriva que te costaría señalar, con parpadeos y pequeños cambios de mirada. Hay dos formas de fallar: no se mueve nada y es una estatua, o se mueve demasiado y está bajo el agua.',
      naiveVsCraft: {
        naive:
          'La curva de la pose termina a velocidad cero y durante dos segundos todos los fotogramas son idénticos.',
        craft:
          'Se pasa un poco, se asienta y sigue una deriva de más o menos un píxel, con respiración y ojos vivos.',
      },
      insteadOf: [
        'parece muerto cuando se para',
        'el personaje se congela entre movimientos',
        'flota como si estuviera bajo el agua',
        'en reposo parece un vídeo en pausa',
      ],
      promptFragment:
        'Da a cada pose mantenida un moving hold: se pasa un poco, se asienta y conserva una deriva apenas visible con respiración, parpadeos y pequeños cambios de mirada, sin fotogramas idénticos ni balanceo flotante.',
      imagePrompt:
        'Anima al personaje quieto con un moving hold: llega a la pose, se asienta y luego respira, parpadea y mueve la mirada muy levemente, mientras la pose sigue clara y la cámara no se mueve.',
      triggerHighlight: 'moving hold',
      pitfall:
        'Es para personas y criaturas. Los paneles y los botones deben quedarse quietos del todo. Congelarse de golpe también es un buen chiste si es a propósito.',
    },
    'sidechain-ducking': {
      label: 'Atenuación por sidechain',
      summary:
        'La música baja sola unos decibelios mientras alguien habla y vuelve a subir al terminar.',
      explanation:
        'Como un locutor de radio que baja la música al hablar y la recupera en las pausas, el ducking mantiene claras las voces sin tocar el volumen a mano. Un compresor en la música escucha la pista de diálogo; cuando hay voz, atenúa suavemente el fondo con tiempos de ataque y recuperación que dejan respirar la mezcla.',
      naiveVsCraft: {
        naive:
          'Música y voz a volumen fijo: los diálogos se pierden en momentos intensos o la música queda tan baja que sobra.',
        craft:
          'El diálogo activa una bajada de 3–6 dB en música y ambiente (~20 ms ataque, 300–600 ms recuperación) para que la voz corte limpia.',
      },
      insteadOf: [
        'los diálogos se pierden bajo la música',
        'la música tapa las voces',
        'la mezcla suena turbia',
        'la música pelea con la voz',
      ],
      promptFragment:
        'Aplica sidechain ducking continuo por envolvente en buses de música y ambiente con breve anticipación y limitador de margen para que la voz siempre corte limpia.',
      imagePrompt:
        'Visualiza sidechain ducking de estudio con la envolvente vocal esculpiendo reducción de ganancia en tiempo real sobre la onda musical.',
      triggerHighlight: 'sidechain ducking',
      pitfall:
        'Atenuar demasiado o recuperar demasiado rápido hace que la música «bombee» en cada sílaba: mantén la bajada suave y deja que la recuperación una las pausas.',
    },
    'audio-occlusion': {
      label: 'Oclusión de audio',
      summary:
        'Los sonidos detrás de una pared se amortiguan y pierden agudos, no solo bajan de volumen.',
      explanation:
        'La fiesta del vecino a través del tabique suena a graves sordos sin letra clara. Las paredes dejan pasar mucho mejor las frecuencias bajas que las altas, así que el sonido bloqueado se vuelve apagado. La oclusión de audio traza un rayo del oyente a la fuente y aplica un filtro paso bajo más una ligera caída de volumen según el material y el grosor.',
      naiveVsCraft: {
        naive:
          'El volumen baja 6 dB tras el muro, pero el sonido sigue igual de brillante que en la misma sala.',
        craft:
          'El corte paso bajo baja de 20 kHz a ~800 Hz según el grosor del muro con un ajuste suave de 50–150 ms al moverte.',
      },
      insteadOf: [
        'el sonido tras las paredes se siente falso',
        'los enemigos detrás del muro suenan como si estuvieran al lado',
        'solo suena más bajo, no apagado',
      ],
      promptFragment:
        'Modela audio occlusion parcial y continua con difracción en bordes, filtro paso bajo suave según distancia y reverberación atenuada.',
      imagePrompt:
        'Ilustra audio occlusion arquitectónica donde ondas brillantes chocan con un muro de hormigón y emergen filtradas y amortiguadas.',
      triggerHighlight: 'audio occlusion',
      pitfall:
        'No conmutes el filtro con un solo raycast o los marcos y postes lo harán parpadear; usa varios rayos y no apagues tanto que se pierdan pistas de juego.',
    },
    worldizing: {
      label: 'Sonido dentro de la escena',
      summary:
        'Hacer que una grabación limpia suene como si de verdad saliera de esa radio, en esa habitación, dentro de la escena.',
      explanation:
        'Para American Graffiti, Walter Murch y George Lucas pusieron las canciones por un altavoz en un patio y las volvieron a grabar mientras caminaban a su alrededor, para que la música perteneciera a la calle. Eso es worldizing. En software: di qué aparato reproduce el sonido y en qué lugar está, deja solo la banda que ese altavoz pequeño podría dar, convoluciona el resultado con la respuesta al impulso de la sala y vuelve poco a poco a la grabación limpia cuando la música toma el mando de la escena. Los puristas todavía van y la regraban en el sitio.',
      naiveVsCraft: {
        naive:
          'La pista de estudio se pone encima de la escena, o se le añade una reverb de sala grande y se embarra.',
        craft:
          'Primero el altavoz, después la sala, después la distancia. Con los ojos cerrados sabes qué está sonando y cómo de grande es el lugar.',
      },
      insteadOf: [
        'la música suena pegada encima',
        'la radio no suena como si estuviera en la habitación',
        'suena demasiado limpio, como música de archivo',
        'le puse reverb y solo quedó embarrado',
      ],
      promptFragment:
        'Aplica worldizing a la música de dentro de la escena: limítala a la banda del aparato que la reproduce, convoluciónala con la respuesta al impulso de esa sala, ajusta sonido directo y reflexiones según la distancia y funde hacia la mezcla limpia cuando pase a ser banda sonora.',
      triggerHighlight: 'worldizing',
      pitfall:
        'La reverb sola no es worldizing. Si te saltas el altavoz, tienes una pista de estudio en una cueva. Tampoco es lo mismo que audio occlusion, que trata de una pared en medio.',
    },
  },

  specimens: {
    'studio3d-motivated-lighting': {
      title: 'Luz motivada',
      subtitle:
        'Cada brillo y cada sombra apuntan de vuelta a la lámpara de latón, creando profundidad y clima al instante.',
      physicsNote:
        'Estudio SDF por raymarching: lámpara de cuerpo negro a 2700 K como única luz principal con caída cuadrática inversa y sombras suaves de área frente a un relleno plano sin origen.',
      beforeLabel: 'Luz de ninguna parte',
      afterLabel: 'Luz de la lámpara',
      sliderLabels: { a: 'Calidez de lámpara', b: 'Intensidad de lámpara' },
    },
    'studio3d-rim-light': {
      title: 'Luz de contorno',
      subtitle:
        'Sigue el borde cálido y brillante a lo largo del perfil: una sola luz trasera despega limpiamente el sujeto oscuro.',
      physicsNote:
        'Luz trasera detrás del sujeto: la intensidad del contorno sigue un término rasante Fresnel (1 − N·V)^k enmascarado por la dirección de la luz.',
      beforeLabel: 'Luz de frente',
      afterLabel: 'Luz por detrás',
      sliderLabels: { a: 'Intensidad del contorno', b: 'Ángulo trasero' },
    },
    'studio3d-volumetric-fog': {
      title: 'Niebla volumétrica',
      subtitle:
        'Observa cómo el aire con bruma atrapa los haces de sol y difumina las columnas lejanas en capas de profundidad.',
      physicsNote:
        'Integral de dispersión simple en una columnata: transmitancia Beer–Lambert con función de fase Henyey–Greenstein y sombras analíticas de pilares.',
      beforeLabel: 'Aire limpio',
      afterLabel: 'Luz en la niebla',
      sliderLabels: { a: 'Densidad de niebla', b: 'Ángulo solar' },
    },
    'studio3d-gobos': {
      title: 'Gobos',
      subtitle:
        'Fíjate en cómo las sombras proyectadas de hojas rompen un muro vacío y sugieren todo un mundo fuera de plano.',
      physicsNote:
        'Máscara de follaje en espacio de luz proyectada según la dirección solar; la penumbra se ensancha con la distancia como un cono de sombra real.',
      beforeLabel: 'Ventana desnuda',
      afterLabel: 'Sombras de hojas',
      sliderLabels: { a: 'Densidad del follaje', b: 'Suavidad' },
    },
    'studio3d-color-bleeding': {
      title: 'Sangrado de color',
      subtitle:
        'Mira el lado en sombra del busto blanco: el rebote soleado de la pared terracota lo baña en un rojo cálido.',
      physicsNote:
        'Transferencia difusa de un rebote: radiancia del muro rojo × albedo × factor de forma tiñen la mejilla en sombra; Antes usa un ambiente gris neutro.',
      beforeLabel: 'Sombra gris',
      afterLabel: 'Rojo de la pared',
      sliderLabels: { a: 'Fuerza del rebote', b: 'Saturación del muro' },
    },
    'studio3d-contact-shadows': {
      title: 'Sombras de contacto',
      subtitle:
        'Mira justo donde la base de la taza toca la mesa: esa línea oscura y ceñida clava su peso sobre la superficie.',
      physicsNote:
        'Raymarching corto de contacto hacia una luz de área junto a la base frente a un mapa de sombras con sesgo que despega el objeto de la mesa.',
      beforeLabel: 'La sombra empieza tarde',
      afterLabel: 'Sombra desde la base',
      sliderLabels: { a: 'Ajuste de contacto', b: 'Ángulo de luz' },
    },
    'studio3d-bevel-edges': {
      title: 'Bisel y chaflán',
      subtitle:
        'Recorre las aristas de ambos bloques: finas líneas de luz en los biseles hacen que los volúmenes sólidos se lean al instante.',
      physicsNote:
        'SDF de cajas redondeadas con radio de bisel variable: las normales curvas capturan brillos especulares que una esquina perfecta de 90° nunca refleja.',
      beforeLabel: 'Aristas vivas',
      afterLabel: 'Bordes biselados',
      sliderLabels: { a: 'Radio del bisel', b: 'Barrido de luz' },
    },
    'studio3d-microfacet-roughness': {
      title: 'Rugosidad microfacética',
      subtitle:
        'Observa cómo los brillos son nítidos en los bordes del dial pulido y amplios y aterciopelados en la empuñadura de cuero.',
      physicsNote:
        'GGX anisotrópico (Trowbridge–Reitz) con enmascaramiento Smith correlacionado en altura y rugosidad por material frente a un brillo uniforme.',
      beforeLabel: 'El mismo brillo en todo',
      afterLabel: 'Cada material con su brillo',
      sliderLabels: { a: 'Contraste de rugosidad', b: 'Rotación del estudio' },
    },
    'studio3d-specular-occlusion': {
      title: 'Oclusión especular',
      subtitle:
        'Mira dentro de las ranuras mecánicas profundas: las cavidades reales bloquean los reflejos del cielo en lugar de brillar.',
      physicsNote:
        'Oclusión especular por visibilidad de cono: el lóbulo de reflexión se atenúa según la profundidad de la cavidad para que las ranuras dejen de reflejar el cielo.',
      beforeLabel: 'El cielo brilla en las ranuras',
      afterLabel: 'Ranuras oscuras',
      sliderLabels: { a: 'Profundidad de ranura', b: 'Fuerza de oclusión' },
    },
    'studio3d-edge-wear': {
      title: 'Desgaste en aristas por curvatura',
      subtitle:
        'Fíjate en los pequeños desconchones plateados solo en crestas expuestas y cierres; la pintura en planos hundidos sigue intacta.',
      physicsNote:
        'El laplaciano discreto del campo de distancia calcula la curvatura: las aristas expuestas dejan ver acero desnudo mientras los huecos conservan la pintura.',
      beforeLabel: 'Pintura de fábrica',
      afterLabel: 'Acero expuesto',
      sliderLabels: { a: 'Nivel de desgaste', b: 'Grano del desconchón' },
    },
    'studio3d-height-stratified-wear': {
      title: 'Desgaste estratificado por altura',
      subtitle:
        'Compara el ruido de suciedad uniforme frente a franjas guiadas por la gravedad: base oscura y húmeda, brillo pulido al tacto junto al interruptor y chorretones bajo la cornisa.',
      physicsNote:
        'Máscaras de altura en espacio de mundo modulan el albedo y la rugosidad GGX en las zonas de salpicadura del suelo, pulido a altura de alcance y goteo bajo voladizos.',
      beforeLabel: 'La misma suciedad en todo',
      afterLabel: 'Suciedad según la altura',
      sliderLabels: { a: 'Edad de desgaste', b: 'Ángulo de luz' },
    },
    'studio3d-macro-waviness': {
      title: 'Macro-ondulación y luz rasante',
      subtitle:
        'Barre luz rasante sobre la pared y el panel de vidrio: unas ondas amplias y suaves en las normales rompen la planitud estéril de un polígono matemático.',
      physicsNote:
        'El gradiente de un campo de alturas de baja frecuencia y varias octavas perturba las normales ~0.5–1.5°, amplificando el contraste en incidencia rasante (N·L → 0).',
      beforeLabel: 'Totalmente plano',
      afterLabel: 'Ligeramente ondulado',
      sliderLabels: { a: 'Amplitud de onda', b: 'Ángulo rasante' },
    },
    'fresnel-brdf': {
      title: 'Fresnel y rugosidad microfacética',
      subtitle:
        'Mira hacia abajo en el agua y ves el fondo; mira hacia el horizonte y se vuelve espejo. Los materiales reales hacen esto: sin ello, el 3D parece plástico barato.',
      physicsNote:
        'Schlick: F(θ) = F0 + (1 − F0)(1 − cos θ)^5, combinado con distribución normal GGX para la rugosidad.',
      beforeLabel: 'Igual desde todo ángulo',
      afterLabel: 'Espejo en ángulo bajo',
      sliderLabels: { a: 'Índice (IOR)', b: 'Brillo superficial' },
    },
    'tonemapping-hdr': {
      title: 'Mapeo tonal HDR',
      subtitle:
        'Evita que el sol y las lámparas se quemen en parches blancos planos, conservando color y detalle como una cámara de cine.',
      physicsNote:
        'Exposición 2^EV en radiancia lineal de escena, comparando recorte directo frente a curvas Reinhard y ACES.',
      beforeLabel: 'Las luces se queman',
      afterLabel: 'Las luces conservan detalle',
      sliderLabels: { a: 'Exposición', b: 'Potencia de lámpara' },
    },
    'subsurface-scattering': {
      title: 'Dispersión subsuperficial (SSS)',
      subtitle:
        'Deja que la luz atraviese bordes finos de piel, hojas y cera con un resplandor cálido en lugar de frenarse en seco como piedra gris.',
      physicsNote:
        'Difuso envolvente + transmisión por grosor Beer–Lambert exp(−d·σ) ponderada por alineación a contraluz.',
      beforeLabel: 'Como tiza',
      afterLabel: 'Como cera',
      sliderLabels: { a: 'Profundidad SSS', b: 'Contraluz' },
    },
    'depth-of-field': {
      title: 'Profundidad de campo y bokeh',
      subtitle:
        'Mantiene a tu sujeto afilado como una cuchilla mientras funde las luces lejanas en bokeh óptico, matando al instante el aspecto CG todo-enfocado.',
      physicsNote:
        'Círculo de confusión de lente delgada CoC ∝ (f² / N) · |z − z_f| / (z · (z_f − f)).',
      beforeLabel: 'Todo nítido',
      afterLabel: 'Fondo desenfocado',
      sliderLabels: { a: 'Plano de foco', b: 'Apertura' },
    },
    'studio3d-negative-fill': {
      title: 'Relleno negativo',
      subtitle:
        'Arrastra la bandera negra hacia la cara. El lado en sombra cae y el lado iluminado se queda como estaba.',
      physicsNote:
        'La irradiancia sobre el yeso es una estimación: el factor de forma de la ventana con un horizonte aproximado, más la luz de seis paredes claras ponderada por dirección, menos la parte que tapa la bandera. El medidor compara un punto de cada mejilla: log2(iluminada / sombra).',
      beforeLabel: 'Las paredes blancas rellenan la sombra',
      afterLabel: 'Una bandera negra absorbe el rebote',
      sliderLabels: {
        a: 'De la bandera a la mejilla',
        b: 'Mejilla en sombra bajo la iluminada, en pasos',
      },
    },
    'studio3d-family-of-angles': {
      title: 'Familia de ángulos',
      subtitle:
        'Arrastra la softbox por su arco. El limón siempre está iluminado; la hoja solo se enciende dentro de la cuña naranja.',
      physicsNote:
        'Los rayos salen de la cámara, rebotan en la hoja ligeramente cóncava (r = d − 2(d·n)n) y dan en la softbox o la fallan. La imagen y la vista lateral usan la misma geometría.',
      beforeLabel: 'La lámpara queda fuera de la zona',
      afterLabel: 'La lámpara llena la zona',
      sliderLabels: { a: 'Ángulo de la softbox', b: 'Parte de la hoja que refleja la softbox' },
    },
    'studio3d-shift-lens': {
      title: 'Objetivo descentrable',
      subtitle:
        'Arrastra de inclinar a desplazar. El tejado sigue en el mismo sitio de la imagen mientras la casa se endereza.',
      physicsNote:
        'La inclinación θ y el desplazamiento vertical s del frustum se intercambian de modo que tan(α − θ) = f·(y + s) mantiene el tejado a la misma altura. La inclinación se mide en la esquina proyectada de la casa.',
      beforeLabel: 'Cámara inclinada hacia arriba',
      afterLabel: 'Cámara nivelada, lente desplazada',
      sliderLabels: { a: 'De inclinar a desplazar', b: 'Inclinación de los muros' },
    },
    'studio3d-forms': {
      title: 'Formas primarias, secundarias y terciarias',
      subtitle:
        'Haz aparecer y desaparecer las formas medianas. Después baja el detalle fino a cero: la tortuga se sigue sosteniendo.',
      physicsNote:
        'Un campo de distancias hecho con tres rangos de tamaño: masas del cuerpo; placas, pliegues y dedos; y anillos, escamas y grano. Cada control escala un rango, y la silueta, las normales y las sombras se vuelven a calcular.',
      beforeLabel: 'Forma grande y detalle fino',
      afterLabel: 'Con formas medianas',
      sliderLabels: { a: 'Formas medianas', b: 'Detalle fino' },
    },
    'studio3d-notan': {
      title: 'Notan',
      subtitle:
        'Arrastra el sol del mediodía al atardecer. A la derecha está la misma vista en dos valores: las migas se convierten en unas pocas formas grandes.',
      physicsNote:
        'Cada fotograma se mide: luminancia por píxel, umbral de Otsu para dividirlo en dos y recuento de las zonas conectadas, oscuras y claras, mayores que el 0,04 % de la imagen.',
      beforeLabel: 'Mediodía, sol a la espalda',
      afterLabel: 'Sol bajo de frente',
      sliderLabels: { a: 'Sol', b: 'Formas oscuras y claras separadas' },
    },
    'studio3d-lost-and-found-edges': {
      title: 'Bordes perdidos y encontrados',
      subtitle:
        'Arrastra la lámpara alrededor de la cabeza. La línea de la derecha es tan gruesa como fuerte es el borde, y se corta donde el borde se pierde.',
      physicsNote:
        'La silueta se traza sobre el fotograma renderizado. En cada punto se compara el valor justo dentro con el valor justo fuera, y esa diferencia es el grosor de la línea.',
      beforeLabel: 'Luz desde la cámara',
      afterLabel: 'Luz desde un lado',
      sliderLabels: { a: 'Lámpara alrededor de la cabeza', b: 'Contorno que se pierde' },
    },
    'studio3d-tangents': {
      title: 'Tangencias',
      subtitle:
        'Arrastra la cámara hacia un lado. Aparece naranja donde dos contornos corren juntos sin un hueco ni un solape claros.',
      physicsNote:
        'La cabeza, la lámpara y el marco se trazan por separado, incluidas las partes ocultas. Cuenta como contacto que dos contornos avancen en la misma dirección durante un tramo, a pocos píxeles de distancia.',
      beforeLabel: 'La lámpara está en su cabeza',
      afterLabel: 'La lámpara está detrás de ella',
      sliderLabels: { a: 'Cámara hacia un lado', b: 'Contornos que apenas se tocan' },
    },
    'studio3d-counterchange': {
      title: 'Contraste alternado',
      subtitle:
        'Arrastra el borde de la sombra de la nube arriba y abajo por la torre. El naranja marca las alturas donde la torre tiene el mismo valor que lo que hay detrás.',
      physicsNote:
        'Para cada fila de la imagen se dibuja el valor medio de la torre junto al valor de lo que tiene al lado. Donde las dos líneas se acercan a menos de 0,12, la torre se pierde.',
      beforeLabel: 'Blanca hasta arriba',
      afterLabel: 'Clara abajo, oscura arriba',
      sliderLabels: { a: 'Borde de la sombra de la nube', b: 'Torre perdida en el fondo' },
    },
    'bloom-hdr': {
      title: 'Bloom HDR y umbral',
      subtitle:
        'Hace que los emisores realmente intensos —lámparas, sol, neón— brillen con suavidad en el aire como a través de una lente real.',
      physicsNote:
        'El laboratorio desenfoca en una pirámide solo la luz por encima de 1,0 en HDR y empieza repartiendo el 42 % de ella para que el halo se vea bien. El bloom físicamente plausible no tiene umbral y reparte entre el 3 y el 6 % de toda la luz.',
    },
    'pcss-contact-shadows': {
      title: 'PCF vs PCSS y sombras de contacto',
      subtitle:
        'Las sombras reales son nítidas justo donde el objeto toca el suelo y se vuelven más suaves y borrosas cuanto más se alejan.',
      physicsNote:
        'Ancho de penumbra w = (d_receptor − d_oclusor) · w_luz / d_oclusor por semejanza de triángulos.',
      beforeLabel: 'El mismo desenfoque en todo',
      afterLabel: 'Nítida cerca, suave lejos',
      sliderLabels: { a: 'Radio del sol', b: 'Altura del aro' },
    },
    'ambient-occlusion': {
      title: 'Oclusión ambiental (GTAO)',
      subtitle:
        'Añade sombreado suave en esquinas y bajo los objetos para que cajas, pies y muebles apoyen con peso en vez de flotar.',
      physicsNote:
        'Integral de visibilidad hemisférica basada en horizonte que oscurece solo la radiancia ambiental e indirecta.',
      beforeLabel: 'Rincones sin sombra',
      afterLabel: 'Rincones con sombra',
      sliderLabels: { a: 'Radio AO', b: 'Intensidad AO' },
    },
    'bounce-gi': {
      title: 'GI multibote y sangrado de color',
      subtitle:
        'La luz no muere en la primera pared: rebota por la sala y tiñe las superficies blancas cercanas con el color del muro.',
      physicsNote:
        'Radiosidad: B_i = E_i + ρ_i Σ_j F_ij B_j, iterada rebote a rebote con factores de forma F_ij.',
      beforeLabel: 'Solo luz directa',
      afterLabel: 'Con luz rebotada',
      sliderLabels: { a: 'Rebotes', b: 'Ángulo solar' },
    },
    'kelvin-lighting': {
      title: 'Kelvin y luz motivada',
      subtitle:
        'Mezclar lámparas cálidas de interior con luz azul fría del cielo da al instante profundidad, ambiente y hora del día.',
      physicsNote:
        'Espectro de cuerpo negro de Planck integrado contra las funciones CIE 1931 → sRGB lineal.',
      beforeLabel: 'Una sola luz blanca',
      afterLabel: 'Lámpara cálida, ventana fría',
      sliderLabels: { a: 'Lámpara clave', b: 'Cielo ventana' },
    },
    'pom-parallax': {
      title: 'POM vs mapa de normales plano',
      subtitle:
        'El ladrillo plano parece pintado al mirarlo de lado; el paralaje desplaza los píxeles con tu cámara para que grietas y piedras cobren volumen 3D.',
      physicsNote:
        'Raymarching del campo de alturas en espacio tangente a lo largo del vector de vista V hasta h(uv) ≥ profundidad del rayo.',
      beforeLabel: 'Piedras pintadas',
      afterLabel: 'Piedras con relieve',
      sliderLabels: { a: 'Profundidad relieve', b: 'Ángulo de luz' },
    },
    'gerstner-waves': {
      title: 'Olas de Gerstner',
      subtitle:
        'Las olas reales se afilan en crestas picudas con valles amplios entre medias en lugar de rodar como senoides de caricatura.',
      physicsNote:
        'Desplazamiento trocoidal (x, y, z) sumado en 3 vectores de onda con dispersión en aguas profundas ω² = g·k.',
      beforeLabel: 'Una sola onda suave',
      afterLabel: 'Olas que se cruzan',
      sliderLabels: { a: 'Pendiente', b: 'Altura del sol' },
    },
    'concentric-radius': {
      title: 'Radio de borde concéntrico',
      subtitle:
        'Si das el mismo radio a esquinas anidadas, el hueco se abomba en cada curva; resta el padding y ambos arcos comparten un solo centro.',
      physicsNote:
        'r_interior = max(0, r_exterior − padding). El hueco diagonal Δ iguala al padding solo cuando ambos arcos son concéntricos.',
    },
    'tonal-layering': {
      title: 'Capas tonales',
      subtitle:
        'Bordes pesados, sombras y cajas dentro de cajas frente a tres capas tonales serenas separadas por líneas finas de 1 px.',
      physicsNote:
        'Los saltos de superficie se miden como ΔL* CIE sobre sRGB derivado de OKLCH; el contraste del filo proviene de su composición alfa.',
    },
    'dark-elevation': {
      title: 'Elevación en modo oscuro',
      subtitle:
        'Vacíos negro puro y texto blanco puro frente a tinta profunda, capas que se aclaran al subir y un filo especular superior.',
      physicsNote:
        'La separación ΔL* entre capas y el filo se calculan desde la luminancia relativa Y; el riesgo de halación crece con el contraste extremo.',
    },
    'tabular-numerals': {
      title: 'Números tabulares',
      subtitle:
        'Los dígitos proporcionales hacen temblar el punto decimal en cada actualización; los tabulares mantienen toda la columna clavada.',
      physicsNote:
        'Los avances de glifo se miden en vivo con canvas measureText: anchos proporcionales frente a un avance tnum fijo; Δx es el salto por tick.',
    },
    'fitts-target': {
      title: 'Ley de Fitts',
      subtitle:
        'Iconos diminutos y apretados frente a áreas clicables amplias con la acción destructiva bien alejada de la frecuente.',
      physicsNote:
        'Índice de dificultad ID = log₂(D / W + 1) bits, calculado en vivo desde la distancia del puntero D y el ancho efectivo W.',
    },
    'optical-alignment': {
      title: 'Alineación óptica vs geométrica',
      subtitle:
        'Un icono de play ▶ centrado por matemáticas se ve corrido a la izquierda: empújalo hacia su lado pesado hasta que el ojo lo vea centrado.',
      physicsNote:
        'Desplazamiento según el centroide de área: el centroide de un triángulo está a 1/3 de la base, no en el centro de su caja.',
    },
    'squint-hierarchy': {
      title: 'Jerarquía visual y prueba de entrecerrar ojos',
      subtitle:
        'Entrecierra los ojos hasta desenfocar la pantalla: lo que siga saltando a la vista es lo que la gente verá primero de verdad.',
      physicsNote:
        'El desenfoque gaussiano σ hace de ojos entrecerrados: el detalle se pierde y quedan tamaño y contraste.',
    },
    'type-measure-rhythm': {
      title: 'Medida y ritmo vertical',
      subtitle:
        'Mantén las líneas en ~10–12 palabras con un ritmo vertical constante para escanear y leer sin perder el renglón.',
      physicsNote:
        'Métricas reales de texto: caracteres por línea medidos por avance de glifo y línea base ajustada a rejilla.',
    },
    'apca-contrast': {
      title: 'Contraste APCA vs WCAG',
      subtitle:
        'Las reglas viejas aprueban gris sobre negro que apenas se lee; APCA puntúa cómo percibe realmente la legibilidad el ojo humano.',
      physicsNote:
        'Exponentes APCA-W3 Lc sensibles a polaridad (0.56/0.57 en fondo claro vs 0.65/0.62 en fondo oscuro) sobre luminancia sRGB Y.',
    },
    'oklch-color': {
      title: 'Uniformidad OKLCH vs HSL',
      subtitle:
        'En HSL, amarillo y azul con la «misma» luminosidad se ven completamente distintos; en OKLCH el mismo número brilla igual.',
      physicsNote:
        'Uniformidad perceptual OKLCH → OKLab → LMS → sRGB lineal verificada frente a luminancia medida Y.',
    },
    'modular-assets': {
      title: 'Assets modulares y kits de rejilla',
      subtitle:
        'Como LEGO para escenarios: muros, suelos y esquinas sobre una sola rejilla que encajan en edificios enteros sin huecos.',
      physicsNote:
        'Métrica compartida en potencia de dos (4 m) y pivotes en esquina eliminan rendijas y Z-fighting.',
      beforeLabel: 'Las piezas no encajan',
      afterLabel: 'Todo en una cuadrícula',
      sliderLabels: { a: 'Dirección solar', b: 'Variación de piedra' },
    },
    'hitstop-trauma': {
      title: 'Hitstop y trauma de cámara',
      subtitle:
        'Congelar el juego unos fotogramas al golpear y sacudir la cámara hace que un puñetazo se sienta contundente y no al aire.',
      physicsNote:
        'Sacudida = maxOffset · trauma² · noise(t); el trauma decae linealmente y el hitstop lleva Δt a 0.',
    },
    'coyote-buffer': {
      title: 'Coyote Time y búfer de entrada',
      subtitle:
        'Te deja saltar un instante después de salirte de un borde y recuerda un salto pulsado justo antes de aterrizar, sin comerse tu entrada.',
      physicsNote:
        'Paso fijo a 60 Hz: salto válido si t − t_sinSuelo ≤ coyote o t_aterrizaje − t_pulsación ≤ búfer.',
    },
    'mece-floor': {
      title: 'Un suelo sin huecos',
      subtitle:
        'Arrastra el suelo «Adulto»: donde dos suelos se solapan la gente paga dos veces, donde no llega ninguno se cae.',
      physicsNote:
        'Cada persona se comprueba con cada grupo en cada movimiento; la altura del suelo bajo sus pies es el número de grupos a los que pertenece y la gravedad hace el resto.',
    },
    'information-scent': {
      title: 'Seguir el rastro',
      subtitle:
        'Alguien quiere recuperar su dinero. Mira cuánto camina con textos vagos y con textos claros.',
      physicsNote:
        'Cada texto se compara con el objetivo por similitud del coseno sobre una pequeña tabla de palabras hecha a mano; el puntero abre primero el más fuerte y sigue con el siguiente hasta dar con el reembolso.',
    },
    'small-multiples': {
      title: 'Desenredar los espaguetis',
      subtitle:
        'Separa un gráfico enredado hasta que cada línea tenga su propio cuadro a la misma escala.',
      physicsNote:
        'Las dos vistas dibujan las mismas ventas inventadas: cada línea conserva sus valores y la escala común mientras su marco se mueve, y los cuadros se ordenan por el cambio entre los primeros meses y los últimos.',
    },
    'poka-yoke-sim': {
      title: 'La esquina cortada',
      subtitle: 'Mete la tarjeta al revés, luego córtale una esquina e intenta el mismo error.',
      physicsNote:
        'El contorno de la tarjeta se comprueba por inclusión exacta en el de la bandeja, para las cuatro maneras de sujetarla.',
    },
    'natural-mapping': {
      title: '¿Qué interruptor es?',
      subtitle:
        'Enciende la lámpara marcada sin etiquetas: primero desde una fila ordenada, luego con interruptores puestos como las lámparas.',
      physicsNote:
        'Cada lámpara suma luz según la inversa del cuadrado de la distancia con sombras suaves de los muebles; en la segunda disposición, el sitio de cada interruptor sale del sitio de su lámpara.',
    },
    'dark-cockpit': {
      title: 'Una luz, un problema',
      subtitle:
        'Arrastra la línea por un mismo panel: a un lado todo encendido, al otro solo la avería.',
      physicsNote:
        'Treinta y dos señales con ruido se comparan con sus límites varias veces por segundo; la avería se enciende solo por el resultado de esa prueba.',
    },
    'illegal-states': {
      title: 'Cuatro interruptores o un selector',
      subtitle:
        'Con cuatro interruptores una página puede cargar, fallar y mostrar pedidos a la vez; con una palanca de cuatro posiciones, no.',
      physicsNote:
        'Las dos páginas usan el mismo código, que dibuja una capa por cada estado activo. Los interruptores alcanzan dieciséis combinaciones; la palanca, solo las cuatro que tienen sentido.',
    },
    'state-architecture': {
      title: 'Una noche, dos apps',
      subtitle:
        'Un robot corta el césped hasta que un erizo se le pone delante: una app cambia una palabra, la otra cambia la pantalla entera.',
      physicsNote:
        'Las dos apps leen la misma noche simulada: recorrido, parte cortada, batería y reloj. Una franja es clara u oscura según hacia dónde iba el cortacésped, como en un campo de verdad.',
    },
    'compression-release': {
      title: 'El pasillo antes de la sala',
      subtitle:
        'Cruza un pasillo bajo y la sala estalla. Entra por uno alto y la misma sala se vuelve corriente.',
      physicsNote:
        'Trazado de rayos en CPU con luz de día rebotada. La exposición va con retraso, como la vista, así que tras el pasillo oscuro la sala deslumbra un momento.',
    },
    'weenie-sightline': {
      title: 'La torre sobre los tejados',
      subtitle:
        'Tira de la torre hacia arriba. Cada calle que la ve se colorea, y la gente que vagaba empieza a ir en la misma dirección.',
      physicsNote:
        'Se comprueba una línea de visión desde los ojos hasta lo alto de la torre contra cada tejado; los peatones giran hacia la torre solo mientras la ven o acaban de verla.',
    },
    'softlock-map': {
      title: 'Dónde está la llave y quién se queda atrapado',
      subtitle:
        'Arrastra la llave. En naranja, cada lugar donde el juego sigue en marcha y ya no puedes salir.',
      physicsNote:
        'Los estados son (celda, tiene llave). La búsqueda hacia delante desde el inicio menos la búsqueda hacia atrás desde la salida da los softlocks, recalculados en cada cambio.',
    },
    'shuffle-bag': {
      title: 'Dos barcas, un lago',
      subtitle:
        'Las dos barcas pescan al azar y la proporción de peces es la misma. Solo una puede hundirse bajo una racha de botas viejas.',
      physicsNote:
        'Tiradas independientes frente a bolsas Fisher–Yates. Con n tipos y k de cada uno, la espera más larga posible es de 2k(n − 1) piezas distintas.',
    },
    'spring-damper': {
      title: 'Física de resorte y amortiguador',
      subtitle:
        'En lugar de «muévete en 300 ms», los objetos responden como unidos a un resorte real —ágil o con rebote— y reposan por sí solos.',
      physicsNote: 'm·x″ + c·x′ + k·x = 0, integrado con Euler semiimplícito; ζ = c / (2√(km)).',
    },
    'interruptible-motion': {
      title: 'Movimiento interrumpible vs curva fija',
      subtitle:
        'Cambia de idea a mitad de una animación y un resorte gira suavemente; una curva de tiempo fijo pega un tirón y empieza de cero.',
      physicsNote:
        'El resorte arrastra (x, v) hacia el nuevo objetivo; una animación por fotogramas clave vuelve a empezar desde el primero.',
    },
    'hysteresis-schmitt': {
      title: 'Histéresis antiparpadeo',
      subtitle:
        'Da a «encender» y «apagar» umbrales ligeramente distintos para que un cursor o sensor tembloroso en el borde deje de parpadear.',
      physicsNote:
        'Disparador Schmitt: activa cuando x > T_alto, desactiva cuando x < T_bajo; el ruido es gaussiano con semilla.',
    },
    'twinning-timing': {
      title: 'Dos brazos, un gesto',
      subtitle:
        'Retrasa el segundo brazo unos fotogramas y el mismo gesto deja de parecer una máquina.',
      physicsNote:
        'Cinemática directa a 24 fotogramas por segundo; cada articulación sigue su pose clave con un muelle amortiguado.',
    },
    'moving-hold': {
      title: 'Una estatua y un gato',
      subtitle: 'Los dos gatos se giran para mirarte y se paran. Uno de ellos se para del todo.',
      physicsNote: 'Pose = asentamiento amortiguado + deriva lenta + respiración.',
    },
    'sidechain-headroom': {
      title: 'Sidechain ducking y margen',
      subtitle:
        'Cuando alguien habla, la música baja sola para que escuches cada palabra y vuelve a crecer al terminar.',
      physicsNote:
        'Seguidor de envolvente (ataque/recuperación) sobre la señal guía aplica reducción = (L − T)(1 − 1/ratio) en dB.',
    },
    'audio-occlusion': {
      title: 'Oclusión y amortiguación paso bajo',
      subtitle:
        'Un sonido tras una pared se vuelve sordo y grave, no solo más bajito: como música retumbando a través del tabique vecino.',
      physicsNote:
        'Filtro paso bajo Web Audio BiquadFilter; la frecuencia de corte cae cuanto más tapa la pared el rayo del altavoz al oído.',
    },
    'worldizing-room': {
      title: 'La radio en la habitación',
      subtitle:
        'Aléjate de la radio. La grabación de estudio se convierte en un altavoz pequeño dentro de una sala real.',
      physicsNote:
        'Paso banda del altavoz y saturación suave, luego convolución con una respuesta al impulso para dos oídos: reflexiones por fuentes imagen de la sala dibujada y una cola de ruido con la caída de Eyring.',
    },
  },

  paths: {
    'fix-plastic-3d': {
      title: 'Quita el aspecto «de plástico»',
      subtitle:
        'Reflejos reales en ángulos rasantes, rugosidad variada, grietas oscuras, contacto firme y aristas que realmente atrapan luz.',
      symptom: 'Todo parece vinilo brillante moldeado o plástico 3D barato',
      beforeLabel: 'Vinilo brillante uniforme flotando sobre la superficie',
      afterLabel: 'Peso material creíble, textura, apoyo real y brillos en aristas',
      imagePrompt:
        'Materiales físicamente creíbles: reflejos que crecen hacia ángulos rasantes, rugosidad satinada y mate variada en superficies de uso, grietas oscuras ocluidas sin fugas de cielo, sombra de contacto nítida que asienta el objeto, biseles finos que atrapan luz y desgaste sutil solo en aristas expuestas. Conserva exactamente el sujeto y el encuadre.',
      verification:
        'Compara el mismo ángulo antes y después: los brillos varían según el material, las ranuras siguen oscuras, la base apoya firme y las aristas capturan líneas finas de luz.',
      steps: {
        fresnel: {
          why: 'Empieza por cómo rebota la luz en materiales reales: de frente ves el color del objeto; de refilón, los bordes se vuelven reflectantes.',
          lookFor:
            'Inclina el ángulo de cámara desde arriba hacia el horizonte y mira cómo las piedras se desvanecen y el cielo toma el relevo.',
        },
        'microfacet-roughness': {
          why: 'Incluso con Fresnel real, un solo valor plano de brillo hace que metal, cuero y madera parezcan el mismo juguete brillante.',
          lookFor:
            'Compara el brillo amplio y aterciopelado en el cuero frente al destello estrecho y nítido en el dial mecanizado.',
        },
        'specular-occlusion': {
          why: 'Nada grita «CG falso» más rápido que un reflejo brillante del cielo dentro de grietas profundas adonde la luz del cielo nunca llegaría.',
          lookFor:
            'Asómate a las ranuras estrechas: las superficies realistas apagan los reflejos dentro de cavidades bloqueadas.',
        },
        'contact-shadows': {
          why: 'Sin un pliegue oscuro y ceñido justo donde el objeto toca el suelo, el cerebro lo lee como pegado o flotando.',
          lookFor:
            'Mira justo bajo la base de la taza donde la cerámica toca el cemento: esa fina costura oscura añade peso físico al instante.',
        },
        'bevel-edges': {
          why: 'Los objetos fabricados nunca tienen aristas infinitamente afiladas de 90°; los pequeños chaflanes atrapan líneas de luz que venden la silueta.',
          lookFor:
            'Sigue las esquinas de los bloques oscuros de metal: esos hilos luminosos convierten cajas planas en piezas sólidas mecanizadas.',
        },
        'edge-wear': {
          why: 'Pintura inmaculada de fábrica por todas partes se siente estéril. Desconchones sutiles solo en aristas de uso añaden vida sin ensuciar todo.',
          lookFor:
            'Fíjate en cómo el acero plateado asoma únicamente en crestas salientes y el cierre, mientras los paneles planos siguen intactos.',
        },
        'height-stratified-wear': {
          why: 'Opcional para paredes y entornos: las nubes uniformes de suciedad parecen un filtro procedural; agrupar humedad, brillo al tacto y chorretones por altura asienta la estancia al instante.',
          lookFor:
            'Recorre desde el rodapié hasta la cornisa: base húmeda, zona satinada por el roce junto al interruptor y chorretones verticales bajo el voladizo.',
        },
        'macro-waviness': {
          why: 'Opcional para gran arquitectura y vidrio: los planos matemáticamente lisos delatan el CG en ángulos rasantes; unas suaves ondas de baja frecuencia devuelven vida a yesos y paneles.',
          lookFor:
            'Baja el ángulo rasante y observa cómo la pared y el reflejo del cristal ondulan suavemente en lugar de quedar rectos como un láser.',
        },
      },
    },
    'cinematic-lighting-stack': {
      title: 'Haz creíble una luz plana',
      subtitle:
        'Dale a cada luz un motivo visible, combina temperaturas cálidas y frías, deja que rebote, perfila la silueta y suaviza las altas luces como película.',
      symptom: 'La iluminación se siente plana, falsa o lavada desde ninguna parte',
      beforeLabel: 'Baño superior uniforme sin dirección y con sombras grises',
      afterLabel:
        'Fuente de luz clara, contraste cálido/frío, rebote con color y altas luces fílmicas',
      imagePrompt:
        'Iluminación cinematográfica motivada anclada en una lámpara práctica cálida visible (2700K) contrastando con luz ambiental azul fría de ventana, relleno indirecto multibote suave que levanta sombras, sutil sangrado cálido desde paredes de color hacia superficies blancas, luz de contorno nítida separando la silueta del fondo oscuro y caída fílmica de altas luces que conserva detalle en ventana y lámpara.',
      verification:
        'Puedes señalar con el dedo la fuente de luz, distinguir contraste cálido frente a frío, notar color rebotado en sombras y leer detalle dentro del brillo más intenso.',
      steps: {
        'motivated-lighting': {
          why: 'Vincula la luz principal a algo visible en la estancia —una lámpara, una ventana, un fuego— para que cada sombra tenga sentido al instante.',
          lookFor:
            'Compara la habitación uniforme sin vida con el charco cálido de luz que nace directamente de la lámpara de latón.',
        },
        'kelvin-color-temperature': {
          why: 'La luz blanca pura se ve clínica. Combinar una lámpara cálida (2700K) con cielo azul frío (6500K+) añade profundidad y clima al instante.',
          lookFor:
            'Desliza la temperatura de la lámpara hacia cálido manteniendo fría la ventana: mira cómo la esfera gana dos lados con color distinto.',
        },
        'multi-bounce-gi': {
          why: 'Solo con luz directa, las sombras colapsan en agujeros negros muertos. La luz real rebota en muros y techos levantando suavemente cada rincón.',
          lookFor:
            'Pasa de 0 Directa a 2–3 Rebotes: los rincones negros muertos se abren y toda la sala respira.',
        },
        'color-bleeding': {
          why: 'La luz que rebota arrastra el color de lo que golpea. Un muro rojo soleado entibia con sutileza la sombra de objetos blancos cercanos.',
          lookFor:
            'Mira la mejilla en sombra del busto blanco: el gris estéril se transforma en un rebote terracota cálido y creíble.',
        },
        'rim-light': {
          why: 'Los sujetos oscuros se funden con fondos oscuros si una luz trasera sutil no dibuja su borde y trae la silueta al frente.',
          lookFor:
            'Recorre el contorno cálido luminoso por el perfil: separación instantánea sin arruinar el clima oscuro.',
        },
        'tone-mapping': {
          why: 'Ventanas soleadas y lámparas intensas se queman en manchas blancas planas si una curva fílmica no suaviza las altas luces.',
          lookFor:
            'Compara Clipped con ACES al subir la exposición: las nubes fuera de la ventana conservan detalle en vez de volverse blanco puro.',
        },
      },
    },
    'atmosphere-optics-camera': {
      title: 'Añade atmósfera, óptica y cámara',
      subtitle:
        'Luz visible en el aire, sombras con patrón, penumbras reales al contacto, rincones asentados, resplandor físico y enfoque de lente.',
      symptom: 'El render 3D se ve estéril, hipernítido y sin aire, como CG clínico',
      beforeLabel: 'Vacío cristalino, manchas de luz planas, sombras pegatina y todo enfocado',
      afterLabel:
        'Haces de luz visibles, gobos moteados, sombras asentadas, brillo suave y profundidad de lente',
      imagePrompt:
        'Interior cinematográfico fotografiado con lente de 50 mm a f/2: suaves haces de sol dispersándose en bruma ligera, sombras moteadas de hojas sobre el suelo, sombras nítidas en el contacto que se suavizan con la distancia, pliegues suavemente oscurecidos, resplandor contenido solo en los brillos más intensos y bokeh circular cremoso en luces lejanas.',
      verification:
        'Se percibe la dirección de la luz en el aire, las sombras son nítidas donde apoyan los objetos, las grietas se leen oscuras, solo brillan los emisores reales y el sujeto destaca afilado sobre un fondo suave.',
      steps: {
        'volumetric-fog': {
          why: 'El aire totalmente vacío aplasta la profundidad. Un volumen ligero de dispersión revela la dirección de los haces y empuja atrás los planos lejanos.',
          lookFor:
            'Sube la densidad de niebla en la columnata: aparecen haces de sol entre pilares y las columnas lejanas se funden en bruma.',
        },
        gobos: {
          why: 'Una luz desnuda pinta una mancha plana y aburrida. Romperla con un patrón —hojas, persianas, marcos— cuenta una historia fuera de cuadro.',
          lookFor:
            'Compara la ventana desnuda con las sombras moteadas de hojas deslizándose por muro, suelo y banco.',
        },
        pcss: {
          why: 'Las sombras igual de borrosas en todas partes parecen pegatinas. Las reales nacen nítidas en el contacto y se suavizan al alejarse.',
          lookFor:
            'Eleva el oclusor: la penumbra PCSS se ensancha mientras el borde de contacto sigue afilado, a diferencia del desenfoque fijo PCF.',
        },
        gtao: {
          why: 'Un sombreado ambiental suave en rincones y bajo objetos apoyados evita que las piezas parezcan flotar en salas luminosas.',
          lookFor:
            'Arrastra el divisor sobre la esfera apoyada: observa cómo se oscurece la junta de contacto sin ensuciar la cara iluminada.',
        },
        bloom: {
          why: 'Las lentes dispersan un poco de toda la luz, pero el halo solo se ve alrededor de emisores muy brillantes; los objetos mates vecinos siguen nítidos.',
          lookFor:
            'Compara OFF frente a Bloom en el neón: fíjate en que la pegatina blanca mate de al lado sigue afilada.',
        },
        'bokeh-depth-of-field': {
          why: 'Nada separa un fotograma de cine de un CG crudo tan rápido como clavar el foco en el sujeto mientras las luces lejanas se funden en bokeh circular.',
          lookFor:
            'Desliza el foco hacia el faro: el primer plano y las luces de la ciudad florecen en círculos suaves y luminosos.',
        },
      },
    },
    'studio-native-ui': {
      title: 'Quita el aspecto genérico de IA a tu UI',
      subtitle:
        'Un punto focal claro, iconos centrados al ojo, esquinas concéntricas, ancho de lectura cómodo, cifras firmes y botones generosos.',
      symptom: 'La interfaz se ve recargada, plana o como una plantilla genérica de IA',
      beforeLabel: 'Todo grita a la vez, esquinas abombadas, números temblando y botones diminutos',
      afterLabel: 'Un punto focal, esquinas mecanizadas, columnas serenas y clics sin esfuerzo',
      imagePrompt:
        'Interfaz de software nativa y cuidada sobre superficies neutras mates: un titular y acción principal inconfundibles, iconos alineados ópticamente, esquinas redondeadas concéntricas en paneles anidados, líneas de texto cómodas, números tabulares perfectamente alineados y objetivos clicables amplios y bien espaciados.',
      verification:
        'Entrecierra los ojos: manda un solo foco, los iconos se ven centrados, las esquinas anidadas guardan margen uniforme, las cifras no tiemblan y ningún clic cae en la acción equivocada.',
      steps: {
        'visual-hierarchy': {
          why: 'Cuando título, metadatos y botones comparten tamaño y contraste, el usuario se bloquea sin saber dónde mirar primero.',
          lookFor:
            'Sube el desenfoque de la prueba: en un diseño sólido, la acción principal y el titular siguen saltando primero.',
        },
        'optical-alignment': {
          why: 'Iconos de play, flechas y círculos centrados por su caja matemática se ven claramente desplazados para el ojo humano.',
          lookFor:
            'Alterna Geométrica vs Óptica en el botón Play: un pequeño empujón a la derecha lo clava en el centro.',
        },
        'concentric-border-radius': {
          why: 'La UI genérica repite el mismo radio en todo y abomba las esquinas anidadas. Restar el padding hace que las capas encajen como una sola pieza.',
          lookFor:
            'Cambia de Ingenuo a Concéntrico mirando la lupa de esquina: la brecha desigual Δ se vuelve un anillo constante.',
        },
        'typographic-measure': {
          why: 'Los párrafos de borde a borde hacen perder el renglón al volver la vista. Una medida de 60–75 caracteres mantiene la lectura fluida.',
          lookFor:
            'Lleva la medida por encima de 90 caracteres y vuelve a ~66: el salto de línea vuelve a ser cómodo y el ritmo se asienta.',
        },
        'tabular-numerals': {
          why: 'Los números en vivo con dígitos proporcionales bailan en cada tick y meten ruido. Las cifras tabulares dejan los paneles serenos y legibles.',
          lookFor:
            'Mira las guías decimales: la columna proporcional tiembla en cada actualización mientras la tabular permanece inmóvil.',
        },
        'fitts-law': {
          why: 'Iconos diminutos y apretados hacen perder tiempo y provocan clics fallidos; junto a Eliminar es peligroso. Áreas amplias y separadas dan fluidez.',
          lookFor:
            'Activa los hitboxes en rayos X y pulsa Exportar en ambos modos: baja el índice de dificultad y desaparecen los clics accidentales en Eliminar.',
        },
      },
    },
    'fix-dark-mode-craft': {
      title: 'Arregla un modo oscuro plano o agresivo',
      subtitle:
        'Contraste perceptual APCA, elevación más clara al subir con filo superior, capas tonales serenas, acentos OKLCH equilibrados y jerarquía clara.',
      symptom: 'La UI oscura se siente agresiva, turbia o cansa la vista a los dos minutos',
      beforeLabel: '#FFF puro vibrando sobre #000, acentos turbios y subtítulos grises ilegibles',
      afterLabel: 'Lienzo tinta oscura sereno, jerarquía nítida y acentos OKLCH equilibrados',
      imagePrompt:
        'Interfaz oscura serena sobre lienzo de tinta profunda: paneles elevados ligeramente más claros a medida que suben, filo especular tenue en cada borde superior, texto blanco roto suave, escalones tonales tranquilos en lugar de bordes y colores de acento igual de luminosos.',
      verification:
        'Lee un párrafo entero con brillo bajo: cero halo molesto, los subtítulos pasan APCA Lc ≥ 60 y las capas elevadas se distinguen sin bordes brillantes.',
      steps: {
        'apca-perceptual-contrast': {
          why: 'Las ratios WCAG viejas suelen dar «APROBADO» a texto oscuro casi invisible para ojos reales. APCA sí tiene en cuenta la polaridad oscura.',
          lookFor:
            'Prueba el preset trampa de modo oscuro: WCAG dice PASS mientras APCA detecta al instante el texto ilegible.',
        },
        'dark-mode-halation': {
          why: 'Las sombras desaparecen en fondos oscuros y las capas se funden en un vacío. Aclara las superficies altas y marca su borde superior con un filo tenue.',
          lookFor:
            'Compara #000/#FFF con Oficio: el popover ahora flota sobre la tarjeta y el texto deja de deslumbrar.',
        },
        'tonal-layering': {
          why: 'En vez de apilar bordes y sombras por todas partes, escalona sutilmente la luminosidad para que la profundidad fluya sin ruido.',
          lookFor:
            'Distingue lienzo, superficie principal y paneles elevados solo mediante contraste tonal limpio.',
        },
        'oklch-color-space': {
          why: 'Los acentos HSL al «55 % de luminosidad» vuelven el amarillo neón y el azul oscuro y sucio. OKLCH da a cada color el mismo brillo percibido.',
          lookFor:
            'Activa la vista en escala de grises en el lab OKLCH: la barra OKLCH forma una banda pareja mientras HSL salta sin control.',
        },
        'visual-hierarchy': {
          why: 'Cuando título, metadatos y botones comparten tamaño y contraste, el usuario se bloquea sin saber dónde mirar primero.',
          lookFor:
            'Sube el desenfoque de la prueba: en un diseño sólido, la acción principal y el titular siguen saltando primero.',
        },
      },
    },
    'tactile-game-motion-audio': {
      title: 'Hazlo táctil: impacto, movimiento y mezcla',
      subtitle:
        'Pausas precisas de impacto, saltos que perdonan, resortes interrumpibles, estados sin parpadeo y una mezcla donde lo importante siempre corta limpio.',
      symptom: 'El juego o la app se siente flotante, blando y lento, y el audio suena turbio',
      beforeLabel:
        'Golpes sin peso, saltos perdidos, animaciones torpes, estados que parpadean y mezcla embarrada',
      afterLabel:
        'Impactos contundentes, controles justos, movimiento fluido y mezcla limpia y legible',
      imagePrompt:
        'Instante vibrante de juego de acción estilizado: el fotograma se congela un suspiro en un golpe pesado con estallido de chispas y breve sacudida de cámara, el héroe conecta un salto justo pasado el borde, los menús entran con resorte y asentamiento suave, y el golpe y la voz cortan nítidos sobre una música más contenida.',
      verification:
        'Cada golpe cae con pausa legible, los saltos tardíos responden, las animaciones se redirigen al instante, los estados no parpadean en el borde y la voz corta limpia sobre la música.',
      steps: {
        hitstop: {
          why: 'Congelar la animación de 3 a 6 fotogramas justo en el impacto vende resistencia, como golpear algo sólido en vez de aire.',
          lookFor:
            'Pulsa Golpear con Hitstop OFF vs ON: nota cómo congelar en el contacto hace que el objetivo parezca diez veces más pesado.',
        },
        'coyote-time': {
          why: 'Los jugadores pulsan saltar una fracción de segundo después de abandonar el borde. Un margen de ~100 ms hace que el control se sienta justo.',
          lookFor:
            'Compara ambos carriles en el lab: la misma pulsación tardía tira al corredor estricto al foso mientras Coyote Time salva el salto.',
        },
        'spring-damper': {
          why: 'Las transiciones lineales o de duración rígida se sienten robóticas; los resortes bien amortiguados asientan paneles con claridad física.',
          lookFor:
            'Prueba los presets Ágil vs Rebote: fíjate en cómo un resorte con amortiguación crítica llega rápido y sin tambaleo.',
        },
        'interruptible-transitions': {
          why: 'Las animaciones que obligan a esperar hasta terminar se sienten lentas. Redirigir desde la posición y velocidad vivas mantiene cada entrada instantánea.',
          lookFor:
            'Haz clic rápido a mitad de animación: el panel ingenuo salta atrás al inicio mientras el interrumpible gira suave al nuevo destino.',
        },
        hysteresis: {
          why: 'Un solo umbral hace vibrar los estados cuando la entrada ronda la frontera. Dos umbrales —activa arriba, corta abajo— mantienen todo firme.',
          lookFor:
            'Alimenta la señal con ruido cerca del umbral: el comparador simple parpadea sin parar mientras el disparador Schmitt cambia una sola vez.',
        },
        'sidechain-ducking': {
          why: 'Bajar la música unos dB durante golpes fuertes o voces da un margen enorme al primer plano sin saturar la mezcla.',
          lookFor:
            'Pulsa Escuchar y dispara la señal: oye cómo el ducking deja que el impacto corte limpio por encima de la música.',
        },
        'audio-occlusion': {
          why: 'Los sonidos detrás de muros deben perder agudos con un filtro paso bajo, no solo bajar volumen: así nace al instante la sensación de espacio.',
          lookFor:
            'Pulsa Escuchar y cambia entre muro de Madera y Hormigón: nota cómo los brillos se apagan en un golpe sordo realista.',
        },
      },
    },
  },

  faults: {
    plastic: { phrase: 'se ve de plástico' },
    floaty: { phrase: 'se siente flotante' },
    flat: { phrase: 'demasiado plano' },
    'fake-light': { phrase: 'la luz se siente falsa' },
    sterile: { phrase: 'se ve muy CG' },
    'dead-buttons': { phrase: 'los botones se sienten muertos' },
    cluttered: { phrase: 'se ve recargado' },
    'dark-mode': { phrase: 'el modo oscuro se ve plano' },
    muddy: { phrase: 'suena turbio' },
    flicker: { phrase: 'la UI parpadea' },
  },
};
