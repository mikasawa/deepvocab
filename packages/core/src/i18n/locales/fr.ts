/**
 * Français · pack de langue complet (`fr`).
 *
 * Interface, 5 disciplines, termes, spécimens (dont les 12 scènes 3D
 * temps réel), 6 recettes de correction et 10 symptômes. Chaque clé est
 * vérifiée par TypeScript contre le contrat anglais (`LocalePack`).
 */
import type { LocalePack } from '../types';
import { FR_EYE } from '../eye/fr';

export const localePack: LocalePack = {
  locale: 'fr',
  ui: {
    meta: { appName: 'DeepVocab', title: 'DeepVocab : les mots pour ce qui cloche' },
    nav: {
      source: 'Code source',
    },
    wall: {
      groups: {
        graphics: 'Lumière & 3D',
        gamefeel: 'Game Feel',
        design: 'UI & Typo',
        motion: 'Motion',
        audio: 'Audio',
      },
    },
    word: {
      specimen: 'Spécimen en direct',
      copy: 'Copier le prompt',
      copied: 'Prompt copié',
      copyCode: 'Copier pour du code',
      copyImage: 'Copier pour une image',
      addPack: 'Ajouter au pack',
      inPack: 'Dans ton pack',
      proof: 'Le voir dans un test A/B à l’aveugle',
      proofImages: 'Comparer deux images d’IA',
      live: 'Revenir au spécimen',
      related: 'Et ensuite',
      how: 'Comment ça marche',
      pitfall: 'Quand ne pas l’utiliser',
      math: 'Les maths dedans',
      aliases: 'Aussi appelé',
      walk: 'Autres mots',
      previous: 'Mot précédent',
      next: 'Mot suivant',
    },
    scene: {
      before: 'Avant',
      after: 'Après',
      reset: 'Réinitialiser la vue',
      drag: 'Fais glisser la ligne pour comparer, l’image pour regarder autour.',
      compare: 'Fais glisser la ligne pour comparer.',
      handle: 'Fais glisser la poignée ronde.',
      orbit: 'Fais glisser ou utilise les flèches pour regarder autour',
      retry: 'Réessayer la 3D',
      stored:
        'Ce navigateur ne peut pas afficher la scène en direct ; voici des images enregistrées',
    },
    pack: {
      title: 'Pack de prompts',
      lead: 'Les mots que tu as réunis, en une seule consigne précise.',
      copy: 'Copier le pack',
      share: 'Copier le lien de partage',
      clear: 'Vider',
      remove: 'Retirer',
      empty: 'Rien ici pour l’instant. Ajoute des mots depuis leur page ou choisis une recette.',
      shared: 'Ces mots viennent du lien. Ton pack est conservé.',
      overloadWarning:
        'Plus de {max} termes. Trois à six, c’est un bon début : coupe ceux qui ne changent pas le résultat.',
      recipes: 'Ouvrir les recettes',
    },
    routes: {
      title: 'Recettes',
      lead: 'Certains reproches demandent plusieurs mots. Une recette les donne dans l’ordre qui marche.',
      verify: 'Vérifier',
      back: 'Toutes les recettes',
    },
    common: {
      close: 'Fermer',
      copied: 'Copié ✓',
      failed: 'Le navigateur ne l’a pas permis',
    },
    eye: FR_EYE,
    ab: {
      title: 'Tests A/B à l’aveugle',
      split: 'Comparer',
      plainTag: 'Prompt brut',
      deepTag: 'Avec les mots du métier',
      without: 'Sans',
      with: 'Avec',
      score: 'Note à l’aveugle : {before} sans les mots, {after} avec',
      basePrompt: 'Ce qui a été demandé aux deux',
      verdict: 'Ce qu’a dit {judge}',
      openPlain: 'Ouvrir la version sans les mots',
      openDeep: 'Ouvrir la version avec les mots',
      loading: 'Chargement de l’app…',
      compare: 'Séparateur prompt brut vs +DeepVocab. Utilise les flèches gauche et droite.',
      explain:
        'Un modèle a réalisé chaque demande deux fois, avec et sans les mots du métier. Un autre a noté les deux sans savoir laquelle était laquelle. Sur {total} paires, {wins} sont meilleures avec les mots, {ties} à égalité et {losses} moins bonnes.',
      plainLine: 'Ce que l’autre a reçu à la place',
      record: 'Toutes les paires notées',
      recordNote:
        'Chaque paire n’a été faite qu’une fois, et les points récompensaient le savoir-faire que les mots demandent. Une note plus haute signifie donc que les mots ont été compris, pas que toute l’application est meilleure. Ce sont deux tests différents. Dans {skillTotal} paires, le modèle avait le fichier de skill entier : {skillWins} meilleures, {skillLosses} moins bonne. Dans les {lineTotal} autres, il avait une à trois lignes : {lineWins} meilleures, {lineTies} à égalité, {lineLosses} moins bonnes.',
      recordSkill: 'Avec le fichier de skill entier',
      recordLines: 'Avec une à trois lignes',
    },
  },
  domains: {
    graphics: {
      name: '3D & Rendu Temps Réel',
      shortName: '3D & Rendu',
      tagline:
        'Suis un reflet de la source lumineuse jusqu’au pixel final, le tout dans le budget d’une frame.',
      categories: {
        'lighting-gi': {
          name: 'Lumière & Illumination Globale',
          description:
            'Place tes sources et suis la lumière à mesure qu’elle rebondit dans la pièce.',
        },
        'shadows-occlusion': {
          name: 'Ombres & Occlusion',
          description: 'Lis l’écart sous un pied à la largeur et à la netteté de son ombre au sol.',
        },
        reflections: {
          name: 'Réflexions',
          description: 'Garde les reflets bien ancrés dans l’espace quand la caméra se déplace.',
        },
        'pbr-materials': {
          name: 'Matériaux PBR & Surfaces',
          description:
            'Sculpte les reflets, le relief et l’usure qui distinguent le laiton du plastique peint.',
        },
        'geometry-culling': {
          name: 'Géométrie & Culling',
          description:
            'Dépense tes triangles sur les silhouettes visibles et les arêtes qui accrochent la lumière.',
        },
        'atmosphere-sky': {
          name: 'Atmosphère & Ciel',
          description:
            'Fais voyager le soleil à travers la brume, les nuages et les poussières en suspension.',
        },
        water: {
          name: 'Eau',
          description: 'Relie le mouvement des vagues en surface aux motifs lumineux sur le fond.',
        },
        'post-camera': {
          name: 'Post-Traitement & Caméra',
          description:
            'Maîtrise la mise au point et l’exposition d’un intérieur sombre jusqu’à une fenêtre en plein soleil.',
        },
        composition: {
          name: 'Composition et contours',
          description:
            'Organise les ombres, les lumières et les contours avant de passer du temps sur les détails.',
        },
      },
    },
    design: {
      name: 'UI, Typographie & Design Visuel',
      shortName: 'Design',
      tagline:
        'Les mots qui séparent « fais-le ressortir » des interfaces lisibles au premier coup d’œil.',
      categories: {
        'layout-geometry': {
          name: 'Mise en page & Géométrie',
          description:
            'Où se posent les éléments, comment ils s’alignent à l’œil plutôt qu’à la règle, et l’air qui les sépare.',
        },
        'hierarchy-contrast': {
          name: 'Hiérarchie & Contraste',
          description:
            'Ce que l’œil capte en premier, en second et jamais — construit par la valeur, la graisse et le groupement.',
        },
        'typography-rhythm': {
          name: 'Typographie & Rythme',
          description:
            'Longueur de ligne, échelle, espacement et réglages fins qui rendent la lecture fluide.',
        },
        'surfaces-color': {
          name: 'Surfaces & Couleur',
          description:
            'Élévation, couches tonales, bordures fines et système chromatique où chaque teinte a un sens.',
        },
        'interaction-systems': {
          name: 'Systèmes d’Interaction',
          description:
            'Les lois et états qui rendent une interface évidente à viser, choisir et corriger.',
        },
        'structure-findability': {
          name: 'Structure et repérage',
          description:
            'Comment les choses sont regroupées, nommées et mises côte à côte, pour en trouver une et en comparer beaucoup.',
        },
        'mistake-proofing': {
          name: 'Prévention des erreurs',
          description:
            'Commandes, alertes et états disposés pour que le faux geste soit difficile à faire et facile à voir.',
        },
      },
    },
    gamefeel: {
      name: 'Game Feel, Animation & Mondes',
      shortName: 'Game Feel',
      tagline: 'Calibre un saut, fais sentir un impact, rends un monde lisible.',
      categories: {
        'controls-kinesthetics': {
          name: 'Contrôles & Mouvement',
          description: 'De la pression sur le bouton jusqu’à l’arc du saut.',
        },
        'impact-camera': {
          name: 'Impact & Caméra',
          description: 'Donne du poids aux chocs et garde le chemin devant bien lisible.',
        },
        'world-building-kits': {
          name: 'World Building & Kits Modulaires',
          description: 'Bloque, assemble et habille un monde qui se lit vite et passe à l’échelle.',
        },
        'space-wayfinding': {
          name: 'Espace & Orientation',
          description:
            'Ce qu’on ressent en traversant un lieu, et comment il montre le chemin sans panneaux.',
        },
        'rules-fairness': {
          name: 'Règles & Équité',
          description:
            'Des règles qui ne laissent jamais le joueur coincé, et un hasard qui paraît juste.',
        },
      },
    },
    motion: {
      name: 'Motion & Physique d’Interaction',
      shortName: 'Motion',
      tagline:
        'Remplace « rends ça plus fluide » par des ressorts, des vitesses et des seuils qui tombent juste.',
      categories: {
        'physics-curves': {
          name: 'Physique & Courbes',
          description:
            'Ressorts, amortissement, easing et inertie — les maths qui donnent du corps au mouvement.',
        },
        'interruptibility-input': {
          name: 'Interruptibilité & Input',
          description:
            'Un mouvement qui cède à la main : recadrage en vol, seuils, gestes et butées.',
        },
        'character-animation': {
          name: 'Animation de personnages',
          description:
            'Ce qui garde une silhouette en vie : comment ses parties se partagent le geste, et ce qu’elle fait quand elle s’arrête.',
        },
      },
    },
    audio: {
      name: 'Audio & Design Sonore',
      shortName: 'Audio',
      tagline:
        'De l’espace, du poids et de la clarté à l’oreille : le vocabulaire du son studio pour le jeu et le produit.',
      categories: {
        'spatial-acoustics': {
          name: 'Acoustique Spatiale',
          description:
            'D’où vient un son, ce qui se dresse entre lui et l’auditeur, et la pièce où il résonne.',
        },
        'mix-dynamics': {
          name: 'Mixage & Dynamique',
          description:
            'Niveaux, loudness, spectre et stéréo : faire entendre chaque couche sans saturer.',
        },
      },
    },
  },

  terms: {
    // ─── Graphics (23) ─────────────────────────────────────────────────────
    'motivated-lighting': {
      label: 'Éclairage motivé',
      summary:
        'Chaque lumière de la scène a une source crédible : fenêtre, lampe de bureau ou écran.',
      explanation:
        'Dans un bon plan de cinéma, tu sais toujours d’où vient la lumière : le halo chaud d’une lampe de bureau, le bleu d’une télé, la tache claire d’une fenêtre. Un éclairage motivé justifie chaque faisceau par une source visible ou évidente, même si le vrai projecteur est hors-champ. Les ombres et les reflets dans les yeux doivent toujours pointer vers elle.',
      naiveVsCraft: {
        naive: 'Une lumière frontale suit la caméra partout.',
        craft: 'Le visage s’assombrit quand le personnage se détourne de la fenêtre.',
      },
      insteadOf: [
        'la lumière fait fausse',
        'on ne sait pas d’où vient la lumière',
        'éclairage tout plat',
        'lumière posée au hasard',
      ],
      promptFragment:
        'Utilise un motivated lighting issu de sources pratiques visibles avec atténuation en carré inverse, et coupe l’ambiant sous 0.15.',
      imagePrompt:
        'Adopte un motivated lighting — chaque reflet et chaque ombre provient d’une source lumineuse visible dans la scène, sans aucun remplissage plat.',
      triggerHighlight: 'motivated lighting',
      pitfall: 'Une seconde key light trop forte fait croire à une fenêtre sur un mur plein.',
    },
    'rim-light': {
      label: 'Contre-jour / contour',
      summary:
        'Une lumière placée derrière le sujet qui souligne sa silhouette pour le décoller du fond.',
      explanation:
        'Imagine quelqu’un devant un coucher de soleil : ses cheveux et ses épaules prennent un fin liseré lumineux qui le détache du fond sombre. Le rim light place une source derrière le sujet ; le filet clair apparaît sur les bords orientés vers elle, et sa largeur dépend de la courbure de la surface comme de la taille de la lampe.',
      naiveVsCraft: {
        naive: 'Un contour blanc uniforme encercle tout le personnage.',
        craft: 'Le filet de lumière se coupe au col et réapparaît sur les cheveux.',
      },
      insteadOf: [
        'le sujet se fond dans le décor',
        'silhouette illisible sur fond sombre',
        'contour façon autocollant',
      ],
      promptFragment:
        'Ajoute un SpotLight arrière serré (145° derrière la caméra) pour un rim light net qui décolle la silhouette du fond sombre.',
      imagePrompt:
        'Ajoute un rim light net depuis l’arrière pour dessiner le contour de la silhouette et détacher proprement le sujet du fond sombre.',
      triggerHighlight: 'rim light',
      pitfall: 'Un rim purement basé sur l’angle de vue sans test d’ombre traverse le col.',
    },
    'volumetric-fog': {
      label: 'Brouillard volumétrique',
      summary:
        'Un vrai brouillard 3D qui accroche les faisceaux lumineux et découpe des ombres dans l’air.',
      explanation:
        'Contrairement au vieux brouillard qui colle juste un voile gris plat au loin, le brouillard volumétrique découpe l’air devant la caméra en une grille 3D de cellules (« froxels »). Chaque cellule sait quelle est la densité de brume et quelles lumières l’atteignent : les phares d’une voiture creusent alors de vrais cônes lumineux dans la nuit.',
      naiveVsCraft: {
        naive: 'Un voile blanc délavé recouvre toutes les lampes.',
        craft: 'Seul l’air traversé par le faisceau s’illumine.',
      },
      insteadOf: [
        'le brouillard fait filtre blanc',
        'la lampe torche laisse une traînée',
        'air trop vide et stérile',
      ],
      promptFragment:
        'Ajoute un volumetric fog anisotrope (Henyey-Greenstein g≈0.65) et des rayons shadow-mappés pour étager la profondeur.',
      imagePrompt:
        'Ajoute un volumetric fog subtil avec des faisceaux directionnels et de la perspective aérienne pour séparer les plans.',
      triggerHighlight: 'volumetric fog',
      pitfall: 'Un historique temporel trop long fait baver les lampes torches en mouvement.',
    },
    gobos: {
      label: 'Gobos / ombres projetées',
      summary:
        'Un pochoir devant une source lumineuse qui projette feuillage, stores ou nuages dans la pièce.',
      explanation:
        'Au cinéma, les électros glissent une plaque découpée (« gobo » — goes before optics) devant un projecteur pour projeter des ombres de feuilles ou de stores vénitiens, suggérant tout un monde hors-champ. En 3D, une simple texture masque sur la lumière apporte cette atmosphère pour un coût GPU quasi nul.',
      naiveVsCraft: {
        naive: 'Un disque de spot parfaitement lisse et uniforme au sol.',
        craft:
          'Un masque de feuillage qui ondule doucement casse la key light en taches motivées par un arbre hors-champ.',
      },
      insteadOf: [
        'le mur fait vide',
        'la lumière est trop propre et ennuyeuse',
        'on dirait un rond de lampe torche',
        'aucune vie hors-champ',
      ],
      promptFragment:
        'Attache un masque gobo / light cookie monochrome à la key light avec une légère dérive UV pour casser les surfaces trop uniformes.',
      imagePrompt:
        'Projette des ombres de gobo subtiles (feuillage, stores ou cadres architecturaux) sur les surfaces planes pour casser une lumière uniforme.',
      triggerHighlight: 'gobo',
      pitfall:
        'Un gobo net au rasoir à toute distance se lit comme un tampon de texture, pas comme une ombre réelle.',
    },
    'color-bleeding': {
      label: 'Rebond coloré',
      summary:
        'Un mur coloré teinte les objets voisins grâce à la lumière qu’il renvoie par rebond.',
      explanation:
        'Pose un vase blanc près d’un mur rouge : la face tournée vers le mur rosit légèrement. La lumière frappe la peinture rouge, se charge de sa teinte et rebondit sur le vase. C’est le color bleeding qui ancre tous les objets dans le même espace ; sans lui, tout a l’air collé sur un fond séparé.',
      naiveVsCraft: {
        naive: 'Un filtre rouge teinte tout le vase uniformément.',
        craft: 'Seule la face exposée au mur se réchauffe subtilement.',
      },
      insteadOf: [
        'les objets ont l’air collés dans la scène',
        'le tapis rouge n’a aucun effet sur la pièce',
        'tout devient rose autour',
      ],
      promptFragment:
        'Active une GI diffuse multi-rebonds (lightmaps, DDGI ou sondes SH) pour obtenir un color bleeding réaliste dans les ombres voisines.',
      imagePrompt:
        'Ajoute un color bleeding naturel afin que les surfaces colorées très éclairées teintent subtilement les ombres adjacentes par rebond.',
      triggerHighlight: 'color bleeding',
      pitfall: 'Un albédo trop saturé transforme un reflet subtil en néon qui bave partout.',
    },
    'contact-shadows': {
      label: 'Ombres de contact',
      summary:
        'Les fines ombres nettes juste là où un objet touche le sol, pour qu’il n’ait jamais l’air de flotter.',
      explanation:
        'Regarde une chaussure posée par terre : il y a un mince trait noir pile où la semelle rencontre le sol. Les shadow maps classiques sont trop grossières pour le capter, si bien que les personnages semblent léviter de quelques centimètres. Les contact shadows lancent quelques pas courts dans le depth buffer vers la lumière pour retrouver ces points de contact.',
      naiveVsCraft: {
        naive: 'Un liseré clair passe sous la botte.',
        craft: 'Le talon appuie franchement pendant que la pointe relevée laisse un jour.',
      },
      insteadOf: [
        'les objets flottent au-dessus du sol',
        'les pieds n’ont pas de poids',
        'la tasse a l’air collée en post-prod',
      ],
      promptFragment:
        'Ajoute des contact shadows courts en screen-space vers la key light (0.05–0.25 m) pour que les objets posés ne flottent jamais.',
      imagePrompt:
        'Ancre chaque objet posé avec des contact shadows serrés et sombres exactement là où sa base touche le support.',
      triggerHighlight: 'contact shadows',
      pitfall:
        'Des traces trop longues inventent des ombres entre des plans qui ne se touchent pas.',
    },
    'bevel-edges': {
      label: 'Chanfreins & biseaux',
      summary:
        'Remplace les angles 3D rasoirs à 90° par de fines arêtes biseautées qui accrochent un filet de lumière.',
      explanation:
        'Regarde le bord de ton bureau, de ton téléphone ou de ton laptop : presque rien dans le monde réel ne finit en arête mathématiquement coupante. Même un chanfrein d’un millimètre accroche un mince reflet net qui sépare deux faces et donne aussitôt à un modèle 3D l’aspect d’un objet usiné plutôt que d’un cube par défaut.',
      naiveVsCraft: {
        naive: 'Deux panneaux se rejoignent sur une arête mathématiquement tranchante.',
        craft: 'Un filet lumineux sépare proprement les deux faces.',
      },
      insteadOf: [
        'les arêtes font trop 3D basique',
        'aucun reflet sur les bords',
        'la boîte fait bloc brut',
      ],
      promptFragment:
        'Ajoute des beveled edges de 1–3 mm ou des chanfreins à normales pondérées sur les surfaces dures pour accrocher des filets spéculaires.',
      imagePrompt:
        'Donne aux surfaces dures des beveled edges précis qui accrochent de fins reflets lumineux le long de chaque arête au lieu de lignes 3D rasoirs.',
      triggerHighlight: 'beveled edges',
      pitfall: 'Un rayon trop grand transforme une tôle métallique en jouet en mousse.',
    },
    'microfacet-roughness': {
      label: 'Rugosité microfacette',
      summary:
        'La rugosité d’une surface décide si ses reflets sont nets comme un miroir ou doux comme du métal brossé.',
      explanation:
        'Une cuillère polie reflète nettement la fenêtre ; une poêle en acier brossé ne renvoie qu’une bande floue. De près, une surface rugueuse est couverte de micro-rayures orientées dans tous les sens, chacune réfléchissant un peu différemment. Les modèles à microfacettes (souvent GGX) résument cet étalement en une carte de rugosité.',
      naiveVsCraft: {
        naive: 'Une seule valeur de brillance donne à toute la porte un air moulé.',
        craft: 'L’usage fréquent polit uniquement la zone où repose le pouce.',
      },
      insteadOf: ['ça fait plastique', 'tout a l’air mouillé', 'tous les reflets se ressemblent'],
      promptFragment:
        'Pilote la PBR microfacet roughness via des cartes dédiées (jamais un scalaire unique) pour séparer zones polies, satinées et mates.',
      imagePrompt:
        'Varie la microfacet roughness d’un matériau à l’autre — éclats nets sur les détails polis à côté de textures satinées et mates.',
      triggerHighlight: 'microfacet roughness',
      pitfall:
        'Une gloss map utilise la convention inverse dans beaucoup de pipelines : vérifie avant de packer les canaux.',
    },
    'specular-occlusion': {
      label: 'Occlusion spéculaire',
      summary:
        'Empêche les surfaces brillantes de refléter le ciel lumineux quand elles sont enfouies dans un creux ou sous un toit.',
      explanation:
        'Regarde sous une étagère métallique dans un garage : tu ne devrais pas voir un grand ciel bleu briller sur sa face inférieure, car l’étagère elle-même bloque le ciel. La specular occlusion vérifie si la direction du reflet est réellement dégagée vers l’environnement ou obstruée, supprimant ces fissures métalliques qui brillent bizarrement.',
      naiveVsCraft: {
        naive: 'Le ciel brille à travers le dessous de l’étagère.',
        craft: 'Le reflet n’apparaît qu’au bord exposé.',
      },
      insteadOf: [
        'le métal brille dans les fentes',
        'le ciel se reflète en intérieur',
        'creux trop lumineux',
      ],
      promptFragment:
        'Calcule la specular occlusion depuis l’AO de cavité et la rugosité (formule de Lagarde) pour que les creux ne fuient jamais le ciel.',
      imagePrompt:
        'Applique une specular occlusion réaliste au fond des rainures, grilles et débords afin que les cavités sombres bloquent les reflets parasites du ciel.',
      triggerHighlight: 'specular occlusion',
      pitfall: 'Une AO diffuse scalaire peut effacer un vrai reflet miroir visible par une fente.',
    },
    'edge-wear': {
      label: 'Usure par courbure',
      summary:
        'Repère les arêtes et angles exposés où la peinture s’écaille pour laisser percer le métal nu.',
      explanation:
        'Prends une vieille caisse à outils ou un appareil photo : la peinture ne s’use pas pareil sur les faces plates — elle s’écaille sur les arêtes vives et là où la main attrape le loquet. Les cartes de courbure détectent ces arêtes saillantes ; combinées à un masque d’usage, elles créent une patine crédible au lieu d’un faux liseré argenté partout.',
      naiveVsCraft: {
        naive: 'Chaque chanfrein a un liseré argenté identique.',
        craft: 'Le métal nu perce surtout près du loquet et des coins exposés.',
      },
      insteadOf: [
        'l’objet fait trop neuf d’usine',
        'tous les bords sont rayés pareil',
        'patine artificielle',
      ],
      promptFragment:
        'Masque les éclats de peinture et le polissage avec du curvature-based edge wear convexe baké plutôt qu’un grunge uniforme.',
      imagePrompt:
        'Ajoute un curvature-based edge wear mesuré — micro-éclats et usure uniquement sur les arêtes exposées et points de prise, faces planes propres.',
      triggerHighlight: 'curvature-based edge wear',
      pitfall:
        'Une carte de courbure bakée peut capter les coutures UV et les arêtes de triangulation.',
    },
    'height-stratified-wear': {
      label: 'Usure stratifiée en hauteur',
      summary:
        'Place les traces d’humidité au sol, la patine polie à hauteur de main et les coulures de gravité par strates physiques au lieu d’étaler un grunge uniforme partout.',
      explanation:
        'Parcours n’importe quel couloir ou rue réelle : la patine suit la gravité et la portée humaine. Les 25 premiers centimètres au ras du sol accumulent éclaboussures sombres, humidité et marques de chaussures ; la bande entre taille et épaule autour des portes et interrupteurs se lustre au fil de milliers de mains ; les corniches hautes retiennent coulures d’eau descendantes et suie d’air chaud. Un vrai mur raconte une histoire verticale au lieu de porter une nappe plate de bruit aléatoire.',
      naiveVsCraft: {
        naive: 'Un grunge Perlin uniforme salit tout le mur de la même façon.',
        craft:
          'Base sombre et humide, bande satinée lustrée par les mains, coulures de gravité sous les corniches.',
      },
      insteadOf: [
        'la saleté a l’air collée partout pareil',
        'le mur ressemble à du bruit grunge aléatoire',
        'le vieillissement fait faux et plat',
      ],
      promptFragment:
        'Pilote le vieillissement des surfaces par du height-stratified wear en espace monde — bande d’éclaboussures sombre et humide au contact du sol, rugosité satinée polie par les mains à hauteur de prise et coulures de gravité sous les débords au lieu d’un grunge uniforme.',
      imagePrompt:
        'Montre un height-stratified wear réaliste sur les murs et structures — traces d’éclaboussures sombres et humides le long de la base, léger lustre poli à la main à hauteur de taille et fines coulures descendantes sous les corniches au lieu d’une saleté uniforme.',
      triggerHighlight: 'height-stratified wear',
      pitfall:
        'Pousser chaque strate à fond transforme un bâtiment habité en maison hantée ; garde l’usure subtile et motivée par le contact au sol, les zones touchées et les débords.',
    },
    'macro-waviness': {
      label: 'Macro-ondulation de surface',
      summary:
        'Ajoute de douces ondulations basse fréquence aux grands plans pour que la lumière rasante ondule sur l’enduit, le verre et le métal au lieu de trahir un polygone 3D mort.',
      explanation:
        'Aucun vrai mur, vitrage ou panneau de tôle n’est mathématiquement plan. Un enduit lissé à la taloche bombe de quelques millimètres sur un mètre ; un verre trempé se voile légèrement entre ses meneaux ; l’aluminium embouti ondule légèrement entre les joints. De face, on le remarque à peine, mais dès qu’une lumière rasante effleure le plan, ces larges ondulations de normales basse fréquence transforment un quad numérique stérile en matière indubitablement réelle.',
      naiveVsCraft: {
        naive: 'Un polygone mathématiquement plan renvoie un reflet rigide tiré au laser.',
        craft:
          'De douces ondulations basse fréquence font frémir la lumière rasante sur le mur et le verre.',
      },
      insteadOf: [
        'les murs ressemblent à des polygones plats',
        'les grandes surfaces font mathématiquement mortes',
        'le reflet sur le verre est trop rigide et 3D',
      ],
      promptFragment:
        'Perturbe les normales des grandes surfaces architecturales et métalliques avec une macro-waviness basse fréquence subtile (inclinaison de 0,3–1,5° sur des longueurs d’onde de 0,4–2 m) pour que lumière rasante et reflets ondulent naturellement au lieu d’apparaître comme des plans morts.',
      imagePrompt:
        'Donne aux grands murs, vitrages et panneaux peints une macro-waviness subtile qui ondule doucement sous une lumière rasante au lieu de paraître mathématiquement plats et synthétiques.',
      triggerHighlight: 'macro-waviness',
      pitfall:
        'Un bruit de bump haute fréquence évoque du plastique cabossé ou de l’argile humide ; garde des amplitudes infimes et des longueurs d’onde larges pour rester plan de face et ne révéler les ondulations qu’en angle rasant.',
    },
    fresnel: {
      label: 'Effet Fresnel',
      summary:
        'Plus tu regardes une surface en angle rasant, plus elle se comporte comme un miroir.',
      explanation:
        'Regarde droit dans un étang : tu vois le fond. Regarde vers la rive opposée en angle rasant : l’eau devient un miroir du ciel. Les vitres, la carrosserie, l’asphalte mouillé et même la peau suivent la même loi. Les shaders la modélisent via l’approximation de Schlick : la réflectance part d’une base F₀ de face et grimpe vers 100 % en rasant.',
      naiveVsCraft: {
        naive: 'Le verre reflète le même pourcentage sous tous les angles.',
        craft: 'La vitre reste transparente de face et reflète la pièce en angle rasant.',
      },
      insteadOf: [
        'ça fait plastique',
        'le verre a l’air peint',
        'l’eau est un miroir sous tous les angles',
      ],
      promptFragment:
        'Applique des Fresnel reflections de Schlick physiquement justes (diélectrique F0 ≈ 0.04) pour que les bords rasants montent naturellement vers le miroir.',
      imagePrompt:
        'Montre des Fresnel reflections physiquement réalistes — discrètes de face, s’intensifiant en éclats miroir nets sur les angles rasants.',
      triggerHighlight: 'Fresnel reflections',
      pitfall:
        'Ajouter un second rim Fresnel par-dessus un shader PBR double artificiellement la réponse sur les bords.',
    },
    'tone-mapping': {
      label: 'Tone mapping HDR',
      summary:
        'Compresse les lumières très intenses dans ce que l’écran sait afficher sans tout brûler en blanc plat.',
      explanation:
        'Le vrai soleil est des milliers de fois plus lumineux qu’une lampe, mais ton écran a un plafond. Sans tone mapping, tout ce qui est vif s’écrase en une tache blanche plate. Un tone mapper adoucit les hautes lumières comme de la pellicule : un rideau au soleil et une ampoule allumée gardent chacun leur couleur et leur relief.',
      naiveVsCraft: {
        naive: 'Toute la fenêtre crame en blanc pur.',
        craft: 'Le rideau garde ses plis juste à côté d’un ciel éclatant.',
      },
      insteadOf: [
        'les hautes lumières crament en blanc',
        'les couleurs vives deviennent des aplats',
        'image brûlée',
      ],
      promptFragment:
        'Applique un filmic tone mapping AgX ou ACES en espace HDR linéaire pour un roll-off doux des hautes lumières sans dérive de teinte.',
      imagePrompt:
        'Étalonne les hautes lumières avec un filmic tone mapping soigné — courbe douce dans les zones très lumineuses et ombres propres et profondes.',
      triggerHighlight: 'filmic tone mapping',
      pitfall:
        'Une simple courbe RGB fittée ne reproduit pas tout le pipeline colorimétrique ACES.',
    },
    'subsurface-scattering': {
      label: 'Diffusion sous-surface (SSS)',
      summary:
        'La lumière pénètre dans la peau, la cire ou les feuilles et ressort en lueur douce au lieu de rebondir sec.',
      explanation:
        'Colle une lampe torche derrière tes doigts : ils s’illuminent en rouge ; une bougie s’adoucit sur ses bords. La lumière entre dans la matière, se diffuse dedans et ressort un peu plus loin. Sans subsurface scattering, la peau ressemble à du plastique gris ou à de la pierre. Comme le rouge voyage plus loin dans la peau, la transition d’ombre se réchauffe.',
      naiveVsCraft: {
        naive: 'Un flou beauté uniforme est appliqué sur tout le visage.',
        craft:
          'La lumière s’adoucit sur l’arête du nez tout en laissant les pores accrocher le reflet.',
      },
      insteadOf: [
        'la peau fait cire ou plastique',
        'les oreilles ressemblent à de la pierre',
        'visage trop gris dans les ombres',
      ],
      promptFragment:
        'Active un subsurface scattering calibré physiquement (Burley SSS + carte d’épaisseur) pour un halo organique doux en contre-jour.',
      imagePrompt:
        'Ajoute un subsurface scattering délicat afin que la lumière traverse les bords fins translucides et les formes organiques avec une lueur interne chaude.',
      triggerHighlight: 'subsurface scattering',
      pitfall:
        'Une mauvaise échelle de scène transforme aussitôt une peau réaliste en cire de bougie.',
    },
    'bokeh-depth-of-field': {
      label: 'Profondeur de champ & bokeh',
      summary:
        'Garde le sujet net et fond l’arrière-plan en disques lumineux doux, comme un vrai objectif.',
      explanation:
        'Un vrai objectif ne fait le point qu’à une seule distance : tout ce qui est plus près ou plus loin devient d’autant plus flou qu’il s’éloigne de ce plan. La profondeur de champ recrée cet effet, et le bokeh désigne la forme optique de ces lumières floutées, dictée par le diaphragme de l’objectif.',
      naiveVsCraft: {
        naive: 'Un flou uniforme découpe le sujet comme un détourage.',
        craft:
          'Les lampadaires deviennent des disques de diaphragme pendant que le regard reste ciselé.',
      },
      insteadOf: [
        'le flou fait faux mode portrait',
        'les lumières du fond font de la bouillie',
        'tout est trop net façon 3D brute',
      ],
      promptFragment:
        'Calcule une bokeh depth of field physique par cercle de confusion avec séparation proche/loin pour former de vrais disques optiques.',
      imagePrompt:
        'Fais le point net sur le sujet avec une bokeh depth of field courte qui fond les hautes lumières d’arrière-plan en disques optiques doux.',
      triggerHighlight: 'bokeh depth of field',
      pitfall:
        'Un seul échantillon de profondeur par pixel ne peut pas deviner l’arrière-plan caché derrière un premier plan très flou.',
    },
    bloom: {
      label: 'Bloom HDR physique',
      summary:
        'Un halo lumineux doux autour des sources vraiment intenses, comme un lampadaire la nuit.',
      explanation:
        'Regarde un lampadaire la nuit : un léger halo déborde dans le noir autour de l’ampoule, car ton œil et les lentilles diffusent un peu de toute la lumière qu’ils reçoivent. Le bloom recrée ce phénomène. Chaque pixel répand quelques pour cent de sa lumière autour de lui, mais seules les sources les plus vives en donnent assez pour que tu le voies : un cœur vif et serré, puis une brume large et discrète.',
      naiveVsCraft: {
        naive: 'Un seuil dur colle un anneau néon à chaque ampoule.',
        craft: 'Le halo décroît progressivement avec la distance.',
      },
      insteadOf: [
        'tout a un halo néon',
        'les lampes n’ont aucun éclat',
        'image laiteuse et voilée',
      ],
      promptFragment:
        'Utilise un physically plausible bloom multi-mip conservant l’énergie (blend 0.03–0.06, sans seuil dur) pour que seules les vraies sources HDR rayonnent.',
      imagePrompt:
        'Ajoute un physically plausible bloom mesuré — un halo optique doux autour des sources les plus vives, jamais un voile laiteux.',
      triggerHighlight: 'physically plausible bloom',
      pitfall:
        'Un flou additif non normalisé remonte la luminosité de toute l’image et fausse l’exposition.',
    },
    pcss: {
      label: 'Ombres douces PCSS',
      summary:
        'Des ombres nettes au point de contact et de plus en plus floues à mesure qu’elles s’éloignent.',
      explanation:
        'Tiens un crayon droit sur un bureau sous une lampe : l’ombre est tranchante à la pointe qui touche la table et douce à l’autre bout. Plus la source est grande et plus l’objet est loin du sol, plus la pénombre s’élargit. PCSS (percentage-closer soft shadows) mesure cet écart par pixel et adapte le flou en conséquence.',
      naiveVsCraft: {
        naive: 'Les pieds et l’assise de la chaise projettent le même flou uniforme.',
        craft: 'Les pieds marquent nettement le sol tandis que l’assise projette une tache douce.',
      },
      insteadOf: [
        'les ombres font aérographe',
        'toute l’ombre est découpée au cutter',
        'pénombre pas réaliste',
      ],
      promptFragment:
        'Utilise une recherche de bloqueurs PCSS pour des contact-hardening soft shadows : nettes au contact, s’adoucissant avec la distance.',
      imagePrompt:
        'Rends des contact-hardening soft shadows naturelles qui restent nettes aux points d’appui et s’adoucissent progressivement plus loin.',
      triggerHighlight: 'contact-hardening soft shadows',
      pitfall:
        'Utiliser une profondeur non linéaire dans le ratio de distance déforme la pénombre.',
    },
    gtao: {
      label: 'Occlusion ambiante GTAO',
      summary:
        'Un léger assombrissement dans les coins et sous les objets, là où la lumière ambiante peine à entrer.',
      explanation:
        'Observe l’angle entre deux murs ou le sol sous un canapé : c’est un peu plus sombre, car moins de lumière environnante y accède. L’occlusion ambiante apporte cette nuance qui assoit les volumes. GTAO (ground-truth ambient occlusion) l’estime depuis le depth buffer en mesurant à quel point la géométrie voisine obstrue l’horizon autour de chaque point.',
      naiveVsCraft: {
        naive: 'Un halo gris sale encadre chaque silhouette.',
        craft: 'Seuls les recoins serrés perdent leur lumière diffuse.',
      },
      insteadOf: [
        'les coins ont l’air sales',
        'les rainures manquent de profondeur',
        'les objets manquent d’assise',
      ],
      promptFragment:
        'Calcule une GTAO ambient occlusion basée sur l’horizon avec albédo multi-rebonds pour creuser les angles sans halos gris boueux.',
      imagePrompt:
        'Creuse les fentes, coins et dessous d’objets avec une ambient occlusion subtile pour que les volumes semblent solidement posés ensemble.',
      triggerHighlight: 'ambient occlusion',
      pitfall: 'Multiplier l’image finale par l’AO assombrit aussi la lumière directe du soleil.',
    },
    'multi-bounce-gi': {
      label: 'GI multi-rebonds',
      summary:
        'La lumière rebondit plusieurs fois dans la pièce pour éclairer doucement ombres et recoins.',
      explanation:
        'Le soleil qui entre par une fenêtre frappe le sol, rebondit au plafond, puis file dans le couloir — c’est pourquoi une pièce n’est jamais noir d’encre hors du rayon direct. Chaque rebond perd un peu d’énergie, absorbée par les surfaces. La GI multi-rebonds simule plusieurs de ces trajets au lieu de s’arrêter au premier.',
      naiveVsCraft: {
        naive: 'La cage d’escalier tombe au noir absolu après le premier virage.',
        craft: 'Le palier capte encore un léger lavis renvoyé par le mur.',
      },
      insteadOf: [
        'les coins deviennent des trous noirs',
        'la lumière s’arrête net à la porte',
        'ombres trop bouchées',
      ],
      promptFragment:
        'Active un multi-bounce indirect light (3+ rebonds diffus) conservant l’énergie pour que les recoins restent doucement lisibles.',
      imagePrompt:
        'Remplis les recoins avec un multi-bounce indirect light doux afin que les ombres restent lumineuses et nuancées plutôt que noir mort.',
      triggerHighlight: 'multi-bounce indirect light',
      pitfall:
        'Réinjecter toute la lumière accumulée à chaque passe fait gagner de l’énergie à la pièce.',
    },
    'kelvin-color-temperature': {
      label: 'Température Kelvin',
      summary:
        'Une mesure physique qui dit à quel point une lumière est chaude (ambre) ou froide (bleue).',
      explanation:
        'Une bougie est orange profond (~1900 K), une lampe de salon jaune chaud (~2700 K), le plein midi neutre (~5500 K) et un ciel couvert bleuté (~6500–9000 K). Combiner une source chaude et un remplissage froid dans le même cadre crée immédiatement de la profondeur et une ambiance lisible.',
      naiveVsCraft: {
        naive: 'Un filtre orange réchauffe tout le cadre uniformément.',
        craft: 'La lampe chaude rencontre le jour froid sur la même page.',
      },
      insteadOf: [
        'toutes les lumières ont le même blanc',
        'la pièce fait stérile',
        'éclairage sans ambiance',
      ],
      promptFragment:
        'Règle chaque source par sa Kelvin color temperature physique (keys chaudes 2700K–3200K contre fill ciel froid 6500K–9000K) pour un contraste propre.',
      imagePrompt:
        'Sépare zones chaudes et froides grâce à une Kelvin color temperature réaliste — lueur ambrée des lampes face à des ombres bleutées nettes.',
      triggerHighlight: 'Kelvin color temperature',
      pitfall: 'La température seule ne capture pas la dominante verte d’un néon fluorescent.',
    },
    'parallax-occlusion-mapping': {
      label: 'Occlusion de parallaxe (POM)',
      summary:
        'Donne du vrai relief visuel à une texture plate : les briques avancent et masquent les joints derrière elles.',
      explanation:
        'Passe devant un vrai mur de briques : les joints creux se cachent derrière les briques quand ton angle change ; sur une texture plate, rien ne bouge. Le parallax occlusion mapping (POM) lit une heightmap et décale le point échantillonné selon l’angle de caméra, créant un relief convaincant sans ajouter de polygones.',
      naiveVsCraft: {
        naive: 'Les joints ont l’air imprimés sur une feuille plate.',
        craft: 'Les arêtes des briques recouvrent les joints creux quand la caméra glisse.',
      },
      insteadOf: [
        'les briques font papier peint',
        'le relief disparaît de profil',
        'surface trop plate',
      ],
      promptFragment:
        'Lance un ray-march sur les heightmaps avec POM auto-ombré pour obtenir une vraie parallax occlusion depth sur les surfaces architecturales planes.',
      imagePrompt:
        'Sculpte une vraie parallax occlusion depth dans la maçonnerie, le carrelage et les reliefs pour que les joints creux se cachent sous les bords saillants.',
      triggerHighlight: 'parallax occlusion depth',
      pitfall:
        'La silhouette du maillage reste plate : modélise les vraies cassures sur les bords exposés.',
    },
    'gerstner-waves': {
      label: 'Vagues de Gerstner',
      summary: 'Des vagues d’océan aux crêtes pincées et aux creux larges, comme en vraie mer.',
      explanation:
        'Regarde un bouchon qui flotte : il ne monte pas juste verticalement, il décrit un petit cercle — vers l’avant sur la crête, vers l’arrière dans le creux. Ce mouvement horizontal pince l’eau au sommet en crête vive et l’étale en bas en vallée large. Les vagues de Gerstner déplacent chaque sommet sur ce cercle en additionnant plusieurs houles.',
      naiveVsCraft: {
        naive: 'Des bourrelets sinusoïdaux montent et descendent comme des pistons.',
        craft: 'Des crêtes irrégulières se penchent dans la houle.',
      },
      insteadOf: [
        'les vagues font rouleaux en plastique',
        'l’eau monte et descend tout droit',
        'océan trop géométrique',
      ],
      promptFragment:
        'Déplace les sommets de l’eau avec des Gerstner waves multi-directionnelles et normales analytiques pour des crêtes pincées et des creux larges.',
      imagePrompt:
        'Sculpte le large avec des Gerstner waves naturelles — crêtes légèrement pincées, creux amples et reflets rasants nets du ciel.',
      triggerHighlight: 'Gerstner waves',
      pitfall: 'Une cambrure cumulée trop forte fait se replier la surface sur elle-même.',
    },

    // ─── Design (10) ───────────────────────────────────────────────────────
    'concentric-border-radius': {
      label: 'Rayons concentriques',
      summary:
        'Des coins imbriqués partagent le même centre : rayon interne = rayon externe − padding, pour une marge constante.',
      explanation:
        'Quand une carte arrondie contient un bouton ou une image avec le même rayon, l’espace gonfle dans la diagonale et pince sur les côtés : l’intérieur a l’air boursouflé et posé là par hasard. En soustrayant le padding (carte 24 px, padding 8 px → enfant 16 px), les deux arcs partagent le même centre et l’ensemble ressemble à un objet usiné d’une seule pièce.',
      naiveVsCraft: {
        naive:
          'Carte, panneau interne et puce partagent tous un rayon de 16 px : l’écart gonfle dans chaque coin.',
        craft:
          'Externe 24 px, padding 8 px → interne 16 px → puce 8 px : même centre, marge parfaitement égale.',
      },
      insteadOf: [
        'les coins arrondis clochent',
        'les cartes imbriquées font maladroites',
        'les arrondis ont l’air gonflés',
        'les coins internes ne collent pas',
      ],
      promptFragment:
        'Applique un concentric border radius sur chaque surface imbriquée : dérive rayon interne = rayon externe − padding (borné à 0) depuis des tokens communs.',
      imagePrompt:
        'Panneaux arrondis imbriqués avec concentric border radius, chaque coin interne partageant le centre du coin externe pour une marge parfaitement égale.',
      triggerHighlight: 'concentric border radius',
      pitfall:
        'Si le padding dépasse le rayon externe, le coin interne passe à 0 (carré), jamais négatif ; ne force pas la concentricité sur des enfants très espacés.',
    },
    'tonal-layering': {
      label: 'Étagement tonal',
      summary:
        'Créer de la profondeur par paliers de nuances de fond plutôt qu’à coups de bordures et d’ombres lourdes.',
      explanation:
        'Compare une app moderne calme à un vieil admin tout quadrillé : au lieu de cartes blanches à bordure grise sur page blanche, le fond est un blanc cassé doux, les cartes sont blanc pur et les champs en creux légèrement plus foncés. En mode sombre, on inverse : plus un plan monte, plus il s’éclaircit. Quelques paliers neutres suffisent à donner un relief limpide.',
      naiveVsCraft: {
        naive: 'Cartes blanc pur sur page blanc pur, séparées uniquement par des traits gris.',
        craft:
          'Fond cassé (L 0.97), cartes nettes (L 1.0), champs en creux (L 0.95) — une profondeur évidente sans un seul gros trait.',
      },
      insteadOf: [
        'trop de bordures partout',
        'mode sombre boueux',
        'interface surchargée de cadres',
      ],
      promptFragment:
        'Construis la profondeur par tonal layering : une rampe neutre OKLCH en 3–4 paliers (base → carte → creux → popover, ΔL ≈ 0.02–0.04) et des filets 1 px très légers.',
      imagePrompt:
        'Construis la profondeur par un tonal layering calme grâce à des paliers neutres subtils entre fond de page, cartes surélevées et champs en creux.',
      triggerHighlight: 'tonal layering',
      pitfall:
        'Un fond noir pur (#000) ne laisse aucune marge en dessous pour les creux et casse l’étagement en mode sombre ; pars autour de L 0.15–0.2.',
    },
    'dark-mode-halation': {
      label: 'Élévation en mode sombre',
      summary:
        'En sombre, les plans hauts s’éclaircissent et accrochent un fin filet lumineux en haut — jamais du #FFF sur #000.',
      explanation:
        'Les ombres portées disparaissent sur fond noir : le mode sombre a besoin de son propre langage de relief. Pars d’une encre profonde plutôt que de #000, éclaircis légèrement chaque couche surélevée (carte, popover, modale) et pose un filet spéculaire de 1 px sur l’arête supérieure. Garde le texte blanc cassé : du #FFF pur sur #000 bave et éblouit les lecteurs astigmates (halation).',
      naiveVsCraft: {
        naive:
          'Fond #000 pur, texte #FFF et mêmes ombres qu’en mode clair : les couches se noient et le texte irradie.',
        craft:
          'Base encre (L ≈ 0.16), chaque plan +0.03 L, filet supérieur 1 px à ~8 % blanc, texte blanc cassé autour de L 0.92.',
      },
      insteadOf: [
        'le mode sombre est tout plat',
        'les cartes disparaissent en mode sombre',
        'le texte blanc bave sur fond noir',
        'les ombres ne se voient plus',
      ],
      promptFragment:
        'Construis la dark mode elevation sur une encre profonde (pas #000) : texte blanc cassé (~L 0.92), surfaces qui s’éclaircissent en montant et filet spéculaire 1 px en haut.',
      imagePrompt:
        'Interface sombre apaisée avec dark mode elevation : fond encre profonde, panneaux surélevés un peu plus clairs, fin filet spéculaire en arête supérieure et texte blanc cassé.',
      triggerHighlight: 'dark mode elevation',
      pitfall:
        'N’inverse jamais mécaniquement le thème clair et garde le filet discret — un contour blanc trop fort fait bordure bon marché.',
    },
    'tabular-numerals': {
      label: 'Chiffres tabulaires',
      summary:
        'Des chiffres tous de la même largeur pour que les colonnes de prix s’alignent et que les compteurs ne tremblent plus.',
      explanation:
        'Regarde un chrono ou un cours de bourse qui frétille de gauche à droite chaque seconde : c’est parce que « 1 » est plus étroit que « 8 » dans la plupart des polices. Une seule ligne CSS (`font-variant-numeric: tabular-nums`) donne à chaque chiffre une chasse identique : les compteurs restent figés et les décimales s’alignent au pixel.',
      naiveVsCraft: {
        naive: 'Un compte à rebours qui gigote chaque seconde et une colonne de prix en zigzag.',
        craft:
          '`tabular-nums` sur tous les chronos, KPI et tableaux, alignés à droite pour verrouiller les décimales.',
      },
      insteadOf: [
        'le compteur tremble',
        'les chiffres du tableau sont décalés',
        'les prix ne s’alignent pas',
      ],
      promptFragment:
        'Affiche tout chiffre dynamique ou comparatif en tabular numerals (font-variant-numeric: tabular-nums), aligné à droite en décimales fixes.',
      imagePrompt:
        'Affiche des tabular numerals dans les tableaux financiers, compteurs KPI et chronos afin que chaque chiffre s’empile net en colonnes verticales.',
      triggerHighlight: 'tabular numerals',
      pitfall:
        'Dans un texte courant, les chiffres tabulaires laissent trop de blanc autour du « 1 » ; garde les chiffres proportionnels pour la prose.',
    },
    'fitts-law': {
      label: 'Loi de Fitts',
      summary:
        'Plus un bouton est grand et proche, plus on clique vite dessus ; minuscule et loin, on le rate.',
      explanation:
        'Essaie de toucher une croix « × » de 16 px tout en haut d’une modale mobile en marchant : tu la rates deux fois. C’est la loi de Fitts : plus la cible est petite et éloignée, plus le geste coûte. Donne aux cibles tactiles au moins 44×44 pt (quitte à garder l’icône petite dans une zone de clic étendue) et place les actions fréquentes près de la main.',
      naiveVsCraft: {
        naive: 'Une icône fermer de 16 px avec une hitbox stricte de 16 px coincée dans le coin.',
        craft:
          'La même icône nette de 16 px dans une zone cliquable de 40–44 px, et les actions clés là où la main se trouve déjà.',
      },
      insteadOf: [
        'difficile à cliquer',
        'je rate toujours le bouton',
        'les contrôles sont trop petits',
        'interface pénible au doigt',
      ],
      promptFragment:
        'Dimensionne et place chaque contrôle selon Fitts’s law : zones de clic ≥ 44 px avec hitbox étendue, actions principales sur le trajet du curseur et actions destructrices éloignées.',
      triggerHighlight: 'Fitts’s law',
      pitfall:
        'Rendre une action destructrice énorme et toute proche multiplie les erreurs : la loi de Fitts sert aussi à éloigner « Supprimer ».',
    },
    'optical-alignment': {
      label: 'Alignement optique',
      summary:
        'Placer les formes pour qu’elles paraissent centrées à l’œil, même si les coordonnées disent l’inverse.',
      explanation:
        'Centre un triangle Lecture ▶ au pixel près dans un bouton rond : il a l’air décalé à gauche, car sa masse visuelle est concentrée sur sa base verticale. L’alignement optique le décale légèrement à droite jusqu’à ce qu’il semble centré. Pareil pour les icônes rondes à côté de carrées. Corrige-le une fois dans le composant pour de bon.',
      naiveVsCraft: {
        naive:
          'Icône centrée au flexbox par son viewBox : le triangle Lecture tire à gauche, le chevron colle au texte.',
        craft:
          'Triangle décalé à droite d’environ 8 % de sa largeur, écarts icône-texte calibrés par glyphe dans le composant.',
      },
      insteadOf: [
        'les boutons ont l’air décentrés',
        'l’icône play n’est pas au milieu',
        'les icônes ne s’alignent pas avec le texte',
      ],
      promptFragment:
        'Utilise l’optical alignment plutôt qu’un centrage brut par bounding box : décale les triangles directionnels de ~w/6 vers la droite et équilibre les lignes de base.',
      imagePrompt:
        'Applique un optical alignment précis sur les icônes directionnelles et boutons pour que chaque forme soit équilibrée par poids visuel plutôt que par boîte englobante.',
      triggerHighlight: 'optical alignment',
      pitfall:
        'Ne bricole pas des marges au cas par cas sur chaque instance : l’offset appartient au glyphe ou au composant.',
    },
    'visual-hierarchy': {
      label: 'Hiérarchie visuelle',
      summary:
        'Rendre évident ce qu’il faut regarder en premier, en second et en dernier sur l’écran.',
      explanation:
        'Jette un œil à une bonne affiche : ton regard tombe sur le titre, puis l’image, puis les mentions. La hiérarchie visuelle orchestre cet ordre par le contraste, la taille, la graisse, la position et le vide. Chaque écran n’a besoin que d’un seul point focal dominant — si tout crie, rien ne ressort. Souvent, on répare la hiérarchie en calmant le secondaire.',
      naiveVsCraft: {
        naive:
          'Titre, prix, bouton et badges tous en gras saturé : l’œil rebondit sans savoir où se poser.',
        craft:
          'Un CTA très contrasté, un titre franc, des métadonnées à 60 % : même flouté, l’ordre reste évident.',
      },
      insteadOf: [
        'fais-le ressortir',
        'je ne sais pas où regarder',
        'tout a l’air aussi important',
        'l’écran est bruyant',
      ],
      promptFragment:
        'Impose une visual hierarchy nette : un seul point focal dominant par vue, 2–3 ancres secondaires et des métadonnées calmes qui passent le test du flou.',
      imagePrompt:
        'Construis une visual hierarchy limpide avec une action focale incontournable, un titre franc et des métadonnées secondaires discrètes.',
      triggerHighlight: 'visual hierarchy',
      pitfall:
        'Rajouter de la couleur pour sauver la hiérarchie est un piège : on la répare presque toujours en retirant de l’emphase.',
    },
    'typographic-measure': {
      label: 'Justification / longueur de ligne',
      summary: 'La largeur d’une ligne de texte — autour de 10 à 12 mots pour lire sans fatigue.',
      explanation:
        'Lire une colonne de journal est reposant ; lire un texte étiré sur tout un écran large épuise, car ton œil perd sa ligne au retour. Des lignes trop courtes hachent la lecture. La mesure idéale tourne entre 45 et 75 caractères (66 est le point doux classique). Sur le web, borne le texte avec `max-width: 65ch`.',
      naiveVsCraft: {
        naive: 'L’article s’étire sur les 1440 px du viewport — 180 caractères par ligne.',
        craft:
          'Texte borné à 65ch avec interlignage 1.5–1.6 ; seuls les tableaux et images sortent de la colonne.',
      },
      insteadOf: [
        'pavé de texte illisible',
        'le texte fatigue les yeux',
        'je perds ma ligne en lisant',
      ],
      promptFragment:
        'Fixe le corps de texte à une typographic measure de 60–75 caractères (max-width: 66ch) avec interlignage 1.5–1.6 sur grille de 4 px, réduit à ~45ch sur mobile.',
      imagePrompt:
        'Applique une typographic measure confortable avec des colonnes éditoriales de largeur maîtrisée qui ne s’étirent jamais bord à bord.',
      triggerHighlight: 'typographic measure',
      pitfall:
        'Cette règle vaut pour la lecture continue : imposer 65ch aux cellules de tableau, libellés ou blocs de code gaspille de la place.',
    },
    'apca-perceptual-contrast': {
      label: 'Contraste perceptuel APCA',
      summary:
        'Une mesure du contraste qui reflète vraiment la lisibilité perçue par l’œil humain.',
      explanation:
        'Les vieux ratios WCAG 2 peuvent valider un gris sur noir presque illisible et rejeter du blanc sur orange pourtant très net. APCA évalue le contraste comme notre œil : il distingue clair-sur-sombre de sombre-sur-clair et tient compte de la taille et de la graisse. Son score Lc vise ~90 pour la lecture longue, 75 minimum en corps, 60 en gros libellé UI et 30 en placeholder.',
      naiveVsCraft: {
        naive:
          'Tout est testé contre « 4.5:1 » : un gris fin en 13 px sur fond sombre passe sur le papier et disparaît à l’écran.',
        craft:
          'Chaque rôle typographique a son Lc cible selon sa taille et sa graisse ; les tokens sombres sont calibrés à part.',
      },
      insteadOf: [
        'ça passe le contraste mais c’est illisible',
        'le texte gris disparaît en mode sombre',
        'texte terne et fatigant',
      ],
      promptFragment:
        'Valide la lisibilité avec l’APCA perceptual contrast (Lc ≥75 corps, ≥60 libellés UI, ≥45 titres) en notant polarité claire et sombre séparément.',
      imagePrompt:
        'Garantis une lisibilité immédiate grâce à l’APCA perceptual contrast pour que texte, libellés et titres restent nets en mode clair comme en sombre.',
      triggerHighlight: 'APCA perceptual contrast',
      pitfall:
        'APCA n’est pas encore une norme légale : pour la conformité, respecte aussi WCAG 2.x AA et utilise APCA comme filet perceptuel au-dessus.',
    },
    'oklch-color-space': {
      label: 'Espace colorimétrique OKLCH',
      summary:
        'Une façon d’écrire les couleurs où la même valeur de luminosité paraît réellement aussi lumineuse.',
      explanation:
        'Mets un jaune et un bleu à « 50 % de luminosité » en HSL : le jaune éblouit pendant que le bleu paraît presque sombre. OKLCH corrige ça : L est la clarté perçue, C la chroma, H la teinte. Tu peux bâtir des rampes régulières en faisant varier L, garder tes couleurs sémantiques au même poids visuel et obtenir des dégradés sans gris boueux au milieu.',
      naiveVsCraft: {
        naive:
          'Couleurs de statut en hsl(…, 70%, 50%) : le jaune claque, le bleu s’enfonce, le dégradé vire au gris terne.',
        craft:
          'Tokens en oklch(L C H) à L identique par palier, dégradés `in oklch` et chroma bornée dans le gamut.',
      },
      insteadOf: [
        'la palette est déséquilibrée',
        'le dégradé devient gris au milieu',
        'le jaune est trop criard',
      ],
      promptFragment:
        'Construis tes rampes en OKLCH color space : échelonne L régulièrement, égalise L entre teintes sémantiques et interpole les dégradés in oklch.',
      imagePrompt:
        'Harmonise la palette dans l’OKLCH color space perceptuel afin que badges et accents de même importance partagent une luminosité visuelle uniforme.',
      triggerHighlight: 'OKLCH color space',
      pitfall:
        'Les chromas élevées en OKLCH écrêtent silencieusement hors sRGB sur les vieux écrans : vérifie le gamut et prévois un fallback.',
    },

    // ─── Game Feel (3) ─────────────────────────────────────────────────────
    'modular-assets': {
      label: 'Assets modulaires',
      summary:
        'Des pièces de décor calibrées sur une même grille pour s’emboîter comme des LEGO sans aucun jour.',
      explanation:
        'Les briques LEGO s’assemblent toutes parce qu’elles partagent le même pas. Les kits modulaires marchent pareil : murs, sols, portes et angles respectent une métrique unique (par exemple 4 m) avec pivots sur les coins de grille. Une quarantaine de pièces suffisent à monter des quartiers entiers, pendant que quelques variantes et moulures cassent la répétition.',
      naiveVsCraft: {
        naive: 'Des maillages uniques par pièce avec des fentes visibles entre les murs.',
        craft:
          'Des kits calés au millimètre sur la grille, coutures masquées et pièces de rupture.',
      },
      insteadOf: [
        'blocs gris répétitifs',
        'impossible d’itérer vite sur le level',
        'les pièces ne s’alignent pas',
        'tout a l’air copié-collé',
      ],
      promptFragment:
        'Construis le niveau avec des global modular assets sur une grille d’aimantation commune avec angles, moulures et pièces de rupture sans couture.',
      imagePrompt:
        'Assemble l’environnement à partir de global modular assets — pièces architecturales calées sur une grille unique avec variations subtiles et zéro joint visible.',
      triggerHighlight: 'global modular assets',
      pitfall: 'Trop peu de pièces de rupture rendent la grille évidente dès le premier couloir.',
    },
    'negative-fill': {
      label: 'Remplissage négatif',
      summary:
        'Une surface noire près du sujet absorbe la lumière réfléchie : le côté ombre s’assombrit sans qu’on touche à une lampe.',
      explanation:
        'Dans une pièce claire, les murs se comportent comme de petites lampes : ils renvoient de la lumière dans chaque ombre, et le visage devient plat. Au cinéma, on place un drapeau noir ou un tissu noir juste hors champ, du côté de l’ombre. Le mur caché derrière n’éclaire plus le visage, l’ombre se creuse et la pommette apparaît. Le côté éclairé change à peine, car sa lumière vient de la lampe. Pars d’environ deux diaphs sous le côté éclairé, puis approche ou éloigne le noir.',
      naiveVsCraft: {
        naive: 'Les murs comblent l’ombre et les deux joues ont presque la même valeur.',
        craft:
          'La joue dans l’ombre passe deux diaphs sous l’autre ; la joue éclairée et le mur ne bougent pas.',
      },
      insteadOf: [
        'le visage n’a pas de relief',
        'la lumière est plate alors que j’ai ajouté des lampes',
        'les ombres sont grises et laiteuses',
      ],
      promptFragment:
        'Ajoute du negative fill côté ombre : un grand panneau noir mat juste hors champ, qui bloque la lumière ambiante et les rebonds ; la lumière principale ne change pas et aucune lampe n’est ajoutée.',
      imagePrompt:
        'Utilise le negative fill : une surface noire juste hors champ absorbe la lumière réfléchie, si bien que le côté ombre devient profond et modelé tandis que le côté éclairé reste identique.',
      triggerHighlight: 'negative fill',
      pitfall:
        'Baisser la lumière ambiante assombrit toute l’image. Le negative fill n’agit que d’un côté, et il lui faut des rebonds à retirer : dans une pièce noire, il ne fait rien.',
    },
    'family-of-angles': {
      label: 'Famille d’angles',
      summary:
        'Toutes les positions d’où une lampe se reflète sur une surface brillante droit dans l’objectif.',
      explanation:
        'Le métal poli n’a pas de luminosité propre. Il montre ce qui se trouve là où le regard de la caméra arrive après avoir rebondi. Trace ce trajet de la caméra jusqu’aux deux bouts de la surface, réfléchis-le, et tu obtiens un coin dans l’espace : la famille d’angles. Une lampe dans ce coin fait briller le métal. En dehors, quelle que soit sa puissance, elle ne se reflète pas dans un métal plan et poli, qui montre alors le reste de la pièce. Raisonne donc à partir de la caméra : remplis le coin avec une grande source douce pour un métal lumineux, laisse-le vide pour supprimer un reflet, ou fais tomber le bord de la source à l’intérieur pour un dégradé doux.',
      naiveVsCraft: {
        naive:
          'Une lampe puissante se tient hors du coin : la lame reste noire alors que le citron voisin est bien éclairé.',
        craft: 'La même lampe entre dans le coin et la lame s’éclaire d’un bout à l’autre.',
      },
      insteadOf: [
        'le métal est terne et gris',
        'il y a un vilain reflet et déplacer la lumière n’y change rien',
        'l’écran est couvert de reflets',
      ],
      promptFragment:
        'Éclaire la surface brillante selon sa family of angles : calcule ce que la caméra y voit en reflet, place une grande boîte à lumière dont le bord tombe dans cette zone pour obtenir un dégradé doux, et garde toutes les autres lumières dehors.',
      imagePrompt:
        'Éclaire la surface brillante selon sa family of angles : une seule grande boîte à lumière s’y reflète en dégradé clair et régulier, avec une chute nette et aucun point brillant parasite.',
      triggerHighlight: 'family of angles',
      pitfall:
        'La zone bouge avec la caméra. Un reflet réglé pour une vue disparaît dans la suivante, et une surface courbe voit presque toute la pièce : il lui faut des sources très grandes.',
    },
    'shift-lens': {
      label: 'Objectif à décentrement',
      summary:
        'L’objectif monte pendant que l’appareil reste droit : les grands bâtiments tiennent debout au lieu de basculer en arrière.',
      explanation:
        'Pointe l’appareil vers le haut d’un grand immeuble et ses murs se penchent l’un vers l’autre, car le capteur ne leur est plus parallèle. Un objectif à décentrement laisse l’appareil droit et fait coulisser l’optique vers le haut : le toit entre dans l’image et chaque verticale reste verticale. Les photographes d’architecture travaillent ainsi, d’où le calme de leurs images. En 3D, c’est une matrice de projection décentrée : inclinaison à zéro, caméra à environ 1,6 m, frustum décalé vers le haut.',
      naiveVsCraft: {
        naive:
          'La caméra bascule vers le haut pour faire entrer le toit, et la maison semble tomber en arrière.',
        craft: 'La caméra reste droite, l’objectif monte, et les murs sont parallèles au cadre.',
      },
      insteadOf: [
        'on dirait que le bâtiment tombe',
        'le rendu d’architecture fait amateur',
        'la pièce est déformée alors que le modèle est juste',
      ],
      promptFragment:
        'Cadre comme avec un shift lens : caméra droite à environ 1,6 m, inclinaison nulle, bâtiment amené dans le cadre par un décalage vertical de la projection (frustum décentré), pour que toutes les verticales restent parallèles au cadre ; pas de flou de miniature.',
      imagePrompt:
        'Photographie-le comme avec un shift lens : vue à hauteur d’œil, appareil parfaitement droit, toutes les verticales d’aplomb et parallèles aux bords de l’image, tout est net, pas d’effet miniature.',
      triggerHighlight: 'shift lens',
      pitfall:
        'Beaucoup connaissent le tilt-shift comme le flou qui change les rues en jouets : ça, c’est la bascule, pas le décentrement. Un décentrement très fort étire le haut du bâtiment, et une contre-plongée dramatique peut avoir besoin de ses murs convergents.',
    },
    'primary-secondary-tertiary-forms': {
      label: 'Formes primaires, secondaires, tertiaires',
      summary:
        'D’abord la grande masse, puis les formes moyennes posées dessus, et seulement ensuite le détail fin.',
      explanation:
        'Les sculpteurs travaillent en trois passes. Les formes primaires sont les grandes masses qui font la silhouette. Les formes secondaires, de taille moyenne, expliquent la construction : plaques, plis, arcades, articulations. Les formes tertiaires sont la surface fine : écailles, pores, rayures. Les modèles faits par du code ou une IA sautent souvent de la première à la troisième passe : une masse lisse couverte de bruit. C’est ce milieu absent qui leur donne l’air bon marché, et rajouter du détail fin ne le remplace pas.',
      naiveVsCraft: {
        naive: 'Un corps lisse couvert partout d’écailles et de rayures.',
        craft:
          'Les plaques, l’arcade, les plis du cou et les doigts relient la grande forme à la texture fine.',
      },
      insteadOf: [
        'plein de détails et ça fait quand même bas de gamme',
        'on dirait une masse lisse avec du bruit dessus',
        'on dirait une primitive avec une texture plaquée',
      ],
      promptFragment:
        'Modélise en primary, secondary and tertiary forms : fixe d’abord la silhouette, ajoute ensuite les formes moyennes de structure, puis le détail fin à certains endroits seulement ; ne saute pas d’une primitive au bruit de surface.',
      imagePrompt:
        'Montre des primary, secondary and tertiary forms bien distinctes : une silhouette simple et forte, des formes moyennes qui expliquent la construction, et du détail fin à quelques endroits choisis.',
      triggerHighlight: 'primary, secondary and tertiary forms',
      pitfall:
        'Du détail fin partout cache de nouveau les formes moyennes. Garde des zones calmes et juge les deux premières passes en argile grise, avant toute texture.',
    },
    notan: {
      label: 'Notan',
      summary:
        'Réduis toute l’image à des formes plates, sombres et claires, et ne continue que si cet arrangement fonctionne déjà.',
      explanation:
        'Notan est un mot japonais pour l’équilibre du sombre et du clair. Les peintres s’en servent comme plan : avant la couleur et le détail, chaque zone est attribuée au sombre ou au clair, et les zones voisines d’un même ton sont réunies en quelques grandes formes. Si ce croquis à deux tons est déjà intéressant, le tableau se lira de l’autre bout de la pièce comme en vignette. S’il s’émiette, aucune couleur ne le sauvera. Vérifie une image terminée de la même façon : coupe-la à une seule luminosité et compte les formes.',
      naiveVsCraft: {
        naive: 'La lumière de midi casse la vue en dizaines de petits îlots sombres et clairs.',
        craft:
          'Face au soleil bas, arbres et rive forment une seule masse sombre, l’eau et le ciel une seule claire.',
      },
      insteadOf: [
        'en vignette, c’est de la bouillie',
        'c’est chargé mais rien ne ressort',
        'les couleurs sont belles mais l’image est faible',
      ],
      promptFragment:
        'Pars d’un notan à deux valeurs : quelques grandes formes sombres et claires, reliées entre elles, avec un ton dominant ; ajoute ensuite couleur et détail sans casser ces groupes, et montre-moi la version seuillée.',
      imagePrompt:
        'Compose à partir d’un notan à deux valeurs : quelques grandes formes sombres reliées contre quelques grandes formes claires, un ton nettement dominant, lisible en taille vignette.',
      triggerHighlight: 'notan',
      pitfall:
        'C’est un plan fait avant l’image, pas un filtre posé après. Moitié sombre, moitié clair donne souvent un résultat agité : laisse gagner un côté.',
    },
    'lost-and-found-edges': {
      label: 'Contours perdus et retrouvés',
      summary:
        'Une partie du contour se fond dans l’arrière-plan et réapparaît ailleurs : l’œil complète la forme.',
      explanation:
        'Un contour aussi net tout autour a l’air découpé aux ciseaux. Les peintres le laissent filer là où le sujet et le fond ont la même valeur, et le ramènent, net, là où il faut regarder. L’œil comble seul la partie manquante, et la figure est dans l’espace au lieu d’être posée dessus. Pour y arriver, éclaire de côté et accorde le fond à la valeur du côté ombre.',
      naiveVsCraft: {
        naive:
          'La lumière venue de la caméra trace un contour régulier autour de toute la tête, comme un autocollant.',
        craft:
          'Le profil éclairé est net ; l’arrière de la tête et l’épaule du fond s’enfoncent dans le noir.',
      },
      insteadOf: [
        'on dirait un découpage collé',
        'tout est net partout pareil',
        'on dirait un autocollant et pas un élément de la scène',
      ],
      promptFragment:
        'Utilise des lost and found edges : laisse le côté ombre se fondre dans un arrière-plan de même valeur et garde le bord le plus net et le plus contrasté au point d’intérêt ; pas de liseré uniforme tout autour.',
      imagePrompt:
        'Peins-le avec des lost and found edges : le côté ombre se dissout dans un fond aussi sombre que lui, tandis que le bord au point d’intérêt reste net et lumineux.',
      triggerHighlight: 'lost and found edges',
      pitfall:
        'Réserve-le aux images et aux grandes scènes. Un joueur ou un utilisateur qui doit trouver un objet tout de suite a besoin du contour entier : c’est le rôle du rim light.',
    },
    tangents: {
      label: 'Tangences',
      summary:
        'Des contours qui se touchent à peine ou s’alignent : la profondeur s’écrase et des choses séparées semblent collées.',
      explanation:
        'Quand le bord d’un objet ne fait qu’effleurer celui d’un autre, l’œil ne sait plus lequel est devant et les colle ensemble : une lampe devient un chapeau, un horizon porte un ballon. Les illustrateurs appellent ça une tangente et la traquent dans chaque croquis. Le remède, c’est de choisir : un chevauchement franc ou un écart franc. Un pas de côté avec la caméra suffit en général, car le proche et le lointain ne se déplacent pas d’autant.',
      naiveVsCraft: {
        naive: 'L’abat-jour repose exactement sur ses cheveux, comme si elle le portait.',
        craft: 'Un pas de côté met du mur entre les deux, et la pièce retrouve sa profondeur.',
      },
      insteadOf: [
        'on dirait que la lampe lui pousse sur la tête',
        'quelque chose me gêne dans le cadrage et je ne sais pas quoi',
        'je ne vois pas ce qui est devant',
      ],
      promptFragment:
        'Cherche les visual tangents dans cette composition : partout où deux contours, ou un contour et le cadre, se touchent à peine ou s’alignent, déplace l’objet ou la caméra jusqu’à un chevauchement franc ou un écart franc ; liste ceux que tu as corrigés.',
      imagePrompt:
        'Évite les visual tangents : aucun contour qui se touche à peine ou s’aligne ; chaque objet chevauche clairement celui de derrière ou s’en écarte clairement, ainsi que du bord de l’image.',
      triggerHighlight: 'visual tangents',
      pitfall:
        'Écris « visual tangents », sinon un agent de code partira sur de la trigonométrie. Et vérifie après chaque mouvement de caméra : en corriger une peut en créer une autre.',
    },
    counterchange: {
      label: 'Contraste alterné',
      summary:
        'Un même objet passe de clair sur sombre à sombre sur clair le long de sa hauteur : il reste lisible partout.',
      explanation:
        'Un objet haut traverse souvent deux fonds, une forêt sombre en bas et un ciel clair en haut. S’il a la même valeur sur toute sa hauteur, il disparaît forcément contre l’un des deux. Le counterchange inverse : clair là où le fond est sombre, sombre là où il est clair, avec un passage court et doux entre les deux. Les peintres cherchent une raison dans la scène, par exemple l’ombre d’un nuage. Il fait le travail d’un contour sans en dessiner un.',
      naiveVsCraft: {
        naive: 'La tour blanche ressort sur la forêt et disparaît dans le ciel pâle.',
        craft:
          'L’ombre d’un nuage assombrit le haut : la tour se détache de la forêt comme du ciel.',
      },
      insteadOf: [
        'le sujet disparaît à mi-hauteur',
        'j’ai dû ajouter un contour pour qu’on le voie',
        'c’est plat, tout est sur le même plan',
      ],
      promptFragment:
        'Utilise le counterchange sur la principale forme verticale : claire sur le fond sombre à la base, sombre sur le ciel lumineux en haut, avec une seule transition courte et douce ; n’ajoute pas de contour.',
      imagePrompt:
        'Utilise le counterchange : le sujet principal est clair là où le fond est sombre et sombre là où le fond est clair, avec une seule transition courte et douce sur sa longueur et aucun contour.',
      triggerHighlight: 'counterchange',
      pitfall:
        'Décris l’inversion à côté du mot : hors de la peinture il est peu connu, et en héraldique il désigne un motif aux couleurs échangées. Une bascule au milieu d’un visage ou d’un logo abîme ce que tu veux montrer.',
    },
    hitstop: {
      label: 'Gel d’impact',
      summary:
        'Le jeu se fige quelques frames au moment où un coup touche, pour donner un vrai poids au choc.',
      explanation:
        'Pense à une batte qui frappe une balle : il y a une fraction de seconde où tout semble se bloquer sur l’impact. Les attaques rapides traversent une cible entre deux frames et l’œil ne lit même pas le contact. Le hitstop fige attaquant et cible pendant 3 à 10 frames avant de libérer la projection, donnant une sensation immédiate de masse.',
      naiveVsCraft: {
        naive: 'La cible s’envole avant même que l’œil lise le contact.',
        craft: 'La pose tient sous la charge quelques frames puis libère l’énergie.',
      },
      insteadOf: [
        'les combats n’ont aucun impact',
        'les coups font mous',
        'on dirait qu’on tape dans le vide',
      ],
      promptFragment:
        'Ajoute un hitstop de 4 frames (gel d’impact de 65 ms sur attaquant et cible) tout en gardant étincelles et trauma caméra actifs.',
      imagePrompt:
        'Fige la keyframe d’impact avec une pose hitstop nette, flash de contact, onde cinétique et gerbe d’étincelles.',
      triggerHighlight: 'hitstop',
      pitfall: 'Des chevauchements répétés de hitbox peuvent relancer le gel en boucle infinie.',
    },
    'coyote-time': {
      label: 'Temps de grâce au bord',
      summary:
        'Te laisse encore sauter une fraction de seconde après avoir dépassé le bord d’une plateforme.',
      explanation:
        'Comme Bip-Bip et le Coyote qui court dans le vide un instant avant de tomber, le joueur dispose d’une courte grâce après avoir quitté le sol. On appuie tout le temps sur saut une frame trop tard ; sans coyote time, le jeu donne l’impression d’avaler l’input. Lance un chrono d’environ 0,1 s à la perte de contact et autorise un saut pendant cette fenêtre.',
      naiveVsCraft: {
        naive: 'Un tick trop tard et tu tombes direct.',
        craft: 'La dernière foulée compte encore pour sauter.',
      },
      insteadOf: [
        'les sauts sont injustes',
        'le saut ne part pas au bord',
        'contrôles punitifs près des rebords',
      ],
      promptFragment:
        'Ajoute 100 ms de coyote time après avoir quitté un rebord, couplés à un buffer d’entrée de saut de 100 ms avant l’atterrissage.',
      imagePrompt:
        'Capture un saut en coyote time juste au-delà du rebord avec un petit nuage de poussière net derrière le talon.',
      triggerHighlight: 'coyote time',
      pitfall: 'Déclencher le chrono sur un saut volontaire offre un double saut accidentel.',
    },
    'compression-and-release': {
      label: 'Compression et ouverture',
      summary:
        'Fais passer les gens par un endroit bas et sombre juste avant un grand espace, et ce grand espace paraît immense.',
      explanation:
        'Frank Lloyd Wright gardait ses entrées basses et sombres pour que le salon, derrière, semble s’ouvrir d’un coup. On juge la taille d’un lieu par rapport à celui qu’on vient de quitter. Si une salle n’impressionne pas, laisse-la donc tranquille et réduis ce qui la précède : baisse le plafond, resserre les murs, tamise la lumière, puis ouvre les trois sur un seul seuil. Pour vérifier, trace la quantité d’espace visible à chaque pas. La courbe doit plonger, puis bondir.',
      naiveVsCraft: {
        naive:
          'La salle tombe à plat, alors on la fait plus haute et plus large, et elle tombe toujours à plat.',
        craft:
          'La salle garde sa taille. C’est un passage bas, étroit et sombre, juste avant, qui fait le travail.',
      },
      insteadOf: [
        'la grande salle ne paraît pas grande',
        'j’ai agrandi la pièce et elle n’impressionne toujours pas',
        'on ressent la même chose partout en marchant',
        'il n’y a pas de moment waouh',
      ],
      promptFragment:
        'Utilise compression and release avant l’espace principal : un passage bas, étroit et sombre qui le cache, puis la hauteur, la largeur et la lumière s’ouvrent sur un seul seuil, sans agrandir l’espace principal.',
      imagePrompt:
        'Montre compression and release : au premier plan, un passage bas, sombre et étroit encadre une seule ouverture lumineuse sur un espace haut, large et ensoleillé, avec une minuscule silhouette pour l’échelle.',
      triggerHighlight: 'compression and release',
      pitfall:
        'Toutes les grandes pièces ne peuvent pas être une révélation ; laisse des passages calmes entre elles. Dans un jeu de combat, c’est parfois le côté ouvert qui fait peur, et un couloir trop long ou trop serré agace, rien de plus.',
    },
    weenie: {
      label: 'Repère qui attire',
      summary: 'Un repère visible de loin qui attire les gens et leur dit où ils se trouvent.',
      explanation:
        'C’est le mot de Walt Disney pour le château au bout de Main Street, d’après la saucisse avec laquelle un dresseur guide un chien sur un plateau de tournage. Les gens marchent vers la chose intéressante qu’ils voient. Donne-leur un seul repère qui tranche avec tout le reste, vérifie qu’on le voit depuis l’entrée et depuis chaque carrefour, et ils trouvent leur chemin sans flèches. Laisse-le disparaître un instant puis revenir plus près, et montre le suivant à l’arrivée.',
      naiveVsCraft: {
        naive:
          'Toutes les rues se ressemblent, alors on ajoute des flèches, une mini-carte et une traînée lumineuse.',
        craft:
          'Une tour dépasse nettement des toits. À chaque carrefour, les gens lèvent les yeux et savent où tourner.',
      },
      insteadOf: [
        'je me perds tout le temps',
        'je ne savais pas où aller ensuite',
        'la carte est grande mais rien ne m’attire',
        'on a dû mettre des flèches partout',
      ],
      promptFragment:
        'Guide les gens avec un level-design weenie plutôt qu’avec des marqueurs : un seul repère contrasté, visible depuis l’entrée et chaque carrefour, brièvement caché puis révélé plus près en chemin, avec le suivant en vue à l’arrivée.',
      imagePrompt:
        'Compose le lieu autour d’un level-design weenie : un grand repère contrasté qui s’élève bien au-dessus de tout au bout du chemin principal, dans un décor bas et sobre.',
      triggerHighlight: 'level-design weenie',
      pitfall:
        'Deux repères aussi forts l’un que l’autre s’annulent. Et un repère ne fait qu’amener les gens : le lieu doit valoir la marche. Écris « level-design weenie », car le mot seul a d’autres sens.',
    },
    softlock: {
      label: 'Impasse silencieuse',
      summary: 'Tout tourne et répond encore, mais le but est devenu impossible à atteindre.',
      explanation:
        'Tu sautes d’un rebord, et c’est là que tu comprends que la clé était en haut. Le jeu n’a pas planté. La musique continue, tu peux courir et sauter autant que tu veux, et tu ne pourras plus jamais gagner. Pour trouver ces cas, liste tous les états où l’on peut arriver, puis repars du but en marche arrière et marque ceux qui permettent encore de finir. Ce qui reste est un softlock. La même vérification marche pour un paiement en ligne, une inscription ou un écran de réglages, même si, là, le mot est un emprunt aux jeux.',
      naiveVsCraft: {
        naive:
          'Les testeurs suivent la route prévue, ça marche, et le joueur qui tourne de l’autre côté reste coincé.',
        craft:
          'Les états atteignables moins ceux qui peuvent encore finir : il ne reste rien. Chaque impasse a un retour.',
      },
      insteadOf: [
        'je suis resté bloqué et j’ai dû recommencer',
        'le formulaire ne me laisse pas continuer et ne dit pas pourquoi',
        'ça n’a pas planté mais il n’y avait plus rien à faire',
        'la seule issue était de recharger la page',
      ],
      promptFragment:
        'Audite ce parcours pour trouver chaque softlock : liste tous les états atteignables d’où le but ne peut plus être atteint, nomme l’action qui y mène et donne une issue à chacun.',
      triggerHighlight: 'softlock',
      pitfall:
        'Une impasse que le joueur a choisie et comprend est une défaite, et une défaite annoncée ne pose pas de problème. Dans certains jeux, « soft lock » désigne aussi une visée assistée souple : définis le mot quand tu l’emploies.',
    },
    'shuffle-bag': {
      label: 'Sac sans remise',
      summary:
        'Des tirages au sort qu’on ne remet pas avant que le sac soit vide, pour que la chance paraisse juste.',
      explanation:
        'Lance un dé pour chaque pièce qui tombe et, tôt ou tard, celle qu’il te faut se fait attendre quarante tours. C’est un hasard honnête, et on croit à de la triche. Un shuffle bag marche comme un sac de jetons : mets-en un de chaque, pioche jusqu’à le vider, remplis, secoue. L’ordre reste une surprise, mais la malchance a maintenant un plafond. Avec sept pièces, il n’y en aura jamais plus de douze autres entre deux identiques. Les jeux de blocs actuels distribuent leurs pièces ainsi.',
      naiveVsCraft: {
        naive:
          'Chaque tirage ignore le précédent, alors le même son passe trois fois et l’objet rare ne vient jamais.',
        craft:
          'Pioche sans remettre, remplis quand c’est vide, et la plus longue attente devient un chiffre.',
      },
      insteadOf: [
        'le hasard est truqué',
        'le même son est passé trois fois de suite',
        'je n’ai pas vu la pièce qu’il me faut depuis une éternité',
        'la lecture aléatoire me ressort toujours le même artiste',
      ],
      promptFragment:
        'Utilise un shuffle bag au lieu de tirages indépendants : pioche sans remise, remplis quand il est vide et indique la plus longue attente possible pour chaque élément. Si deux fois le même de suite se remarquerait, comme avec des sons, empêche aussi une répétition au moment du remplissage.',
      triggerHighlight: 'shuffle bag',
      pitfall:
        'Un petit sac se compte : vers la fin, le joueur sait ce qui reste. Prends un sac plus grand si c’est gênant, et de vrais tirages indépendants pour les dés, les loteries et tout ce qui touche à l’argent.',
    },

    // ─── Motion (3) ────────────────────────────────────────────────────────
    mece: {
      label: 'Ni trou ni doublon',
      summary:
        'Découper un tout pour que chaque élément tombe dans un seul groupe : rien compté deux fois, rien oublié.',
      explanation:
        'MECE veut dire « mutuellement exclusif, collectivement exhaustif ». Pense à des tarifs par âge. Si « Enfant » va jusqu’à 17 ans et « Adulte » commence à 11, certains visiteurs ont deux prix ; si « Adulte » s’arrête à 59 et « Senior » commence à 67, d’autres n’en ont aucun. Pour y arriver, liste tous les éléments réels, choisis une seule question pour découper et donne à chacun sa place unique. Ce qui casse tout, c’est de mélanger les questions : « Étudiants, Parents, Retraités » en pose trois à la fois, donc une retraitée avec enfants est dans deux groupes et un salarié sans enfant dans aucun, et déplacer les limites n’y change rien. Le test est un tableau éléments × groupes avec exactement une coche par ligne.',
      naiveVsCraft: {
        naive:
          'Des réglages rangés dans Compte, Confidentialité, Mobile et Avancé : les notifications vont dans trois d’entre eux, et le reste finit dans « Autres ».',
        craft:
          'Une question par niveau, par exemple « que veux-tu changer ? », et une liste où chaque réglage a une seule place.',
      },
      insteadOf: [
        'je ne sais jamais dans quel menu c’est',
        'les catégories ont l’air prises au hasard',
        'la moitié a fini dans « Autres »',
        'le même réglage pourrait être à trois endroits',
      ],
      promptFragment:
        'Rends ce regroupement MECE : une seule question de découpage par niveau, la liste de chaque élément avec sa place unique, chaque chevauchement et chaque trou trouvé avec sa solution, et aucun reste caché dans « Autres ».',
      triggerHighlight: 'MECE',
      pitfall:
        'Une seule place ne veut pas dire un seul chemin : un lien depuis un second endroit est très bien. Et les étiquettes, filtres et ambiances ont le droit de se chevaucher, ne les force pas dans des cases.',
    },
    'information-scent': {
      label: 'Piste d’information',
      summary:
        'Les indices d’un lien qui permettent de juger, avant de cliquer, si ce qu’on cherche est derrière.',
      explanation:
        'On cherche l’information comme un animal cherche sa nourriture : on suit l’odeur la plus forte et on part quand elle s’éteint. Un lien « Solutions » ne sent rien, alors on devine, on revient, on devine encore. « Retours et remboursements » se trahit tout seul. Pour renforcer la piste, écris les besoins principaux avec les mots des gens, lis uniquement les libellés visibles et réécris ceux qui ne pointent pas vers leur page. Puis répète la promesse en haut de la page. Le test est celui du premier clic : quelqu’un qui a le but et ne voit que les libellés choisit le bon.',
      naiveVsCraft: {
        naive:
          'Un menu bien rangé, Découvrir, Solutions, Ressources, À propos, qui ne dit rien des remboursements.',
        craft:
          'Des libellés faits des mots de la page d’arrivée : « Retours et remboursements », « Tailles et entretien ».',
      },
      insteadOf: [
        'j’ai dû tout cliquer pour trouver',
        'le menu est joli mais personne ne trouve rien',
        'les gens repartent aussitôt',
      ],
      promptFragment:
        'Renforce l’information scent : pour chaque but principal, rends le bon lien reconnaissable à son seul libellé, remplace les mots génériques comme « Solutions » ou « Ressources » par ceux de la page d’arrivée, et donne-moi un tableau but → premier clic.',
      triggerHighlight: 'information scent',
      pitfall:
        'La piste est une promesse. Un libellé qui sent bon et mène à la mauvaise page coûte plus de confiance qu’un libellé vague, et en y entassant tous les mots-clés, tous finissent par sentir pareil.',
    },
    'small-multiples': {
      label: 'Petits graphiques comparés',
      summary:
        'Le même petit graphique répété pour chaque groupe à la même échelle : l’œil compare des formes au lieu de démêler des lignes.',
      explanation:
        'Au-delà de cinq ou six lignes, un graphique devient un plat de spaghettis : on manque de couleurs et on retourne sans cesse à la légende. Ici, chaque ligne a son petit cadre, dessiné pareil et à la même échelle. Une chute ou un pic devient une forme qu’on voit d’un coup d’œil. Quatre choses comptent : des axes communs, un ordre qui a un sens, le nom sur le cadre plutôt que dans une légende, et les autres lignes en gris pâle derrière. Le test : la même valeur est à la même hauteur dans chaque cadre.',
      naiveVsCraft: {
        naive: 'Seize lignes de couleur dans un graphique et une légende de seize lignes à côté.',
        craft:
          'Seize petits graphiques à la même échelle, de la plus forte hausse à la plus forte baisse, chacun avec son nom.',
      },
      insteadOf: [
        'c’est un graphique spaghetti',
        'je retourne sans cesse à la légende',
        'je n’arrive pas à suivre ma ligne',
        'trop de couleurs dans le graphique',
      ],
      promptFragment:
        'Redessine ceci en small multiples : un cadre par série avec des axes communs identiques, triés par évolution et non par ordre alphabétique, nommés directement sans légende, toutes les autres séries en pâle au fond de chaque cadre.',
      imagePrompt:
        'Une page de données éditoriale en small multiples : une grille calme de petits graphiques identiques à la même échelle, une ligne forte dans chacun et les autres pâles derrière.',
      triggerHighlight: 'small multiples',
      pitfall:
        'Si chaque cadre a sa propre échelle, une ligne plate et un effondrement se ressemblent, et c’est pire que les spaghettis. Pour lire l’écart exact entre deux lignes, mets seulement ces deux-là ensemble.',
    },
    'poka-yoke': {
      label: 'Détrompeur',
      summary:
        'Donner à la chose une forme qui rend l’erreur impossible, au lieu de demander aux gens de faire attention.',
      explanation:
        'Poka-yoke veut dire « éviter les étourderies » en japonais et vient des usines Toyota. Le coin coupé d’une carte SIM en est un : sans lui, la carte entrerait de quatre façons, dont trois mauvaises, et tu l’apprendrais seulement quand le téléphone ne trouve pas de réseau. Avec lui, le mauvais sens n’entre pas, tout simplement. Dans une interface, cela veut dire parcourir le chemin, noter chaque faux pas et le supprimer par la commande elle-même : une période dont la fin ne peut pas précéder le début, une quantité qui s’arrête au stock. Le reste s’attrape sur le moment. Le test : essaie de commettre chaque erreur de la liste.',
      naiveVsCraft: {
        naive:
          'Deux champs de date libres, un avertissement rouge après l’envoi et une note demandant de vérifier.',
        craft:
          'Un seul sélecteur de période où la fin ne peut pas passer avant le début : il ne reste aucune erreur à expliquer.',
      },
      insteadOf: [
        'les utilisateurs se trompent tout le temps',
        'on a mis un avertissement et ils le font quand même',
        'la date de fin est avant la date de début',
        'c’est trop facile à casser',
      ],
      promptFragment:
        'Applique le Poka-yoke à ce parcours : liste les erreurs probables, rends chacune impossible par la commande elle-même, et garde les messages d’erreur pour ce qu’on ne peut pas empêcher.',
      triggerHighlight: 'Poka-yoke',
      pitfall:
        'Une contrainte un peu fausse exclut de vraies personnes : un nom d’une lettre, une adresse sans rue. Ne bloque que ce qui ne peut jamais être valide, et laisse une annulation pour le reste.',
    },
    'natural-mapping': {
      label: 'Correspondance naturelle',
      summary:
        'Disposer les commandes comme les choses qu’elles commandent, pour que personne n’ait besoin d’étiquette.',
      explanation:
        'Tout le monde a déjà allumé la mauvaise plaque. Les plaques forment un carré et les boutons une ligne, alors il faut lire ou se souvenir. Place quatre variateurs aux mêmes endroits que les quatre lampes et la question disparaît. Même chose pour le sens : vers le haut, c’est plus, et le panneau de gauche répond à la commande de gauche. Compare la disposition des commandes à celle de ce qu’elles changent, puis déplace-les pour qu’elles se ressemblent, ou pose-les dessus. Le test est dur et rapide : cache les étiquettes et regarde si un nouveau venu réussit du premier coup.',
      naiveVsCraft: {
        naive:
          'Quatre interrupteurs identiques bien alignés, chacun avec une étiquette pour dire quelle lampe.',
        craft:
          'Quatre interrupteurs placés comme les lampes de la pièce ; étiquettes cachées, on touche quand même le bon.',
      },
      insteadOf: [
        'j’allume toujours le mauvais',
        'je dois lire les étiquettes à chaque fois',
        'quel bouton va avec quel panneau',
        'le curseur va dans le mauvais sens',
      ],
      promptFragment:
        'Utilise le natural mapping : dispose les commandes dans le même ordre et le même sens que ce qu’elles modifient, ou pose-les directement dessus, pour que le panneau marche étiquettes cachées.',
      imagePrompt:
        'Un panneau de commande en natural mapping : les boutons sont placés comme les lampes qu’ils commandent, et sans étiquette on sait quel bouton va avec quelle lampe.',
      triggerHighlight: 'natural mapping',
      pitfall:
        'Beaucoup de réglages n’ont ni lieu ni direction ; une disposition spatiale pour « Langue » ou « Devise » ne fait qu’embrouiller. Et tout le monde ne lit pas de gauche à droite : inverse la disposition pour les écritures de droite à gauche.',
    },
    'dark-cockpit': {
      label: 'Cockpit éteint',
      summary:
        'Quand tout est normal, le panneau reste éteint ; la moindre lumière veut donc dire qu’on a besoin de toi.',
      explanation:
        'Au-dessus des pilotes, il y a des dizaines de touches, et en vol normal presque toutes sont éteintes. Rien ne dit « OK », donc la seule lumière qui s’allume ne peut pas passer inaperçue. La plupart des tableaux de bord font l’inverse : quarante coches vertes et une orange. Définis la plage normale de chaque mesure, enlève couleurs, pastilles et coches de tout ce qui est dedans, n’allume que les écarts, par urgence, et donne à chacun une action. À l’écran il faut ajouter une chose : une surveillance morte est éteinte aussi, alors montre discrètement l’heure du dernier contrôle. Le test : injecte des données toutes normales et compte les éléments colorés. Il doit y en avoir zéro.',
      naiveVsCraft: {
        naive: 'Chaque service a sa coche verte, et une alerte orange se perd parmi quarante.',
        craft:
          'Les services normaux sont en simple texte gris ; celui qui sort de la plage est la seule couleur de la page, avec un bouton pour le réparer.',
      },
      insteadOf: [
        'le tableau de bord est un sapin de Noël',
        'tout est vert mais je dois quand même tout vérifier',
        'j’ai raté le seul rouge',
        'trop de pastilles',
      ],
      promptFragment:
        'Conçois ce tableau de bord comme un dark cockpit : les mesures normales restent neutres et muettes, seuls les écarts s’allument, par urgence et chacun avec une action, et une heure discrète du dernier contrôle prouve que la surveillance vit. Il s’agit d’alertes, pas de mode sombre.',
      imagePrompt:
        'Un panneau de commande conçu en dark cockpit : des rangées de touches identiques éteintes et une seule lumière orange sur celle qui demande de l’attention.',
      triggerHighlight: 'dark cockpit',
      pitfall:
        'Le silence ne marche que si on lui fait confiance. Sans heure de dernier contrôle, impossible de distinguer « tout va bien » de « la surveillance est morte », et des seuils trop serrés ramènent le sapin de Noël.',
    },
    'make-illegal-states-unrepresentable': {
      label: 'États impossibles exclus',
      summary:
        'Décrire les situations possibles avec tant de précision qu’une situation contradictoire ne peut même pas s’écrire.',
      explanation:
        'Un écran qui affiche un chargement par-dessus une erreur, ce n’est pas un bug isolé, c’est une conception qui le permet. Elle garde quatre interrupteurs séparés : chargement, erreur, vide, données. Quatre interrupteurs donnent seize combinaisons, quatre seulement ont un sens, et tôt ou tard l’écran tombe dans l’une des douze autres. Remplace-les par un seul sélecteur qui pointe vers un état nommé à la fois, chacun avec ses seules données, et dessine une vue par état. Il n’y a plus rien à réparer, car l’écran cassé ne peut plus être décrit. Le test : autant d’états possibles que de vues dessinées.',
      naiveVsCraft: {
        naive:
          'isLoading, hasError, isEmpty et data changent un par un, et une remise à zéro oubliée laisse le chargement sur l’erreur.',
        craft:
          'Un seul statut : « chargement », « échec », « vide » ou « prêt » ; le message n’existe que dans « échec », la liste que dans « prêt ».',
      },
      insteadOf: [
        'il affiche un chargement et une erreur en même temps',
        'il dit « aucun résultat » pendant que ça charge',
        'l’écran se met dans des états bizarres',
        'on corrige toujours le même bug',
      ],
      promptFragment:
        'Make illegal states unrepresentable : remplace les drapeaux séparés de chargement, d’erreur, de vide et de données par une seule union discriminée, donne à chaque état ses seules données et affiche exactement une vue dessinée par état.',
      triggerHighlight: 'Make illegal states unrepresentable',
      pitfall:
        'Ne supprime pas une vraie situation par erreur. « Montrer les anciennes données pendant l’actualisation » est un état réel : donne-lui un nom au lieu de remettre le drapeau. Et les données venues de l’extérieur se vérifient toujours à l’entrée.',
    },
    'state-architecture': {
      label: 'Architecture des états',
      summary:
        'Décide quels moments vit un produit avant de le dessiner, et donne à chacun son propre écran.',
      explanation:
        'Un robot tond un terrain de foot la nuit. Pendant des heures il n’a besoin de personne, puis un hérisson bloque le passage et il lui faut une réponse. La plupart des applis montrent les deux moments sur le même tableau de bord et changent un petit mot, alors la tondeuse reste là jusqu’au matin. Avant toute mise en page, liste les moments : le calme quand rien n’a besoin de toi, le travail en cours, une décision à prendre, et un regard de plus près sur ce qui s’est passé. Pour chacun, note ce qui compte le plus et ce qu’on peut montrer d’autre. Le calme peut être presque vide. Une décision, c’est une image, une question et les réponses. Seul le regard de près peut être dense. Le test : floute les quatre écrans et mets-les côte à côte. Tu dois encore savoir lequel est lequel.',
      naiveVsCraft: {
        naive:
          'Un seul tableau de bord pour tous les moments. Quand la tondeuse s’arrête devant un hérisson, « Au travail » devient « En attente » dans un coin.',
        craft:
          'Quand la tondeuse s’arrête, tout l’écran devient le hérisson, une question et deux réponses. Quand tout va bien, c’est une image calme du terrain.',
      },
      insteadOf: [
        'ça s’est arrêté et je n’ai rien vu',
        'c’est pareil que ça travaille ou que ça m’attende',
        'je l’ouvre et je dois deviner ce qui se passe',
        'tout est sur un seul écran en permanence',
      ],
      promptFragment:
        'Conçois la state architecture avant la mise en page : le calme quand rien n’a besoin de moi, le travail en cours, une décision à prendre et un regard de plus près sont quatre écrans différents par leur densité et leurs accents, et chacun a une chose qui compte le plus.',
      imagePrompt:
        'Quatre écrans d’une même appli côte à côte montrent sa state architecture : un écran calme presque vide, un travail en cours, une question plein écran avec deux grandes réponses et un historique dense.',
      triggerHighlight: 'state architecture',
      pitfall:
        'Quatre écrans doivent rester un seul produit. Garde le nom, la typo et la place de l’action principale, et change ce qui remplit l’écran. Ne donne pas un écran à chaque petit statut : il n’en faut un nouveau que si la personne a autre chose à faire.',
    },
    'spring-damper': {
      label: 'Physique ressort-amortisseur',
      summary:
        'Animer les éléments comme s’ils étaient sur un vrai ressort plutôt que sur un minuteur fixe.',
      explanation:
        'Donne une pichenette à un butoir de porte à ressort : il oscille puis se calme sans qu’aucun chrono ne lui ait imposé 300 ms. L’animation ressort marche pareil : tu règles la nervosité (raideur), le rebond (amortissement) et la masse, et la physique s’arrête d’elle-même. Sans durée figée, elle reprend naturellement la vitesse de ton doigt au relâchement.',
      naiveVsCraft: {
        naive:
          'Un tiroir en `transition: 300ms ease-in-out` : la vitesse de ton swipe est jetée et tout repart de zéro.',
        craft:
          'Un ressort vif (ζ ≈ 0.9, réponse 0.35 s) qui reprend exactement la vitesse de ton doigt.',
      },
      insteadOf: [
        'l’UI fait robotique',
        'l’animation manque de naturel',
        'mouvement trop mécanique',
      ],
      promptFragment:
        'Pilote les transitions en spring-damper physics (réponse 0.3–0.5s, ζ 0.75–1.0) alimentée par la vélocité réelle au lieu de durées fixes.',
      imagePrompt:
        'Anime les surfaces UI en spring-damper physics avec accélération organique, décélération propre et zéro arrêt mécanique.',
      triggerHighlight: 'spring-damper physics',
      pitfall:
        'Des ressorts trop rebondissants sur des menus quotidiens font vite jouet : réserve le rebond visible aux objets qu’on attrape et lance.',
    },
    'interruptible-transitions': {
      label: 'Transitions interruptibles',
      summary:
        'Des animations que tu peux rattraper, inverser ou rediriger en plein vol sans saut ni blocage.',
      explanation:
        'Tu commences à fermer un tiroir, tu changes d’avis à mi-course et tu recliques : un vrai tiroir dans ta main repart simplement dans l’autre sens depuis sa position actuelle. Une animation à durée fixe te bloque ou repart de zéro. Le mouvement interruptible lit la position et la vitesse en direct et redirige le ressort sans à-coup.',
      naiveVsCraft: {
        naive:
          'Le menu ignore les clics pendant ses 300 ms d’ouverture, et un double-clic rapide le fait sauter.',
        craft:
          'Chaque clic redirige le ressort depuis sa position et sa vitesse actuelles : les allers-retours rapides restent soyeux.',
      },
      insteadOf: [
        'l’animation bugue si je clique vite',
        'l’UI ne répond plus pendant les transitions',
        'l’animation saute',
      ],
      promptFragment:
        'Fais tourner les transitions UI en interruptible motion par ressort préservant la vélocité au lieu de minuteurs fixes non interruptibles.',
      imagePrompt:
        'Montre des panneaux UI tactiles en interruptible motion fluide avec posture ressort réactive et continuité directionnelle nette.',
      triggerHighlight: 'interruptible motion',
      pitfall:
        'Les transitions CSS classiques inversent la position mais perdent ta vitesse, et les `@keyframes` repartent de zéro : utilise un ressort ou WAAPI avec suivi de vitesse.',
    },
    hysteresis: {
      label: 'Hystérésis anti-scintillement',
      summary:
        'Utiliser un seuil pour activer et un autre un peu différent pour désactiver afin que l’état ne tremble jamais.',
      explanation:
        'Ton thermostat réglé sur 20 °C ne coupe pas le chauffage toutes les secondes : il s’allume à 19,5 °C et s’éteint à 20,5 °C. Cet écart, c’est l’hystérésis. En UI, si un header rétrécit et s’agrandit au même pixel de scroll (80 px), rester autour de cette ligne le fait vibrer. Séparer les seuils d’entrée et de sortie (plus un léger délai au survol) verrouille la stabilité.',
      naiveVsCraft: {
        naive: 'Le header rétrécit à scrollY > 80 et s’élargit à < 80 : il spasme autour de 80 px.',
        craft:
          'Rétrécit passé 120 px, revient sous 40 px ; les sous-menus ont 300 ms de grâce et un triangle sûr pour le curseur.',
      },
      insteadOf: [
        'le hover clignote',
        'le header n’arrête pas de sauter',
        'le sous-menu se ferme quand je vais dessus',
      ],
      promptFragment:
        'Stabilise les états à seuil par hysteresis : sépare les seuils entrée/sortie au-delà du bruit d’entrée plus 120 ms de hover-intent et 300 ms de grâce.',
      imagePrompt:
        'Montre des transitions UI imperturbables gouvernées par hysteresis, parfaitement calmes sur la zone limite sans aucun scintillement nerveux.',
      triggerHighlight: 'hysteresis',
      pitfall:
        'Un écart trop large rend l’interface collante ou têtue : calibre-le juste assez grand pour absorber le vrai bruit.',
    },
    twinning: {
      label: 'Gestes jumeaux',
      summary:
        'Les deux bras, ou plusieurs éléments, font le même geste au même instant, et le résultat paraît mécanique.',
      explanation:
        'Lève les deux bras de joie et filme-toi. L’un arrive le premier, l’un monte un peu plus haut, la tête penche d’un côté. Copie un bras en miroir dans le code et la joie devient une machine qui s’ouvre. Les animateurs appellent ce défaut twinning, et il se cache dans la pose autant que dans le timing. Choisis le côté qui mène, lance l’autre quelques images plus tard et laisse-le finir dans une forme un peu différente. À 24 images par seconde, trois suffisent largement.',
      naiveVsCraft: {
        naive:
          'Le bras gauche est le droit avec le signe inversé : même départ, même arrêt, mêmes angles.',
        craft:
          'Un bras mène. L’autre part et s’arrête quelques images plus tard, et finit dans une autre pose.',
      },
      insteadOf: [
        'le personnage bouge comme un robot',
        'le personnage est raide',
        'tout bouge en même temps',
        'on dirait un mannequin de vitrine',
      ],
      promptFragment:
        'Supprime le twinning : deux membres ou deux éléments ne partagent jamais la même pose, la même image de départ et la même image d’arrêt, sauf symétrie voulue ; choisis un meneur et décale le reste de quelques images.',
      imagePrompt:
        'Pose le personnage sans twinning : les deux bras à des hauteurs et des angles différents, le poids sur une jambe, épaules et hanches inclinées en sens opposés, la tête légèrement tournée d’un côté.',
      triggerHighlight: 'twinning',
      pitfall:
        'La symétrie est juste quand on cherche la force ou la cérémonie : deux poings sur la table, un salut militaire, un chœur. Avec trop de retard, on dirait que le second bras a été oublié.',
    },
    'moving-hold': {
      label: 'Pause vivante',
      summary:
        'Quand un personnage s’arrête, il continue de bouger très légèrement, car une silhouette figée paraît morte aussitôt.',
      explanation:
        'Personne ne confond la photo d’un chat et un chat assis sans bouger. Le vrai respire, cligne des yeux, et ses oreilles n’ont jamais tout à fait fini. Quand un personnage codé atteint sa pose, la courbe devient plate et il se change en photo. Un moving hold dépasse un peu la pose, revient, puis garde une dérive que tu aurais du mal à montrer du doigt, avec des clignements et de petits mouvements des yeux. On peut le rater de deux façons : rien ne bouge et c’est une statue, ou trop de choses bougent et c’est sous l’eau.',
      naiveVsCraft: {
        naive:
          'La courbe de pose finit à vitesse nulle et, pendant deux secondes, toutes les images sont identiques.',
        craft:
          'Un petit dépassement, un retour, puis une dérive d’environ un pixel, avec la respiration et des yeux vivants.',
      },
      insteadOf: [
        'il a l’air mort dès qu’il s’arrête',
        'le personnage se fige entre deux mouvements',
        'il flotte comme s’il était sous l’eau',
        'au repos, on dirait une vidéo en pause',
      ],
      promptFragment:
        'Donne à chaque pose tenue un moving hold : léger dépassement, retour, puis dérive à peine visible avec respiration, clignements et petits mouvements des yeux, sans images identiques ni balancement flottant.',
      imagePrompt:
        'Anime le personnage immobile avec un moving hold : il atteint la pose, se stabilise, puis respire, cligne des yeux et déplace très légèrement son regard, tandis que la pose reste lisible et la caméra fixe.',
      triggerHighlight: 'moving hold',
      pitfall:
        'C’est fait pour les personnes et les animaux. Les panneaux et les boutons doivent s’arrêter complètement. Se figer d’un coup est aussi un bon gag quand c’est voulu.',
    },

    // ─── Audio (2) ─────────────────────────────────────────────────────────
    'sidechain-ducking': {
      label: 'Ducking par sidechain',
      summary:
        'La musique baisse automatiquement quand quelqu’un parle, puis remonte doucement après.',
      explanation:
        'Comme un animateur radio dont la musique s’efface sous la voix puis revient entre deux phrases, le ducking garde les dialogues limpides sans toucher au fader. Un compresseur sur le bus musique écoute la voix : quand elle parle, il baisse la musique selon l’attaque et le relâchement choisis, sans jamais la couper brutalement.',
      naiveVsCraft: {
        naive:
          'Musique et voix à volume fixe : les répliques disparaissent sous les temps forts, ou la musique est inaudible.',
        craft:
          'La voix déclenche un duck de 3–6 dB sur musique et ambiance (~20 ms attaque, 300–600 ms relâchement) : la parole reste devant et la musique respire.',
      },
      insteadOf: [
        'on n’entend pas les dialogues sous la musique',
        'la musique écrase la voix',
        'mix brouillon entre voix et bande-son',
      ],
      promptFragment:
        'Applique un sidechain ducking continu par suiveur d’enveloppe sur les bus musique et ambiance avec court lookahead et limiteur de headroom.',
      imagePrompt:
        'Visualise un sidechain ducking studio où l’enveloppe vocale creuse proprement en temps réel la forme d’onde musicale.',
      triggerHighlight: 'sidechain ducking',
      pitfall:
        'Baisser trop fort ou remonter trop vite fait pomper la musique sur chaque syllabe : garde un creux doux et un relâchement qui enjambe les pauses entre mots.',
    },
    'audio-occlusion': {
      label: 'Occlusion sonore',
      summary: 'Un son derrière un mur devient sourd et étouffé, pas simplement moins fort.',
      explanation:
        'La fête du voisin à travers la cloison, c’est des basses qui cognent et plus aucune parole. Les murs laissent bien mieux passer les graves que les aigus. L’occlusion audio lance un rayon entre l’auditeur et la source : si un obstacle bloque le trajet, un filtre passe-bas et une légère baisse de volume s’appliquent au son direct comme à sa réverbe.',
      naiveVsCraft: {
        naive:
          'Le volume baisse de 6 dB derrière le mur, mais le son reste clair comme à travers une porte ouverte.',
        craft:
          'La coupure passe-bas glisse de 20 kHz vers ~800 Hz selon l’épaisseur du mur, avec léger gain trim lissé sur 50–150 ms.',
      },
      insteadOf: [
        'le son fait faux derrière les murs',
        'les ennemis derrière la cloison ont l’air dans la pièce',
        'c’est juste moins fort, pas étouffé',
      ],
      promptFragment:
        'Modélise une audio occlusion partielle continue avec diffraction sur les arêtes, filtre passe-bas lissé selon la distance et réverbe atténuée.',
      imagePrompt:
        'Illustre une audio occlusion architecturale où des ondes sonores brillantes frappent un mur en béton et ressortent filtrées et étouffées.',
      triggerHighlight: 'audio occlusion',
      pitfall:
        'Ne bascule pas le filtre sur un seul raycast : un poteau fin fera clignoter le son. Lance plusieurs rayons et n’étouffe jamais au point de masquer un indice de gameplay.',
    },
    worldizing: {
      label: 'Son ancré dans le décor',
      summary:
        'Faire sonner un enregistrement propre comme s’il passait vraiment dans la scène, sur cette radio, dans cette pièce.',
      explanation:
        'Pour American Graffiti, Walter Murch et George Lucas ont diffusé les chansons sur un haut-parleur dans une cour et les ont réenregistrées en marchant autour, pour que la musique appartienne à la rue. C’est ça, le worldizing. En logiciel : nomme l’appareil qui joue le son et le lieu où il se trouve, ne garde que la bande que ce petit haut-parleur saurait rendre, convolue le résultat avec la réponse impulsionnelle de la pièce, puis reviens vers l’enregistrement propre quand la musique prend le dessus dans la scène. Les puristes vont encore le réenregistrer sur place.',
      naiveVsCraft: {
        naive:
          'Le morceau de studio est posé sur la scène, ou on ajoute une réverbe de grande salle et tout devient pâteux.',
        craft:
          'D’abord le haut-parleur, puis la pièce, puis la distance. Les yeux fermés, on sait ce qui joue et si le lieu est grand.',
      },
      insteadOf: [
        'la musique a l’air collée par-dessus',
        'la radio ne sonne pas comme si elle était dans la pièce',
        'c’est trop propre, on dirait un morceau de banque sonore',
        'j’ai ajouté de la réverbe et c’est juste devenu pâteux',
      ],
      promptFragment:
        'Applique le worldizing à la musique de la scène : limite-la à la bande de l’appareil qui la joue, convolue-la avec la réponse impulsionnelle de cette pièce, règle son direct et réflexions selon la distance, puis fonds vers le mix propre quand elle devient musique de film.',
      triggerHighlight: 'worldizing',
      pitfall:
        'La réverbe seule n’est pas du worldizing. Sans l’étape du haut-parleur, tu obtiens un morceau de studio dans une grotte. Ce n’est pas non plus l’audio occlusion, qui concerne un mur sur le trajet.',
    },
  },

  specimens: {
    // ─── 12 Studio 3D Scenes ───────────────────────────────────────────────
    'studio3d-motivated-lighting': {
      title: 'Motivated Lighting',
      subtitle:
        'Chaque reflet et chaque ombre remonte vers la lampe de bureau en laiton, posant aussitôt relief et ambiance.',
      physicsNote:
        'Étude SDF en raymarching : lampe corps noir à 2700 K comme unique key light avec atténuation en carré inverse et ombres douces, face à un remplissage ambiant plat non motivé.',
      beforeLabel: 'Lumière de nulle part',
      afterLabel: 'Lumière de la lampe',
      sliderLabels: {
        a: 'Chaleur de lampe',
        b: 'Intensité lampe',
      },
    },
    'studio3d-rim-light': {
      title: 'Rim Light',
      subtitle:
        'Suis le liseré doré le long du profil — un seul contre-jour décolle proprement le sujet sombre du fond.',
      physicsNote:
        'Source arrière derrière le sujet : l’intensité du contour suit un terme rasant pondéré par Fresnel (1 − N·V)^k masqué par la direction de la lumière.',
      beforeLabel: 'Lumière de face',
      afterLabel: 'Lumière par-derrière',
      sliderLabels: {
        a: 'Intensité du rim',
        b: 'Angle arrière',
      },
    },
    'studio3d-volumetric-fog': {
      title: 'Volumetric Fog',
      subtitle:
        'Regarde l’air brumeux accrocher les rayons du soleil et fondre les colonnes lointaines par strates de profondeur.',
      physicsNote:
        'Intégrale de diffusion simple dans une colonnade : transmittance de Beer-Lambert, fonction de phase de Henyey-Greenstein et ombres analytiques des piliers.',
      beforeLabel: 'Air limpide',
      afterLabel: 'Lumière dans la brume',
      sliderLabels: {
        a: 'Densité du brouillard',
        b: 'Angle du soleil',
      },
    },
    'studio3d-gobos': {
      title: 'Gobos',
      subtitle:
        'Observe comment les ombres de feuillage cassent un mur nu et suggèrent tout un jardin hors-champ.',
      physicsNote:
        'Masque de canopée en espace lumière projeté selon l’axe du soleil ; la pénombre s’élargit avec la distance bloqueur-récepteur comme un vrai cône d’ombre.',
      beforeLabel: 'Fenêtre nue',
      afterLabel: 'Ombres feuillage',
      sliderLabels: {
        a: 'Densité canopée',
        b: 'Douceur',
      },
    },
    'studio3d-color-bleeding': {
      title: 'Color Bleeding',
      subtitle:
        'Regarde la joue ombragée du buste blanc : le rebond du mur terracotta ensoleillé la baigne d’un rouge chaleureux.',
      physicsNote:
        'Transfert diffus à un rebond : luminance du mur rouge × albédo × facteur de forme teinte la joue à l’ombre ; Avant le remplace par un ambiant gris neutre.',
      beforeLabel: 'Ombre grise',
      afterLabel: 'Rouge venu du mur',
      sliderLabels: {
        a: 'Force du rebond',
        b: 'Saturation du mur',
      },
    },
    'studio3d-contact-shadows': {
      title: 'Contact Shadows',
      subtitle:
        'Regarde pile où la base du mug touche le plateau : ce trait sombre serré ancre aussitôt son poids.',
      physicsNote:
        'Court ray-march de contact vers la source près de la base, face à une shadow map biaisée qui décolle l’objet de la table.',
      beforeLabel: 'L’ombre commence trop loin',
      afterLabel: 'Ombre dès la base',
      sliderLabels: {
        a: 'Serrage contact',
        b: 'Angle key light',
      },
    },
    'studio3d-bevel-edges': {
      title: 'Bevel & Chamfer Edges',
      subtitle:
        'Suis les arêtes des deux blocs : de fins filets brillants sur les chanfreins rendent les volumes immédiatement tangibles.',
      physicsNote:
        'SDF de boîtes arrondies à rayon de chanfrein variable : les normales courbées accrochent des reflets spéculaires impossibles sur un angle pur à 90°.',
      beforeLabel: 'Angles rasoirs',
      afterLabel: 'Arêtes biseautées',
      sliderLabels: {
        a: 'Rayon du biseau',
        b: 'Balayage lumière',
      },
    },
    'studio3d-microfacet-roughness': {
      title: 'Microfacet Roughness',
      subtitle:
        'Observe les reflets nets sur les molettes usinées face au velouté large du gainage cuir.',
      physicsNote:
        'GGX anisotrope (Trowbridge-Reitz) avec masquage de Smith corrélé en hauteur et rugosité par matériau, face à une brillance uniforme.',
      beforeLabel: 'Même brillance partout',
      afterLabel: 'À chaque matière sa brillance',
      sliderLabels: {
        a: 'Contraste rugosité',
        b: 'Rotation studio',
      },
    },
    'studio3d-specular-occlusion': {
      title: 'Specular Occlusion',
      subtitle:
        'Regarde au fond des rainures mécaniques : les vraies cavités bloquent les reflets du ciel au lieu de briller.',
      physicsNote:
        'Occlusion spéculaire par cône de visibilité : le lobe de réflexion est masqué par la profondeur des cavités pour couper les fuites de ciel.',
      beforeLabel: 'Le ciel brille dans les fentes',
      afterLabel: 'Fentes sombres',
      sliderLabels: {
        a: 'Profondeur cavité',
        b: 'Force d’occlusion',
      },
    },
    'studio3d-edge-wear': {
      title: 'Curvature-Based Edge Wear',
      subtitle:
        'Repère les micro-éclats métalliques uniquement sur les arêtes saillantes et les loquets — les faces planes restent intactes.',
      physicsNote:
        'Le laplacien discret du champ de distance signé pilote la courbure : les arêtes exposées laissent percer l’acier nu tandis que les creux gardent leur peinture.',
      beforeLabel: 'Peinture d’usine',
      afterLabel: 'Acier mis à nu',
      sliderLabels: {
        a: 'Niveau d’usure',
        b: 'Grain des éclats',
      },
    },
    'studio3d-height-stratified-wear': {
      title: 'Height-Stratified Wear',
      subtitle:
        'Compare un bruit grunge uniforme à des strates ancrées par la gravité : base sombre et humide, lustre poli à la main autour de l’interrupteur et coulures sous la corniche.',
      physicsNote:
        'Des masques de hauteur en espace monde modulent albédo et rugosité GGX entre éclaboussures au sol, poli sébum à hauteur de prise et coulures sous débords.',
      beforeLabel: 'Même saleté partout',
      afterLabel: 'Saleté selon la hauteur',
      sliderLabels: {
        a: 'Âge de patine',
        b: 'Angle lumière',
      },
    },
    'studio3d-macro-waviness': {
      title: 'Macro-Waviness & Lumière Rasante',
      subtitle:
        'Effleure le mur et le vitrage en lumière rasante — de douces ondulations larges de normales brisent la planéité stérile d’un polygone mathématique.',
      physicsNote:
        'Un gradient de champ de hauteur multi-octaves basse fréquence perturbe les normales de ~0,5–1,5°, amplifiant le contraste en incidence rasante (N·L → 0).',
      beforeLabel: 'Parfaitement plat',
      afterLabel: 'Légèrement ondulé',
      sliderLabels: {
        a: 'Amplitude d’onde',
        b: 'Angle rasant',
      },
    },

    // ─── 11 Graphics Live Labs ─────────────────────────────────────────────
    'fresnel-brdf': {
      title: 'Fresnel & Rugosité Microfacette',
      subtitle:
        'Regarde droit dans l’eau : tu vois le fond. Regarde vers l’horizon : elle devient un miroir. Sans ça, la 3D fait plastique bas de gamme.',
      physicsNote:
        'Schlick : F(θ) = F0 + (1 − F0)(1 − cos θ)^5, couplé à une distribution de normales GGX pour la rugosité.',
      beforeLabel: 'Pareil sous tous les angles',
      afterLabel: 'Miroir en angle rasant',
      sliderLabels: {
        a: 'Indice (IOR)',
        b: 'Brillance surface',
      },
    },
    'tonemapping-hdr': {
      title: 'HDR Tone Mapping',
      subtitle:
        'Empêche le soleil et les lampes de cramer en taches blanches plates — garde couleur et matière comme une vraie caméra cinéma.',
      physicsNote:
        'Exposition 2^EV sur luminance linéaire de scène, puis comparaison Clip vs Reinhard vs courbe ACES fittée.',
      beforeLabel: 'Les clairs sont brûlés',
      afterLabel: 'Les clairs gardent le détail',
      sliderLabels: {
        a: 'Exposition',
        b: 'Puissance lampe',
      },
    },
    'subsurface-scattering': {
      title: 'Subsurface Scattering (SSS)',
      subtitle:
        'Laisse la lumière traverser les bords fins de la peau, des feuilles ou de la cire avec un halo chaud au lieu de buter comme sur de la pierre grise.',
      physicsNote:
        'Wrap diffuse + transmission par épaisseur Beer-Lambert exp(−d·σ) pondérée par l’alignement en contre-jour.',
      beforeLabel: 'Comme de la craie',
      afterLabel: 'Comme de la cire',
      sliderLabels: {
        a: 'Profondeur SSS',
        b: 'Contre-jour',
      },
    },
    'depth-of-field': {
      title: 'Profondeur de Champ & Bokeh',
      subtitle:
        'Garde le sujet net au rasoir tout en fondant avant-plan et lumières lointaines en bokeh — casse aussitôt l’aspect 3D tout-net.',
      physicsNote:
        'Cercle de confusion en lentille mince CoC ∝ (f² / N) · |z − z_f| / (z · (z_f − f)).',
      beforeLabel: 'Tout est net',
      afterLabel: 'Arrière-plan flou',
      sliderLabels: {
        a: 'Distance focus',
        b: 'Ouverture',
      },
    },
    'studio3d-negative-fill': {
      title: 'Remplissage négatif',
      subtitle:
        'Fais glisser le drapeau noir vers le visage. Le côté ombre plonge, le côté éclairé reste où il était.',
      physicsNote:
        'L’éclairement du plâtre est une estimation : le facteur de forme de la fenêtre avec un horizon approché, plus la lumière de six murs clairs pondérée par la direction, moins la part cachée par le drapeau. La mesure compare un point sur chaque joue : log2(éclairée / ombre).',
      beforeLabel: 'Les murs blancs comblent l’ombre',
      afterLabel: 'Le drapeau noir absorbe les rebonds',
      sliderLabels: {
        a: 'Du drapeau à la joue',
        b: 'Joue à l’ombre sous la joue éclairée, en diaphs',
      },
    },
    'studio3d-family-of-angles': {
      title: 'Famille d’angles',
      subtitle:
        'Fais glisser la boîte à lumière sur son arc. Le citron est toujours éclairé ; la lame ne s’allume que dans le coin orange.',
      physicsNote:
        'Les rayons partent de la caméra, rebondissent sur la lame légèrement creuse (r = d − 2(d·n)n) et touchent la boîte à lumière, ou la manquent. L’image et la vue de côté utilisent la même géométrie.',
      beforeLabel: 'La lampe manque la zone',
      afterLabel: 'La lampe remplit la zone',
      sliderLabels: { a: 'Angle de la boîte à lumière', b: 'Part de la lame qui reflète la boîte' },
    },
    'studio3d-shift-lens': {
      title: 'Objectif à décentrement',
      subtitle:
        'Glisse de la bascule au décentrement. Le toit reste au même endroit de l’image pendant que la maison se redresse.',
      physicsNote:
        'L’inclinaison θ et le décalage vertical s du frustum s’échangent de sorte que tan(α − θ) = f·(y + s) garde le toit à la même hauteur. L’inclinaison des murs est mesurée sur l’angle projeté de la maison.',
      beforeLabel: 'Caméra basculée vers le haut',
      afterLabel: 'Caméra droite, objectif décentré',
      sliderLabels: { a: 'De la bascule au décentrement', b: 'Inclinaison des murs' },
    },
    'studio3d-forms': {
      title: 'Formes primaires, secondaires, tertiaires',
      subtitle:
        'Fais apparaître et disparaître les formes moyennes. Puis ramène le détail fin à zéro : la tortue tient toujours.',
      physicsNote:
        'Un seul champ de distance, construit en trois gammes de taille : masses du corps, puis plaques, plis et doigts, puis anneaux, écailles et grain. Chaque curseur règle une gamme ; silhouette, normales et ombres sont recalculées.',
      beforeLabel: 'Grande forme et détail fin',
      afterLabel: 'Formes moyennes ajoutées',
      sliderLabels: { a: 'Formes moyennes', b: 'Détail fin' },
    },
    'studio3d-notan': {
      title: 'Notan',
      subtitle:
        'Fais glisser le soleil de midi vers le couchant. À droite, la même vue en deux valeurs : les miettes deviennent quelques grandes formes.',
      physicsNote:
        'Chaque image est mesurée : luminance par pixel, seuil d’Otsu pour la couper en deux, et nombre de zones sombres et claires d’un seul tenant qui dépassent 0,04 % de l’image.',
      beforeLabel: 'Midi, soleil dans le dos',
      afterLabel: 'Soleil bas en face',
      sliderLabels: { a: 'Soleil', b: 'Formes sombres et claires séparées' },
    },
    'studio3d-lost-and-found-edges': {
      title: 'Contours perdus et retrouvés',
      subtitle:
        'Fais tourner la lampe autour de la tête. Le trait de droite est aussi épais que le bord est marqué, et il s’arrête là où le bord se perd.',
      physicsNote:
        'La silhouette est relevée sur l’image rendue. En chaque point, la valeur juste à l’intérieur est comparée à celle juste à l’extérieur : cet écart donne l’épaisseur du trait.',
      beforeLabel: 'Éclairée depuis la caméra',
      afterLabel: 'Éclairée de côté',
      sliderLabels: { a: 'Lampe autour de la tête', b: 'Contour qui disparaît' },
    },
    'studio3d-tangents': {
      title: 'Tangences',
      subtitle:
        'Fais glisser la caméra sur le côté. L’orange apparaît là où deux contours se longent sans écart ni chevauchement franc.',
      physicsNote:
        'La tête, la lampe et le cadre sont détourés séparément, parties cachées comprises. Un contact compte quand deux contours vont dans la même direction sur une certaine longueur, à quelques pixels l’un de l’autre.',
      beforeLabel: 'La lampe est posée sur sa tête',
      afterLabel: 'La lampe est derrière elle',
      sliderLabels: { a: 'Caméra sur le côté', b: 'Contours qui se touchent à peine' },
    },
    'studio3d-counterchange': {
      title: 'Contraste alterné',
      subtitle:
        'Fais monter et descendre le bord de l’ombre du nuage sur la tour. L’orange marque les hauteurs où la tour a la même valeur que ce qui est derrière.',
      physicsNote:
        'Pour chaque ligne de l’image, la valeur moyenne de la tour est tracée à côté de la valeur juste à côté d’elle. Là où les deux courbes sont à moins de 0,12, la tour est perdue.',
      beforeLabel: 'Blanche jusqu’en haut',
      afterLabel: 'Claire en bas, sombre en haut',
      sliderLabels: { a: 'Bord de l’ombre du nuage', b: 'Tour perdue dans le fond' },
    },
    'bloom-hdr': {
      title: 'Bloom HDR & Seuil',
      subtitle:
        'Fait doucement rayonner les vrais émetteurs — lampes, soleil, néons — dans l’air autour comme une vraie optique plutôt que de la peinture blanche.',
      physicsNote:
        'Le labo ne floute que la lumière au-dessus de 1,0 en HDR, dans une pyramide, et en répand 42 % au départ pour que le halo se voie bien. Un bloom physiquement plausible n’a pas de seuil et répand 3 à 6 % de toute la lumière.',
    },
    'pcss-contact-shadows': {
      title: 'PCF vs PCSS & Ombres de Contact',
      subtitle:
        'Une vraie ombre est ciselée là où l’objet touche le sol et s’adoucit progressivement en s’éloignant.',
      physicsNote:
        'Largeur de pénombre w = (d_récepteur − d_bloqueur) · w_lumière / d_bloqueur (triangles semblables).',
      beforeLabel: 'Même flou partout',
      afterLabel: 'Nette près, douce loin',
      sliderLabels: {
        a: 'Rayon soleil',
        b: 'Hauteur anneau',
      },
    },
    'ambient-occlusion': {
      title: 'Occlusion Ambiante (GTAO)',
      subtitle:
        'Ajoute une ombre douce dans les recoins et sous les objets pour ancrer caisses, pieds et meubles au lieu de les faire flotter.',
      physicsNote:
        'Intégrale de visibilité hémisphérique par horizon assombrissant uniquement la luminance ambiante/indirecte.',
      beforeLabel: 'Coins sans ombre',
      afterLabel: 'Coins ombrés',
      sliderLabels: {
        a: 'Rayon AO',
        b: 'Force AO',
      },
    },
    'bounce-gi': {
      title: 'GI Multi-Rebonds & Color Bleeding',
      subtitle:
        'La lumière ne s’arrête pas au premier mur : elle rebondit dans la pièce et teinte les surfaces blanches voisines.',
      physicsNote:
        'Radiosité : B_i = E_i + ρ_i Σ_j F_ij B_j, itérée rebond par rebond avec facteurs de forme F_ij.',
      beforeLabel: 'Lumière directe seule',
      afterLabel: 'Avec la lumière rebondie',
      sliderLabels: {
        a: 'Rebonds',
        b: 'Angle du soleil',
      },
    },
    'kelvin-lighting': {
      title: 'Kelvin & Éclairage Motivé',
      subtitle:
        'Mélanger des lampes intérieures chaudes et un ciel bleu froid donne aussitôt profondeur, ambiance et heure du jour.',
      physicsNote:
        'Spectre du corps noir de Planck intégré sur les fonctions CIE 1931 → sRGB linéaire.',
      beforeLabel: 'Une seule lumière blanche',
      afterLabel: 'Lampe chaude, fenêtre froide',
      sliderLabels: {
        a: 'Lampe clé',
        b: 'Ciel fenêtre',
      },
    },
    'pom-parallax': {
      title: 'POM vs Normal Map Plate',
      subtitle:
        'Une texture de briques plate a l’air peinte de profil ; la parallaxe décale les pixels avec ta caméra pour un vrai relief 3D.',
      physicsNote:
        'Ray-march du champ de hauteur en espace tangent le long du vecteur vue V jusqu’à h(uv) ≥ profondeur du rayon.',
      beforeLabel: 'Pierres peintes à plat',
      afterLabel: 'Pierres en relief',
      sliderLabels: {
        a: 'Profondeur relief',
        b: 'Angle lumière',
      },
    },
    'gerstner-waves': {
      title: 'Vagues de Gerstner',
      subtitle:
        'Les vraies vagues se pincent en crêtes vives séparées par de larges creux plats, loin des sinusoïdes cartoon.',
      physicsNote:
        'Déplacement trochoïdal (x, y, z) sommé sur 3 vecteurs d’onde avec dispersion en eau profonde ω² = g·k.',
      beforeLabel: 'Une seule ondulation',
      afterLabel: 'Vagues qui se croisent',
      sliderLabels: {
        a: 'Cambrure',
        b: 'Hauteur soleil',
      },
    },

    // ─── 10 Design Live Labs ───────────────────────────────────────────────
    'concentric-radius': {
      title: 'Concentric Border Radius',
      subtitle:
        'Même rayon sur des coins imbriqués = marge qui gonfle dans la courbe ; soustrais le padding et les deux arcs partagent un seul centre.',
      physicsNote:
        'r_interne = max(0, r_externe − padding). L’écart diagonal Δ n’égale le padding que lorsque les deux arcs sont concentriques.',
    },
    'tonal-layering': {
      title: 'Tonal Layering',
      subtitle:
        'Bordures épaisses, ombres lourdes et boîtes imbriquées face à trois couches tonales calmes séparées par des filets de 1 px.',
      physicsNote:
        'Paliers mesurés en ΔL* CIE sur sRGB issu d’OKLCH ; le contraste de bord vient du compositing alpha du filet sur chaque couche.',
    },
    'dark-elevation': {
      title: 'Dark Mode Elevation',
      subtitle:
        'Gouffre noir pur et texte blanc criard face à une encre profonde, des plans qui s’éclaircissent en montant et un filet spéculaire supérieur.',
      physicsNote:
        'Séparation de couches ΔL* et filet ΔL* calculés depuis la luminance relative Y ; le risque de halation grimpe avec le contraste texte/fond.',
    },
    'tabular-numerals': {
      title: 'Tabular Numerals',
      subtitle:
        'Les chiffres proportionnels font danser la virgule à chaque tick ; les chiffres tabulaires verrouillent toute la colonne.',
      physicsNote:
        'Chasses mesurées en direct via canvas measureText — largeurs variables contre chasse tnum fixe ; Δx mesure le glissement de la virgule.',
    },
    'fitts-target': {
      title: 'Loi de Fitts',
      subtitle:
        'Petites icônes serrées face à de larges zones cliquables avec l’action destructrice tenue à distance de l’action fréquente.',
      physicsNote:
        'Indice de difficulté ID = log₂(D / W + 1) bits, calculé en direct depuis la distance D du pointeur et la largeur effective W.',
    },
    'optical-alignment': {
      title: 'Alignement Optique vs Géométrique',
      subtitle:
        'Une icône Lecture ▶ centrée aux coordonnées tire à gauche — décale-la vers son côté lourd jusqu’à ce qu’elle paraisse centrée à l’œil.',
      physicsNote:
        'Décalage vers le centroïde de surface : celui d’un triangle est au tiers de sa base, pas au centre de sa bounding box.',
    },
    'squint-hierarchy': {
      title: 'Hiérarchie Visuelle & Test du Flou',
      subtitle:
        'Plisse les yeux jusqu’à flouter l’écran : ce qui saute encore aux yeux est ce que les gens verront vraiment en premier.',
      physicsNote:
        'Le flou gaussien σ remplace les yeux plissés : les détails partent, la taille et le contraste restent.',
    },
    'type-measure-rhythm': {
      title: 'Mesure & Rythme Vertical',
      subtitle:
        'Tiens tes lignes autour de 10–12 mots sur un rythme vertical régulier pour que l’œil enchaîne sans jamais perdre le fil.',
      physicsNote:
        'Métriques texte temps réel : caractères par ligne d’après l’avance mesurée des glyphes ; interlignage calé sur grille de base.',
    },
    'apca-contrast': {
      title: 'Contraste APCA vs WCAG',
      subtitle:
        'Les vieilles règles valident du gris sur noir à peine lisible ; APCA note la lisibilité telle que l’œil humain la perçoit.',
      physicsNote:
        'Exposants APCA-W3 Lc sensibles à la polarité (0.56/0.57 fond clair vs 0.65/0.62 fond sombre) sur luminance sRGB Y.',
    },
    'oklch-color': {
      title: 'Uniformité OKLCH vs HSL',
      subtitle:
        'En HSL, un jaune et un bleu à « même » luminosité n’ont rien à voir ; en OKLCH, le même chiffre paraît vraiment aussi lumineux.',
      physicsNote:
        'Uniformité perceptuelle OKLCH → OKLab → LMS → sRGB linéaire vérifiée contre la luminance mesurée Y.',
    },

    // ─── 3 Game Feel Live Labs ─────────────────────────────────────────────
    'modular-assets': {
      title: 'Assets Modulaires & Kits sur Grille',
      subtitle:
        'Comme des LEGO pour le level art : murs, sols et angles sur une même grille s’emboîtent en bâtiments entiers sans aucun jour.',
      physicsNote:
        'Métrique commune en puissance de deux (4 m) + pivots en coin éliminent les fentes et le Z-fighting.',
      beforeLabel: 'Les pièces ne s’alignent pas',
      afterLabel: 'Tout sur une grille',
      sliderLabels: {
        a: 'Direction soleil',
        b: 'Variation pierre',
      },
    },
    'hitstop-trauma': {
      title: 'Hitstop & Trauma Caméra',
      subtitle:
        'Figer le jeu quelques frames à l’impact et secouer la caméra transforme un coup mou en vraie claque.',
      physicsNote:
        'Secousse = maxOffset · trauma² · noise(t) ; le trauma décroît linéairement ; le hitstop passe Δt à 0.',
    },
    'coyote-buffer': {
      title: 'Coyote Time & Input Buffering',
      subtitle:
        'Te laisse sauter une fraction de seconde après le bord et mémorise un saut pressé juste avant de toucher le sol.',
      physicsNote:
        'Pas fixe à 60 Hz : saut valide si t − t_quittéSol ≤ coyote ou t_atterrissage − t_appui ≤ buffer.',
    },
    'compression-release': {
      title: 'Le passage avant la salle',
      subtitle:
        'Traverse un passage bas et la salle s’ouvre d’un coup. Entre par un passage haut et la même salle devient banale.',
      physicsNote:
        'Lancer de rayons sur CPU avec lumière du jour indirecte. L’exposition suit avec retard, comme l’œil : après le passage sombre, la salle éblouit un instant.',
    },
    'weenie-sightline': {
      title: 'La tour au-dessus des toits',
      subtitle:
        'Tire la tour vers le haut. Chaque rue qui la voit se colore, et les gens qui erraient se mettent à marcher dans le même sens.',
      physicsNote:
        'Une ligne de vue entre les yeux et le sommet de la tour est testée contre chaque toit ; les passants se tournent vers la tour seulement s’ils la voient ou viennent de la voir.',
    },
    'softlock-map': {
      title: 'Où est la clé, et qui reste coincé',
      subtitle:
        'Fais glisser la clé. En orange, tous les endroits où le jeu tourne encore et d’où tu ne peux plus sortir.',
      physicsNote:
        'Un état = (case, a la clé). La recherche avant depuis le départ moins la recherche arrière depuis la sortie donne les softlocks, recalculés à chaque déplacement.',
    },
    'shuffle-bag': {
      title: 'Deux barques, un lac',
      subtitle:
        'Les deux barques pêchent au hasard, avec la même part de poissons. Une seule peut couler sous une série de vieilles bottes.',
      physicsNote:
        'Tirages indépendants contre sacs de Fisher–Yates. Avec n types et k de chaque, la plus longue attente possible est de 2k(n − 1) autres pièces.',
    },

    // ─── 3 Motion Live Labs ────────────────────────────────────────────────
    'mece-floor': {
      title: 'Un sol sans trou',
      subtitle:
        'Fais glisser le sol « Adulte » : là où deux sols se chevauchent on paie deux fois, là où il n’y en a pas on tombe.',
      physicsNote:
        'Chaque personne est testée contre chaque groupe à chaque mouvement ; la hauteur du sol sous elle est le nombre de ses groupes, la gravité fait le reste.',
    },
    'information-scent': {
      title: 'Suivre la piste',
      subtitle:
        'Quelqu’un veut récupérer son argent. Regarde le détour avec des libellés vagues, puis avec des clairs.',
      physicsNote:
        'Chaque libellé est comparé au but par similarité cosinus sur une petite table de mots faite à la main ; le pointeur ouvre d’abord le plus fort, puis le suivant, jusqu’à trouver le remboursement.',
    },
    'small-multiples': {
      title: 'Démêler les spaghettis',
      subtitle:
        'Écarte un graphique emmêlé jusqu’à ce que chaque ligne ait son cadre à la même échelle.',
      physicsNote:
        'Les deux vues dessinent les mêmes ventes inventées : chaque ligne garde ses valeurs et l’échelle commune pendant que son cadre se déplace, et les cadres sont triés selon l’évolution entre les premiers et les derniers mois.',
    },
    'poka-yoke-sim': {
      title: 'Le coin coupé',
      subtitle: 'Insère la carte à l’envers, puis coupe un coin et tente la même erreur.',
      physicsNote:
        'Le contour de la carte est testé par inclusion exacte dans celui du tiroir, pour les quatre façons de la tenir.',
    },
    'natural-mapping': {
      title: 'Quel interrupteur ?',
      subtitle:
        'Allume la lampe entourée sans étiquette : d’abord depuis une rangée, puis avec des interrupteurs placés comme les lampes.',
      physicsNote:
        'Chaque lampe éclaire en inverse du carré de la distance avec les ombres douces des meubles ; dans la seconde disposition, la place de chaque interrupteur vient de celle de sa lampe.',
    },
    'dark-cockpit': {
      title: 'Une lumière, un problème',
      subtitle:
        'Déplace la ligne sur un même tableau : d’un côté tout est allumé, de l’autre seulement la panne.',
      physicsNote:
        'Trente-deux signaux bruités sont comparés à leurs limites plusieurs fois par seconde ; la panne ne s’allume que selon le résultat de ce test.',
    },
    'illegal-states': {
      title: 'Quatre interrupteurs ou un sélecteur',
      subtitle:
        'Avec quatre interrupteurs, une page peut charger, échouer et afficher ses commandes à la fois ; avec un curseur à quatre positions, non.',
      physicsNote:
        'Les deux pages utilisent le même code, qui dessine une couche par état actif. Les interrupteurs atteignent seize combinaisons, le curseur seulement les quatre qui ont un sens.',
    },
    'state-architecture': {
      title: 'Une nuit, deux applis',
      subtitle:
        'Un robot tond un terrain jusqu’à ce qu’un hérisson bloque le passage : une appli change un mot, l’autre change tout l’écran.',
      physicsNote:
        'Les deux applis lisent la même nuit simulée : trajet, part tondue, batterie et heure. Une bande est claire ou foncée selon le sens où roulait la tondeuse, comme sur un vrai terrain.',
    },
    'spring-damper': {
      title: 'Physique Ressort-Amortisseur',
      subtitle:
        'Au lieu de « bouge en 300 ms », l’élément réagit comme un vrai ressort — sec ou rebondissant — et se pose de lui-même.',
      physicsNote: 'm·x″ + c·x′ + k·x = 0, intégré en Euler semi-implicite ; ζ = c / (2√(km)).',
    },
    'interruptible-motion': {
      title: 'Mouvement Interruptible vs Easing Fixe',
      subtitle:
        'Change d’avis en plein vol et un ressort vire en douceur ; une animation à durée fixe saccade et repart de zéro.',
      physicsNote:
        'Le ressort conserve (x, v) vers la nouvelle cible ; une animation par images clés repart de sa première image.',
    },
    'hysteresis-schmitt': {
      title: 'Hystérésis Anti-Scintillement',
      subtitle:
        'Donne à « allumer » et « éteindre » deux seuils légèrement décalés pour qu’un curseur tremblant ne fasse plus clignoter l’état.',
      physicsNote:
        'Trigger de Schmitt : ON si x > T_haut, OFF si x < T_bas ; bruit gaussien déterministe.',
    },
    'twinning-timing': {
      title: 'Deux bras, un seul geste',
      subtitle:
        'Décale le second bras de quelques images et le même geste ne ressemble plus à une machine.',
      physicsNote:
        'Cinématique directe à 24 images par seconde ; chaque articulation suit sa pose clé par un ressort amorti.',
    },
    'moving-hold': {
      title: 'Une statue et un chat',
      subtitle:
        'Les deux chats se tournent vers toi et s’arrêtent. L’un des deux s’arrête complètement.',
      physicsNote: 'Pose = stabilisation amortie + dérive lente + respiration.',
    },

    // ─── 2 Audio Live Labs ─────────────────────────────────────────────────
    'sidechain-headroom': {
      title: 'Sidechain Ducking & Headroom',
      subtitle:
        'Quand quelqu’un parle, la musique se baisse toute seule pour laisser chaque mot net — puis remonte au silence.',
      physicsNote:
        'Suiveur d’enveloppe (attaque/relâchement) sur la clé pilotant la réduction de gain = (L − T)(1 − 1/ratio) en dB.',
    },
    'audio-occlusion': {
      title: 'Occlusion & Filtrage Passe-Bas',
      subtitle:
        'Un son derrière un mur devient sourd et grave, pas juste moins fort — comme la musique du voisin à travers la cloison.',
      physicsNote:
        'Filtre passe-bas Web Audio BiquadFilter ; la fréquence de coupure baisse à mesure que le mur couvre le rayon de l’enceinte à l’oreille.',
    },
    'worldizing-room': {
      title: 'La radio dans la pièce',
      subtitle:
        'Éloigne-toi de la radio. L’enregistrement de studio devient un petit haut-parleur dans une vraie pièce.',
      physicsNote:
        'Passe-bande du haut-parleur et saturation douce, puis convolution avec une réponse impulsionnelle pour deux oreilles : réflexions par sources images de la pièce dessinée, puis traîne de bruit à la décroissance d’Eyring.',
    },
  },

  paths: {
    'fix-plastic-3d': {
      title: 'Corriger « ça fait plastique »',
      subtitle:
        'Reflets rasants réalistes, rugosité variée, cavités sombres, contact ancré et arêtes qui accrochent la lumière.',
      symptom: 'Tout a l’air en vinyle brillant moulé ou en plastique 3D bas de gamme',
      beforeLabel: 'Vinyle uniforme qui flotte au-dessus du sol',
      afterLabel: 'Poids matière crédible, grain, contact ancré et reflets sur les arêtes',
      steps: {
        fresnel: {
          why: 'Commence par la façon dont la lumière rebondit : de face tu vois la couleur de l’objet ; en angle rasant, les bords deviennent miroirs.',
          lookFor:
            'Incline la caméra de la verticale vers l’horizon : regarde le fond s’effacer pendant que le ciel prend le dessus.',
        },
        'microfacet-roughness': {
          why: 'Même avec un bon Fresnel, une brillance unique donne au métal, au cuir et au bois le même air de jouet verni.',
          lookFor:
            'Compare le reflet large et velouté du gainage cuir face à l’éclat serré sur la molette usinée.',
        },
        'specular-occlusion': {
          why: 'Rien ne crie plus « fausse 3D » que des reflets de ciel brillant au fond de rainures où le ciel n’entre jamais.',
          lookFor:
            'Regarde dans les fentes étroites : une surface réaliste coupe les reflets dans les cavités bloquées.',
        },
        'contact-shadows': {
          why: 'Sans fin trait sombre pile où l’objet touche le support, ton cerveau le lit comme collé ou flottant.',
          lookFor:
            'Regarde juste sous la base du mug où la céramique touche la table : ce mince trait noir donne aussitôt du poids.',
        },
        'bevel-edges': {
          why: 'Les vrais objets usinés n’ont jamais d’arêtes rasoirs à 90° ; de minuscules chanfreins accrochent un filet de lumière qui vend la forme.',
          lookFor:
            'Suis les arêtes des blocs sombres : de fins filets lumineux transforment des cubes plats en pièces usinées.',
        },
        'edge-wear': {
          why: 'Une peinture d’usine impeccable partout fait stérile. De légers éclats sur les seuls angles manipulés ajoutent du vécu sans salir l’objet.',
          lookFor:
            'Observe l’acier argenté qui perce uniquement sur les arêtes saillantes et le loquet, tandis que les faces planes restent propres.',
        },
        'height-stratified-wear': {
          why: 'Optionnel pour les murs et décors : un nuage de grunge uniforme trahit un filtre procédural ; stratifier humidité, lustre de contact et coulures par hauteur ancre aussitôt la pièce.',
          lookFor:
            'Balaye de la plinthe jusqu’à la corniche : base humide, zone satinée autour de l’interrupteur et coulures verticales sous le débord.',
        },
        'macro-waviness': {
          why: 'Optionnel pour la grande architecture et le verre : des plans mathématiquement plats trahissent la 3D en angle rasant ; de douces ondulations basse fréquence donnent vie aux enduits et panneaux.',
          lookFor:
            'Abaisse l’angle rasant et regarde le mur ainsi que le reflet vitré onduler doucement au lieu de rester droits au laser.',
        },
      },
      imagePrompt:
        'Matériaux physiquement crédibles et naturels : reflets qui montent en angle rasant, rugosité variée satinée et mate sur les surfaces manipulées, cavités sombres sans fuite de ciel, ombre de contact nette ancrant l’objet au support, fins chanfreins accrochant la lumière et usure localisée uniquement sur les angles exposés. Conserve exactement le sujet et le cadrage.',
      verification:
        'Compare le même angle avant et après : les reflets varient selon les pièces, les fentes restent sombres, la base repose franchement au sol et les arêtes accrochent de fins filets clairs.',
    },

    'cinematic-lighting-stack': {
      title: 'Rendre un éclairage plat réaliste',
      subtitle:
        'Donne une origine visible à chaque source, croise chaud et froid, fais rebondir la lumière, découpe la silhouette et adoucis les hautes lumières façon cinéma.',
      symptom: 'La lumière fait plate, fausse ou lavée uniformément sans origine claire',
      beforeLabel: 'Lavis uniforme sans direction aux ombres grises',
      afterLabel:
        'Source claire, contraste chaud/froid, rebond coloré et hautes lumières filmiques',
      steps: {
        'motivated-lighting': {
          why: 'Relie la lumière principale à quelque chose de visible dans la pièce — lampe, fenêtre, feu — pour que chaque ombre prenne aussitôt sens.',
          lookFor:
            'Compare la pièce uniforme sans vie à la flaque de lumière chaude qui rayonne depuis la lampe en laiton.',
        },
        'kelvin-color-temperature': {
          why: 'Une lumière blanc pur fait clinique. Croiser une lampe chaude (2700 K) et un ciel bleu froid (6500 K+) crée aussitôt relief et atmosphère.',
          lookFor:
            'Glisse la température de lampe vers le chaud pendant que la fenêtre reste froide : la sphère gagne deux faces distinctes.',
        },
        'multi-bounce-gi': {
          why: 'En lumière directe seule, les ombres tombent au noir bouché. La vraie lumière rebondit sur les murs et plafonds pour relever doucement chaque coin.',
          lookFor:
            'Passe de 0 Direct à 2–3 Rebonds : les coins noirs s’ouvrent et toute la pièce respire.',
        },
        'color-bleeding': {
          why: 'La lumière rebondie transporte la couleur de ce qu’elle a touché. Un mur rouge ensoleillé réchauffe subtilement l’ombre des objets blancs voisins.',
          lookFor:
            'Observe la joue ombragée du buste blanc : le gris stérile laisse place à un rebond terracotta crédible.',
        },
        'rim-light': {
          why: 'Un sujet sombre se noie dans un fond sombre tant qu’un léger contre-jour ne trace pas sa silhouette pour la décoller.',
          lookFor:
            'Suis le liseré chaud le long du profil : séparation immédiate sans détruire l’ambiance sombre.',
        },
        'tone-mapping': {
          why: 'Fenêtres au soleil et lampes crament en aplats blancs tant qu’une courbe filmique ne roule pas doucement les hautes lumières.',
          lookFor:
            'Compare Clipped et ACES en montant l’exposition : les nuages dehors gardent leur matière au lieu de virer au blanc pur.',
        },
      },
      imagePrompt:
        'Éclairage cinématographique motivé ancré sur une lampe pratique chaude visible (2700K) contrastant avec une lumière du jour bleue froide venue d’une fenêtre, remplissage indirect multi-rebonds doux dans les ombres, léger rebond coloré des murs voisins sur les surfaces blanches, rim light net décollant la silhouette du fond sombre et roll-off filmique préservant le détail dans les fenêtres et lampes.',
      verification:
        'Tu peux pointer la source lumineuse du doigt, voir le contraste chaud/froid, repérer le rebond teinté dans les ombres et lire encore du détail dans la zone la plus lumineuse.',
    },

    'atmosphere-optics-camera': {
      title: 'Ajouter atmosphère, optique & caméra',
      subtitle:
        'De la lumière visible dans l’air, des ombres découpées, des pénombres de contact, des creux ancrés, un halo physique et une vraie mise au point.',
      symptom: 'Le rendu 3D fait stérile, net partout et sans air façon image de synthèse clinique',
      beforeLabel: 'Vide parfait, taches de lumière plates, ombres stickers et tout net',
      afterLabel: 'Rayons visibles, gobos nuancés, ombres ancrées, halo doux et profondeur optique',
      steps: {
        'volumetric-fog': {
          why: 'Un air parfaitement vide aplatit la profondeur. Un léger volume diffusant révèle la direction des faisceaux et repousse les plans lointains.',
          lookFor:
            'Monte la densité de brume dans la colonnade : des rayons apparaissent entre les piliers et le fond s’estompe.',
        },
        gobos: {
          why: 'Une source nue peint un rectangle plat. La casser avec un motif — feuillage, stores, meneaux — raconte ce qui existe hors-champ.',
          lookFor:
            'Compare la tache de fenêtre nue aux ombres de feuilles mouvantes qui habillent mur, sol et banc.',
        },
        pcss: {
          why: 'Des ombres uniformément floues font autocollant. Une vraie ombre reste nette au contact et s’élargit en s’éloignant de l’objet.',
          lookFor:
            'Élève le bloqueur : la pénombre PCSS s’élargit tandis que le bord de contact reste ciselé, contrairement au flou PCF fixe.',
        },
        gtao: {
          why: 'Un léger ombrage ambiant dans les angles et sous les objets posés empêche les accessoires de flotter dans une pièce claire.',
          lookFor:
            'Glisse le séparateur sur la sphère posée : la ligne de contact s’assombrit sans salir la face éclairée.',
        },
        bloom: {
          why: 'Un objectif diffuse un peu de toute la lumière, mais le halo ne se voit qu’autour des sources très intenses ; les objets mats à côté restent nets.',
          lookFor:
            'Compare OFF et Bloom sur le néon : l’autocollant papier blanc mat juste à côté reste parfaitement net.',
        },
        'bokeh-depth-of-field': {
          why: 'Rien ne sépare plus vite un plan cinéma d’une 3D brute que de verrouiller le point sur le sujet pendant que les lumières lointaines fondent en bokeh.',
          lookFor:
            'Pose le point sur le phare : le premier plan et les fenêtres lointaines se fondent en cercles lumineux doux.',
        },
      },
      imagePrompt:
        'Intérieur cinématographique photographié au 50mm à f/2 : doux rayons de soleil diffusant dans une légère brume, ombres de feuillage tachetées au sol, ombres nettes au contact et douces plus loin, creux subtilement assombris, halo mesuré uniquement autour des sources les plus vives et bokeh circulaire crémeux sur les lumières lointaines.',
      verification:
        'Tu lis la direction de la lumière dans l’air, les ombres restent nettes aux points d’appui, les creux se lisent sombres, seuls les vrais émetteurs rayonnent et le sujet reste ciselé sur un fond doux.',
    },

    'studio-native-ui': {
      title: 'Sortir d’une UI IA générique',
      subtitle:
        'Un seul point focal, des icônes centrées à l’œil, des coins concentriques, une mesure confortable, des chiffres figés et des cibles généreuses.',
      symptom: 'L’interface fait chargée, plate ou sortie d’un template IA générique',
      beforeLabel:
        'Tout crie en même temps, les coins gonflent, les chiffres bougent et les cibles sont minuscules',
      afterLabel:
        'Un seul point focal, des coins usinés, des colonnes calmes et des clics évidents',
      steps: {
        'visual-hierarchy': {
          why: 'Quand titre, métadonnées et boutons ont tous la même taille et le même contraste, l’utilisateur fige sans savoir où regarder.',
          lookFor:
            'Monte le flou du squint test : dans une bonne mise en page, l’action principale et le titre ressortent encore en premier.',
        },
        'optical-alignment': {
          why: 'Les icônes Lecture, flèches et cercles centrés par boîte englobante paraissent visiblement décalés à l’œil.',
          lookFor:
            'Bascule Géométrique vs Optique sur le bouton Lecture : un léger décalage à droite le verrouille enfin au centre.',
        },
        'concentric-border-radius': {
          why: 'Les UI IA génériques recyclent le même rayon partout, ce qui fait gonfler les coins imbriqués. Soustraire le padding rend l’ensemble usiné d’une pièce.',
          lookFor:
            'Passe de Naïf à Concentrique et regarde la loupe de coin : l’écart irrégulier Δ devient un anneau constant.',
        },
        'typographic-measure': {
          why: 'Les paragraphes bord à bord font perdre la ligne à chaque retour. Une mesure de 60 à 75 caractères rend la lecture fluide.',
          lookFor:
            'Tire la mesure au-delà de 90 caractères puis reviens vers ~66 : les retours à la ligne redeviennent naturels.',
        },
        'tabular-numerals': {
          why: 'Les compteurs en chiffres proportionnels gigotent à chaque mise à jour, ce qui crée du bruit visuel. Les chiffres tabulaires calment tout le tableau.',
          lookFor:
            'Observe les repères de virgule : la colonne proportionnelle tremble à chaque tick pendant que la tabulaire reste figée.',
        },
        'fitts-law': {
          why: 'Des icônes minuscules et collées font perdre du temps et multiplier les faux clics — à côté de Supprimer, c’est risqué. Des hitboxes généreuses changent tout.',
          lookFor:
            'Active les hitboxes rayons X et clique sur Exporter dans les deux modes : la difficulté chute et les erreurs sur Supprimer disparaissent.',
        },
      },
      imagePrompt:
        'Interface logicielle native de studio sur surfaces mates neutres et calmes : un titre et une action principale incontournables, icônes centrées optiquement, coins arrondis concentriques sur les panneaux imbriqués, lignes de texte de largeur confortable, chiffres tabulaires parfaitement alignés et cibles cliquables généreuses et bien espacées.',
      verification:
        'Plisse les yeux : un point focal domine, les icônes semblent centrées, les coins imbriqués gardent une marge constante, les chiffres ne bougent pas en se mettant à jour et aucun clic ne tombe à côté.',
    },

    'fix-dark-mode-craft': {
      title: 'Réparer un mode sombre plat ou agressif',
      subtitle:
        'Contraste perceptuel APCA, élévation claire-en-hauteur avec filet supérieur, couches tonales calmes, accents OKLCH uniformes et hiérarchie nette.',
      symptom: 'L’UI sombre fait dure, boueuse ou fatigue les yeux au bout de deux minutes',
      beforeLabel: '#FFF pur qui vibre sur #000, accents boueux et légendes grises illisibles',
      afterLabel: 'Fond encre calme, hiérarchie lisible et accents OKLCH équilibrés',
      steps: {
        'apca-perceptual-contrast': {
          why: 'Les vieux ratios WCAG tamponnent souvent « PASS » sur du texte sombre quasi invisible en vrai. APCA tient compte de la polarité sombre.',
          lookFor:
            'Teste le preset Piège mode sombre : WCAG valide pendant qu’APCA repère aussitôt la légende illisible.',
        },
        'dark-mode-halation': {
          why: 'Les ombres disparaissent sur fond noir et les plans fusionnent. Éclaircis les surfaces hautes et pose un fin filet spéculaire sur leur bord supérieur.',
          lookFor:
            'Compare #000/#FFF et Métier : le popover flotte enfin au-dessus de la carte et le texte cesse d’irradier.',
        },
        'tonal-layering': {
          why: 'Au lieu d’empiler bordures et ombres partout, échelonne subtilement la clarté des surfaces pour un relief sans effort.',
          lookFor:
            'Distingue fond, surface principale et panneaux surélevés par le seul contraste tonal.',
        },
        'oklch-color-space': {
          why: 'Des accents HSL à « 55 % de luminosité » rendent le jaune fluo et le bleu boueux. OKLCH donne à chaque teinte la même clarté perçue.',
          lookFor:
            'Active le contrôle Niveaux de gris dans le lab OKLCH : la barre OKLCH reste un bandeau uniforme tandis que HSL fait des montagnes russes.',
        },
        'visual-hierarchy': {
          why: 'Quand titre, métadonnées et boutons ont tous la même taille et le même contraste, l’utilisateur ne sait plus où regarder en premier.',
          lookFor:
            'Monte le flou du squint test : l’action principale et le titre continuent de sortir en tête.',
        },
      },
      imagePrompt:
        'Interface mode sombre apaisée sur fond encre profonde : panneaux surélevés légèrement plus clairs à mesure qu’ils montent, fin filet spéculaire sur chaque bord supérieur, texte blanc cassé doux, paliers tonaux calmes sans bordures lourdes et accents de luminosité uniforme.',
      verification:
        'Lis un paragraphe entier sur écran peu lumineux : zéro halo fatigant, légendes à APCA Lc ≥ 60, plans surélevés bien distincts sans bordures criardes.',
    },

    'tactile-game-motion-audio': {
      title: 'Rendre le tout tactile : impact, motion & mix',
      subtitle:
        'Gels d’impact au pixel près, sauts indulgents, ressorts interruptibles, états stabilisés et mix où l’essentiel passe toujours devant.',
      symptom: 'Le jeu ou l’app semble mou, flottant et peu réactif, et le son est brouillon',
      beforeLabel:
        'Coups sans poids, sauts ratés, animations molles, états qui clignotent et mix confus',
      afterLabel:
        'Impacts secs, contrôles justes, mouvement fluide en vol et mix propre et lisible',
      steps: {
        hitstop: {
          why: 'Figer l’animation 3 à 6 frames au moment exact du choc vend la résistance — comme frapper du solide plutôt que du vide.',
          lookFor:
            'Clique sur Frapper avec Hitstop OFF vs ON : le court gel au contact rend le mannequin dix fois plus lourd.',
        },
        'coyote-time': {
          why: 'Les joueurs appuient naturellement sur saut une fraction de seconde après le bord. Une grâce de ~100 ms rend le contrôle juste.',
          lookFor:
            'Compare les deux pistes du lab : le même clic tardif fait chuter le coureur strict pendant que Coyote Time franchit le vide.',
        },
        'spring-damper': {
          why: 'Des transitions CSS linéaires ou molles font robotiques ; des ressorts légèrement amortis posent les panneaux avec clarté physique.',
          lookFor:
            'Essaie les presets Vif vs Rebond : un ressort à amortissement critique arrive vite et sans trembler.',
        },
        'interruptible-transitions': {
          why: 'Une animation qui oblige à attendre sa fin paraît lente. Rediriger depuis la position et la vitesse actuelles garde chaque clic instantané.',
          lookFor:
            'Clique vite en plein mouvement : le panneau naïf repart de zéro tandis que l’interruptible courbe sa trajectoire en douceur.',
        },
        hysteresis: {
          why: 'Un seul seuil fait bégayer l’état dès que l’entrée frôle la limite. Deux seuils — haut pour activer, bas pour couper — verrouillent la stabilité.',
          lookFor:
            'Envoie le signal bruité près du seuil : le comparateur simple clignote pendant que le trigger de Schmitt bascule une seule fois.',
        },
        'sidechain-ducking': {
          why: 'Baisser la musique de quelques dB sur un gros impact offre un énorme headroom au choc sans jamais faire saturer le mix.',
          lookFor:
            'Clique sur Écouter et déclenche le signal : entends le ducking découper la place du coup dans la musique.',
        },
        'audio-occlusion': {
          why: 'Un son derrière un mur doit perdre ses aigus via un passe-bas, pas juste baisser en volume — ce qui crée aussitôt la profondeur des pièces.',
          lookFor:
            'Clique sur Écouter et bascule entre mur Bois et Béton : entends les aigus s’étouffer en un son sourd crédible.',
        },
      },
      imagePrompt:
        'Instant d’action stylisé plein de punch : l’image se fige une fraction de seconde sur un coup lourd avec gerbe d’étincelles vive et courte secousse caméra, le héros déclenche un saut juste passé le rebord, les menus arrivent sur ressort avec un léger rebond posé, et son d’impact comme dialogues restent nets au-dessus d’une musique plus discrète.',
      verification:
        'Chaque coup marque un gel lisible, les sauts tardifs passent, les animations obéissent en plein vol, aucun état ne clignote sur un seuil et la voix traverse proprement le mix.',
    },
  },

  faults: {
    plastic: { phrase: 'ça fait plastique' },
    floaty: { phrase: 'ça flotte / c’est mou' },
    flat: { phrase: 'trop plat' },
    'fake-light': { phrase: 'la lumière fait fausse' },
    sterile: { phrase: 'trop 3D / stérile' },
    'dead-buttons': { phrase: 'boutons sans vie' },
    cluttered: { phrase: 'trop chargé' },
    'dark-mode': { phrase: 'mode sombre plat' },
    muddy: { phrase: 'son brouillon' },
    flicker: { phrase: 'l’UI clignote' },
  },
};
