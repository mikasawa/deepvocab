import type { HomeCopy } from './en';

export const DE_HOME: HomeCopy = {
  title: 'DeepVocab: Sag das richtige Wort und das Bild ändert sich',
  description:
    'Sieh dir an, was Fachwörter bedeuten, bevor du sie in einen KI-Prompt schreibst. Zwölf davon machen aus einer Plastikschnecke ein fertiges Bild, live im Browser.',
  heading: 'Siehst du, was nicht stimmt? Es hat einen Namen.',
  lead: 'Ein Wörterbuch der genauen Wörter für Bilder, Oberflächen, Spiele und Ton. Finde das Wort, sieh dir an, was es tut, und sag es deiner KI.',
  picture: {
    bare: 'Eine Schnecke auf einer Straße, ein Plastikspielzeug in flachem Licht.',
    words: 'Eine Schnecke auf einer Straße in flachem Tageslicht. Verwendete Wörter: {words}.',
    night: 'Eine Schnecke nachts auf einer Straße. Verwendete Wörter: {words}.',
    hint: 'Ziehen oder Pfeiltasten benutzen, um dich umzusehen.',
  },
  words: {
    'motivated-lighting': {
      does: 'Das Licht hat eine sichtbare Quelle',
      note: 'Das flache Licht ist weg. Jetzt beleuchtet die Lampe hinter dem Fenster die Straße.',
    },
    'kelvin-color-temperature': {
      does: 'Warme Lampen, kalter Himmel',
      note: 'Lampenlicht ist orange, der Nachthimmel blau. Kelvin ist die Skala, mit der Fotografen das messen.',
    },
    'subsurface-scattering': {
      does: 'Licht dringt in Haut und Haus ein',
      note: 'Licht geht ins Schneckenhaus hinein, verteilt sich und kommt wieder heraus. Haut, Wachs und Blätter tun das. Beim schlichten Spielzeug fehlt es.',
    },
    'contact-shadows': {
      does: 'Dinge berühren den Boden',
      note: 'Wo der Fuß den Stein berührt, wird es dunkel. Ohne das scheint die Schnecke zu schweben.',
    },
    fresnel: {
      does: 'Nasser Boden spiegelt bei flachem Blick',
      note: 'Schau flach über eine nasse Straße, und sie wird zum Spiegel. Schau senkrecht hinunter, und du siehst Stein.',
    },
    'parallax-occlusion-mapping': {
      does: 'Flaches bekommt echte Tiefe',
      note: 'Steine und Hautfalten heben sich aus einer flachen Fläche, und die vorderen Steine verdecken, was dahinter liegt.',
    },
    'microfacet-roughness': {
      does: 'Hier poliert, dort rau',
      note: 'Wasser wird glatt, Stein bleibt rau, die Haut wirkt feucht. Überall derselbe Glanz: Das sah nach Plastik aus.',
    },
    'rim-light': {
      does: 'Eine Lichtkante von hinten',
      note: 'Eine Straßenlampe hinter der Schnecke zieht eine helle Kante und löst sie vom Hintergrund.',
    },
    'volumetric-fog': {
      does: 'Luft, die das Licht fängt',
      note: 'Die Luft ist dicht genug, um sie zu sehen. Ferne Häuser verblassen, und die Lampe erhellt den Dunst um sich.',
    },
    'bokeh-depth-of-field': {
      does: 'Eines scharf, der Rest weich',
      note: 'Die Kamera stellt auf die Schnecke scharf, und die Lichter dahinter zerfließen zu Scheiben.',
    },
    bloom: {
      does: 'Helles leuchtet ein wenig nach',
      note: 'Sehr helles Licht läuft über seinen Rand, wie in einem echten Objektiv und in deinem Auge. Was der Schein gewinnt, verliert die helle Stelle.',
    },
    'tone-mapping': {
      does: 'Filmkontrast, kein ausgebranntes Weiß',
      note: 'Das Licht wird wie beim Film an deinen Bildschirm angepasst: tiefe Schatten, und die Lampe behält ihre Zeichnung.',
    },
  },
  now: {
    open: 'Zwölf Wörter haben dieses Bild gemacht. Das bewirkt jedes einzelne.',
    bare: 'Ein Plastikspielzeug in flachem Licht. Kein Wort ist eingeschaltet.',
    empty:
      'Hier gibt es nichts einzuschalten. Diese Wörter sagen, dass du ein gutes Bild willst, und lassen die KI raten, wie.',
    done: 'Drück auf ein Wort, um es wegzunehmen oder zurückzuholen. Zieh am Bild, um dich umzusehen.',
    off: 'Ausgeschaltet. Drück noch einmal, um zu sehen, was es bewirkt.',
    watch: 'Alle zwölf ansehen',
    lampOff: 'Die Lampe ist aus. Tipp auf das Fenster, um sie anzumachen.',
    lampStored: 'Die Lampe wurde ausgemacht, hier brennt sie trotzdem.',
    lampOn: 'Die Lampe brennt wieder.',
    compare: 'Zieh an der Linie. Links ist dieselbe Szene ohne deine Wörter.',
    loading: 'Die Live-Szene wird vorbereitet.',
    stored:
      'Dieser Browser kann die Live-Szene nicht ausführen, deshalb siehst du gespeicherte Bilder davon. Es gibt sie nur in dieser Reihenfolge.',
    order:
      'Gespeicherte Bilder gibt es nur in dieser Reihenfolge, darum haben andere Wörter mitgeschaltet.',
    lost: 'Der Grafiktreiber wurde neu gestartet. Die Szene ist gleich wieder da.',
    missing: 'Dieses gespeicherte Bild wurde nicht geladen.',
    retry: 'Noch einmal versuchen',
  },
  prompt: 'Dein Prompt',
  more: 'Mehr dazu',
  copyPrompt: 'Prompt kopieren',
  promptCopied: 'Prompt kopiert',
  compare: 'Vergleichen',
  compareEnd: 'Vergleich beenden',
  seam: 'Position der Vergleichslinie',
  without: 'Ohne deine Wörter',
  with: 'Mit deinen Wörtern',
  save: 'Bild speichern',
  saved: 'Bild gespeichert',
  failed: 'Der Browser hat es nicht erlaubt',
  made: {
    text: 'Schnecke, Straße und jede Textur werden in deinem Browser aus Formeln berechnet.',
    stored:
      'Das sind gespeicherte Bilder einer Szene, die andere Browser live aus Formeln berechnen.',
    link: 'Quelltext',
  },
};
