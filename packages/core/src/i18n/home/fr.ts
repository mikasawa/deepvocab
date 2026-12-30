import type { HomeCopy } from './en';

export const FR_HOME: HomeCopy = {
  title: 'DeepVocab : dites le mot juste et l’image change',
  description:
    'Vois ce que veulent dire les mots du métier avant de les mettre dans un prompt d’IA. Douze d’entre eux changent un escargot en plastique en image finie, en direct dans ton navigateur.',
  heading: 'Tu vois ce qui cloche ? Ça porte un nom.',
  lead: 'Un dictionnaire de mots justes pour les images, les interfaces, les jeux et le son. Trouve le mot, regarde ce qu’il fait et dis-le à ton IA.',
  picture: {
    bare: 'Un escargot dans une rue, un jouet en plastique sous une lumière plate.',
    words: 'Un escargot dans une rue, sous une lumière du jour plate. Mots utilisés : {words}.',
    night: 'Un escargot dans une rue la nuit. Mots utilisés : {words}.',
    hint: 'Fais glisser ou utilise les flèches pour regarder autour.',
  },
  words: {
    'motivated-lighting': {
      does: 'La lumière vient d’une source visible',
      note: 'La lumière plate a disparu. C’est la lampe derrière la fenêtre qui éclaire la rue.',
    },
    'kelvin-color-temperature': {
      does: 'Lampes chaudes, ciel froid',
      note: 'La lumière d’une lampe est orange et le ciel de nuit est bleu. Les photographes mesurent cela en kelvins.',
    },
    'subsurface-scattering': {
      does: 'La lumière pénètre la peau et la coquille',
      note: 'La lumière entre dans la coquille, s’y répand et ressort. La peau, la cire et les feuilles font cela. Le jouet du début s’en passe.',
    },
    'contact-shadows': {
      does: 'Les choses touchent le sol',
      note: 'Il fait sombre là où le pied touche la pierre. Sans cela, l’escargot semble flotter.',
    },
    fresnel: {
      does: 'Le sol mouillé reflète en biais',
      note: 'Regarde une rue mouillée au ras du sol : c’est un miroir. Regarde-la d’en haut : c’est de la pierre.',
    },
    'parallax-occlusion-mapping': {
      does: 'Ce qui était plat gagne du relief',
      note: 'Les pavés et les plis de la peau se dressent sur une surface plate, et les pavés les plus proches cachent ce qui est derrière.',
    },
    'microfacet-roughness': {
      does: 'Poli ici, rugueux là',
      note: 'L’eau devient lisse, la pierre reste rugueuse, la peau paraît humide. Le même éclat partout, voilà ce qui faisait plastique.',
    },
    'rim-light': {
      does: 'Un trait de lumière venu de derrière',
      note: 'Un réverbère derrière l’escargot trace un bord clair et le détache du fond.',
    },
    'volumetric-fog': {
      does: 'Un air qui retient la lumière',
      note: 'L’air est assez épais pour se voir. Les maisons lointaines s’effacent et la lampe éclaire la brume autour d’elle.',
    },
    'bokeh-depth-of-field': {
      does: 'Une chose nette, le reste flou',
      note: 'L’appareil fait le point sur l’escargot, et les lumières derrière lui fondent en disques.',
    },
    bloom: {
      does: 'Ce qui brille déborde un peu',
      note: 'Une lumière très vive déborde de son contour, comme dans un vrai objectif et dans ton œil. Ce que le halo gagne, le point lumineux le perd.',
    },
    'tone-mapping': {
      does: 'Contraste de film, sans blancs brûlés',
      note: 'La lumière est adaptée à ton écran comme le fait la pellicule : des noirs profonds et du détail dans la lampe.',
    },
  },
  now: {
    open: 'Douze mots ont fait cette image. Voici ce que fait chacun.',
    bare: 'Un jouet en plastique sous une lumière plate. Aucun mot n’est allumé.',
    empty:
      'Rien à allumer ici. Ces mots disent que tu veux une belle image et laissent l’IA deviner comment.',
    done: 'Appuie sur un mot pour le retirer ou le remettre. Fais glisser l’image pour regarder autour.',
    off: 'Éteint. Appuie encore pour voir ce que ce mot fait.',
    watch: 'Voir les douze',
    lampOff: 'La lampe est éteinte. Touche la fenêtre pour l’allumer.',
    lampStored: 'La lampe avait été éteinte, mais ici elle est allumée.',
    lampOn: 'La lampe est rallumée.',
    compare: 'Fais glisser la ligne. À gauche, la même scène sans tes mots.',
    loading: 'La scène en direct se prépare.',
    stored:
      'Ce navigateur ne peut pas exécuter la scène en direct, voici donc des images enregistrées. Elles n’existent que dans cet ordre.',
    order:
      'Les images enregistrées n’existent que dans cet ordre, d’autres mots ont donc changé avec lui.',
    lost: 'Le pilote graphique a redémarré. La scène revient dans un instant.',
    missing: 'Cette image enregistrée ne s’est pas chargée.',
    retry: 'Réessayer',
  },
  prompt: 'Ton prompt',
  more: 'En savoir plus',
  copyPrompt: 'Copier le prompt',
  promptCopied: 'Prompt copié',
  compare: 'Comparer',
  compareEnd: 'Fin de comparaison',
  seam: 'Position de la ligne de comparaison',
  without: 'Sans tes mots',
  with: 'Avec tes mots',
  save: 'Enregistrer l’image',
  saved: 'Image enregistrée',
  failed: 'Le navigateur ne l’a pas permis',
  made: {
    text: 'L’escargot, la rue et chaque texture sont calculés dans ton navigateur à partir de formules.',
    stored:
      'Ce sont des images enregistrées d’une scène que d’autres navigateurs calculent en direct à partir de formules.',
    link: 'Code source',
  },
};
