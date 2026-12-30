/**
 * Deutsch (`de`) · vollständiges DeepVocab-Sprachpaket.
 *
 * Alle UI-Texte, 5 Disziplinen (20 Kategorien), Begriffe, Specimens
 * (inkl. aller 12 Studio3D-Vorher/Nachher- und Regler-Labels), 6 Fix-it-Rezepte
 * und 10 Beschwerden sind vollständig typgeprüft. Kanonische englische
 * Fachbegriffe bleiben in `promptFragment` und `imagePrompt` erhalten, damit sie
 * direkt in KI-Prompts greifen.
 */
import type { LocalePack } from '../types';
import { DE_EYE } from '../eye/de';

export const localePack: LocalePack = {
  locale: 'de',
  ui: {
    meta: { appName: 'DeepVocab', title: 'DeepVocab: Wörter für das, was nicht stimmt' },
    nav: {
      source: 'Quellcode',
    },
    wall: {
      groups: {
        graphics: 'Licht & 3D',
        gamefeel: 'Game Feel',
        design: 'UI & Typo',
        motion: 'Motion',
        audio: 'Audio',
      },
    },
    word: {
      specimen: 'Live-Exponat',
      copy: 'Prompt kopieren',
      copied: 'Prompt kopiert',
      copyCode: 'Für Code kopieren',
      copyImage: 'Für ein Bild kopieren',
      addPack: 'Ins Paket',
      inPack: 'In deinem Paket',
      proof: 'Im blinden A/B-Test ansehen',
      proofImages: 'Zwei KI-Bilder vergleichen',
      live: 'Zurück zum Exponat',
      related: 'Wie es weitergeht',
      how: 'Wie es funktioniert',
      pitfall: 'Wann man es lässt',
      math: 'Die Mathematik darin',
      aliases: 'Auch genannt',
      walk: 'Andere Wörter',
      previous: 'Voriges Wort',
      next: 'Nächstes Wort',
    },
    scene: {
      before: 'Vorher',
      after: 'Nachher',
      reset: 'Ansicht zurücksetzen',
      drag: 'Zieh die Linie zum Vergleichen, das Bild zum Umsehen.',
      compare: 'Zieh die Linie zum Vergleichen.',
      handle: 'Zieh am runden Griff.',
      orbit: 'Ziehen oder Pfeiltasten benutzen, um dich umzusehen',
      retry: '3D erneut versuchen',
      stored:
        'Dieser Browser kann die Live-Szene nicht ausführen, daher siehst du gespeicherte Bilder',
    },
    pack: {
      title: 'Prompt-Paket',
      lead: 'Deine gesammelten Wörter als eine präzise Anweisung.',
      copy: 'Paket kopieren',
      share: 'Teilen-Link kopieren',
      clear: 'Leeren',
      remove: 'Entfernen',
      empty: 'Hier ist noch nichts. Füge Wörter auf ihren Seiten hinzu oder nimm ein Rezept.',
      shared: 'Diese Wörter kamen mit dem Link. Dein eigenes Paket bleibt erhalten.',
      overloadWarning:
        'Mehr als {max} Begriffe. Drei bis sechs sind ein guter Anfang: Streiche alles, was das Ergebnis nicht verändert.',
      recipes: 'Rezepte öffnen',
    },
    routes: {
      title: 'Rezepte',
      lead: 'Manche Beschwerden brauchen mehrere Wörter. Ein Rezept nennt sie in der Reihenfolge, die funktioniert.',
      verify: 'Prüfen',
      back: 'Alle Rezepte',
    },
    common: {
      close: 'Schließen',
      copied: 'Kopiert ✓',
      failed: 'Der Browser hat es nicht erlaubt',
    },
    eye: DE_EYE,
    ab: {
      title: 'Blinde A/B-Tests',
      split: 'Vergleichen',
      plainTag: 'Standard-Prompt',
      deepTag: 'Mit den Fachwörtern',
      without: 'Ohne',
      with: 'Mit',
      score: 'Blind bewertet: {before} ohne die Wörter, {after} mit ihnen',
      basePrompt: 'Was beide gesagt bekamen',
      verdict: 'Was {judge} dazu sagte',
      openPlain: 'Fassung ohne die Wörter öffnen',
      openDeep: 'Fassung mit den Wörtern öffnen',
      loading: 'Live-App wird geladen…',
      compare: 'Standard-Prompt vs. +DeepVocab-Teiler. Pfeiltasten links und rechts.',
      explain:
        'Ein Modell hat jeden Auftrag zweimal gebaut, mit und ohne Fachwörter. Ein anderes hat beide bewertet, ohne zu wissen, welches welches ist. Von {total} Paaren waren {wins} mit den Wörtern besser, {ties} gleich und {losses} schlechter.',
      plainLine: 'Was das einfache stattdessen bekam',
      record: 'Alle bewerteten Paare',
      recordNote:
        'Jedes Paar lief einmal, und Punkte gab es für das Handwerk, das die Wörter verlangen. Mehr Punkte heißt also, dass die Wörter verstanden wurden, nicht dass die ganze App besser ist. Es sind zwei verschiedene Tests. Bei {skillTotal} Paaren hatte das Modell die ganze Skill-Datei: {skillWins} besser, {skillLosses} schlechter. Bei den anderen {lineTotal} hatte es eine bis drei Zeilen: {lineWins} besser, {lineTies} gleich, {lineLosses} schlechter.',
      recordSkill: 'Mit der ganzen Skill-Datei',
      recordLines: 'Mit einer bis drei Zeilen',
    },
  },
  domains: {
    graphics: {
      name: '3D-Grafik & Echtzeit-Rendering',
      shortName: '3D-Grafik',
      tagline:
        'Verfolge ein Glanzlicht von der Lichtquelle bis zum fertigen Pixel — und bring es sauber ins Frame-Budget.',
      categories: {
        'lighting-gi': {
          name: 'Licht & Globale Beleuchtung',
          description:
            'Setze glaubwürdige Lichtquellen und lass das Licht natürlich durch den Raum springen.',
        },
        'shadows-occlusion': {
          name: 'Schatten & Verdeckung',
          description:
            'Lies den Abstand unter einer Sohle an der Schärfe und Position ihres Schattens ab.',
        },
        reflections: {
          name: 'Reflexionen',
          description: 'Halte Spiegelungen stabil im Raum, während die Kamera vorbeizieht.',
        },
        'pbr-materials': {
          name: 'PBR-Materialien & Oberflächen',
          description:
            'Forme Glanz, Relief und Gebrauchsspuren, die Messing von lackiertem Plastik unterscheiden.',
        },
        'geometry-culling': {
          name: 'Geometrie & Culling',
          description:
            'Investiere Dreiecke in sichtbare Silhouetten und Kanten, die das Licht einfangen.',
        },
        'atmosphere-sky': {
          name: 'Atmosphäre & Himmel',
          description: 'Trage Sonnenlicht durch Dunst, Wolkenbänke und feinen Staub in der Luft.',
        },
        water: {
          name: 'Wasser',
          description: 'Verbinde die Wellenbewegung an der Oberfläche mit dem Lichtspiel am Grund.',
        },
        'post-camera': {
          name: 'Post-Processing & Kamera',
          description:
            'Steuere Fokus und Belichtung vom schummrigen Raum bis zum sonnenhellen Fenster.',
        },
        composition: {
          name: 'Komposition & Kanten',
          description: 'Ordne Dunkel, Hell und Umrisse, bevor du Zeit in Details steckst.',
        },
      },
    },
    design: {
      name: 'UI, Typografie & Visuelles Design',
      shortName: 'Design',
      tagline:
        'Die Wörter, die „mach es knalliger“ von Oberflächen trennen, die man auf einen Blick versteht.',
      categories: {
        'layout-geometry': {
          name: 'Layout & Geometrie',
          description:
            'Wo Elemente sitzen, wie sie fürs Auge statt fürs Lineal ausgerichtet sind und wie viel Luft dazwischen liegt.',
        },
        'hierarchy-contrast': {
          name: 'Hierarchie & Kontrast',
          description:
            'Was das Auge zuerst, als Zweites und gar nicht sieht — gesteuert über Helligkeit, Gewicht und Gruppierung.',
        },
        'typography-rhythm': {
          name: 'Typografie & Rhythmus',
          description:
            'Zeilenlänge, Skala, Abstände und die kleinen Schriftdetails, die Lesen mühelos machen.',
        },
        'surfaces-color': {
          name: 'Flächen & Farbe',
          description:
            'Höhenstufen, feine Tonabstufungen, Kanten und ein Farbsystem, in dem jeder Ton Bedeutung trägt.',
        },
        'interaction-systems': {
          name: 'Interaktionssysteme',
          description:
            'Die Gesetze und Zustände, die eine Oberfläche treffsicher, berechenbar und fehlertolerant machen.',
        },
        'structure-findability': {
          name: 'Struktur & Auffindbarkeit',
          description:
            'Wie Dinge gruppiert, benannt und nebeneinandergestellt sind, damit man eines findet und viele vergleichen kann.',
        },
        'mistake-proofing': {
          name: 'Fehlervermeidung',
          description:
            'Bedienelemente, Warnungen und Zustände so angelegt, dass der falsche Griff schwerfällt und sofort auffällt.',
        },
      },
    },
    gamefeel: {
      name: 'Game Feel, Animation & Weltenbau',
      shortName: 'Game Feel',
      tagline: 'Den Sprung spüren, den Treffer fühlen, die Welt sofort lesen.',
      categories: {
        'controls-kinesthetics': {
          name: 'Steuerung & Bewegung',
          description: 'Vom Tastendruck bis zum Bogen eines perfekten Sprungs.',
        },
        'impact-camera': {
          name: 'Wucht & Kamera',
          description: 'Gib jedem Treffer Gewicht und halte den Weg voraus immer lesbar.',
        },
        'world-building-kits': {
          name: 'Weltenbau & Baukästen',
          description:
            'Blocke Räume aus, raste Module sauber ein und baue Welten, die lesbar bleiben und skalieren.',
        },
        'space-wayfinding': {
          name: 'Raum & Orientierung',
          description:
            'Wie es sich anfühlt, durch einen Ort zu gehen, und wie er ohne Schilder den Weg zeigt.',
        },
        'rules-fairness': {
          name: 'Regeln & Fairness',
          description: 'Regeln, die niemanden stranden lassen, und Zufall, der sich fair anfühlt.',
        },
      },
    },
    motion: {
      name: 'Motion & Interaktionsphysik',
      shortName: 'Motion',
      tagline:
        'Ersetze „mach es flüssiger“ durch Federn, Geschwindigkeit und Schwellenwerte, die sich wirklich richtig anfühlen.',
      categories: {
        'physics-curves': {
          name: 'Physik & Kurven',
          description:
            'Federn, Dämpfung, Easing und Schwung — die Mathematik hinter physisch glaubwürdiger Bewegung.',
        },
        'interruptibility-input': {
          name: 'Unterbrechbarkeit & Eingabe',
          description:
            'Bewegung, die deiner Hand gehorcht: Umlenken im Flug, Schwellenwerte, Gesten und Grenzen.',
        },
        'character-animation': {
          name: 'Figurenanimation',
          description:
            'Was eine Figur lebendig hält: wie ihre Teile sich die Arbeit teilen und was sie tut, wenn sie stehen bleibt.',
        },
      },
    },
    audio: {
      name: 'Audio & Klangatmosphäre',
      shortName: 'Audio',
      tagline:
        'Raum, Gewicht und Klarheit für die Ohren: das Vokabular für Game- und Produktsound auf Studioniveau.',
      categories: {
        'spatial-acoustics': {
          name: 'Raumakustik',
          description:
            'Wo ein Klang sitzt, was zwischen ihm und dem Ohr steht und in welchem Raum er lebt.',
        },
        'mix-dynamics': {
          name: 'Mix & Dynamik',
          description:
            'Pegel, Lautheit, Spektrum und Stereobild: jede Ebene hörbar machen, ohne dass es zerrt.',
        },
      },
    },
  },

  terms: {
    // ─── Graphics (23) ───────────────────────────────────────────────────────
    'motivated-lighting': {
      label: 'Motiviertes Licht',
      summary:
        'Jedes Licht in der Szene hat eine glaubwürdige Quelle — etwa ein Fenster, eine Lampe oder ein Bildschirm.',
      explanation:
        'In einer guten Filmszene siehst du sofort, woher das Licht kommt: das warme Leuchten einer Schreibtischlampe, das Blau eines Fernsehers, der helle Fleck eines Fensters. Motiviertes Licht bedeutet, dass jede Lichtquelle durch so ein Objekt begründet ist — selbst wenn am Set eine große Softbox außerhalb des Bildes steht. Schatten und Augenreflexe müssen trotzdem genau dorthin zurückzeigen.',
      naiveVsCraft: {
        naive: 'Ein Frontallicht wandert einfach mit der Kamera mit.',
        craft: 'Das Gesicht fällt in den Schatten, sobald sich die Figur vom Fenster wegdreht.',
      },
      insteadOf: [
        'das Licht wirkt künstlich',
        'woher kommt dieses Licht überhaupt',
        'alles ist flach ausgeleuchtet',
        'Licht wirkt flach',
      ],
      promptFragment:
        'Nutze motivated lighting aus sichtbaren Lichtquellen mit quadratischem Lichtabfall und halte das Umgebungslicht unter 0.15.',
      imagePrompt:
        'Nutze motivated lighting — jedes Glanzlicht und jeder Schatten stammt aus einer sichtbaren Lichtquelle in der Szene, ganz ohne flaches Aufhelllicht.',
      triggerHighlight: 'motivated lighting',
      pitfall:
        'Ein zweites starkes Führungslicht suggeriert leicht ein unsichtbares Fenster in einer massiven Wand.',
    },

    'rim-light': {
      label: 'Kanten- & Gegenlicht',
      summary:
        'Ein Licht von hinten, das die Kontur eines Motivs nachzeichnet und es sauber vom Hintergrund abhebt.',
      explanation:
        'Stell dir jemanden vor einem Sonnenuntergang vor: Haare und Schultern bekommen eine schmale, leuchtende Linie. Genau diese Lichtkante trennt die Figur von einem dunklen Hintergrund. Beim Rim Light sitzt eine Lichtquelle hinter dem Motiv; der helle Saum erscheint nur an zugewandten Kanten, und seine Breite hängt von der Krümmung der Fläche und der Größe der Lichtquelle ab.',
      naiveVsCraft: {
        naive: 'Ein weißer Umriss läuft rund um die ganze Figur.',
        craft: 'Ein schmaler Lichtsaum bricht am Kragen ab und taucht an den Haaren wieder auf.',
      },
      insteadOf: [
        'die Figur verschwindet im Hintergrund',
        'die Silhouette säuft im Dunkeln ab',
        'der Charakter wirkt wie ausgeschnitten',
      ],
      promptFragment:
        'Setze ein schmales Gegenlicht (SpotLight, 145° hinter der Kamera) für ein klares rim light, das die Silhouette sauber vom Dunkel trennt.',
      imagePrompt:
        'Setze ein präzises rim light von hinten, das die Silhouette nachzeichnet und das Motiv sauber vom dunklen Hintergrund abhebt.',
      triggerHighlight: 'rim light',
      pitfall:
        'Ein rein blickwinkelabhängiges Rim ohne Sichtbarkeitsprüfung leuchtet unnatürlich durch Kragen und Schatten hindurch.',
    },

    'volumetric-fog': {
      label: 'Volumetrischer Nebel',
      summary:
        'Echter 3D-Nebel, der Lichtkegel sichtbar macht und Schatten mitten in die Luft wirft.',
      explanation:
        'Anders als alter Nebel, der einfach einen grauen Schleier über ferne Objekte legt, teilt volumetrischer Nebel die Luft vor der Kamera in ein 3D-Raster aus Zellen („Froxels“). Jede Zelle weiß, wie dicht der Dunst ist und welche Lichter sie erreichen — so schneiden Autoscheinwerfer oder Sonnenstrahlen echte leuchtende Kegel durch den Raum.',
      naiveVsCraft: {
        naive: 'Ein weißer Schleier wäscht alle Lampen flau.',
        craft: 'Nur die Luft direkt im Lichtkegel beginnt zu leuchten.',
      },
      insteadOf: [
        'Nebel sieht wie ein grauer Filter aus',
        'die Luft wirkt leer und steril',
        'Lichtstrahlen sind nicht sichtbar',
      ],
      promptFragment:
        'Füge anisotropen volumetric fog (Henyey-Greenstein g≈0.65) mit schattierten Lichtstrahlen hinzu, um Raumtiefe klar zu staffeln.',
      imagePrompt:
        'Füge dezenten volumetric fog mit gerichteten Lichtstrahlen und Luftperspektive hinzu, um Vorder- und Hintergrund spürbar zu trennen.',
      triggerHighlight: 'volumetric fog',
      pitfall:
        'Zu träge Temporal-History zieht Schlieren hinter bewegten Taschenlampen oder Scheinwerfern her.',
    },

    gobos: {
      label: 'Lichtschablonen',
      summary:
        'Eine Schablone vor dem Scheinwerfer, die Blätter, Jalousien oder Fensterkreuze als Schattenmuster in den Raum wirft.',
      explanation:
        'Beim Film schiebt die Lichtcrew eine ausgeschnittene Platte („Gobo“ — goes before optics) vor den Scheinwerfer, um flirrende Blätterschatten oder Noir-Jalousien zu projizieren. Das deutet sofort eine ganze Welt außerhalb des Bildausschnitts an. In 3D reicht eine simple Graustufen-Maske auf dem Licht — maximale Atmosphäre bei minimaler GPU-Last.',
      naiveVsCraft: {
        naive: 'Ein steriler, kreisrunder Lichtfleck auf dem Boden.',
        craft:
          'Ein sanft wiegendes Blätter-Gobo bricht das Hauptlicht in lebendige Flecken — motiviert durch einen Baum vor dem Fenster.',
      },
      insteadOf: [
        'die Wand wirkt leer und langweilig',
        'das Licht ist zu sauber und gleichmäßig',
        'der Raum wirkt wie im Vakuum',
        'der Spot sieht wie ein Taschenlampenkreis aus',
      ],
      promptFragment:
        'Lege eine monochrome gobo- bzw. Light-Cookie-Maske mit sanfter UV-Bewegung auf das Hauptlicht, um glatte Flächen aufzubrechen.',
      imagePrompt:
        'Projiziere dezente gobo-Schatten (Blätter, Jalousien oder Fensterrahmen) über glatte Flächen, um gleichmäßiges Licht lebendig zu brechen.',
      triggerHighlight: 'gobo',
      pitfall:
        'Messerscharfe Gobos auf jede Entfernung wirken wie aufgeklebte Texturen statt wie echte Schatten.',
    },

    'color-bleeding': {
      label: 'Farbreflexe',
      summary: 'Eine farbige Wand färbt nahe Objekte über abprallendes Licht sanft mit ein.',
      explanation:
        'Stell eine weiße Vase neben eine rote Wand, und die zugewandte Seite schimmert zart rosa. Licht trifft die rote Farbe, nimmt ihren Farbton auf und prallt weiter auf die Vase. Color Bleeding verbindet Objekte optisch zu einem gemeinsamen Raum — ohne diesen Effekt wirken Dinge wie einzeln hineinkopiert.',
      naiveVsCraft: {
        naive: 'Ein roter Farbstich überzieht die ganze Vase.',
        craft: 'Nur die zur Wand gedrehte Schattenseite erwärmt sich sanft.',
      },
      insteadOf: [
        'Objekte wirken wie aufgeklebt',
        'die rote Wand hat null Einfluss auf den Raum',
        'Schatten sehen grau und leblos aus',
      ],
      promptFragment:
        'Aktiviere Multi-Bounce-GI (Lightmaps, DDGI oder SH-Probes) für glaubwürdiges color bleeding in angrenzende Schatten.',
      imagePrompt:
        'Ergänze natürliches color bleeding, sodass stark beleuchtete farbige Flächen benachbarte Schatten dezent mit Bouncelicht einfärben.',
      triggerHighlight: 'color bleeding',
      pitfall:
        'Überbelichtete, knallige Albedos verwandeln einen feinen Farbreflex schnell in grellen Neon-Farbstich.',
    },

    'contact-shadows': {
      label: 'Kontaktschatten',
      summary:
        'Feine, dunkle Schatten genau dort, wo Objekte den Boden berühren — damit nichts schwebt.',
      explanation:
        'Schau auf einen Schuh auf dem Boden: Direkt unter der Sohle sitzt eine scharfe, dunkle Linie. Normale Shadow-Maps sind zu grob dafür, sodass Figuren oft ein paar Zentimeter über dem Boden zu schweben scheinen. Kontaktschatten tasten im Bildschirmraum ein paar kurze Schritte Richtung Lichtquelle ab und holen genau diese Berührungspunkte zurück.',
      naiveVsCraft: {
        naive: 'Ein heller Spalt zieht sich unter dem Stiefel entlang.',
        craft: 'Die Ferse sitzt satt auf, während die angehobene Spitze einen feinen Spalt lässt.',
      },
      insteadOf: [
        'Objekte schweben über dem Tisch',
        'Füße wirken wie aufgeklebt',
        'die Tasse hat kein Gewicht auf der Platte',
      ],
      promptFragment:
        'Ergänze kurze Screen-Space contact shadows Richtung Hauptlicht (0.05–0.25 m), damit aufliegende Objekte niemals schweben.',
      imagePrompt:
        'Erde jedes aufliegende Objekt mit engen, dunklen contact shadows genau dort, wo der Boden berührt wird.',
      triggerHighlight: 'contact shadows',
      pitfall:
        'Zu lange Suchstrahlen erfinden falsche Schatten über unzusammenhängende Tiefenebenen hinweg.',
    },

    'bevel-edges': {
      label: 'Gefaste Kanten',
      summary:
        'Ersetzt messerscharfe 90°-CG-Ecken durch winzige Fasen oder Rundungen, die eine feine Lichtlinie einfangen.',
      explanation:
        'Schau auf die Kante deines Schreibtischs, Smartphones oder Laptops: In der echten Welt endet fast nichts in einer mathematisch scharfen Messerkante. Schon eine ein Millimeter breite Fase fängt ein feines Glanzlicht ein, trennt zwei Flächen sauber voneinander und lässt ein 3D-Modell sofort massiv und gefertigt wirken.',
      naiveVsCraft: {
        naive: 'Zwei Flächen stoßen in einer mathematisch scharfen Kante aufeinander.',
        craft: 'Eine haarfeine Reflexion trennt beide Flächen klar voneinander.',
      },
      insteadOf: [
        'Kanten sehen nach billigem 3D aus',
        'die Box hat keine Kantenreflexe',
        'Ecken wirken unnatürlich messerscharf',
      ],
      promptFragment:
        'Gib harten Oberflächen 1–3 mm beveled edges oder Weighted-Normal-Fasen, damit Streiflicht saubere Glanzkanten zeichnet.',
      imagePrompt:
        'Verleihe harten Oberflächen präzise beveled edges, die entlang jeder Ecke feine Lichtlinien einfangen statt messerscharfer CG-Kanten.',
      triggerHighlight: 'beveled edges',
      pitfall:
        'Ein einziger überdimensionierter Radius lässt dünnes Blech wie ein Schaumstoff-Spielzeug aussehen.',
    },

    'microfacet-roughness': {
      label: 'Mikro-Rauheit',
      summary:
        'Die Rauheit einer Oberfläche entscheidet, ob Reflexionen spiegelglatt oder weich wie gebürstetes Metall wirken.',
      explanation:
        'Ein polierter Löffel spiegelt das Fenster gestochen scharf; eine gebürstete Stahlpfanne zeigt nur einen weichen Lichtstreifen. Unter dem Mikroskop bestehen raue Flächen aus zahllosen winzigen Kratzern, die Licht in leicht unterschiedliche Richtungen streuen. Mikrofacetten-Modelle (meist GGX) steuern mit einem Rauheitswert, wie stark diese Mikro-Spiegel streuen.',
      naiveVsCraft: {
        naive: 'Ein einziger Glanzwert lässt die gesamte Tür wie gegossenes Plastik wirken.',
        craft: 'Häufige Berührung poliert nur die Griffmulde, während der Rest seidenmatt bleibt.',
      },
      insteadOf: [
        'sieht nach Plastik aus',
        'alles wirkt nass oder lackiert',
        'alle Glanzlichter sind gleich breit',
      ],
      promptFragment:
        'Steuere PBR microfacet roughness über handgezeichnete Roughness-Maps statt eines Festwerts, um polierte, satinierte und matte Zonen sauber zu trennen.',
      imagePrompt:
        'Variiere microfacet roughness über alle Materialien — knackige Reflexe auf polierten Akzenten neben weichem Satin und matten Strukturen.',
      triggerHighlight: 'microfacet roughness',
      pitfall:
        'In vielen Pipelines ist eine Gloss-Map genau invertiert zur Roughness-Map — vor dem Kanal-Packing prüfen.',
    },

    'specular-occlusion': {
      label: 'Reflexions-Verdeckung',
      summary:
        'Verhindert, dass glänzende Flächen tief in Rillen oder unter Dächern den hellen Himmel spiegeln.',
      explanation:
        'Schau unter ein Metallregal in einer Garage: An der Unterseite darf kein strahlend blauer Himmel glänzen, weil das Regal selbst den Himmel abschirmt. Specular Occlusion prüft, ob die Reflexionsrichtung wirklich offen zur Umgebung ist oder von naher Geometrie blockiert wird — so verschwinden unnatürlich leuchtende Rillen auf Metall.',
      naiveVsCraft: {
        naive: 'Der Himmel glänzt durch die Unterseite eines Regals.',
        craft: 'Das Glanzlicht erscheint nur an der offenen Vorderkante.',
      },
      insteadOf: [
        'Metall leuchtet in engen Rillen',
        'Himmelsreflexe schlagen in Innenräume durch',
        'Fugen wirken unnatürlich glänzend',
      ],
      promptFragment:
        'Leite specular occlusion aus Cavity-AO und Roughness ab (Lagarde-Formel), damit tiefe Fugen niemals helles Himmelslicht spiegeln.',
      imagePrompt:
        'Nutze realistische specular occlusion in tiefen Rillen, Lüftungsschlitzen und Überhängen, damit dunkle Vertiefungen keine Himmelsreflexe lecken.',
      triggerHighlight: 'specular occlusion',
      pitfall:
        'Einfache diffuse AO als Faktor löscht auch echte Spiegelungen aus, die durch einen schmalen Spalt sichtbar wären.',
    },

    'edge-wear': {
      label: 'Kantenabrieb',
      summary:
        'Findet exponierte Kanten und Grate, an denen Lack abplatzt und blankes Metall durchschimmert.',
      explanation:
        'Nimm eine alte Werkzeugkiste oder Kamera in die Hand: Der Lack ist nicht gleichmäßig auf den glatten Flächen abgenutzt, sondern genau an den hervorstehenden Ecken und rund um den Verschluss. Krümmungskarten erkennen diese exponierten Kanten; kombiniert mit einer Griff-Maske entsteht glaubwürdige Patina statt billiger Silberränder überall.',
      naiveVsCraft: {
        naive: 'Jede einzelne Kante bekommt denselben silbernen Umriss.',
        craft:
          'Blankes Metall blitzt genau an den exponierten Graten und rund um den Verschluss durch.',
      },
      insteadOf: [
        'das Objekt wirkt wie frisch aus der Fabrik',
        'alle Kanten sind identisch zerkratzt',
        'Gebrauchsspuren sehen nach Schmutz-Filter aus',
      ],
      promptFragment:
        'Maskiere Lackabplatzer und polierte Grate über gebackenes konvexes curvature-based edge wear statt gleichförmiger Grunge-Overlays.',
      imagePrompt:
        'Füge dezentes curvature-based edge wear hinzu — feine Abplatzer und blanker Glanz nur an exponierten Graten und Griffpunkten, während glatte Flächen sauber bleiben.',
      triggerHighlight: 'curvature-based edge wear',
      pitfall:
        'Eine gebackene Curvature-Map nimmt oft UV-Nähte und Triangulierungsartefakte mit — sauber maskieren.',
    },

    'height-stratified-wear': {
      label: 'Höhengeschichtete Verwitterung',
      summary:
        'Platziert feuchte Sockelspuren, handpolierten Glanz und Schwerkraft-Laufspuren in physikalischen Höhenbändern statt überall gleichförmigen Schmutz zu verteilen.',
      explanation:
        'Geh durch irgendeinen echten Flur oder eine Straße — Verwitterung folgt immer der Schwerkraft und der menschlichen Reichweite. Die unteren 25 cm am Boden sammeln dunkle Feuchtigkeitsspritzer und Schuhspuren; auf Hüft- bis Schulterhöhe rund um Türen und Lichtschalter polieren Tausende Hände die Fläche samtig glatt; obere Gesimse sammeln ablaufende Wasserstreifen und aufsteigenden Ruß. Echte Wände erzählen eine vertikale Geschichte, statt eine gleichförmige Schicht Zufallsrauschen zu tragen.',
      naiveVsCraft: {
        naive: 'Gleichförmiges Perlin-Grunge-Rauschen überzieht die gesamte Wand.',
        craft:
          'Feuchter dunkler Sockel, handpolierter Mittelbereich, Schwerkraft-Laufspuren unter Gesimsen.',
      },
      insteadOf: [
        'der Schmutz wirkt gleichmäßig aufgeklebt',
        'die Wand sieht nach Zufalls-Grunge-Rauschen aus',
        'die Alterung wirkt flach und künstlich',
      ],
      promptFragment:
        'Steuere Oberflächenalterung im Weltkoordinatenraum über height-stratified wear — dunkles Feuchtigkeitsspritzband am Bodenkontakt, handpolierte Satin-Rauheit auf Greifhöhe und Schwerkraft-Laufspuren unter Überhängen statt gleichförmigem Grunge.',
      imagePrompt:
        'Zeige realistisches height-stratified wear an Wänden und Bauteilen — feucht abgedunkelte Spritzspuren entlang des Sockels, subtiler handgeriebener Glanz auf Hüfthöhe und feine abwärts laufende Streifen unter Gesimsen statt gleichmäßigem Schmutz.',
      triggerHighlight: 'height-stratified wear',
      pitfall:
        'Dreht man jedes Band bis zum Anschlag auf, wird aus einem belebten Gebäude eine Geisterbahn — halte Spuren subtil und begründet durch Bodenkontakt, Griffzonen und Überhänge.',
    },

    'macro-waviness': {
      label: 'Makro-Welligkeit',
      summary:
        'Verleiht großen flachen Flächen sanfte niederfrequente Wellen, damit Streiflicht weich über Putz, Glas und Metall fließt statt ein totes CG-Polygon zu entlarven.',
      explanation:
        'Keine echte Wand, Fensterscheibe oder Blechtafel ist mathematisch plan. Handverputzte Wände wölben sich über einen Meter um einige Millimeter; vorgespanntes Glas verzieht sich leicht zwischen den Sprossen; gestanztes Aluminium wirft zwischen den Nähten sanfte Dellen. Frontal fällt das kaum auf, doch sobald Streiflicht flach über die Fläche gleitet, verwandeln diese breiten, niederfrequenten Normalenwellen ein steriles Computer-Quad in etwas unverkennbar Physisches.',
      naiveVsCraft: {
        naive: 'Ein mathematisch planes Polygon wirft ein starres, lasergerades Glanzlicht.',
        craft:
          'Sanfte niederfrequente Wellen lassen Streiflicht organisch über Wand und Glas gleiten.',
      },
      insteadOf: [
        'Wände sehen aus wie flache Polygone',
        'große Flächen wirken mathematisch tot',
        'die Glasspiegelung wirkt zu starr und nach CG',
      ],
      promptFragment:
        'Störe die Normalen großer Architektur- und Metallflächen mit subtiler niederfrequenter macro-waviness (0,3–1,5° Neigung über 0,4–2 m Wellenlänge), damit Streiflicht und Reflexionen natürlich schwingen statt wie tote plane Flächen zu wirken.',
      imagePrompt:
        'Gib großen Wänden, Glasscheiben und lackierten Paneelen subtile macro-waviness, die im flachen Streiflicht sanft wellt, statt mathematisch flach und synthetisch zu wirken.',
      triggerHighlight: 'macro-waviness',
      pitfall:
        'Hochfrequentes Bump-Rauschen wirkt wie klumpiges Plastik oder feuchter Ton — halte Amplituden winzig und Wellenlängen breit, sodass Flächen frontal eben bleiben und Wellen erst im Streifwinkel sichtbar werden.',
    },

    fresnel: {
      label: 'Fresnel-Effekt',
      summary: 'Oberflächen spiegeln umso stärker, je flacher du über sie hinwegschaust.',
      explanation:
        'Blickst du senkrecht in einen Teich, siehst du den Grund; schaust du flach über die Wasseroberfläche zum anderen Ufer, spiegelt sie wie ein Spiegel den Himmel. Fensterglas, Autolack, nasser Asphalt und sogar Haut verhalten sich genauso. Shader nutzen dafür Schlicks Näherung: Frontal reflektiert ein Material nur seinen Grundwert F₀ und steigt im Streifwinkel Richtung 100 %.',
      naiveVsCraft: {
        naive: 'Glas reflektiert aus jedem Blickwinkel denselben festen Anteil.',
        craft: 'Frontal bleibt die Scheibe klar, im Streifwinkel spiegelt sie den ganzen Raum.',
      },
      insteadOf: [
        'sieht nach Plastik aus',
        'Glas wirkt wie aufgemalt',
        'Wasser spiegelt aus jedem Winkel gleich stark',
      ],
      promptFragment:
        'Verwende physikalisch korrekte Schlick Fresnel reflections (Dielektrika F0 ≈ 0.04), sodass Streifwinkel natürlich in Spiegelglanz übergehen.',
      imagePrompt:
        'Zeige physikalisch realistische Fresnel reflections — frontal dezent und durchlässig, zu den Streifkanten hin zunehmend spiegelnd.',
      triggerHighlight: 'Fresnel reflections',
      pitfall:
        'Ein zusätzlicher Fresnel-Rim auf einem fertigen PBR-Shader verdoppelt den Kanteneffekt unnatürlich.',
    },

    'tone-mapping': {
      label: 'HDR-Tonemapping',
      summary:
        'Komprimiert extrem helles Licht sauber in den darstellbaren Monitorbereich, ohne alles flach weiß auszubrennen.',
      explanation:
        'Echtes Sonnenlicht ist tausendmal heller als eine Zimmerlampe, dein Monitor kann aber nur einen engen Helligkeitsbereich zeigen. Ohne Tone Mapping brennt alles Helle zu derselben weißen Fläche aus. Eine filmische Tonkurve federt die hellsten Werte weich ab — wie analoger Film —, sodass ein sonniger Vorhang und eine Glühbirne Zeichnung und Farbe behalten.',
      naiveVsCraft: {
        naive: 'Das komplette Fenster brennt zu reinem Weiß aus.',
        craft: 'Der Vorhang behält seine Falten direkt neben dem strahlenden Himmel.',
      },
      insteadOf: [
        'alles brennt ins Weiße aus',
        'helle Farben werden zu flachen Flecken',
        'Lichter clippen hart',
      ],
      promptFragment:
        'Wende AgX oder ACES filmic tone mapping im linearen HDR-Raum an, damit Spitzlichter weich abrollen statt hart zu clippen oder ins Falsche abzudriften.',
      imagePrompt:
        'Stimme Spitzlichter mit sattem filmic tone mapping ab — samtiger Schulter-Rolloff im hellen Licht und tiefe, saubere Schattenkontraste.',
      triggerHighlight: 'filmic tone mapping',
      pitfall:
        'Eine einzelne gefittete RGB-Kurve ersetzt noch nicht die vollständige ACES-Farbpipeline.',
    },

    'subsurface-scattering': {
      label: 'Unterhaut-Streuung',
      summary:
        'Licht dringt in Haut, Wachs oder Blätter ein und schimmert weich wieder heraus, statt hart abzuprallen.',
      explanation:
        'Halt eine Taschenlampe hinter deine Finger, und sie leuchten warm rot; eine Kerze wirkt an den Rändern weich und durchscheinend. Das Licht dringt ins Material ein, streut im Inneren und tritt an anderer Stelle wieder aus. Ohne Subsurface Scattering wirken Gesichter wie graues Plastik oder Stein. Da rotes Licht in Haut am weitesten wandert, werden Schattenkanten subtil warm.',
      naiveVsCraft: {
        naive: 'Das ganze Gesicht bekommt einen weichen Beauty-Blur.',
        craft:
          'Das Licht wird über dem Nasenrücken weich, während Poren weiter feine Glanzlichter fangen.',
      },
      insteadOf: [
        'Haut sieht wächsern aus',
        'Ohren und Blätter wirken wie massiver Stein',
        'Gesichter wirken tot und grau',
      ],
      promptFragment:
        'Aktiviere physikalisch kalibriertes subsurface scattering (Burley SSS + Dicken-Map) für weiches organisches Gegenlicht.',
      imagePrompt:
        'Ergänze feines subsurface scattering, damit Licht durch dünne transluzente Kanten und organische Formen mit warmem innerem Glühen scheint.',
      triggerHighlight: 'subsurface scattering',
      pitfall:
        'Ein falscher Szenenmaßstab verwandelt menschliche Haut sofort in durchscheinendes Kerzenwachs.',
    },

    'bokeh-depth-of-field': {
      label: 'Tiefenschärfe & Bokeh',
      summary:
        'Hält das Hauptmotiv gestochen scharf und verwandelt den Hintergrund in weiche Lichtscheiben wie bei einer echten Linse.',
      explanation:
        'Mach ein Porträt mit offener Blende: Das Gesicht ist knackscharf, die Stadtlichter dahinter schmelzen zu runden, weichen Scheiben. Eine echte Optik fokussiert immer nur auf eine Ebene; alles davor und dahinter wird mit dem Abstand unschärfer. Die Form der unscharfen Lichtpunkte — das Bokeh — bestimmt die Blende des Objektivs.',
      naiveVsCraft: {
        naive: 'Ein gleichmäßiger Weichzeichner schneidet hart um die Figur herum.',
        craft:
          'Straßenlaternen werden zu sauberen Blendenscheiben, während die Augen gestochen scharf bleiben.',
      },
      insteadOf: [
        'die Unschärfe sieht wie ein schlechter Porträtmodus aus',
        'Hintergrundlichter werden nur zu Matsch',
        'alles im Bild ist künstlich scharf',
      ],
      promptFragment:
        'Berechne physikalische Zerstreuungskreise für bokeh depth of field mit getrennter Nah-/Fern-Unschärfe, damit Lichter im Hintergrund saubere optische Scheiben bilden.',
      imagePrompt:
        'Fokussiere gestochen scharf auf das Motiv mit geringer bokeh depth of field, die Hintergrundlichter in weiche optische Scheiben auflöst.',
      triggerHighlight: 'bokeh depth of field',
      pitfall:
        'Ein einzelner Tiefenwert pro Pixel kann den verdeckten Hintergrund hinter starker Vordergrund-Unschärfe nicht rekonstruieren.',
    },

    bloom: {
      label: 'HDR-Überstrahlung',
      summary:
        'Ein weicher Lichthof rund um wirklich helle Quellen — wie eine Straßenlaterne bei Nacht.',
      explanation:
        'Schau nachts in eine Straßenlaterne: Um die Lampe liegt ein sanfter Schleier, weil Auge und Kameralinse von allem Licht, das sie trifft, ein wenig streuen. Bloom ahmt das nach. Jeder Pixel verteilt ein paar Prozent seines Lichts um sich herum, aber nur bei den hellsten Quellen reicht es, dass du es siehst: ein enger, heller Kern und ein weiter, schwacher Schleier.',
      naiveVsCraft: {
        naive: 'Ein harter Schwellenwert zieht um jede Lampe einen grellen Neonring.',
        craft: 'Der Lichthof klingt weich und kontinuierlich mit dem Abstand ab.',
      },
      insteadOf: [
        'alles hat einen kitschigen Neon-Heiligenschein',
        'helle Lampen leuchten gar nicht richtig',
        'das ganze Bild wirkt milchig',
      ],
      promptFragment:
        'Nutze energieerhaltenden Multi-Mip physically plausible bloom (niedriger Blend 0.03–0.06, kein harter Threshold), damit nur echte HDR-Quellen strahlen.',
      imagePrompt:
        'Füge dezenten, physically plausible bloom hinzu — ein weicher optischer Lichthof nur um die hellsten Lichtquellen, niemals milchiger Dunst.',
      triggerHighlight: 'physically plausible bloom',
      pitfall:
        'Additiver Blur ohne Normierung hebt die Gesamthelligkeit an und verfälscht die Belichtung.',
    },

    pcss: {
      label: 'Kontakt-härtende Schatten',
      summary:
        'Schatten, die am Berührungspunkt messerscharf sind und mit dem Abstand weich auffächern.',
      explanation:
        'Stell einen Bleistift unter einer Lampe senkrecht auf den Tisch: Direkt an der Spitze ist der Schatten knackscharf, am oberen Ende weich und breit. Je größer die Lichtquelle und je größer der Abstand zur Fläche, desto breiter der Halbschatten. PCSS misst genau diesen Blocker-Abstand pro Pixel und passt die Unschärfe dynamisch an.',
      naiveVsCraft: {
        naive: 'Stuhlbeine und Sitzfläche werfen überall dieselbe gleichmäßig unscharfe Kontur.',
        craft:
          'Die Füße zeichnen scharf ab, während die Sitzfläche einen weichen Schattenfleck wirft.',
      },
      insteadOf: [
        'Schatten sehen wie gesprüht aus',
        'der ganze Schatten ist unnatürlich rasiermesserscharf',
        'Schatten wirken wie aufgeklebt',
      ],
      promptFragment:
        'Setze PCSS-Blocker-Suche für contact-hardening soft shadows ein: messerscharf am Kontaktpunkt, mit dem Abstand weich auslaufend.',
      imagePrompt:
        'Rendere natürliche contact-hardening soft shadows, die am Kontaktpunkt scharf bleiben und mit zunehmender Entfernung sanft weich werden.',
      triggerHighlight: 'contact-hardening soft shadows',
      pitfall: 'Nichtlineare Tiefenwerte im Abstandsverhältnis verzerren die Halbschattenbreite.',
    },

    gtao: {
      label: 'Umgebungsverdeckung',
      summary:
        'Sanfte Abdunklung in Ecken, Fugen und unter Möbeln, wohin weniger Umgebungslicht gelangt.',
      explanation:
        'Schau in die Ecke, wo zwei Wände zusammentreffen, oder auf den Boden unter dem Sofa: Dort ist es etwas dunkler, weil weniger Licht aus dem Raum eindringt. Ambient Occlusion gibt genau diesen Kontaktstellen Gewicht. GTAO schätzt diese Verdeckung direkt aus dem Tiefenpuffer, indem es misst, wie stark umliegende Geometrie den Horizont über jedem Punkt verdeckt.',
      naiveVsCraft: {
        naive: 'Jede Kontur bekommt einen schmutzigen grauen Rand.',
        craft: 'Nur enge Nischen und Fugen verlieren weiches Umgebungslicht.',
      },
      insteadOf: [
        'Ecken sehen dreckig aus',
        'Rillen und Fugen haben keine Tiefe',
        'Möbel wirken nicht richtig geerdet',
      ],
      promptFragment:
        'Berechne horizontbasiertes GTAO ambient occlusion mit Multi-Bounce-Albedo, damit Ecken Tiefe gewinnen ohne graue Schmutzränder.',
      imagePrompt:
        'Vertiefe enge Fugen, Ecken und Unterseiten mit feinem ambient occlusion, sodass Formen satt und schwer aufeinander ruhen.',
      triggerHighlight: 'ambient occlusion',
      pitfall:
        'Multipliziert man das fertige Bild mit AO, dunkelt man fälschlicherweise auch direktes Sonnenlicht ab.',
    },

    'multi-bounce-gi': {
      label: 'Mehrfach-Bouncelicht',
      summary:
        'Licht, das mehrfach von Wänden und Decken abprallt und Schatten sowie Ecken sanft aufhellt.',
      explanation:
        'Sonnenlicht durchs Fenster trifft den Boden, springt an die Decke und weiter in den Flur — deshalb sind Schatten in einem echten Zimmer niemals pechschwarz. Mit jedem Abpraller verliert das Licht etwas Energie, weil Oberflächen einen Teil schlucken. Multi-Bounce-GI simuliert mehrere dieser Sprünge statt nur einen.',
      naiveVsCraft: {
        naive: 'Das Treppenhaus fällt hinter der ersten Ecke in pechschwarzes Nichts.',
        craft: 'Der Treppenabsatz fängt noch einen leisen Lichtschimmer von der Wand auf.',
      },
      insteadOf: [
        'Ecken werden zu schwarzen Löchern',
        'das Licht hört am Türrahmen einfach auf',
        'Schatten saufen komplett ab',
      ],
      promptFragment:
        'Aktiviere energieerhaltendes multi-bounce indirect light (3+ diffuse Bounces), damit Nischen weich lesbar bleiben.',
      imagePrompt:
        'Fülle zurückliegende Ecken mit weichem multi-bounce indirect light, damit Schatten leuchtend und gestaffelt bleiben statt tot schwarz.',
      triggerHighlight: 'multi-bounce indirect light',
      pitfall:
        'Wird das gesamte angesammelte Licht pro Schritt erneut eingespeist, gewinnt der Raum unphysikalisch Energie.',
    },

    'kelvin-color-temperature': {
      label: 'Kelvin-Farbtemperatur',
      summary:
        'Ein physikalischer Wert dafür, wie warm (orange) oder kühl (blau) eine Lichtquelle wirkt.',
      explanation:
        'Kerzenlicht ist tief orange, eine Wohnzimmerlampe warm gelb, Mittagssonne neutral, ein bedeckter Himmel bläulich. Kelvin gibt dem eine exakte Zahl: rund 1900 K für Kerzen, 2700 K für Glühlampen, 6500 K für Tageslicht. Erst das Zusammenspiel aus warmen und kühlen Quellen gibt einem Raum bei Dämmerung Atmosphäre und Tiefe.',
      naiveVsCraft: {
        naive: 'Ein orangefarbener Filter färbt das gesamte Bild warm.',
        craft: 'Warmes Lampenlicht trifft auf der gleichen Buchseite auf kühles Fensterlicht.',
      },
      insteadOf: [
        'alle Lichter sind dasselbe klinische Weiß',
        'der Raum wirkt steril',
        'Lichtstimmung hat keine Tiefe',
      ],
      promptFragment:
        'Definiere jedes Licht über physikalische Kelvin color temperature (2700K–3200K warmes Hauptlicht gegen 6500K–9000K kühles Himmelslicht) für sauberen Farbkontrast.',
      imagePrompt:
        'Trenne warme und kühle Zonen mit glaubwürdiger Kelvin color temperature — bernsteinfarbenes Lampenlicht gegen kühles blaues Schattenlicht.',
      triggerHighlight: 'Kelvin color temperature',
      pitfall: 'Die Farbtemperatur allein bildet keinen Grünstich von Leuchtstoffröhren ab.',
    },

    'parallax-occlusion-mapping': {
      label: 'Tiefen-Parallax',
      summary:
        'Lässt eine flache Textur tief wirken — mit Ziegeln, die plastisch hervortreten und Fugen hinter sich verdecken.',
      explanation:
        'Gehst du an einer echten Backsteinmauer vorbei, verschwinden tiefe Mörtelfugen je nach Blickwinkel hinter den Steinen; auf einer flachen Textur bewegt sich nichts. Parallax Occlusion Mapping (POM) liest eine Höhenkarte und verschiebt den sichtbaren Texturausschnitt passend zur Kamerarichtung — echte Tiefenwirkung ganz ohne zusätzliche Polygone.',
      naiveVsCraft: {
        naive: 'Die Fugen wirken wie auf eine flache Platte gedruckt.',
        craft: 'Ziegelkanten schieben sich beim Vorbeigehen sichtbar über die vertieften Fugen.',
      },
      insteadOf: [
        'Ziegel sehen wie Tapete aus',
        'Fugen verschwinden aus schrägem Winkel',
        'die Oberfläche wirkt zu flach',
      ],
      promptFragment:
        'Ray-marche Höhenkarten mit selbstschattierendem POM für echte parallax occlusion depth auf flachen Architekturflächen.',
      imagePrompt:
        'Arbeite tiefe parallax occlusion depth in Mauerwerk, Fliesen und Reliefs heraus, sodass vertiefte Fugen sichtbar hinter erhabenen Kanten verschwinden.',
      triggerHighlight: 'parallax occlusion depth',
      pitfall:
        'Die äußere Mesh-Silhouette bleibt flach — tiefe Ausbrüche an freien Kanten müssen trotzdem modelliert werden.',
    },

    'gerstner-waves': {
      label: 'Gerstner-Wellen',
      summary: 'Meereswellen mit spitzen Kämmen und breiten, flachen Tälern — wie auf echter See.',
      explanation:
        'Beobachte einen Korken im Wasser: Er hüpft nicht nur hoch und runter, sondern beschreibt einen kleinen Kreis — oben vorwärts, im Tal zurück. Diese seitliche Bewegung staucht das Wasser am Kamm zu einer spitzen Kuppe und streckt es im Wellental breit. Gerstner-Wellen bewegen jeden Vertex genau auf dieser Kreisbahn, überlagert aus mehreren Richtungen.',
      naiveVsCraft: {
        naive: 'Parallele Sinuswellen heben und senken sich wie Kolben.',
        craft: 'Unregelmäßige Kämme neigen sich organisch in die Dünung.',
      },
      insteadOf: [
        'Wellen sehen wie rollende Schläuche aus',
        'Wasser bewegt sich nur stur auf und ab',
        'das Meer wirkt wie eine Sinuskurve',
      ],
      promptFragment:
        'Verschiebe Wasser-Vertices über summierte, multidirektionale Gerstner waves mit analytischen Normalen für spitze Kämme und breite Täler.',
      imagePrompt:
        'Forme offenes Wasser mit natürlichen Gerstner waves — sanft zugespitzte Kämme, breite Wellentäler und klare Himmelsreflexe im Streifwinkel.',
      triggerHighlight: 'Gerstner waves',
      pitfall:
        'Zu hohe Gesamtsteilheit faltet die Wasseroberfläche mit Schleifen durch sich selbst hindurch.',
    },

    // ─── Design (10) ─────────────────────────────────────────────────────────
    'concentric-border-radius': {
      label: 'Konzentrische Eckenradien',
      summary:
        'Verschachtelte Rundungen teilen einen Mittelpunkt: Innenradius = Außenradius − Abstand, damit der Spalt rundum gleich bleibt.',
      explanation:
        'Sitzt ein abgerundeter Button oder ein Bild in einer abgerundeten Karte und beide haben denselben Radius, quillt der Abstand in der Diagonale auf und klemmt an den geraden Seiten — das innere Element wirkt plump aufgeklebt. Konzentrische Ecken ziehen das Padding ab: Eine 24-px-Karte mit 8 px Abstand hält ein 16-px-Kind. Beide Bögen teilen denselben Mittelpunkt und wirken wie aus einem Guss gefräst.',
      naiveVsCraft: {
        naive:
          'Karte, Innenfläche und Chip nutzen alle 16 px Radius — in jeder Ecke beult der Abstand aus.',
        craft:
          'Außen 24 px, Padding 8 px → innen 16 px → Chip 8 px: ein gemeinsamer Mittelpunkt, rundum gleicher Spalt.',
      },
      insteadOf: [
        'die Ecken sehen komisch aus',
        'verschachtelte Karten wirken plump',
        'abgerundete Ecken quellen auf',
        'innere Rundungen passen nicht',
      ],
      promptFragment:
        'Nutze concentric border radius auf jeder verschachtelten Fläche: berechne inner radius = max(0, outer radius − padding) aus gemeinsamen Radius- und Spacing-Tokens.',
      imagePrompt:
        'Verschachtelte abgerundete Panels mit concentric border radius, bei denen jede Innenkurve denselben Mittelpunkt wie die Außenkurve teilt und der Abstand überall gleich bleibt.',
      triggerHighlight: 'concentric border radius',
      pitfall:
        'Ist das Padding größer als der Außenradius, wird die Innenecke schlicht eckig (0), nicht negativ — und bei weit entfernten Kindern wirkt erzwungene Konzentrik unnatürlich.',
    },

    'tonal-layering': {
      label: 'Tonale Ebenen',
      summary:
        'Tiefe durch fein abgestufte Hintergrundhelligkeiten statt schwerer Rahmen und Schlagschatten.',
      explanation:
        'Vergleiche eine ruhige moderne App mit einem alten Admin-Panel: Statt weißer Boxen mit grauen Rahmen auf weißem Grund liegt die Seite auf einem sanften Off-White, Karten stehen in klarem Weiß darauf, und Eingabefelder sind eine Nuance dunkler eingelassen. Im Dark Mode dreht sich das Prinzip um — höhere Ebenen werden heller. Sechs bis acht saubere Neutralstufen schaffen mühelose Tiefe.',
      naiveVsCraft: {
        naive: 'Reinweiße Karten auf reinweißer Seite, nur durch graue Rahmen getrennt.',
        craft:
          'Sanftes Off-White (L 0.97), klare weiße Karten (L 1.0), leicht vertiefte Felder (L 0.95) — Tiefe ohne eine einzige Linie.',
      },
      insteadOf: [
        'überall zu viele Rahmen und Boxen',
        'der Dark Mode wirkt matschig',
        'Flächen kleben aufeinander',
      ],
      promptFragment:
        'Erzeuge Tiefe über tonal layering: eine 3–4-stufige neutrale OKLCH-Flächenskala (Basis → Karte → Vertiefung → Popover, ΔL ≈ 0.02–0.04) plus 1-px-Haarlinien statt schwerer Rahmen und Schatten.',
      imagePrompt:
        'Baue Tiefe durch ruhiges tonal layering mit feinen neutralen Helligkeitsstufen zwischen Seitenfläche, erhöhten Karten und vertieften Eingabefeldern.',
      triggerHighlight: 'tonal layering',
      pitfall:
        'Ein rein schwarzer Hintergrund (#000) lässt keinen Platz nach unten für vertiefte Felder — starte im Dark Mode bei etwa L 0.15–0.20.',
    },

    'dark-mode-halation': {
      label: 'Dark-Mode-Höhenstufen',
      summary:
        'Tiefe im Dark Mode entsteht durch hellere hohe Flächen und eine feine obere Lichtkante — niemals #000 mit reinem #FFF.',
      explanation:
        'Schlagschatten verschwinden auf dunklem Grund, darum braucht der Dark Mode eine eigene Tiefensprache. Starte auf tiefem Tintengrau statt #000, mach jede höhere Ebene (Karte, Popover, Dialog) minimal heller und gib ihrer Oberkante einen 1-px-Lichtsaum wie bei echtem Glas. Halte Fließtext leicht abgetönt: Reines #FFF auf #000 überstrahlt und verschwimmt für viele Augen mit Astigmatismus (Halation).',
      naiveVsCraft: {
        naive:
          'Reines #000, #FFF-Text und dieselben Schatten wie im Light Mode — Ebenen verschmelzen und Text flimmert.',
        craft:
          'Tintenbasis (L ≈ 0.16), jede Ebene ca. +0.03 L heller, 1-px-Oberkante mit ~8 % Weiß, Fließtext bei L 0.92.',
      },
      insteadOf: [
        'Dark Mode wirkt flach',
        'Karten verschwinden im dunklen Hintergrund',
        'weißer Text blendet und flimmert',
        'Schatten sieht man im Dark Mode nicht',
      ],
      promptFragment:
        'Baue dark mode elevation auf tiefem Tintengrau statt #000: abgetönter Text (~L 0.92), nach oben hellere Flächen und ein feiner 1-px-Lichtsaum an der Oberkante statt unsichtbarer Schlagschatten.',
      imagePrompt:
        'Ruhiges dunkles Interface mit dark mode elevation: tiefe Tintenfläche, nach oben sanft aufgehellte Panels, ein feiner Glanzsaum entlang jeder Oberkante und weicher Off-White-Text.',
      triggerHighlight: 'dark mode elevation',
      pitfall:
        'Invertiere niemals einfach das helle Theme — und halte die Lichtkante dezent, sonst wirkt jede Karte wie billig weiß umrandet.',
    },

    'tabular-numerals': {
      label: 'Tabellenziffern',
      summary:
        'Ziffern mit identischer Breite, damit Preisspalten sauber fluchten und Timer niemals wackeln.',
      explanation:
        'Achte mal auf einen Countdown oder Börsenticker, der jede Sekunde nach links und rechts zuckt — das passiert, weil eine „1“ in fast jeder Schrift schmaler ist als eine „8“. Eine einzige CSS-Zeile (`font-variant-numeric: tabular-nums`) gibt jeder Ziffer denselben Platz: Timer stehen wie festgenagelt, und Dezimalpunkte fluchten perfekt untereinander.',
      naiveVsCraft: {
        naive:
          'Ein Countdown zittert jede Sekunde seitwärts, und Zahlen in der Tabelle tanzen im Zickzack.',
        craft:
          '`tabular-nums` auf jedem Timer, KPI und jeder Tabelle, rechtsbündig gesetzt, sodass Dezimalstellen exakt stehen.',
      },
      insteadOf: [
        'der Zähler wackelt beim Hochzählen',
        'Zahlen in der Tabelle stehen schief',
        'Preise fluchten nicht untereinander',
      ],
      promptFragment:
        'Stelle alle Live- und Vergleichszahlen mit tabular numerals (font-variant-numeric: tabular-nums) rechtsbündig in festen Dezimalspalten dar, damit beim Ticken nichts springt.',
      imagePrompt:
        'Nutze tabular numerals in Finanztabellen, KPI-Zählern und Timern, sodass jede Ziffer in sauberen senkrechten Spalten übereinandersteht.',
      triggerHighlight: 'tabular numerals',
      pitfall:
        'Im Fließtext wirken Tabellenziffern rund um die „1“ löchrig — bleib dort bei Proportionalziffern.',
    },

    'fitts-law': {
      label: 'Fittssches Gesetz',
      summary:
        'Größere, nähere Buttons triffst du schneller und sicherer; winzige, weit entfernte führen zu Fehlklicks.',
      explanation:
        'Versuch im Gehen mal ein winziges 16-px-„×“ in der Ecke eines Popups zu treffen — du tippst zweimal daneben und schließt das Falsche. Genau das beschreibt Fitts’s Law: Je kleiner und weiter weg ein Ziel ist, desto schwerer wird der Treffer. Mach Touch-Ziele mindestens 44×44 pt groß (das Icon darf klein bleiben, die unsichtbare Trefferfläche nicht), setze Hauptaktionen nah an Daumen oder Cursor und nutze Bildschirmränder.',
      naiveVsCraft: {
        naive: 'Ein 16-px-Schließen-Icon mit exakter 16-px-Klickbox weit außen in der Modal-Ecke.',
        craft:
          'Dasselbe feine 16-px-Icon in einer großzügigen 44-px-Trefferfläche, Hauptaktionen direkt in Griffweite.',
      },
      insteadOf: [
        'schwer zu treffen',
        'ich klicke ständig daneben',
        'fühlt sich fummelig an',
        'Buttons sind zu klein',
      ],
      promptFragment:
        'Dimensioniere und platziere alle Bedienelemente nach Fitts’s law: ≥ 44 px Trefferflächen mit unsichtbarem Padding, Hauptaktionen im Cursorfluss oder am Rand, destruktive Aktionen klar abgesetzt.',
      triggerHighlight: 'Fitts’s law',
      pitfall:
        'Destruktive Aktionen groß und nah zu platzieren beschleunigt nur Fehler — Fitts’s Law sagt dir auch, „Löschen“ auf Abstand zu halten.',
    },

    'optical-alignment': {
      label: 'Optischer Ausgleich',
      summary:
        'Formen so ausrichten, dass sie fürs Auge mittig wirken — auch wenn die Pixelwerte etwas anderes sagen.',
      explanation:
        'Setzt du ein Play-Dreieck ▶ mathematisch exakt in die Mitte eines Kreises, wirkt es nach links gerutscht, weil der Großteil seiner Masse an der flachen Kante sitzt. Optischer Ausgleich schiebt es um 1–3 px nach rechts, bis das Auge Ruhe meldet. Dasselbe gilt für runde neben quadratischen Icons. Einmal sauber nach Augenmaß korrigieren und fest in die Komponente einbauen.',
      naiveVsCraft: {
        naive:
          'Icon per Flexbox an seiner SVG-ViewBox zentriert; das Play-Dreieck kippt nach links, der Pfeil klebt am Text.',
        craft:
          'Dreieck um ~1/6 der Breite nach rechts gerückt, Icon-Text-Abstände pro Glyphe abgestimmt und direkt in der Komponente verankert.',
      },
      insteadOf: [
        'Buttons wirken schief zentriert',
        'das Play-Icon sitzt nicht in der Mitte',
        'Icons stehen nicht sauber auf der Textzeile',
      ],
      promptFragment:
        'Nutze optical alignment statt sturer Bounding-Box-Zentrierung: rücke gerichtete Dreiecke um ~w/6 nach rechts und gleiche Icon-Text-Grundlinien optisch aus.',
      imagePrompt:
        'Verwende präzises optical alignment bei gerichteten Icons und Buttons, sodass Formen nach visuellem Gewicht statt nach starrer Bounding-Box sitzen.',
      triggerHighlight: 'optical alignment',
      pitfall:
        'Schiebe niemals jede einzelne Instanz per Margin zurecht — der Ausgleich gehört ins Icon oder die Komponente, sonst bricht er beim nächsten Refactor.',
    },

    'visual-hierarchy': {
      label: 'Visuelle Hierarchie',
      summary: 'Sofort klar machen, worauf der Blick zuerst, als Zweites und zuletzt fällt.',
      explanation:
        'Ein Blick auf ein gutes Plakat reicht: Zuerst liest du die Überschrift, dann das Bild, dann das Kleingedruckte. Visuelle Hierarchie ist genau diese geplante Reihenfolge — gebaut aus Kontrast, Größe, Gewicht, Position und Weißraum. Jeder Screen braucht genau einen klaren Schwerpunkt. Wenn alles fett und laut ist, sticht nichts mehr hervor. Meist hilft es mehr, Nebensachen leiser zu drehen.',
      naiveVsCraft: {
        naive:
          'Titel, Preis, CTA und Badges sind alle fett und knallig — das Auge springt ziellos hin und her.',
        craft:
          'Ein kontrastreicher CTA, ein klarer Titel, Metadaten bei 60 % Kontrast — selbst unscharf bleibt die Reihenfolge sofort lesbar.',
      },
      insteadOf: [
        'mach es knalliger',
        'ich weiß nicht, wo ich zuerst hinschauen soll',
        'alles wirkt gleich wichtig',
        'der Screen ist zu unruhig',
      ],
      promptFragment:
        'Schaffe klare visual hierarchy: genau ein dominanter Schwerpunkt pro Ansicht, 2–3 sekundäre Anker und ruhige Metadaten, die den Blinzeltest bestehen.',
      imagePrompt:
        'Baue eine klare visual hierarchy mit genau einer unverkennbaren Hauptaktion, prägnanter Überschrift und zurückhaltenden Metadaten.',
      triggerHighlight: 'visual hierarchy',
      pitfall:
        'Hierarchie mit noch mehr Farbe retten zu wollen ist eine Falle — schlechte Hierarchie reparierst du fast immer, indem du Betonung wegnimmst.',
    },

    'typographic-measure': {
      label: 'Zeilenlänge & Maß',
      summary:
        'Wie lang eine Textzeile läuft — rund 10–12 Wörter pro Zeile lesen sich am angenehmsten.',
      explanation:
        'Eine Zeitungsspalte liest sich leicht; Text über die volle Breite eines Monitors ermüdet sofort, weil dein Auge beim Rücksprung die nächste Zeile verliert. Zu kurze Zeilen dagegen zerhacken den Lesefluss. Die klassische Zeilenlänge (Measure) liegt bei 45–75 Zeichen — rund 66 Zeichen sind der Sweet Spot. Im Web begrenzt du Fließtext einfach mit `max-width: 65ch`.',
      naiveVsCraft: {
        naive: 'Artikeltext läuft über volle 1440 px — 180 Zeichen pro Zeile.',
        craft:
          'Fließtext bei 65ch begrenzt mit Zeilenhöhe 1.5–1.6; breite Tabellen und Bilder brechen sauber aus der Spalte aus.',
      },
      insteadOf: [
        'Textwand',
        'der Text ist anstrengend zu lesen',
        'ich verliere ständig die Zeile',
      ],
      promptFragment:
        'Setze Fließtext auf eine typographic measure von 60–75 Zeichen (max-width: 66ch) mit 1.5–1.6 Zeilenhöhe im 4-px-Grundlinienraster, mobil ~45ch statt Rand-zu-Rand.',
      imagePrompt:
        'Setze eine angenehme typographic measure mit mittelbreiten redaktionellen Textspalten, die niemals von Rand zu Rand über breite Screens laufen.',
      triggerHighlight: 'typographic measure',
      pitfall:
        'Zeilenlängen-Regeln gelten für Fließtext — 65ch auf Tabellenzellen, Labels oder Codeblöcke anzuwenden verschenkt nur Platz.',
    },

    'apca-perceptual-contrast': {
      label: 'Wahrnehmungskontrast',
      summary:
        'Eine Kontrastprüfung, die misst, wie lesbar Text für menschliche Augen wirklich ist.',
      explanation:
        'Ältere WCAG-2-Checks winken grauen Text auf schwarzem Grund durch, den man kaum entziffern kann, und lassen weißen Text auf Orange durchfallen, der bestens lesbar ist. APCA bewertet Kontrast wie das menschliche Auge: Es unterscheidet Hell-auf-Dunkel von Dunkel-auf-Hell und berücksichtigt Schriftgröße und -gewicht. Der Lc-Wert gibt klare Zielmarken — ca. Lc 90 für langen Fließtext, Lc 75 Minimum, Lc 60 für größere UI-Texte.',
      naiveVsCraft: {
        naive:
          'Jedes Paar wird stur gegen „4.5:1“ geprüft; dünnes 13-px-Grau auf Dunkel besteht auf dem Papier und versagt am Screen.',
        craft:
          'Jede Textrolle hat einen eigenen Lc-Zielwert passend zu Größe und Gewicht; Dark-Mode-Tokens werden separat abgestimmt.',
      },
      insteadOf: [
        'besteht den Kontrasttest, ist aber kaum lesbar',
        'Text im Dark Mode wirkt matschig',
        'graue Beschriftungen verschwinden',
      ],
      promptFragment:
        'Prüfe Text mit APCA perceptual contrast (Lc ≥75 Fließtext, ≥60 UI-Labels, ≥45 Überschriften) und bewerte Hell- und Dunkel-Polarität getrennt.',
      imagePrompt:
        'Sorge für mühelose Lesbarkeit durch APCA perceptual contrast, damit Fließtext, Labels und Überschriften im Hell- wie im Dunkelmodus klar stehen.',
      triggerHighlight: 'APCA perceptual contrast',
      pitfall:
        'APCA ist noch kein verbindlicher Rechtsstandard — für Compliance immer WCAG 2.x AA einhalten und APCA als strengere Sichtprüfung obendrauf nutzen.',
    },

    'oklch-color-space': {
      label: 'Wahrnehmungs-Farbraum',
      summary:
        'Ein Farbraum, in dem derselbe Helligkeitswert bei Gelb und Blau tatsächlich gleich hell wirkt.',
      explanation:
        'Stell Gelb und Blau in HSL auf „50 % Helligkeit“, und Gelb strahlt grell, während Blau fast dunkel absäuft — Paletten wirken sofort unausgewogen. OKLCH löst genau das: L steht für wahrgenommene Helligkeit, C für Farbigkeit, H für den Farbton. So entstehen gleichmäßige Farbskalen, ausgewogene Statusfarben und Verläufe ohne schmutzig graue Mitte.',
      naiveVsCraft: {
        naive:
          'Statusfarben teilen hsl(…, 70%, 50%): Gelb blendet, Blau säuft ab, Verläufe werden dazwischen grau.',
        craft:
          'Tokens als oklch(L C H) mit gleichem L pro Stufe; Verläufe mit `in oklch`; Chroma pro Farbton sauber im Gamut begrenzt.',
      },
      insteadOf: [
        'die Farbpalette wirkt unausgewogen',
        'der Farbverlauf wird in der Mitte matschig',
        'Gelb ist viel zu grell im Vergleich zu Blau',
      ],
      promptFragment:
        'Erstelle Farbskalen im OKLCH color space: stufe Helligkeit L gleichmäßig, halte L über semantische Farbtöne konsistent und interpoliere Verläufe in oklch.',
      imagePrompt:
        'Harmonisiere Farbpaletten im wahrnehmungsgerechten OKLCH color space, sodass gleichrangige Badges und Akzente über alle Farbtöne hinweg gleich hell wirken.',
      triggerHighlight: 'OKLCH color space',
      pitfall:
        'Sehr gesättigte OKLCH-Werte clippen auf älteren sRGB-Monitoren stillschweigend — Gamut prüfen und Fallback mitdenken.',
    },

    // ─── Game Feel (5) ───────────────────────────────────────────────────────
    'modular-assets': {
      label: 'Modulare Baukästen',
      summary:
        'Level-Bauteile auf einem gemeinsamen Raster, die wie LEGO nahtlos ineinanderrasten.',
      explanation:
        'LEGO-Steine passen immer zusammen, weil sie denselben Noppenabstand teilen. Modulare Level-Art funktioniert genauso: Wände, Böden, Türen und Ecken sitzen auf einem festen Raster (z. B. 4 m) mit Pivot an der Rasterecke. So baut ein kleines Set aus rund 40 Teilen ganze Stadtviertel ohne Spalten — Varianten und Zierleisten brechen sichtbare Wiederholungen auf.',
      naiveVsCraft: {
        naive: 'Einzelanfertigungen pro Raum mit sichtbaren Spalten und Z-Fighting.',
        craft: 'Rastergenaue Baukästen mit versteckten Nähten und gezielten Varianten.',
      },
      insteadOf: [
        'eintönige graue Kästen',
        'Level lassen sich kaum umbauen',
        'Teile schließen nicht sauber an',
        'alles sieht nach Copy-Paste aus',
      ],
      promptFragment:
        'Nutze global modular assets auf einem gemeinsamen Snap-Raster mit Eck-, Zier- und Varianten-Teilen, damit Welten nahtlos zusammenwachsen.',
      imagePrompt:
        'Baue die Umgebung aus global modular assets — wiederkehrende Architekturmodule auf einem gemeinsamen Raster mit feiner Variation und ohne sichtbare Nähte.',
      triggerHighlight: 'global modular assets',
      pitfall:
        'Zu wenige Bruch- und Variantenteile lassen das Raster schon nach einem einzigen Korridor offensichtlich wirken.',
    },

    'negative-fill': {
      label: 'Negative Aufhellung',
      summary:
        'Etwas Schwarzes neben dem Motiv schluckt reflektiertes Licht, und die Schattenseite wird dunkler, ohne dass jemand eine Lampe anfasst.',
      explanation:
        'In einem hellen Raum wirken die Wände wie schwache Lampen: Sie werfen Licht in jeden Schatten zurück, und ein Gesicht wird flach. Filmteams stellen deshalb auf der Schattenseite eine schwarze Fahne oder ein schwarzes Tuch knapp außerhalb des Bildes auf. Die Wand dahinter erreicht das Gesicht nicht mehr, der Schatten wird tiefer und der Wangenknochen erscheint. Die helle Seite ändert sich kaum, denn ihr Licht kommt von der Lampe. Beginne etwa zwei Blenden unter der hellen Seite und schieb das Schwarz näher heran oder weiter weg.',
      naiveVsCraft: {
        naive: 'Die Wände füllen den Schatten, beide Wangen sind fast gleich hell.',
        craft:
          'Die Schattenwange liegt zwei Blenden unter der hellen; helle Wange und Wand bleiben, wie sie waren.',
      },
      insteadOf: [
        'das Gesicht hat keine Form',
        'das Licht ist flach, obwohl ich mehr Lampen gesetzt habe',
        'Schatten wirken grau und milchig',
      ],
      promptFragment:
        'Setze negative fill auf der Schattenseite ein: eine große schwarze, matte Tafel knapp außerhalb des Bildes, die Umgebungs- und Reflexlicht abhält; das Hauptlicht bleibt unverändert, keine zusätzliche Lampe.',
      imagePrompt:
        'Nutze negative fill: Eine schwarze Fläche knapp außerhalb des Bildes schluckt das reflektierte Licht, sodass die Schattenseite tief und plastisch wird und die helle Seite gleich bleibt.',
      triggerHighlight: 'negative fill',
      pitfall:
        'Wer stattdessen das Umgebungslicht senkt, macht das ganze Bild dunkler. Negative Fill wirkt nur auf einer Seite und braucht Reflexlicht zum Wegnehmen: In einem schwarzen Raum passiert nichts.',
    },
    'family-of-angles': {
      label: 'Winkelfamilie',
      summary:
        'Alle Positionen, von denen aus sich eine Lampe in einer glänzenden Fläche direkt in die Kamera spiegelt.',
      explanation:
        'Poliertes Metall hat keine eigene Helligkeit. Es zeigt, was dort steht, wo der Blick der Kamera nach dem Abprallen landet. Zieh Linien von der Kamera zu beiden Enden der Fläche und spiegle sie: Es entsteht ein Keil im Raum, die Winkelfamilie. Eine Lampe im Keil lässt das Metall leuchten. Eine Lampe außerhalb spiegelt sich in ebenem, poliertem Metall nicht, egal wie stark sie ist; es zeigt dann den Rest des Raums. Plane also rückwärts von der Kamera aus: Fülle den Keil mit einer großen weichen Quelle für helles Metall, halte ihn leer gegen Blendung, oder lass die Kante der Quelle darin enden, wenn du einen weichen Verlauf willst.',
      naiveVsCraft: {
        naive:
          'Eine starke Lampe steht neben dem Keil: Die Klinge bleibt schwarz, obwohl die Zitrone daneben gut beleuchtet ist.',
        craft:
          'Dieselbe Lampe rückt in den Keil, und die Klinge wird von einem Ende zum anderen hell.',
      },
      insteadOf: [
        'das Metall wirkt flach und grau',
        'da ist ein hässlicher Reflex, und Licht verschieben hilft nicht',
        'der Bildschirm spiegelt überall',
      ],
      promptFragment:
        'Beleuchte die glänzende Fläche über ihre family of angles: Berechne, was die Kamera darin gespiegelt sieht, setze eine große Softbox so, dass ihre Kante in dieser Zone liegt und einen weichen Verlauf ergibt, und halte alle anderen Lichter draußen.',
      imagePrompt:
        'Beleuchte die glänzende Fläche über ihre family of angles: Eine große Softbox spiegelt sich darin als heller, weicher Verlauf mit sauberem Abfall, ohne verirrte Glanzpunkte.',
      triggerHighlight: 'family of angles',
      pitfall:
        'Die Zone wandert mit der Kamera. Ein Glanz, der für eine Ansicht passt, ist in der nächsten weg, und eine gewölbte Fläche sieht fast den ganzen Raum und braucht sehr große Quellen.',
    },
    'shift-lens': {
      label: 'Shift-Objektiv',
      summary:
        'Das Objektiv wandert nach oben, die Kamera bleibt gerade: Hohe Gebäude stehen aufrecht, statt nach hinten zu kippen.',
      explanation:
        'Richte die Kamera auf ein hohes Haus nach oben, und seine Wände neigen sich zueinander, weil der Sensor nicht mehr parallel zu ihnen steht. Ein Shift-Objektiv lässt die Kamera gerade und schiebt nur die Linse hoch. So kommt das Dach ins Bild, und jede Senkrechte bleibt senkrecht. Architekturfotografen arbeiten so, deshalb wirken ihre Bilder ruhig. In 3D ist das eine außermittige Projektionsmatrix: Neigung null, Kamera auf etwa 1,6 m, Frustum nach oben verschoben.',
      naiveVsCraft: {
        naive:
          'Die Kamera kippt nach oben, damit das Dach ins Bild passt, und das Haus scheint nach hinten zu fallen.',
        craft:
          'Die Kamera bleibt gerade, das Objektiv wandert hoch, und die Wände laufen parallel zum Bildrand.',
      },
      insteadOf: [
        'das Gebäude sieht aus, als würde es umfallen',
        'das Architektur-Rendering wirkt amateurhaft',
        'der Raum ist verzerrt, obwohl das Modell stimmt',
      ],
      promptFragment:
        'Baue das Bild wie mit einem shift lens: Kamera gerade auf etwa 1,6 m, Neigung null, das Gebäude kommt über eine vertikale Verschiebung der Projektion (außermittiges Frustum) ins Bild, alle Senkrechten bleiben parallel zum Rand; keine Miniatur-Unschärfe.',
      imagePrompt:
        'Fotografiere es wie mit einem shift lens: Augenhöhe, Kamera exakt gerade, alle Senkrechten aufrecht und parallel zum Bildrand, alles scharf, kein Miniatureffekt.',
      triggerHighlight: 'shift lens',
      pitfall:
        'Viele kennen Tilt-Shift als die Unschärfe, die Straßen zu Spielzeug macht. Das ist der Tilt, nicht der Shift. Sehr viel Shift dehnt die Spitze des Gebäudes, und eine dramatische Froschperspektive will ihre stürzenden Linien vielleicht behalten.',
    },
    'primary-secondary-tertiary-forms': {
      label: 'Primäre, sekundäre, tertiäre Formen',
      summary:
        'Erst die große Masse, dann die mittleren Formen darauf und erst danach die feinen Oberflächendetails.',
      explanation:
        'Bildhauer arbeiten in drei Durchgängen. Primäre Formen sind die großen Massen, die die Silhouette bilden. Sekundäre Formen sind die mittleren, die erklären, wie etwas gebaut ist: Platten, Falten, Brauen, Gelenke. Tertiäre Formen sind die feine Oberfläche: Schuppen, Poren, Kratzer. Modelle aus Code oder KI springen gern vom ersten direkt zum dritten Durchgang, ein glatter Klumpen voller Rauschen. Die fehlende Mitte lässt sie billig aussehen, und noch mehr feines Detail ersetzt sie nicht.',
      naiveVsCraft: {
        naive: 'Ein glatter Körper, überall mit Schuppen und Kratzern bedeckt.',
        craft:
          'Panzerplatten, Brauen, Halsfalten und Zehen vermitteln zwischen großer Form und feiner Struktur.',
      },
      insteadOf: [
        'viele Details, und es sieht trotzdem billig aus',
        'es wirkt wie ein glatter Klumpen mit Rauschen',
        'wie ein Grundkörper mit aufgeklebter Textur',
      ],
      promptFragment:
        'Modelliere das in primary, secondary and tertiary forms: Lege zuerst die Silhouette fest, dann die mittleren Bauformen, dann feine Details nur an ausgewählten Stellen; spring nicht vom Grundkörper direkt zum Oberflächenrauschen.',
      imagePrompt:
        'Zeige klare primary, secondary and tertiary forms: eine starke einfache Silhouette, mittlere Formen, die den Aufbau erklären, und feine Details nur an wenigen ausgewählten Stellen.',
      triggerHighlight: 'primary, secondary and tertiary forms',
      pitfall:
        'Feine Details überall verdecken die mittleren Formen wieder. Lass ruhige Flächen und beurteile die ersten zwei Durchgänge in schlichtem grauem Ton, bevor eine Textur daraufkommt.',
    },
    notan: {
      label: 'Notan',
      summary:
        'Reduziere das ganze Bild zuerst auf flache dunkle und helle Formen und mach nur weiter, wenn diese Anordnung schon trägt.',
      explanation:
        'Notan ist ein japanisches Wort für das Gleichgewicht von Dunkel und Hell. Maler benutzen es als Plan: Vor Farbe und Detail wird jede Fläche dem Dunkel oder dem Hell zugeordnet, und benachbarte Flächen gleichen Tons werden zu wenigen großen Formen verbunden. Ist diese Skizze in zwei Tönen schon spannend, trägt das Bild durch den ganzen Raum und als Vorschaubild. Zerfällt sie in Krümel, rettet es keine Farbe. Ein fertiges Bild prüfst du genauso: Teile es an einer Helligkeit und zähle die Formen.',
      naiveVsCraft: {
        naive: 'Mittagslicht zerlegt die Aussicht in Dutzende kleiner dunkler und heller Inseln.',
        craft:
          'Gegen die tiefe Sonne werden Bäume und Ufer zu einer dunklen Form, Wasser und Himmel zu einer hellen.',
      },
      insteadOf: [
        'als Vorschaubild ist es nur Matsch',
        'viel los, aber nichts sticht heraus',
        'die Farben sind schön, das Bild ist trotzdem schwach',
      ],
      promptFragment:
        'Beginne mit einem notan in zwei Tonwerten: wenige große, zusammenhängende dunkle und helle Formen, ein Ton überwiegt; füge dann Farbe und Detail hinzu, ohne diese Gruppen aufzubrechen, und zeig mir die Fassung mit Schwellenwert.',
      imagePrompt:
        'Komponiere aus einem notan in zwei Tonwerten: wenige große, zusammenhängende dunkle Formen gegen wenige große helle, ein Ton überwiegt klar, lesbar in Vorschaugröße.',
      triggerHighlight: 'notan',
      pitfall:
        'Es ist ein Plan vor dem Bild, kein Filter danach. Genau halb dunkel und halb hell wirkt meist unruhig, also lass eine Seite gewinnen.',
    },
    'lost-and-found-edges': {
      label: 'Verlorene und gefundene Kanten',
      summary:
        'Teile eines Umrisses verschmelzen mit dem Hintergrund und tauchen anderswo wieder auf; das Auge ergänzt die Form.',
      explanation:
        'Ein Umriss, der rundum gleich deutlich ist, wirkt wie mit der Schere ausgeschnitten. Maler lassen ihn los, wo Motiv und Hintergrund denselben Tonwert haben, und holen ihn scharf zurück, wo du hinsehen sollst. Den fehlenden Teil ergänzt das Auge selbst, und die Figur sitzt im Raum statt obendrauf. Dafür leuchtest du von der Seite und stimmst den Hintergrund auf den Ton der Schattenseite ab.',
      naiveVsCraft: {
        naive:
          'Licht von der Kamera zieht einen gleichmäßigen Umriss um den ganzen Kopf, wie bei einem Aufkleber.',
        craft:
          'Das beleuchtete Profil ist scharf, Hinterkopf und hintere Schulter versinken im Dunkel.',
      },
      insteadOf: [
        'es wirkt ausgeschnitten und aufgeklebt',
        'alles ist gleich scharf',
        'es sieht aus wie ein Aufkleber und nicht wie ein Teil der Szene',
      ],
      promptFragment:
        'Arbeite mit lost and found edges: Lass die Schattenseite in einen Hintergrund mit gleichem Tonwert übergehen und halte die schärfste, kontrastreichste Kante am Blickpunkt; kein gleichmäßiger Rand rundherum.',
      imagePrompt:
        'Male es mit lost and found edges: Die Schattenseite löst sich in einem ebenso dunklen Hintergrund auf, während die Kante am Blickpunkt scharf und hell bleibt.',
      triggerHighlight: 'lost and found edges',
      pitfall:
        'Heb es dir für Bilder und große Szenen auf. Wer ein Objekt sofort finden muss, braucht den ganzen Umriss, und dafür ist das Rim Light da.',
    },
    tangents: {
      label: 'Berührende Umrisse',
      summary:
        'Umrisse, die sich nur gerade berühren oder decken: Die Tiefe geht verloren, und getrennte Dinge wirken verbunden.',
      explanation:
        'Streift die Kante eines Gegenstands nur die Kante eines anderen, erkennt das Auge nicht, was vorne ist, und klebt beide zusammen: Eine Lampe wird zum Hut, ein Horizont balanciert einen Ball. Illustratoren nennen das eine Tangente und suchen in jeder Skizze danach. Die Lösung ist, dich zu entscheiden: entweder klar überlappen oder klar Abstand lassen. Meist genügt ein Schritt der Kamera zur Seite, weil Nahes und Fernes sich verschieden stark verschieben.',
      naiveVsCraft: {
        naive: 'Der Lampenschirm sitzt genau auf ihrem Haar, als würde sie ihn tragen.',
        craft:
          'Ein Schritt zur Seite, und zwischen beiden liegt klar die Wand; der Raum hat wieder Tiefe.',
      },
      insteadOf: [
        'die Lampe wächst ihr scheinbar aus dem Kopf',
        'am Bildaufbau stört mich etwas, und ich weiß nicht, was',
        'ich sehe nicht, was vorne steht',
      ],
      promptFragment:
        'Prüfe diese Komposition auf visual tangents: Überall, wo zwei Umrisse oder ein Umriss und der Bildrand sich kaum berühren oder decken, verschiebe Objekt oder Kamera, bis sie klar überlappen oder klar getrennt sind; liste auf, was du behoben hast.',
      imagePrompt:
        'Vermeide visual tangents: keine Umrisse, die sich nur gerade berühren oder decken; jedes Objekt überlappt das hintere deutlich oder steht deutlich getrennt von ihm und vom Bildrand.',
      triggerHighlight: 'visual tangents',
      pitfall:
        'Schreib „visual tangents“, sonst greift ein Coding-Agent zur Trigonometrie. Und prüfe nach jeder Kamerabewegung neu, denn eine behobene Stelle kann die nächste erzeugen.',
    },
    counterchange: {
      label: 'Tonwertwechsel',
      summary:
        'Ein Gegenstand wechselt entlang seiner Länge von hell vor dunkel zu dunkel vor hell und bleibt so überall lesbar.',
      explanation:
        'Ein hoher Gegenstand steht oft vor zwei Hintergründen, unten dunkler Wald, oben heller Himmel. Hat er von oben bis unten denselben Tonwert, verschwindet er zwangsläufig vor einem davon. Counterchange dreht das um: hell, wo der Hintergrund dunkel ist, dunkel, wo er hell ist, dazwischen ein kurzer weicher Übergang. Maler suchen dafür einen Grund in der Szene, etwa den Schatten einer Wolke. Das leistet, was ein Umriss leistet, ohne dass einer gezeichnet wird.',
      naiveVsCraft: {
        naive: 'Der weiße Turm hebt sich vom Wald ab und verschwindet im blassen Himmel.',
        craft:
          'Ein Wolkenschatten macht die Spitze dunkel, und der Turm steht klar vor Wald und Himmel.',
      },
      insteadOf: [
        'auf halber Höhe verschwindet das Motiv',
        'ich musste einen Umriss ergänzen, damit man es sieht',
        'es ist flach, alles liegt auf einer Ebene',
      ],
      promptFragment:
        'Nutze counterchange an der wichtigsten senkrechten Form: unten hell vor dunklem Grund, oben dunkel vor hellem Himmel, mit einem kurzen weichen Übergang; füge keinen Umriss hinzu.',
      imagePrompt:
        'Nutze counterchange: Das Hauptmotiv ist hell, wo der Hintergrund dunkel ist, und dunkel, wo er hell ist, mit einem kurzen weichen Übergang entlang seiner Länge und ohne Umriss.',
      triggerHighlight: 'counterchange',
      pitfall:
        'Beschreibe den Wechsel neben dem Wort: Außerhalb der Malerei kennt es kaum jemand, und in der Heraldik meint es ein Muster mit vertauschten Farben. Ein Wechsel mitten im Gesicht oder im Logo beschädigt genau das, was du zeigen willst.',
    },
    hitstop: {
      label: 'Treffer-Freeze',
      summary:
        'Das Spiel friert beim Einschlag für wenige Frames ein, damit jeder Schlag spürbar Gewicht bekommt.',
      explanation:
        'Denk an einen Baseballschläger beim Aufprall auf den Ball: Für einen winzigen Augenblick scheint die Zeit zu stehen. Schnelle Angriffe fliegen sonst zwischen zwei Frames durch das Ziel hindurch, ohne dass das Auge den Kontakt erfasst. Hitstop hält Angreifer und Ziel für 3–10 Frames fest, bevor die Reaktion losbricht — genau das verkauft Wucht.',
      naiveVsCraft: {
        naive: 'Das Ziel fliegt weg, bevor der Treffer überhaupt lesbar war.',
        craft: 'Die Pose verharrt kurz unter Spannung und löst sich dann explosiv.',
      },
      insteadOf: [
        'Kämpfe fühlen sich gewichtslos an',
        'kein Gewicht im Schlag',
        'Schläge gehen einfach durch Luft',
      ],
      promptFragment:
        'Baue 4 Frames hitstop ein (65 ms Treffer-Freeze für Angreifer und Ziel), während Funken und gedämpftes Kamera-Trauma weiterlaufen.',
      imagePrompt:
        'Friere den Einschlag-Moment mit einer scharfen hitstop-Pose, Kontaktblitz, kinetischer Druckwelle und sprühenden Funken ein.',
      triggerHighlight: 'hitstop',
      pitfall:
        'Wiederholte Overlap-Events können den Freeze endlos neu auslösen — sauber pro Treffer entprellen.',
    },

    'coyote-time': {
      label: 'Kanten-Kulanzzeit',
      summary: 'Lässt dich noch einen Sekundenbruchteil nach dem Verlassen einer Kante abspringen.',
      explanation:
        'Wie Wile E. Coyote, der über die Klippe rennt und kurz in der Luft hängt, bekommt der Spieler nach dem Verlassen einer Plattform ein paar Frames Kulanz. Menschen drücken fast immer einen Hauch zu spät; ohne Coyote Time fühlt sich die Steuerung unfair an. Starte beim Bodenverlust einen kurzen Timer (~0,1 s) und erlaube in diesem Fenster genau einen Sprung.',
      naiveVsCraft: {
        naive: 'Ein Tick zu spät gedrückt bedeutet sofortiger Absturz.',
        craft: 'Der letzte Schritt über die Kante zählt noch sauber als Absprung.',
      },
      insteadOf: [
        'Springen fühlt sich unfair an',
        'das Spiel frisst meinen Sprung an der Kante',
        'Steuerung wirkt unversöhnlich',
      ],
      promptFragment:
        'Ergänze 100 ms coyote time nach dem Verlassen von Kanten, kombiniert mit einem 100-ms-Sprungpuffer kurz vor der Landung.',
      imagePrompt:
        'Halte einen dynamischen coyote time-Absprung knapp hinter einer Plattformkante fest, mit einer knackigen Staubwolke hinter der Ferse.',
      triggerHighlight: 'coyote time',
      pitfall:
        'Startet der Timer auch bei einem bewussten Absprung, schenkst du dem Spieler versehentlich einen Doppelsprung.',
    },
    'compression-and-release': {
      label: 'Enge und Öffnung',
      summary:
        'Führ Menschen kurz vor einem großen Raum durch etwas Niedriges und Dunkles, und der große Raum wirkt riesig.',
      explanation:
        'Frank Lloyd Wright hielt seine Eingänge niedrig und dunkel, damit das Wohnzimmer dahinter förmlich aufspringt. Größe beurteilen wir im Vergleich zu dem Ort, an dem wir gerade noch waren. Wenn eine Halle nicht beeindruckt, lass also die Halle in Ruhe und mach kleiner, was davor liegt: Decke runter, Wände enger, Licht gedämpft, und dann öffnet sich alles drei an einer einzigen Schwelle. Zur Kontrolle zeichnest du auf, wie viel Raum man bei jedem Schritt sieht. Die Linie sollte absinken und dann springen.',
      naiveVsCraft: {
        naive: 'Die Halle wirkt nicht, also wird sie höher und breiter und wirkt immer noch nicht.',
        craft:
          'Die Halle bleibt gleich groß. Ein niedriger, enger, dunkler Gang davor macht die Arbeit.',
      },
      insteadOf: [
        'die große Halle wirkt gar nicht groß',
        'ich habe den Raum vergrößert und er beeindruckt trotzdem nicht',
        'beim Durchlaufen fühlt sich alles gleich an',
        'es gibt keinen Wow-Moment',
      ],
      promptFragment:
        'Setze compression and release vor den Hauptraum: ein niedriger, enger, dunkler Gang verdeckt ihn, dann öffnen sich Höhe, Breite und Licht an einer einzigen Schwelle. Den Hauptraum selbst nicht vergrößern.',
      imagePrompt:
        'Zeige compression and release: Im Vordergrund rahmt ein niedriger, dunkler, enger Gang eine helle Öffnung in einen hohen, weiten, sonnigen Raum, darin eine winzige Figur als Maßstab.',
      triggerHighlight: 'compression and release',
      pitfall:
        'Nicht jeder große Raum kann eine Überraschung sein, lass ruhige Strecken dazwischen. In einem Kampfspiel kann gerade die offene Seite bedrohlich sein, und ein zu langer oder zu enger Gang nervt nur.',
    },
    weenie: {
      label: 'Landmarke, die zieht',
      summary:
        'Ein weithin sichtbares Wahrzeichen, das Menschen anzieht und ihnen sagt, wo sie gerade sind.',
      explanation:
        'So nannte Walt Disney das Schloss am Ende der Main Street, nach dem Würstchen, mit dem ein Trainer einen Hund über das Filmset lockt. Menschen gehen auf das Interessante zu, das sie sehen können. Gib ihnen eine Landmarke, die sich von allem ringsum abhebt, prüf, ob man sie vom Eingang und von jeder Kreuzung aus sieht, und sie finden ohne Pfeile hin. Lass sie kurz verschwinden und näher wieder auftauchen, und zeig bei der Ankunft die nächste.',
      naiveVsCraft: {
        naive:
          'Jede Straße sieht gleich aus, also kommen Pfeile, Minikarte und Leuchtspur obendrauf.',
        craft:
          'Ein Turm ragt klar über die Dächer. An jeder Kreuzung schauen die Leute hoch und wissen, wo es langgeht.',
      },
      insteadOf: [
        'ich verlaufe mich ständig',
        'ich wusste nicht, wo ich als Nächstes hin soll',
        'die Karte ist groß, aber nichts zieht mich an',
        'wir mussten überall Pfeile aufstellen',
      ],
      promptFragment:
        'Führe Menschen mit einem level-design weenie statt mit Markierungen: eine kontrastreiche Landmarke, sichtbar vom Eingang und von jeder Kreuzung, unterwegs kurz verdeckt und dann näher wieder da, und bei der Ankunft ist schon die nächste zu sehen.',
      imagePrompt:
        'Bau den Ort um einen level-design weenie: eine hohe, kontrastreiche Landmarke ragt am Ende des Hauptwegs klar über alles hinaus, die Umgebung bleibt niedrig und schlicht.',
      triggerHighlight: 'level-design weenie',
      pitfall:
        'Zwei gleich starke Landmarken heben sich gegenseitig auf. Und eine Landmarke bringt die Leute nur hin, der Ort selbst muss den Weg wert sein. Schreib „level-design weenie“, denn das Wort allein hat noch andere Bedeutungen.',
    },
    softlock: {
      label: 'Sackgasse ohne Absturz',
      summary: 'Alles läuft und reagiert noch, aber das Ziel ist nicht mehr zu erreichen.',
      explanation:
        'Du springst einen Absatz hinunter und merkst erst dann, dass der Schlüssel oben lag. Das Spiel ist nicht abgestürzt. Die Musik läuft, du kannst rennen und springen, solange du willst, und gewinnen kannst du nie mehr. Um solche Stellen zu finden, liste jeden Zustand auf, in den man geraten kann, geh dann vom Ziel aus rückwärts und markiere alle, die noch ans Ziel führen. Was übrig bleibt, ist ein Softlock. Dieselbe Prüfung taugt für einen Bestellvorgang, ein Anmeldeformular oder eine Einstellungsseite, nur ist das Wort dort von uns aus den Spielen geborgt.',
      naiveVsCraft: {
        naive: 'Tester gehen den geplanten Weg, alles klappt, und wer anders abbiegt, sitzt fest.',
        craft:
          'Erreichbare Zustände minus solche, die noch ans Ziel führen, ergibt nichts: Aus jeder Sackgasse führt ein Weg zurück.',
      },
      insteadOf: [
        'ich hing fest und musste neu anfangen',
        'das Formular lässt mich nicht weiter und sagt nicht, warum',
        'nichts ist abgestürzt, aber es gab nichts mehr zu tun',
        'nur Neuladen der Seite hat geholfen',
      ],
      promptFragment:
        'Prüfe diesen Ablauf auf jeden softlock: Liste alle erreichbaren Zustände auf, von denen aus das Ziel nicht mehr erreichbar ist, nenne den Schritt, der dorthin führt, und gib jedem einen Ausweg.',
      triggerHighlight: 'softlock',
      pitfall:
        'Eine Sackgasse, die jemand selbst gewählt hat und versteht, ist eine Niederlage, und die ist in Ordnung, wenn sie angesagt wird. In manchen Spielen heißt „soft lock“ auch lockere Zielerfassung, erklär das Wort also, wenn du es benutzt.',
    },
    'shuffle-bag': {
      label: 'Beutel ohne Zurücklegen',
      summary:
        'Zufällig ziehen und erst zurücklegen, wenn der Beutel leer ist. So fühlt sich Glück fair an.',
      explanation:
        'Würfle für jedes fallende Teil neu, und früher oder später bleibt das, was du brauchst, vierzig Züge lang aus. Das ist ehrlicher Zufall, und es fühlt sich nach Betrug an. Ein Shuffle Bag funktioniert wie ein Beutel mit Spielsteinen: von jeder Sorte einen hinein, ziehen, bis er leer ist, auffüllen, schütteln. Die Reihenfolge bleibt eine Überraschung, aber Pech hat jetzt eine Obergrenze. Bei sieben Teilen liegen nie mehr als zwölf andere zwischen zwei gleichen. Heutige Spiele mit fallenden Blöcken verteilen ihre Teile genau so.',
      naiveVsCraft: {
        naive:
          'Jede Ziehung ignoriert die vorige, also läuft derselbe Sound dreimal und der seltene Gegenstand kommt nie.',
        craft:
          'Ziehen ohne Zurücklegen, auffüllen, wenn leer, und die längste Wartezeit lässt sich als Zahl angeben.',
      },
      insteadOf: [
        'der Zufall ist manipuliert',
        'derselbe Sound kam dreimal hintereinander',
        'das Teil, das ich brauche, kam schon ewig nicht',
        'Shuffle spielt ständig denselben Interpreten',
      ],
      promptFragment:
        'Nimm einen shuffle bag statt unabhängiger Zufallszüge: ziehen ohne Zurücklegen, auffüllen, wenn er leer ist, und nenne die längstmögliche Wartezeit für jedes Element. Wenn zweimal dasselbe hintereinander auffallen würde, etwa bei Geräuschen, verhindere auch eine Wiederholung über das Auffüllen hinweg.',
      triggerHighlight: 'shuffle bag',
      pitfall:
        'Einen kleinen Beutel kann man mitzählen: Gegen Ende weiß man, was noch drin ist. Wenn das stört, nimm einen größeren, und für Würfel, Lotterien und alles mit Geld echte unabhängige Züge.',
    },

    // ─── Motion (3) ──────────────────────────────────────────────────────────
    mece: {
      label: 'Ohne Lücken, ohne Dopplung',
      summary:
        'Ein Ganzes so aufteilen, dass jedes Ding in genau einer Gruppe landet: nichts doppelt gezählt, nichts vergessen.',
      explanation:
        'MECE steht für „mutually exclusive, collectively exhaustive“. Denk an Eintrittspreise nach Alter. Endet „Kind“ bei 17 und beginnt „Erwachsen“ bei 11, haben manche Besucher zwei Preise; endet „Erwachsen“ bei 59 und beginnt „Senior“ bei 67, haben andere keinen. Der Weg dahin: alle echten Dinge auflisten, eine einzige Frage zum Teilen wählen, jedem Ding seinen einen Platz geben. Meist scheitert es an gemischten Fragen: „Studierende, Eltern, Rentner“ fragt dreierlei zugleich, also steckt eine Rentnerin mit Kindern in zwei Gruppen und ein Berufstätiger ohne Kinder in keiner, und kein Verschieben der Grenzen hilft. Die Probe ist eine Tabelle Dinge × Gruppen mit genau einem Haken pro Zeile.',
      naiveVsCraft: {
        naive:
          'Einstellungen verteilt auf Konto, Privatsphäre, Mobil und Erweitert: Benachrichtigungen passen zu dreien, und der Rest landet unter „Sonstiges“.',
        craft:
          'Eine Frage pro Ebene, etwa „Was willst du ändern?“, und eine Liste, in der jede Einstellung genau einen Platz hat.',
      },
      insteadOf: [
        'ich weiß nie, in welchem Menü das steckt',
        'die Kategorien wirken zufällig',
        'die Hälfte ist unter „Sonstiges“ gelandet',
        'dieselbe Einstellung könnte an drei Stellen sein',
      ],
      promptFragment:
        'Mach die Gruppierung MECE: eine Teilungsfrage pro Ebene, jedes Element mit seinem einzigen Platz aufgelistet, jede gefundene Überschneidung und Lücke samt Lösung gezeigt, und keine Reste unter „Sonstiges“ versteckt.',
      triggerHighlight: 'MECE',
      pitfall:
        'Ein Platz heißt nicht ein Weg: Ein Querverweis von einer zweiten Stelle ist völlig in Ordnung. Und Tags, Filter und Stimmungen dürfen sich überschneiden, zwing sie nicht in Schubladen.',
    },
    'information-scent': {
      label: 'Informationsfährte',
      summary:
        'Die Hinweise in einem Link, an denen man vor dem Klick erkennt, ob dahinter das Gesuchte liegt.',
      explanation:
        'Menschen suchen Informationen wie Tiere ihr Futter: Sie folgen der stärksten Fährte und ziehen weiter, wenn sie abreißt. Ein Link „Lösungen“ riecht nach nichts, also raten Besucher, kommen zurück und raten wieder. „Rückgabe und Erstattung“ verrät sich selbst. Um die Fährte zu stärken, schreib die wichtigsten Anliegen in den Worten der Leute auf, lies nur die sichtbaren Beschriftungen und formuliere jede um, die nicht auf ihre Seite zeigt. Dann wiederhole das Versprechen oben auf der Seite. Die Probe ist der erste Klick: Wer das Ziel kennt und nur die Beschriftungen sieht, wählt richtig.',
      naiveVsCraft: {
        naive:
          'Ein aufgeräumtes Menü aus Entdecken, Lösungen, Ressourcen und Über uns, das nichts über Erstattungen sagt.',
        craft:
          'Beschriftungen aus den Worten der Zielseite: „Rückgabe und Erstattung“, „Größen und Pflege“.',
      },
      insteadOf: [
        'ich musste alles anklicken, um es zu finden',
        'das Menü ist hübsch, aber keiner findet etwas',
        'die Leute springen sofort wieder ab',
      ],
      promptFragment:
        'Verstärke die information scent: Mach für jedes wichtige Nutzerziel den richtigen Link allein an der Beschriftung erkennbar, ersetze Allgemeines wie „Lösungen“ oder „Ressourcen“ durch Worte der Zielseite und gib mir eine Tabelle Ziel → erster Klick.',
      triggerHighlight: 'information scent',
      pitfall:
        'Eine Fährte ist ein Versprechen. Eine Beschriftung, die richtig riecht und auf die falsche Seite führt, kostet mehr Vertrauen als eine vage; und mit allen Schlagwörtern vollgestopft riechen alle Links gleich.',
    },
    'small-multiples': {
      label: 'Kleine Vergleichsdiagramme',
      summary:
        'Dasselbe kleine Diagramm für jede Gruppe im selben Maßstab, damit das Auge Formen vergleicht statt Linien zu entwirren.',
      explanation:
        'Ab fünf oder sechs Linien wird ein Diagramm zu Spaghetti: Die Farben gehen aus, und man springt ständig zur Legende. Kleine Vergleichsdiagramme geben jeder Linie ihr eigenes Feld, gleich gezeichnet und im selben Maßstab. Ein Einbruch oder Ausschlag wird zu einer Form, die man auf einen Blick sieht. Vier Dinge zählen: gemeinsame Achsen, eine sinnvolle Reihenfolge, der Name direkt am Feld statt in einer Legende und die übrigen Linien blass im Hintergrund. Die Probe: Derselbe Wert liegt in jedem Feld auf derselben Höhe.',
      naiveVsCraft: {
        naive:
          'Sechzehn bunte Linien in einem Diagramm und daneben eine Legende mit sechzehn Zeilen.',
        craft:
          'Sechzehn kleine Diagramme in einem gemeinsamen Maßstab, vom größten Zuwachs bis zum größten Verlust, jedes mit seinem Namen.',
      },
      insteadOf: [
        'das ist ein Spaghetti-Diagramm',
        'ich springe ständig zur Legende',
        'ich kann meiner Linie nicht folgen',
        'zu viele Farben im Diagramm',
      ],
      promptFragment:
        'Zeichne das als small multiples neu: ein Feld pro Reihe mit identischen gemeinsamen Achsen, nach Veränderung statt alphabetisch sortiert, direkt beschriftet ohne Legende, alle anderen Reihen blass im Hintergrund jedes Felds.',
      imagePrompt:
        'Eine redaktionelle Datenseite mit small multiples: ein ruhiges Raster gleicher kleiner Liniendiagramme im selben Maßstab, in jedem eine kräftige Linie, die anderen blass dahinter.',
      triggerHighlight: 'small multiples',
      pitfall:
        'Bekommt jedes Feld seinen eigenen Maßstab, sehen eine flache Linie und ein Absturz gleich aus, und das ist schlimmer als das Knäuel. Für genaue Unterschiede zwischen zwei Linien zeig nur diese beiden zusammen.',
    },
    'poka-yoke': {
      label: 'Fehler unmöglich machen',
      summary:
        'Das Ding so formen, dass der Fehler gar nicht geht, statt die Leute um Vorsicht zu bitten.',
      explanation:
        'Poka-yoke ist japanisch für „Patzer vermeiden“ und stammt aus den Werken von Toyota. Die abgeschnittene Ecke der SIM-Karte ist so etwas: Ohne sie passte die Karte auf vier Arten hinein, drei davon falsch, und du merktest es erst, wenn das Telefon kein Netz findet. Mit ihr geht die falsche Richtung schlicht nicht hinein. In einer Oberfläche heißt das: den Ablauf durchgehen, jeden Patzer notieren und ihn durch das Bedienelement selbst beseitigen, etwa ein Zeitraum, dessen Ende nicht vor den Anfang kann, oder eine Menge, die beim Lagerbestand stoppt. Den Rest fängst du im selben Moment ab. Die Probe: Versuch jeden Fehler auf der Liste zu machen.',
      naiveVsCraft: {
        naive:
          'Zwei freie Datumsfelder, eine rote Warnung nach dem Absenden und die Bitte, die Daten zu prüfen.',
        craft:
          'Ein Zeitraumwähler, bei dem das Ende nicht vor dem Anfang liegen kann; es bleibt kein Fehler zu erklären.',
      },
      insteadOf: [
        'die Nutzer geben es immer falsch ein',
        'wir haben eine Warnung ergänzt und sie tun es trotzdem',
        'das Enddatum liegt vor dem Startdatum',
        'das geht zu leicht kaputt',
      ],
      promptFragment:
        'Wende Poka-yoke auf diesen Ablauf an: Liste die wahrscheinlichen Fehler auf, mach jeden durch das Bedienelement selbst unmöglich und behalte Fehlermeldungen nur für das, was sich nicht verhindern lässt.',
      triggerHighlight: 'Poka-yoke',
      pitfall:
        'Eine leicht falsche Sperre schließt echte Menschen aus: Namen mit einem Buchstaben, Adressen ohne Straße. Sperr nur, was nie gültig sein kann, und lass für den Rest ein Rückgängig.',
    },
    'natural-mapping': {
      label: 'Natürliche Zuordnung',
      summary:
        'Bedienelemente so anordnen wie das, was sie steuern, dann braucht niemand eine Beschriftung.',
      explanation:
        'Jeder hat schon die falsche Herdplatte eingeschaltet. Die Platten bilden ein Quadrat, die Knöpfe eine Reihe, also muss man lesen oder sich erinnern. Setz vier Dimmer an dieselben Stellen wie die vier Lampen, und die Frage ist weg. Dasselbe gilt für Richtungen: Nach oben heißt mehr, und das linke Feld gehört zum linken Regler. Vergleiche die Anordnung der Regler mit der Anordnung dessen, was sie ändern, und verschieb sie passend oder setz sie direkt darauf. Die Probe ist hart und schnell: Beschriftungen abdecken und schauen, ob ein Neuling beim ersten Mal richtig greift.',
      naiveVsCraft: {
        naive:
          'Vier gleiche Schalter in einer ordentlichen Reihe, jeder braucht ein Schild, welche Lampe er meint.',
        craft:
          'Vier Schalter, angeordnet wie die Lampen im Raum; deckt man die Schilder ab, greifen die Leute trotzdem richtig.',
      },
      insteadOf: [
        'ich schalte immer das Falsche ein',
        'ich muss jedes Mal die Beschriftung lesen',
        'welcher Knopf gehört zu welchem Feld',
        'der Regler geht in die falsche Richtung',
      ],
      promptFragment:
        'Nutze natural mapping: Ordne die Bedienelemente in derselben Lage und Richtung an wie das, was sie beeinflussen, oder setz sie direkt darauf, sodass die Bedienung auch mit verdeckten Beschriftungen funktioniert.',
      imagePrompt:
        'Ein Bedienfeld mit natural mapping: Die Knöpfe sitzen genauso wie die Lampen, die sie steuern, und ohne Beschriftung ist klar, welcher Knopf zu welcher Lampe gehört.',
      triggerHighlight: 'natural mapping',
      pitfall:
        'Viele Einstellungen haben weder Ort noch Richtung; eine räumliche Anordnung für „Sprache“ oder „Währung“ verwirrt nur. Und links nach rechts gilt nicht überall: Für Schriften von rechts nach links gehört das Layout gespiegelt.',
    },
    'dark-cockpit': {
      label: 'Dunkles Cockpit',
      summary:
        'Ist alles normal, bleibt das Panel dunkel; jedes Licht heißt also: Hier wirst du gebraucht.',
      explanation:
        'Über den Köpfen der Piloten sitzen Dutzende Tasten, und im normalen Flug sind fast alle dunkel. Nichts meldet „OK“, darum ist das eine Licht, das angeht, nicht zu übersehen. Die meisten Dashboards machen es umgekehrt: vierzig grüne Haken und ein gelber. Leg für jeden Wert fest, was normal ist, nimm Farbe, Marken und Haken von allem im Normalbereich weg, beleuchte nur Abweichungen nach Dringlichkeit und gib jeder eine Aktion. Am Bildschirm kommt eines dazu: Eine tote Überwachung ist auch dunkel, also zeig leise, wann zuletzt geprüft wurde. Die Probe: Nur Normalwerte einspeisen und die farbigen Elemente zählen. Es sollten null sein.',
      naiveVsCraft: {
        naive:
          'Jeder Dienst trägt einen grünen Haken, und eine gelbe Warnung verschwindet unter vierzig davon.',
        craft:
          'Dienste im Normalbereich sind schlichter grauer Text; der eine außerhalb ist die einzige Farbe auf der Seite, mit einem Knopf zum Beheben.',
      },
      insteadOf: [
        'das Dashboard ist ein Weihnachtsbaum',
        'alles ist grün, aber ich muss trotzdem alles prüfen',
        'ich habe das eine Rote übersehen',
        'zu viele Marken',
      ],
      promptFragment:
        'Gestalte dieses Dashboard als dark cockpit: Werte im Normalbereich bleiben neutral und still, nur Abweichungen leuchten, nach Dringlichkeit abgestuft und jeweils mit Aktion, und ein leiser Zeitstempel der letzten Prüfung zeigt, dass die Überwachung lebt. Es geht um Warnungen, nicht um den Dunkelmodus.',
      imagePrompt:
        'Ein Bedienfeld als dark cockpit: Reihen gleicher unbeleuchteter Tasten und ein einziges gelbes Licht auf der, die Aufmerksamkeit braucht.',
      triggerHighlight: 'dark cockpit',
      pitfall:
        'Stille funktioniert nur, wenn man ihr traut. Ohne Zeitpunkt der letzten Prüfung ist „alles gut“ nicht von „Überwachung tot“ zu unterscheiden, und zu enge Grenzen bringen den Weihnachtsbaum zurück.',
    },
    'make-illegal-states-unrepresentable': {
      label: 'Unmögliche Zustände ausschließen',
      summary:
        'Die möglichen Situationen so genau beschreiben, dass sich eine widersprüchliche nicht einmal aufschreiben lässt.',
      explanation:
        'Ein Bildschirm mit Ladekreis über einer Fehlermeldung ist nicht ein Bug, sondern eine Bauweise, die ihn erlaubt. Er führt vier getrennte Ja-Nein-Schalter: lädt, Fehler, leer, Daten. Vier Schalter ergeben sechzehn Kombinationen, nur vier davon bedeuten etwas, und früher oder später landet der Bildschirm in einer der anderen zwölf. Ersetze die Schalter durch einen Drehknopf, der immer auf genau einen benannten Zustand zeigt, jeder nur mit seinen eigenen Daten, und zeichne eine Ansicht pro Zustand. Dann gibt es nichts mehr zu reparieren, weil sich der kaputte Bildschirm nicht mehr beschreiben lässt. Die Probe: So viele mögliche Zustände wie gestaltete Ansichten.',
      naiveVsCraft: {
        naive:
          'isLoading, hasError, isEmpty und data werden einzeln gesetzt, und ein vergessenes Zurücksetzen lässt den Ladekreis über dem Fehler stehen.',
        craft:
          'Ein Status: „lädt“, „fehlgeschlagen“, „leer“ oder „bereit“; die Meldung gibt es nur bei „fehlgeschlagen“, die Liste nur bei „bereit“.',
      },
      insteadOf: [
        'zeigt Ladekreis und Fehler gleichzeitig',
        'sagt „keine Treffer“, während es noch lädt',
        'der Bildschirm gerät in seltsame Zustände',
        'wir reparieren immer wieder denselben Fehler',
      ],
      promptFragment:
        'Make illegal states unrepresentable: Ersetze die einzelnen Flags für Laden, Fehler, Leer und Daten durch eine diskriminierte Union, gib jedem Zustand nur seine eigenen Daten und zeige genau eine gestaltete Ansicht pro Zustand.',
      triggerHighlight: 'Make illegal states unrepresentable',
      pitfall:
        'Streich keine echte Situation. „Alte Daten zeigen, während neu geladen wird“ ist ein wirklicher Zustand: Gib ihm einen Namen, statt das Flag zurückzuholen. Und Daten von außen musst du weiterhin beim Eingang prüfen.',
    },
    'state-architecture': {
      label: 'Zustandsarchitektur',
      summary:
        'Leg fest, welche Momente ein Produkt hat, bevor du es zeichnest, und gib jedem einen eigenen Bildschirm.',
      explanation:
        'Ein Roboter mäht nachts einen Fußballplatz. Stundenlang braucht er niemanden, dann sitzt ein Igel im Weg und er braucht eine Antwort. Die meisten Apps zeigen beide Momente auf demselben Dashboard und ändern ein kleines Wort, also steht der Mäher bis zum Morgen. Schreib vor jedem Layout die Momente auf: Ruhe, wenn dich nichts braucht, Arbeit, eine nötige Entscheidung und der genauere Blick auf das, was war. Notier zu jedem, was am wichtigsten ist und wie viel sonst noch zu sehen sein darf. Ruhe darf fast leer sein. Eine Entscheidung ist ein Bild, eine Frage und die Antworten. Dicht sein darf nur der genauere Blick. Die Probe: Mach die vier Bildschirme unscharf und leg sie nebeneinander. Du solltest immer noch wissen, welcher welcher ist.',
      naiveVsCraft: {
        naive:
          'Ein Dashboard für jeden Moment. Hält der Mäher vor einem Igel, wird in einer Ecke aus „Arbeitet“ „Wartet“.',
        craft:
          'Hält der Mäher, gehört der ganze Bildschirm dem Igel, einer Frage und zwei Antworten. Ist alles gut, ist er ein ruhiges Bild vom Platz.',
      },
      insteadOf: [
        'es ist stehen geblieben und ich habe es nicht gemerkt',
        'es sieht gleich aus, ob es arbeitet oder auf mich wartet',
        'ich öffne es und muss erst herausfinden, was los ist',
        'immer ist alles auf einem Bildschirm',
      ],
      promptFragment:
        'Entwirf die state architecture vor dem Layout: Ruhe, wenn mich nichts braucht, laufende Arbeit, eine nötige Entscheidung und ein genauerer Blick sind vier verschiedene Bildschirme in Dichte und Gewichtung, und auf jedem ist eine Sache am wichtigsten.',
      imagePrompt:
        'Vier Bildschirme einer App nebeneinander zeigen ihre state architecture: ein fast leerer ruhiger, einer mit laufender Arbeit, eine bildschirmfüllende Frage mit zwei großen Antworten und ein dichter Verlauf.',
      triggerHighlight: 'state architecture',
      pitfall:
        'Vier Bildschirme müssen trotzdem ein Produkt bleiben. Name, Schrift und der Platz der wichtigsten Aktion bleiben, der Inhalt des Bildschirms wechselt. Gib nicht jedem kleinen Status einen eigenen: Ein neuer lohnt sich nur, wenn man dort etwas anderes tun muss.',
    },
    'spring-damper': {
      label: 'Feder-Dämpfer-Physik',
      summary:
        'Elemente bewegen sich wie an einer echten Feder statt nach einem starren Countdown-Timer.',
      explanation:
        'Schnippe einen Türstopper an und schau zu, wie er ausschwingt und zur Ruhe kommt — niemand hat ihm gesagt, dass er nach 300 ms fertig sein soll. Federanimationen funktionieren genauso: Du stellst Spannung, Dämpfung und Masse ein, und die Bewegung endet natürlich. Weil es keinen starren Timer gibt, übernimmt die Feder mühelos die Wischgeschwindigkeit deines Fingers. Typische Werte: Response ~0,3–0,5 s, Dämpfung ζ 0,7–1,0.',
      naiveVsCraft: {
        naive:
          'Ein ziehbares Sheet mit `transition: 300ms ease-in-out` wirft deine Wischgeschwindigkeit weg und startet bei Null.',
        craft:
          'Eine straffe Feder (ζ ≈ 0.9, Response 0.35 s) nimmt exakt die Geschwindigkeit deines Fingers mit.',
      },
      insteadOf: [
        'die UI wirkt robotisch',
        'die Animation fühlt sich künstlich an',
        'mach die Bewegung natürlicher',
      ],
      promptFragment:
        'Steuere Bewegungen über spring-damper physics (Response 0.3–0.5s, ζ 0.75–1.0) mit übernommener Live-Geschwindigkeit statt starrer Dauer-Timer.',
      imagePrompt:
        'Animiere UI-Flächen mit spring-damper physics — organischer Anlauf, sauberes Abbremsen und null mechanische Easing-Stopps.',
      triggerHighlight: 'spring-damper physics',
      pitfall:
        'Stark federnde Bounces auf alltäglichen Menüs und Toasts wirken schnell spielzeughaft — sichtbares Nachschwingen gehört an greifbare Objekte.',
    },

    'interruptible-transitions': {
      label: 'Unterbrechbare Übergänge',
      summary:
        'Animationen, die du mitten im Flug abfangen, umkehren oder umlenken kannst — ohne Ruckler oder Sperren.',
      explanation:
        'Schließt du eine Schublade, überlegst es dir auf halbem Weg anders und tippst wieder darauf — und plötzlich zuckt die UI oder ignoriert dich? Eine echte Schublade in deiner Hand kehrt einfach weich aus der aktuellen Bewegung um. Starre Timer sperren Eingaben oder springen zurück auf Null. Unterbrechbare Bewegung liest Position und Geschwindigkeit im Moment aus und lenkt per Feder direkt ins neue Ziel.',
      naiveVsCraft: {
        naive:
          'Das Menü ignoriert Klicks während seiner 300-ms-Öffnung, und schnelles Doppelklicken lässt es springen.',
        craft:
          'Jeder Klick lenkt die Feder aus aktueller Position und Geschwindigkeit um — schnelles Hin-und-Her bleibt seidenweich.',
      },
      insteadOf: [
        'die Animation ruckelt, wenn ich schnell klicke',
        'die UI reagiert während Animationen nicht',
        'Übergänge springen zurück',
      ],
      promptFragment:
        'Setze bei UI-Übergängen auf interruptible motion mit geschwindigkeitserhaltender Federphysik statt starrer, nicht unterbrechbarer Timer.',
      imagePrompt:
        'Zeige greifbare UI-Panels in flüssiger interruptible motion mit reaktionsschneller Federhaltung und sauberer Richtungskontinuität.',
      triggerHighlight: 'interruptible motion',
      pitfall:
        'Einfache CSS-Transitions kehren zwar die Position um, werfen aber die Geschwindigkeit weg — und `@keyframes` starten komplett von vorn.',
    },

    hysteresis: {
      label: 'Hysterese (Anti-Flackern)',
      summary:
        'Ein Schwellenwert zum Einschalten, ein leicht versetzter zum Ausschalten — damit nichts an der Grenze flackert.',
      explanation:
        'Dein Thermostat auf 20 °C schaltet die Heizung nicht jede Sekunde an und aus — es startet bei 19,5 °C und stoppt bei 20,5 °C. Genau diese Lücke ist Hysterese. Schrumpft und wächst ein Sticky-Header beim exakt gleichen Scroll-Pixel (z. B. 80 px), gerät er an dieser Kante ins Zittern. Zwei getrennte Schwellen plus kleine Zeitpuffer beim Hover halten jeden Zustand felsenfest.',
      naiveVsCraft: {
        naive:
          'Header schrumpft bei scrollY > 80 und wächst bei < 80 — genau bei 80 px zuckt er ununterbrochen.',
        craft:
          'Schrumpft ab 120 px, wächst erst unter 40 px; Menüs bekommen 300 ms Kulanz und ein sicheres Maus-Dreieck.',
      },
      insteadOf: [
        'Hover flackert',
        'der Header springt ständig hin und her',
        'das Untermenü klappt zu, wenn ich hinüberfahre',
      ],
      promptFragment:
        'Stabilisiere Schwellenzustände mit hysteresis: trenne Ein-/Ausschaltschwellen jenseits des Eingaberauschens plus 120 ms Hover-Intent und 300 ms Kulanz.',
      imagePrompt:
        'Zeige felsenfeste UI-Übergänge mit hysteresis, die selbst bei unruhiger Grenze ruhig bleiben — ohne nervöses Flackern.',
      triggerHighlight: 'hysteresis',
      pitfall:
        'Ist der Abstand zu breit, wirkt die Oberfläche träge oder bockig — wähle ihn gerade groß genug, um echtes Rauschen zu schlucken.',
    },
    twinning: {
      label: 'Zwillingsbewegung',
      summary:
        'Beide Arme oder mehrere Dinge machen im selben Moment dieselbe Bewegung, und das wirkt mechanisch.',
      explanation:
        'Reiß vor Freude beide Arme hoch und film dich dabei. Einer ist zuerst oben, einer kommt etwas höher, der Kopf kippt zur Seite. Spiegle im Code einen Arm auf den anderen, und aus der Freude wird eine Maschine, die aufklappt. In der Animation heißt dieser Fehler Twinning, und er steckt in der Pose genauso wie im Timing. Wähl die Seite, die führt, starte die andere ein paar Bilder später und lass sie in einer leicht anderen Form enden. Drei Bilder bei 24 pro Sekunde reichen völlig.',
      naiveVsCraft: {
        naive:
          'Der linke Arm ist der rechte mit umgedrehtem Vorzeichen: gleicher Start, gleicher Stopp, gleiche Winkel.',
        craft:
          'Ein Arm führt. Der andere startet und stoppt ein paar Bilder später und endet in einer anderen Pose.',
      },
      insteadOf: [
        'die Figur bewegt sich wie ein Roboter',
        'die Figur ist steif',
        'alles bewegt sich gleichzeitig',
        'es sieht aus wie eine Schaufensterpuppe',
      ],
      promptFragment:
        'Entferne twinning: Keine zwei Gliedmaßen oder Elemente teilen sich Pose, Startbild und Stoppbild, es sei denn, die Symmetrie ist gewollt. Bestimme, wer führt, und versetze den Rest um ein paar Bilder.',
      imagePrompt:
        'Stell die Figur ohne twinning auf: die Arme in unterschiedlicher Höhe und unterschiedlichem Winkel, das Gewicht auf einem Bein, Schultern und Hüfte gegeneinander geneigt, der Kopf leicht zur Seite gedreht.',
      triggerHighlight: 'twinning',
      pitfall:
        'Symmetrie passt, wenn es um Kraft oder Feierlichkeit geht: zwei Fäuste auf dem Tisch, ein Salut, ein Chor. Bei zu viel Verzögerung wirkt der zweite Arm vergessen.',
    },
    'moving-hold': {
      label: 'Lebendiges Halten',
      summary:
        'Bleibt eine Figur stehen, bewegt sie sich noch ganz leicht weiter, denn eine eingefrorene Figur wirkt sofort tot.',
      explanation:
        'Ein Foto einer Katze und eine Katze, die still sitzt, verwechselt niemand. Die echte atmet, blinzelt, und ihre Ohren kommen nie ganz zur Ruhe. Erreicht eine programmierte Figur ihre Pose, wird die Kurve flach und aus ihr wird ein Foto. Ein Moving Hold landet ein Stück hinter der Pose, pendelt zurück und behält dann ein Driften, das man kaum benennen könnte, dazu Blinzeln und kleine Blickwechsel. Man kann es auf zwei Arten verfehlen: Nichts bewegt sich, und es ist eine Statue, oder zu viel bewegt sich, und es spielt unter Wasser.',
      naiveVsCraft: {
        naive:
          'Die Posenkurve endet bei Tempo null, und zwei Sekunden lang ist jedes Bild identisch.',
        craft:
          'Kurz darüber hinaus, zurückpendeln, dann ein Driften von etwa einem Pixel, dazu Atem und lebendige Augen.',
      },
      insteadOf: [
        'sie wirkt tot, sobald sie stehen bleibt',
        'die Figur friert zwischen den Bewegungen ein',
        'sie treibt herum wie unter Wasser',
        'im Leerlauf sieht es aus wie ein pausiertes Video',
      ],
      promptFragment:
        'Gib jeder gehaltenen Pose einen moving hold: leicht darüber hinausschießen, zurückpendeln, dann ein kaum sichtbares Driften mit Atmen, Blinzeln und kleinen Blickwechseln, ohne identische Bilder und ohne schwebendes Schaukeln.',
      imagePrompt:
        'Animiere die stillstehende Figur mit einem moving hold: Sie erreicht die Pose, kommt zur Ruhe, dann atmet und blinzelt sie und verschiebt ganz leicht den Blick, während die Pose klar und die Kamera fest bleibt.',
      triggerHighlight: 'moving hold',
      pitfall:
        'Das ist für Menschen und Tiere gedacht. Panels und Buttons sollen ganz zur Ruhe kommen. Ein plötzliches totales Einfrieren ist aber auch ein guter Gag, wenn es Absicht ist.',
    },

    // ─── Audio (2) ───────────────────────────────────────────────────────────
    'sidechain-ducking': {
      label: 'Sidechain-Ducking',
      summary:
        'Die Musik wird automatisch leiser, sobald jemand spricht — und schwillt danach wieder sanft an.',
      explanation:
        'Wie ein Radio-DJ, der die Musik unter seiner Stimme absenkt und danach wieder hochzieht, hält Ducking Sprache klar verständlich, ohne dass jemand am Regler dreht. Ein Kompressor auf der Musik lauscht auf die Sprachspur: Sobald Sprache anliegt, drückt er die Musik um ein paar dB herunter; Attack und Release steuern, wie sanft sie weicht und zurückkehrt.',
      naiveVsCraft: {
        naive:
          'Musik und Dialog laufen auf festem Pegel; Sätze gehen in lauten Stellen unter, oder die Musik ist dauerhaft zu leise.',
        craft:
          'Dialog drückt Musik und Atmo um 3–6 dB (Attack ~20 ms, Release 300–600 ms) — Sprache steht vorn, der Score atmet dazwischen auf.',
      },
      insteadOf: [
        'Dialog geht in der Musik unter',
        'Musik übertönt die Stimmen',
        'ich verstehe nicht, was gesprochen wird',
        'der Mix klingt matschig',
      ],
      promptFragment:
        'Nutze kontinuierliches Envelope-gesteuertes sidechain ducking auf Musik- und Atmo-Bussen mit kurzem Lookahead und Master-Headroom-Limiting, damit Dialog immer klar durchkommt.',
      imagePrompt:
        'Visualisiere Studio-sidechain ducking, bei dem eine Sprach-Hüllkurve in Echtzeit saubere Pegelabsenkung in eine Musik-Wellenform schneidet.',
      triggerHighlight: 'sidechain ducking',
      pitfall:
        'Zu starkes Absenken oder zu kurzes Release lässt die Musik bei jeder Silbe nervös pumpen — sanft dosieren und Wortpausen weich überbrücken.',
    },

    'audio-occlusion': {
      label: 'Schall-Verdeckung',
      summary: 'Geräusche hinter einer Wand werden dumpf und basslastig, nicht einfach nur leiser.',
      explanation:
        'Von der Party in der Nachbarwohnung hörst du den wummernden Bass, aber kaum Gesang. Wände lassen tiefe Frequenzen viel besser durch als hohe, deshalb klingen verdeckte Geräusche dumpf. Audio Occlusion zieht einen Strahl vom Hörer zur Schallquelle: Steht eine Wand dazwischen, greift ein Tiefpassfilter samt leichter Pegelabsenkung — passend zu Material und Wandstärke, auf Direktschall und Hall.',
      naiveVsCraft: {
        naive:
          'Hinter der Wand fällt nur die Lautstärke um 6 dB; der Klang bleibt hell, als hörte man ihn durch einen Spalt.',
        craft:
          'Tiefpass-Cutoff gleitet mit der Wandstärke von 20 kHz auf ~800 Hz plus leichter Pegelabsenkung, über 50–150 ms weich geglättet.',
      },
      insteadOf: [
        'Sound hinter Wänden klingt unecht',
        'Gegner hinter der Wand klingen wie im selben Raum',
        'es wird nur leiser, nicht dumpfer',
      ],
      promptFragment:
        'Modelliere kontinuierliche partielle audio occlusion mit Kantenbeugung an Hindernissen, sanfter tiefpassgefilterter Dämpfung und abgeschwächten Hallreflexionen.',
      imagePrompt:
        'Veranschauliche architektonische audio occlusion, bei der helle Schallwellen auf eine Betonwand treffen und dahinter tiefpassgefiltert und gedämpft austreten.',
      triggerHighlight: 'audio occlusion',
      pitfall:
        'Schalte den Filter niemals an einem einzelnen Raycast hart um — dünne Pfosten und Türrahmen lassen ihn sofort flackern. Mehrere Strahlen oder kleine Totzone nutzen.',
    },
    worldizing: {
      label: 'Klang im Schauplatz',
      summary:
        'Eine saubere Aufnahme so klingen lassen, als liefe sie wirklich in der Szene, aus genau diesem Radio, in genau diesem Raum.',
      explanation:
        'Für „American Graffiti“ spielten Walter Murch und George Lucas die Songs in einem Hof über einen Lautsprecher ab und nahmen sie im Herumgehen neu auf, damit die Musik zur Straße gehört. Das ist Worldizing. In Software heißt das: Benenne, was den Ton abspielt und wo es steht, behalte nur das Frequenzband, das so ein kleiner Lautsprecher schafft, falte das Ergebnis mit der Impulsantwort des Raums und blende zur sauberen Aufnahme zurück, wenn die Musik die Szene übernimmt. Puristen fahren bis heute hin und nehmen vor Ort neu auf.',
      naiveVsCraft: {
        naive:
          'Der Studiotrack liegt über der Szene, oder es kommt ein Hallenhall dazu und alles wird Matsch.',
        craft:
          'Erst der Lautsprecher, dann der Raum, dann die Entfernung. Mit geschlossenen Augen hörst du, was da spielt und wie groß der Ort ist.',
      },
      insteadOf: [
        'die Musik klingt wie draufgeklebt',
        'das Radio klingt nicht, als stünde es im Raum',
        'es klingt zu sauber, wie Musik aus dem Archiv',
        'ich habe Hall draufgelegt und es wurde nur matschig',
      ],
      promptFragment:
        'Wende worldizing auf Musik in der Szene an: Begrenze sie auf das Frequenzband des Geräts, das sie abspielt, falte sie mit der Impulsantwort dieses Raums, bestimme Direktschall gegen Reflexionen über die Entfernung und blende zum sauberen Mix über, wenn sie zur Filmmusik wird.',
      triggerHighlight: 'worldizing',
      pitfall:
        'Hall allein ist kein Worldizing. Ohne den Lautsprecher davor hast du einen Studiotrack in einer Höhle. Und es ist etwas anderes als Audio Occlusion, da geht es um eine Wand im Weg.',
    },
  },

  specimens: {
    // ─── 10 Studio3D Scenes ──────────────────────────────────────────────────
    'studio3d-motivated-lighting': {
      title: 'Motivated Lighting',
      subtitle:
        'Jedes Glanzlicht und jeder Schatten zeigt zurück auf die Messing-Schreibtischlampe — sofort entstehen Tiefe und Stimmung.',
      physicsNote:
        'Raymarched SDF-Studie: eine 2700-K-Schwarzkörper-Lampe als einzige Hauptquelle mit quadratischem Abfall und weichen Flächenschatten gegen unmotiviertes flaches Aufhelllicht.',
      beforeLabel: 'Licht von nirgendwo',
      afterLabel: 'Licht von der Lampe',
      sliderLabels: {
        a: 'Lampenwärme',
        b: 'Lampenstärke',
      },
    },
    'studio3d-rim-light': {
      title: 'Rim Light',
      subtitle:
        'Verfolge die warme Lichtkante entlang von Kontur und Profil — ein einzelnes Gegenlicht löst das dunkle Motiv klar nach vorn.',
      physicsNote:
        'Rücklicht hinter dem Motiv: die Kantenintensität folgt einem Fresnel-gewichteten Streifterm (1 − N·V)^k, maskiert durch die Lichtrichtung.',
      beforeLabel: 'Licht von vorn',
      afterLabel: 'Licht von hinten',
      sliderLabels: {
        a: 'Kantenstärke',
        b: 'Gegenlichtwinkel',
      },
    },
    'studio3d-volumetric-fog': {
      title: 'Volumetric Fog',
      subtitle:
        'Beobachte, wie die dunstige Luft Sonnenstrahlen auffängt und ferne Pfeiler sanft in gestaffelte Tiefe taucht.',
      physicsNote:
        'Einfachstreuungs-Volumenintegral durch eine Kolonnade: Beer-Lambert-Transmittanz mit Henyey-Greenstein-Phasenfunktion und analytischen Pfeilerschatten.',
      beforeLabel: 'Klare Luft',
      afterLabel: 'Licht im Nebel',
      sliderLabels: {
        a: 'Nebeldichte',
        b: 'Sonnenwinkel',
      },
    },
    'studio3d-gobos': {
      title: 'Gobos',
      subtitle:
        'Achte darauf, wie projizierte Blätterschatten die glatte Wand aufbrechen und eine Welt außerhalb des Bildes andeuten.',
      physicsNote:
        'Eine Baumkronen-Maske im Lichtraum, entlang der Sonnenrichtung projiziert; der Halbschatten wächst mit dem Abstand zwischen Blocker und Fläche.',
      beforeLabel: 'Leeres Fenster',
      afterLabel: 'Blätterschatten',
      sliderLabels: {
        a: 'Blätterdichte',
        b: 'Weichheit',
      },
    },
    'studio3d-color-bleeding': {
      title: 'Color Bleeding',
      subtitle:
        'Schau auf die Schattenseite der weißen Büste — abprallendes Licht der Terrakotta-Wand taucht sie in warmes Rot.',
      physicsNote:
        'Diffuser Ein-Bounce-Transfer: Strahldichte der roten Wand × Albedo × Formfaktor färbt die abgewandte Wange; Vorher nutzt neutrales Grau.',
      beforeLabel: 'Grauer Schatten',
      afterLabel: 'Rot von der Wand',
      sliderLabels: {
        a: 'Reflexstärke',
        b: 'Wandsättigung',
      },
    },
    'studio3d-contact-shadows': {
      title: 'Contact Shadows',
      subtitle:
        'Schau genau dorthin, wo der Tassenboden die Platte berührt — diese feine dunkle Linie verankert das Gewicht sofort.',
      physicsNote:
        'Kurzer Kontakt-Raymarch Richtung Flächenlicht am Sockel gegen eine verschobene Shadow-Map, die das Objekt optisch abhebt.',
      beforeLabel: 'Schatten beginnt zu spät',
      afterLabel: 'Schatten direkt am Fuß',
      sliderLabels: {
        a: 'Kontaktschärfe',
        b: 'Lichtwinkel',
      },
    },
    'studio3d-bevel-edges': {
      title: 'Bevel & Chamfer Edges',
      subtitle:
        'Verfolge die Kanten beider Blöcke — dünne Lichtlinien entlang der Fasen machen massive Körper sofort greifbar.',
      physicsNote:
        'Abgerundete Box-SDFs mit variablem Fasenradius: Die gekrümmten Normalen fangen Glanzlichter ein, die eine exakte 90°-Kante niemals reflektiert.',
      beforeLabel: 'Scharfe Kanten',
      afterLabel: 'Gefaste Kanten',
      sliderLabels: {
        a: 'Fasenradius',
        b: 'Lichtschwenk',
      },
    },
    'studio3d-microfacet-roughness': {
      title: 'Microfacet Roughness',
      subtitle:
        'Sieh hin, wie Reflexe an glatten Metallkanten knackig scharf und am Ledergriff breit und samtig ausfallen.',
      physicsNote:
        'Anisotropes GGX (Trowbridge-Reitz) mit höhenkorrelierter Smith-Maskierung und eigener Rauheit je Material gegen einen Einheitsglanz.',
      beforeLabel: 'Überall gleicher Glanz',
      afterLabel: 'Jedes Material glänzt anders',
      sliderLabels: {
        a: 'Rauheitskontrast',
        b: 'Studio-Drehung',
      },
    },
    'studio3d-specular-occlusion': {
      title: 'Specular Occlusion',
      subtitle:
        'Schau in die tiefen gefrästen Rillen — echte Vertiefungen schirmen Himmelsreflexe ab, statt innen zu glühen.',
      physicsNote:
        'Kegel-Sichtbarkeits-Occlusion: Die Reflexionskeule wird durch die Fugentiefe maskiert, sodass Rillen keinen hellen Himmel mehr spiegeln.',
      beforeLabel: 'Himmel spiegelt in den Schlitzen',
      afterLabel: 'Dunkle Schlitze',
      sliderLabels: {
        a: 'Fugentiefe',
        b: 'Verdeckungsstärke',
      },
    },
    'studio3d-edge-wear': {
      title: 'Curvature-Based Edge Wear',
      subtitle:
        'Achte auf die winzigen blanken Stellen an exponierten Graten und Verschlüssen — die geschützten Flächen bleiben lackiert.',
      physicsNote:
        'Der diskrete Laplace-Operator des Signed-Distance-Felds misst die Krümmung: Exponierte Kanten blättern bis auf Stahl ab, Vertiefungen behalten ihren Lack.',
      beforeLabel: 'Fabriklack',
      afterLabel: 'Blanker Stahl',
      sliderLabels: {
        a: 'Abriebstärke',
        b: 'Abplatzer-Körnung',
      },
    },
    'studio3d-height-stratified-wear': {
      title: 'Height-Stratified Wear',
      subtitle:
        'Vergleiche gleichförmiges Grunge-Rauschen mit schwerkraftgebundenen Bändern: feuchter dunkler Sockel, handpolierter Glanz um den Lichtschalter und Laufspuren unter dem Gesims.',
      physicsNote:
        'Höhenmasken im Weltkoordinatenraum modulieren Albedo und GGX-Rauheit über Bodenspritz-, Griffhöhen-Glanz- und Überhang-Tropfzonen.',
      beforeLabel: 'Überall gleicher Schmutz',
      afterLabel: 'Schmutz nach Höhe',
      sliderLabels: {
        a: 'Verwitterungsalter',
        b: 'Lichtwinkel',
      },
    },
    'studio3d-macro-waviness': {
      title: 'Macro-Waviness & Streiflicht',
      subtitle:
        'Lass Streiflicht flach über Wand und Glasfläche gleiten — sanfte, breite Normalenwellen brechen die sterile Ebenheit eines mathematischen Polygons.',
      physicsNote:
        'Der Gradient eines niederfrequenten Multi-Oktaven-Höhenfelds neigt Oberflächennormalen um ~0,5–1,5° und verstärkt den Kontrast bei flachem Einfallswinkel (N·L → 0).',
      beforeLabel: 'Vollkommen eben',
      afterLabel: 'Leicht gewellt',
      sliderLabels: {
        a: 'Wellenamplitude',
        b: 'Streifwinkel',
      },
    },

    // ─── 11 Graphics Math Labs ───────────────────────────────────────────────
    'fresnel-brdf': {
      title: 'Fresnel & Mikro-Rauheit',
      subtitle:
        'Senkrecht ins Wasser siehst du den Grund; zum Horizont hin wird es zum Spiegel. Echte Materialien verhalten sich so — ohne das wirkt 3D wie billiges Plastik.',
      physicsNote:
        'Schlick: F(θ) = F0 + (1 − F0)(1 − cos θ)^5 kombiniert mit GGX-Normalenverteilung für die Rauheit.',
      beforeLabel: 'Aus jedem Winkel gleich',
      afterLabel: 'Spiegel bei flachem Blick',
      sliderLabels: {
        a: 'Index (IOR)',
        b: 'Oberflächenglanz',
      },
    },
    'tonemapping-hdr': {
      title: 'HDR-Tonemapping',
      subtitle:
        'Verhindert, dass grelles Sonnenlicht und Lampen zu flachen weißen Flecken ausbrennen — erhält Farbe und Zeichnung wie eine Filmkamera.',
      physicsNote:
        'Belichtung 2^EV auf szenenlinearer Strahldichte, danach Vergleich von Clipping, Reinhard und gefittetem ACES.',
      beforeLabel: 'Helles brennt aus',
      afterLabel: 'Helles behält Details',
      sliderLabels: {
        a: 'Belichtung',
        b: 'Lampenleistung',
      },
    },
    'subsurface-scattering': {
      title: 'Subsurface Scattering (SSS)',
      subtitle:
        'Lässt Licht durch dünne Kanten von Haut, Blättern und Wachs warm hindurchschimmern, statt hart abzuprallen wie an grauem Stein.',
      physicsNote:
        'Wrap-Diffus + Beer-Lambert-Dickentransmission exp(−d·σ), gewichtet nach Gegenlicht-Ausrichtung.',
      beforeLabel: 'Wie Kreide',
      afterLabel: 'Wie Wachs',
      sliderLabels: {
        a: 'Streutiefe',
        b: 'Gegenlicht',
      },
    },
    'depth-of-field': {
      title: 'Tiefenschärfe & Bokeh',
      subtitle:
        'Hält dein Hauptmotiv gestochen scharf, während Vorder- und Hintergrundlichter in weiches Kamera-Bokeh schmelzen — der schnellste Weg weg vom künstlichen All-Sharp-CG-Look.',
      physicsNote: 'Dünnlinsen-Zerstreuungskreis CoC ∝ (f² / N) · |z − z_f| / (z · (z_f − f)).',
      beforeLabel: 'Alles scharf',
      afterLabel: 'Unscharfer Hintergrund',
      sliderLabels: {
        a: 'Fokustiefe',
        b: 'Blende',
      },
    },
    'studio3d-negative-fill': {
      title: 'Negative Aufhellung',
      subtitle:
        'Zieh die schwarze Fahne zum Gesicht. Die Schattenseite sinkt ab, die helle Seite bleibt, wo sie war.',
      physicsNote:
        'Die Beleuchtungsstärke auf dem Gips ist geschätzt: der Formfaktor des Fensters mit genähertem Horizont plus das nach Richtung gewichtete Licht von sechs hellen Wänden, minus dem Teil, den die Fahne verdeckt. Gemessen wird je ein Punkt pro Wange: log2(hell / Schatten).',
      beforeLabel: 'Weiße Wände füllen den Schatten',
      afterLabel: 'Schwarze Fahne schluckt das Reflexlicht',
      sliderLabels: { a: 'Fahne bis Wange', b: 'Schattenwange unter heller Wange, in Blenden' },
    },
    'studio3d-family-of-angles': {
      title: 'Winkelfamilie',
      subtitle:
        'Zieh die Softbox auf ihrem Bogen. Die Zitrone ist immer beleuchtet, die Klinge nur, wenn die Softbox im orangen Keil steht.',
      physicsNote:
        'Strahlen gehen von der Kamera aus, prallen an der leicht hohlen Klinge ab (r = d − 2(d·n)n) und treffen die Softbox oder nicht. Bild und Seitenansicht nutzen dieselbe Geometrie.',
      beforeLabel: 'Lampe verfehlt die Zone',
      afterLabel: 'Lampe füllt die Zone',
      sliderLabels: { a: 'Winkel der Softbox', b: 'Klinge, die die Softbox spiegelt' },
    },
    'studio3d-shift-lens': {
      title: 'Shift-Objektiv',
      subtitle:
        'Zieh von Neigen zu Verschieben. Das Dach bleibt an derselben Stelle im Bild, während sich das Haus aufrichtet.',
      physicsNote:
        'Neigung θ und vertikaler Versatz s des Frustums werden so getauscht, dass tan(α − θ) = f·(y + s) das Dach auf einer Höhe hält. Die Schräge wird an der projizierten Hausecke gemessen.',
      beforeLabel: 'Kamera nach oben gekippt',
      afterLabel: 'Kamera gerade, Objektiv verschoben',
      sliderLabels: { a: 'Vom Neigen zum Verschieben', b: 'Schräge der Wände' },
    },
    'studio3d-forms': {
      title: 'Primäre, sekundäre, tertiäre Formen',
      subtitle:
        'Blende die mittleren Formen ein und aus. Zieh danach die feinen Details auf null: Die Schildkröte trägt trotzdem.',
      physicsNote:
        'Ein Distanzfeld aus drei Größenbereichen: Körpermassen, dann Platten, Falten und Zehen, dann Ringe, Schuppen und Korn. Jeder Regler skaliert einen Bereich, und Silhouette, Normalen und Schatten werden neu berechnet.',
      beforeLabel: 'Große Form plus Feindetail',
      afterLabel: 'Mittlere Formen ergänzt',
      sliderLabels: { a: 'Mittlere Formen', b: 'Feine Details' },
    },
    'studio3d-notan': {
      title: 'Notan',
      subtitle:
        'Zieh die Sonne vom Mittag zum Abend. Rechts steht dieselbe Ansicht in zwei Tonwerten: Aus Krümeln werden wenige große Formen.',
      physicsNote:
        'Jedes Bild wird vermessen: Helligkeit pro Pixel, Otsus Schwellenwert für die Zweiteilung und die Zahl der zusammenhängenden dunklen und hellen Flächen über 0,04 % des Bildes.',
      beforeLabel: 'Mittag, Sonne im Rücken',
      afterLabel: 'Tiefe Sonne voraus',
      sliderLabels: { a: 'Sonne', b: 'Getrennte dunkle und helle Formen' },
    },
    'studio3d-lost-and-found-edges': {
      title: 'Verlorene und gefundene Kanten',
      subtitle:
        'Zieh die Lampe um den Kopf. Die Linie rechts ist so dick, wie die Kante stark ist, und bricht ab, wo die Kante verloren geht.',
      physicsNote:
        'Die Silhouette wird aus dem gerenderten Bild abgenommen. An jedem Punkt wird der Ton knapp innen mit dem Ton knapp außen verglichen, und dieser Unterschied ist die Linienbreite.',
      beforeLabel: 'Licht von der Kamera',
      afterLabel: 'Licht von der Seite',
      sliderLabels: { a: 'Lampe um den Kopf', b: 'Umriss, der verschwindet' },
    },
    'studio3d-tangents': {
      title: 'Berührende Umrisse',
      subtitle:
        'Zieh die Kamera zur Seite. Orange erscheint, wo zwei Umrisse ohne klaren Abstand oder klare Überlappung nebeneinanderlaufen.',
      physicsNote:
        'Kopf, Lampe und Bilderrahmen werden getrennt umrissen, verdeckte Teile eingeschlossen. Eine Berührung zählt, wenn zwei Umrisse ein Stück weit in dieselbe Richtung laufen und nur wenige Pixel auseinanderliegen.',
      beforeLabel: 'Die Lampe sitzt auf ihrem Kopf',
      afterLabel: 'Die Lampe steht hinter ihr',
      sliderLabels: { a: 'Kamera zur Seite', b: 'Umrisse, die sich nur berühren' },
    },
    'studio3d-counterchange': {
      title: 'Tonwertwechsel',
      subtitle:
        'Zieh die Kante des Wolkenschattens am Turm auf und ab. Orange markiert die Höhen, in denen der Turm denselben Tonwert hat wie das, was dahinter liegt.',
      physicsNote:
        'Für jede Bildzeile steht der mittlere Tonwert des Turms neben dem Tonwert direkt daneben. Wo die beiden Linien näher als 0,12 kommen, ist der Turm verloren.',
      beforeLabel: 'Weiß bis ganz oben',
      afterLabel: 'Unten hell, oben dunkel',
      sliderLabels: { a: 'Kante des Wolkenschattens', b: 'Turm, der im Hintergrund verschwindet' },
    },
    'bloom-hdr': {
      title: 'HDR-Bloom & Schwelle',
      subtitle:
        'Lässt wirklich helle Objekte — Lampen, Sonne, Neon — sanft in die Luft abstrahlen wie durch ein echtes Objektiv, statt wie flache weiße Farbe zu wirken.',
      physicsNote:
        'Das Labor zeichnet nur das Licht über 1,0 in HDR mit einer Pyramide weich und verteilt am Anfang 42 % davon, damit der Lichthof gut zu sehen ist. Physikalisch plausibler Bloom hat keine Schwelle und verteilt 3–6 % des gesamten Lichts.',
    },
    'pcss-contact-shadows': {
      title: 'PCF vs. PCSS & Kontaktschatten',
      subtitle:
        'Echte Schatten sind am Berührungspunkt messerscharf und werden weicher und breiter, je weiter sie sich vom Objekt lösen.',
      physicsNote:
        'Halbschattenbreite w = (d_receiver − d_blocker) · w_light / d_blocker (Strahlensatz).',
      beforeLabel: 'Überall gleich unscharf',
      afterLabel: 'Nah scharf, fern weich',
      sliderLabels: {
        a: 'Sonnenradius',
        b: 'Ringhöhe',
      },
    },
    'ambient-occlusion': {
      title: 'Ambient Occlusion (GTAO)',
      subtitle:
        'Legt weiche Abdunklung in Ecken und direkt unter Objekte, damit Kisten, Füße und Möbel satt aufliegen statt zu schweben.',
      physicsNote:
        'Horizontbasiertes Halbkugel-Sichtbarkeitsintegral, das gezielt nur Umgebungs- und Indirektlicht abdunkelt.',
      beforeLabel: 'Ecken ohne Schatten',
      afterLabel: 'Ecken mit Schatten',
      sliderLabels: {
        a: 'AO-Radius',
        b: 'AO-Stärke',
      },
    },
    'bounce-gi': {
      title: 'Multi-Bounce-GI & Farbreflexe',
      subtitle:
        'Licht stoppt nicht an der ersten Wand — es springt durch den Raum und färbt nahe weiße Flächen sanft im Ton der Wand ein.',
      physicsNote:
        'Radiosity: B_i = E_i + ρ_i Σ_j F_ij B_j, iteriert je Bounce mit Formfaktoren F_ij.',
      beforeLabel: 'Nur direktes Licht',
      afterLabel: 'Mit zurückgeworfenem Licht',
      sliderLabels: {
        a: 'Bounces',
        b: 'Sonnenwinkel',
      },
    },
    'kelvin-lighting': {
      title: 'Kelvin & Motiviertes Licht',
      subtitle:
        'Warme Innenlampen gegen kühles blaues Himmelslicht geben jeder Szene sofort Tiefe, Stimmung und eine klare Tageszeit.',
      physicsNote:
        'Plancksches Schwarzkörperspektrum integriert gegen CIE-1931-Normspektralwertfunktionen → lineares sRGB.',
      beforeLabel: 'Ein weißes Licht',
      afterLabel: 'Warme Lampe, kaltes Fenster',
      sliderLabels: {
        a: 'Hauptlampe',
        b: 'Fensterhimmel',
      },
    },
    'pom-parallax': {
      title: 'POM vs. flache Normal-Map',
      subtitle:
        'Flache Ziegeltexturen wirken von der Seite wie aufgemalt; Parallax verschiebt die Pixel mit der Kamera, sodass Fugen und Steine echt 3D wirken.',
      physicsNote:
        'Raymarch durch das Höhenfeld im Tangentenraum entlang des Sichtvektors V bis h(uv) ≥ Strahltiefe.',
      beforeLabel: 'Flach gemalte Steine',
      afterLabel: 'Steine ragen heraus',
      sliderLabels: {
        a: 'Relieftiefe',
        b: 'Lichtwinkel',
      },
    },
    'gerstner-waves': {
      title: 'Gerstner-Wellen',
      subtitle:
        'Echte Meereswellen ziehen sich zu spitzen Kämmen mit breiten, flachen Tälern zusammen statt wie glatte Cartoon-Sinuskurven zu rollen.',
      physicsNote:
        'Trochoidale Verschiebung (x, y, z) summiert über 3 Wellenvektoren mit Tiefwasser-Dispersion ω² = g·k.',
      beforeLabel: 'Eine glatte Welle',
      afterLabel: 'Wellen, die sich kreuzen',
      sliderLabels: {
        a: 'Steilheit',
        b: 'Sonnenhöhe',
      },
    },

    // ─── 10 Design Labs ──────────────────────────────────────────────────────
    'concentric-radius': {
      title: 'Konzentrische Eckenradien',
      subtitle:
        'Gleicher Radius für Innen und Außen lässt den Spalt in jeder Ecke aufquellen; ziehst du das Padding ab, teilen beide Bögen einen Mittelpunkt.',
      physicsNote:
        'r_inner = max(0, r_outer − padding). Der diagonale Eckabstand Δ entspricht nur bei gemeinsamem Mittelpunkt exakt dem Padding.',
    },
    'tonal-layering': {
      title: 'Tonale Ebenen',
      subtitle:
        'Schwere Rahmen, Schlagschatten und Box-in-Box-Optik im Vergleich zu drei ruhigen Tonstufen mit feinen 1-px-Haarlinien.',
      physicsNote:
        'Flächenstufen als CIE-L*-Abstände von OKLCH-basiertem sRGB gemessen; Kantenkontrast über Alpha-Compositing der Haarlinie je Ebene.',
    },
    'dark-elevation': {
      title: 'Dark-Mode-Höhenstufen',
      subtitle:
        'Reines Schwarz und grelles Weiß im Vergleich zu tiefem Tintengrau, nach oben helleren Ebenen und einer feinen oberen Lichtkante.',
      physicsNote:
        'Ebenenabstand ΔL* und Kanten-ΔL* berechnet aus relativer Luminanz Y; Halation-Risiko steigt mit dem Text-Hintergrund-Kontrast.',
    },
    'tabular-numerals': {
      title: 'Tabellenziffern',
      subtitle:
        'Proportionalziffern lassen jeden Dezimalpunkt beim Ticken zucken; Tabellenziffern halten die ganze Spalte wie festgenagelt.',
      physicsNote:
        'Glyphenbreiten live per Canvas `measureText` gemessen — variable Breiten gegen festen tnum-Vorschub; Δx ist der Sprung pro Tick.',
    },
    'fitts-target': {
      title: 'Fittssches Gesetz',
      subtitle:
        'Winzige, gedrängte Toolbar-Icons gegen großzügig gepolsterte Trefferflächen mit sicherem Abstand zur Lösch-Aktion.',
      physicsNote:
        'Schwierigkeitsindex ID = log₂(D / W + 1) Bit, live berechnet aus Zeigerabstand D und effektiver Zielbreite W.',
    },
    'optical-alignment': {
      title: 'Optische vs. geometrische Mitte',
      subtitle:
        'Ein Play-Dreieck ▶, das rechnerisch mittig sitzt, wirkt nach links verschoben — rück es Richtung Schwerpunkt, bis das Auge Ruhe meldet.',
      physicsNote:
        'Verschiebung um den Flächenschwerpunkt: Bei einem Dreieck liegt der Schwerpunkt bei 1/3 der Basis, nicht in der Box-Mitte.',
    },
    'squint-hierarchy': {
      title: 'Visuelle Hierarchie & Blinzeltest',
      subtitle:
        'Kneif die Augen zusammen, bis der Screen verschwimmt: Was dann noch sofort heraussticht, sehen Menschen tatsächlich zuerst.',
      physicsNote:
        'Der Gauß-Weichzeichner σ ersetzt das Blinzeln: Details verschwinden, Größe und Kontrast bleiben.',
    },
    'type-measure-rhythm': {
      title: 'Zeilenlänge & Vertikaler Rhythmus',
      subtitle:
        'Halte Zeilen bei rund 10–12 Wörtern mit gleichmäßigem Zeilenrhythmus, damit Leser mühelos scannen und nie die Zeile verlieren.',
      physicsNote:
        'Live-Textmetrik: Zeichen pro Zeile aus gemessener Glyphenbreite; Zeilenabstand am Grundlinienraster ausgerichtet.',
    },
    'apca-contrast': {
      title: 'APCA- vs. WCAG-Kontrast',
      subtitle:
        'Alte Kontrastregeln winken kaum lesbares Grau auf Schwarz durch; APCA misst, wie gut Text fürs menschliche Auge wirklich lesbar ist.',
      physicsNote:
        'APCA-W3 Lc mit polaritätsabhängigen Exponenten (0.56/0.57 heller Grund vs. 0.65/0.62 dunkler Grund) auf sRGB-Luminanz Y.',
    },
    'oklch-color': {
      title: 'OKLCH vs. HSL-Gleichmäßigkeit',
      subtitle:
        'In HSL wirken Gelb und Blau bei „gleicher“ Helligkeit völlig ungleich; in OKLCH sieht derselbe Wert wirklich gleich hell aus.',
      physicsNote:
        'OKLCH → OKLab → LMS → lineares sRGB; Wahrnehmungs-Gleichmäßigkeit geprüft gegen gemessene Luminanz Y.',
    },

    // ─── 3 Game Feel Labs ────────────────────────────────────────────────────
    'modular-assets': {
      title: 'Modulare Baukästen & Raster',
      subtitle:
        'Wie LEGO für Level-Art: Wände, Böden und Ecken auf einem gemeinsamen Raster, die spaltfrei zu ganzen Gebäuden einrasten.',
      physicsNote:
        'Gemeinsames Zweierpotenz-Raster (4 m) + Eck-Pivots verhindern Spalten und überlappendes Z-Fighting.',
      beforeLabel: 'Teile passen nicht zusammen',
      afterLabel: 'Alles auf einem Raster',
      sliderLabels: {
        a: 'Sonnenrichtung',
        b: 'Steinvariation',
      },
    },
    'hitstop-trauma': {
      title: 'Hitstop & Kamera-Trauma',
      subtitle:
        'Das Spiel beim Treffer für wenige Frames anzuhalten und die Kamera kurz zu schütteln macht aus einem Luftschlag echte Wucht.',
      physicsNote:
        'Shake = maxOffset · trauma² · noise(t); Trauma klingt linear ab; Hitstop setzt Δt auf 0.',
    },
    'coyote-buffer': {
      title: 'Coyote Time & Eingabepuffer',
      subtitle:
        'Lässt dich kurz nach der Kante noch abspringen und merkt sich einen Sprung knapp vor der Landung — so verschluckt das Spiel keine Eingabe.',
      physicsNote:
        'Fester 60-Hz-Schritt: Sprung gültig bei t − t_leftGround ≤ coyote oder t_land − t_press ≤ buffer.',
    },
    'compression-release': {
      title: 'Der Gang vor der Halle',
      subtitle:
        'Geh durch einen niedrigen Gang, und die Halle springt auf. Komm durch einen hohen, und dieselbe Halle wirkt gewöhnlich.',
      physicsNote:
        'CPU-Raytracer mit indirektem Tageslicht. Die Belichtung hinkt nach, wie Augen es tun, darum blendet die Halle nach dem dunklen Gang einen Moment.',
    },
    'weenie-sightline': {
      title: 'Der Turm über den Dächern',
      subtitle:
        'Zieh den Turm hoch. Jede Straße, die ihn sieht, färbt sich, und wer umherirrte, geht in dieselbe Richtung.',
      physicsNote:
        'Eine Sichtlinie von Augenhöhe zur Turmspitze wird gegen jedes Dach geprüft; die Leute wenden sich dem Turm nur zu, solange sie ihn sehen oder gerade gesehen haben.',
    },
    'softlock-map': {
      title: 'Wo der Schlüssel liegt und wer strandet',
      subtitle:
        'Zieh den Schlüssel. Orange sind alle Stellen, an denen das Spiel noch läuft und du nicht mehr hinauskommst.',
      physicsNote:
        'Zustände sind (Feld, hat Schlüssel). Vorwärtssuche vom Start minus Rückwärtssuche vom Ausgang ergibt die Softlocks, neu berechnet bei jedem Verschieben.',
    },
    'shuffle-bag': {
      title: 'Zwei Boote, ein See',
      subtitle:
        'Beide Boote angeln auf gut Glück, und der Anteil der Fische ist gleich. Nur eines kann unter einer Serie alter Stiefel versinken.',
      physicsNote:
        'Unabhängige Züge gegen Fisher-Yates-Beutel. Bei n Sorten zu je k Stück ist die längste Wartezeit 2k(n − 1) andere Züge.',
    },

    // ─── 3 Motion Labs ───────────────────────────────────────────────────────
    'mece-floor': {
      title: 'Ein Boden ohne Lücken',
      subtitle:
        'Schieb den Boden „Erwachsen“: Wo zwei Böden überlappen, zahlen Leute doppelt, wo keiner liegt, fallen sie durch.',
      physicsNote:
        'Jede Person wird bei jeder Bewegung gegen jede Gruppe geprüft; die Bodenhöhe unter ihr ist die Zahl ihrer Gruppen, den Rest erledigt die Schwerkraft.',
    },
    'information-scent': {
      title: 'Der Fährte folgen',
      subtitle:
        'Jemand will sein Geld zurück. Sieh, wie weit der Weg mit vagen und mit klaren Beschriftungen ist.',
      physicsNote:
        'Jede Beschriftung wird per Kosinus-Ähnlichkeit über eine kleine handgemachte Worttabelle mit dem Ziel verglichen; der Zeiger öffnet zuerst die stärkste und dann die nächste, bis die Erstattung gefunden ist.',
    },
    'small-multiples': {
      title: 'Die Spaghetti entwirren',
      subtitle:
        'Zieh ein verworrenes Diagramm auseinander, bis jede Linie ihr eigenes Feld im selben Maßstab hat.',
      physicsNote:
        'Beide Ansichten zeichnen dieselben erfundenen Umsätze: Jede Linie behält ihre Werte und den gemeinsamen Maßstab, während ihr Rahmen wandert; sortiert wird nach der Veränderung von den ersten zu den letzten Monaten.',
    },
    'poka-yoke-sim': {
      title: 'Die abgeschnittene Ecke',
      subtitle:
        'Steck die Karte falsch herum hinein, schneide dann eine Ecke ab und versuch denselben Fehler noch einmal.',
      physicsNote:
        'Der Kartenumriss wird für alle vier Haltungen exakt darauf geprüft, ob er in den Umriss des Schlittens passt.',
    },
    'natural-mapping': {
      title: 'Welcher Schalter ist es?',
      subtitle:
        'Schalte die umkreiste Lampe ohne Beschriftung ein: erst aus einer ordentlichen Reihe, dann mit Schaltern, die wie die Lampen sitzen.',
      physicsNote:
        'Jede Lampe liefert Licht nach dem Abstandsgesetz mit weichen Möbelschatten; in der zweiten Anordnung ergibt sich der Platz jedes Schalters aus dem Platz seiner Lampe.',
    },
    'dark-cockpit': {
      title: 'Ein Licht heißt ein Problem',
      subtitle:
        'Zieh die Linie über eine Anzeigetafel: Auf der einen Seite leuchtet alles, auf der anderen nur die Störung.',
      physicsNote:
        'Zweiunddreißig verrauschte Signale werden mehrmals pro Sekunde gegen ihre Grenzen geprüft; die Störung leuchtet nur aufgrund dieser Prüfung.',
    },
    'illegal-states': {
      title: 'Vier Schalter oder ein Drehknopf',
      subtitle:
        'Mit vier Schaltern kann eine Seite zugleich laden, scheitern und Bestellungen zeigen; mit einem Regler und vier Stellungen nicht.',
      physicsNote:
        'Beide Seiten laufen mit demselben Code, der für jeden aktiven Zustand eine Ebene zeichnet. Die Schalter erreichen sechzehn Kombinationen, der Regler nur die vier sinnvollen.',
    },
    'state-architecture': {
      title: 'Eine Nacht, zwei Apps',
      subtitle:
        'Ein Roboter mäht einen Platz, bis ein Igel im Weg sitzt: Die eine App ändert ein Wort, die andere den ganzen Bildschirm.',
      physicsNote:
        'Beide Apps lesen dieselbe simulierte Nacht: Strecke, gemähter Anteil, Akku und Uhr. Ein Streifen ist hell oder dunkel, je nachdem, wohin der Mäher fuhr, wie auf einem echten Platz.',
    },
    'spring-damper': {
      title: 'Feder-Dämpfer-Physik',
      subtitle:
        'Statt „bewege dich in 300 ms“ hängen Elemente an einer echten Feder — straff oder federnd — und kommen aus eigener Kraft zur Ruhe.',
      physicsNote: 'm·x″ + c·x′ + k·x = 0, integriert per semi-implizitem Euler; ζ = c / (2√(km)).',
    },
    'interruptible-motion': {
      title: 'Unterbrechbare Bewegung vs. fixes Easing',
      subtitle:
        'Änderst du mitten in der Animation die Richtung, schwenkt eine Feder weich um; eine zeitbasierte Animation ruckt und startet bei Null.',
      physicsNote:
        'Die Feder nimmt (x, v) ins neue Ziel mit; eine Keyframe-Animation beginnt wieder bei ihrem ersten Bild.',
    },
    'hysteresis-schmitt': {
      title: 'Hysterese gegen Flackern',
      subtitle:
        'Gib „Ein“ und „Aus“ leicht versetzte Schwellen, damit ein unruhiger Cursor oder Sensor an der Grenze sofort aufhört zu flackern.',
      physicsNote:
        'Schmitt-Trigger: Ein ab x > T_high, Aus unter x < T_low; Rauschen per geseedeter Gauß-Verteilung.',
    },
    'twinning-timing': {
      title: 'Zwei Arme, eine Geste',
      subtitle:
        'Schieb den zweiten Arm ein paar Bilder nach hinten, und dieselbe Geste sieht nicht mehr nach Maschine aus.',
      physicsNote:
        'Vorwärtskinematik mit 24 Bildern pro Sekunde; jedes Gelenk folgt seiner Schlüsselpose über eine gedämpfte Feder.',
    },
    'moving-hold': {
      title: 'Eine Statue und eine Katze',
      subtitle:
        'Beide Katzen drehen sich zu dir und bleiben stehen. Eine davon bleibt ganz stehen.',
      physicsNote: 'Pose = gedämpftes Ausschwingen + langsames Driften + Atmen.',
    },

    // ─── 2 Audio Labs ────────────────────────────────────────────────────────
    'sidechain-headroom': {
      title: 'Sidechain-Ducking & Headroom',
      subtitle:
        'Sobald jemand spricht, weicht die Musik automatisch zurück, damit jedes Wort sitzt — und kommt danach weich wieder hoch.',
      physicsNote:
        'Hüllkurvenfolger (Attack/Release) auf dem Steuersignal erzeugt Gain-Reduktion = (L − T)(1 − 1/ratio) in dB.',
    },
    'audio-occlusion': {
      title: 'Verdeckung & Tiefpass-Dämpfung',
      subtitle:
        'Ein Geräusch hinter einer Wand wird dumpf und wummerig, nicht bloß leiser — genau wie Musik aus der Nachbarwohnung.',
      physicsNote:
        'Web-Audio-BiquadFilter (Tiefpass); die Grenzfrequenz sinkt, je mehr die Wand den Strahl von der Box zum Ohr verdeckt.',
    },
    'worldizing-room': {
      title: 'Das Radio im Raum',
      subtitle:
        'Geh vom Radio weg. Aus der Studioaufnahme wird ein kleiner Lautsprecher in einem echten Raum.',
      physicsNote:
        'Lautsprecher-Bandpass und weiche Sättigung, dann Faltung mit einer Impulsantwort für zwei Ohren: Spiegelschallquellen des gezeichneten Raums, danach ein Rauschausklang mit der Abklingzeit nach Eyring.',
    },
  },

  paths: {
    'fix-plastic-3d': {
      title: '„Sieht nach Plastik aus“ beheben',
      subtitle:
        'Echte Streifwinkel-Reflexionen, variierte Rauheit, dunkle Fugen, satter Bodenkontakt und Kanten, die das Licht fangen.',
      symptom: 'Alles sieht nach glänzendem Vinyl oder billigem 3D-Plastik aus',
      beforeLabel: 'Einheitliches glänzendes Vinyl, das über der Fläche schwebt',
      afterLabel: 'Glaubwürdiges Materialgewicht, Struktur, Bodenkontakt und feine Kantenreflexe',
      imagePrompt:
        'Natürlich physikalisch glaubwürdige Materialien: zum Streifwinkel zunehmende Reflexionen, variierte satinierte und matte Rauheit auf berührten Flächen, dunkle verdeckte Fugen ohne durchschlagenden Himmelsglanz, enger dunkler Kontaktschatten am Boden, feine lichtfangende Fasen an Kanten und dezenter Abrieb nur an exponierten Ecken. Motiv und Bildausschnitt exakt beibehalten.',
      verification:
        'Vergleiche denselben Kamerawinkel vorher und nachher: Glanzlichter variieren je Material, Fugen bleiben dunkel, der Sockel sitzt satt auf und Kanten fangen feine Lichtlinien ein.',
      steps: {
        fresnel: {
          why: 'Starte damit, wie echte Oberflächen Licht spiegeln: Frontal siehst du die Eigenfarbe, im flachen Winkel werden Kanten spiegelnd.',
          lookFor:
            'Kippe die Kamera von oben Richtung Horizont — sieh zu, wie die Steine verblassen und der Himmel übernimmt.',
        },
        'microfacet-roughness': {
          why: 'Selbst mit echtem Fresnel macht ein einziger Glanzwert aus Metall, Leder und Holz dasselbe glänzende Spielzeug.',
          lookFor:
            'Vergleiche den breiten, samtigen Schimmer auf dem Ledergriff mit dem engen, scharfen Glanz auf dem gefrästen Einstellrad.',
        },
        'specular-occlusion': {
          why: 'Nichts schreit schneller „billiges CGI“ als heller Himmelsglanz tief in Rillen und Fugen, in die niemals Himmelslicht gelangt.',
          lookFor:
            'Schau in die engen Nuten — glaubwürdige Oberflächen schalten Spiegelungen in verdeckten Vertiefungen ab.',
        },
        'contact-shadows': {
          why: 'Fehlt genau an der Berührungslinie zum Boden ein enger dunkler Schatten, liest dein Gehirn das Objekt sofort als schwebend oder hineinkopiert.',
          lookFor:
            'Blick direkt unter den Tassenboden, wo Keramik auf Beton trifft — diese schmale dunkle Linie gibt sofort Gewicht.',
        },
        'bevel-edges': {
          why: 'Echte gefertigte Gegenstände haben nie unendlich scharfe 90°-Kanten; winzige Fasen fangen feine Lichtlinien ein, die die Form verkaufen.',
          lookFor:
            'Folge den Ecken der dunklen Metallblöcke — dünne glänzende Lichtstreifen machen aus simplen Quadern massive Hardware.',
        },
        'edge-wear': {
          why: 'Makelloser Fabriklack überall wirkt steril. Feine Abplatzer genau an Griffkanten bringen Leben ins Objekt, ohne es schmutzig zu machen.',
          lookFor:
            'Achte darauf, wie blanker Stahl nur an hervorstehenden Graten und am Verschluss durchblitzt, während glatte Flächen sauber bleiben.',
        },
        'height-stratified-wear': {
          why: 'Optional für Wände und Umgebungen: Gleichförmige Grunge-Wolken wirken wie ein prozeduraler Filter; Feuchtigkeit, Griffglanz und Laufspuren nach Höhe zu schichten erdet den Raum sofort.',
          lookFor:
            'Wandere mit dem Blick von der Sockelleiste bis zum Gesims — feuchter Sockel, satinierter Griffbereich am Schalter und vertikale Streifen unter dem Überhang.',
        },
        'macro-waviness': {
          why: 'Optional für große Architektur und Glas: Mathematisch plane Flächen verraten CG im Streifwinkel sofort; sanfte niederfrequente Wellen erwecken Putz und Paneele zum Leben.',
          lookFor:
            'Zieh den Streifwinkel flach nach unten und beobachte, wie Wand und Glasspiegelung sanft wellen statt lasergerade zu bleiben.',
        },
      },
    },

    'cinematic-lighting-stack': {
      title: 'Flaches Licht echt wirken lassen',
      subtitle:
        'Gib jedem Licht einen sichtbaren Grund, mische Warm und Kalt, lass Licht abprallen, löse die Silhouette und federe Spitzlichter filmisch ab.',
      symptom: 'Das Licht wirkt flach, künstlich oder gleichmäßig aus dem Nichts ausgewaschen',
      beforeLabel: 'Richtungsloses Deckenlicht mit leblosen grauen Schatten',
      afterLabel: 'Klare Lichtquelle, Warm-Kalt-Tiefe, farbiger Bounce und filmische Spitzlichter',
      imagePrompt:
        'Filmisch motiviertes Licht aus einer sichtbaren warmen Schreibtischlampe (2700K) im Kontrast zu kühlem blauem Fensterlicht, weiches Multi-Bounce-Indirektlicht zum Aufhellen der Schatten, dezentes warmes Color Bleeding von nahen farbigen Wänden auf weiße Flächen, ein klares Gegenlicht zur Trennung der Silhouette vom dunklen Hintergrund und sanfter filmischer Highlight-Rolloff, der Zeichnung in Fenster und Lampe erhält.',
      verification:
        'Du kannst direkt auf die Lichtquelle zeigen, siehst Warm-Kalt-Kontrast, entdeckst gefärbtes Bouncelicht im Schatten und erkennst selbst im hellsten Licht noch Struktur.',
      steps: {
        'motivated-lighting': {
          why: 'Binde das Hauptlicht an etwas Sichtbares im Raum — eine Lampe, ein Fenster, ein Feuer —, damit jeder Schatten sofort Sinn ergibt.',
          lookFor:
            'Vergleiche den leblos ausgeleuchteten Raum mit dem warmen Lichtkegel, der direkt aus der Messinglampe strahlt.',
        },
        'kelvin-color-temperature': {
          why: 'Reines Weißlicht wirkt klinisch. Eine warme Innenlampe (2700K) gegen kühles Himmelslicht (6500K+) erzeugt sofort Tiefe und Atmosphäre.',
          lookFor:
            'Zieh die Lampentemperatur ins Warme, während das Fenster kühl bleibt — die Kugel bekommt zwei klar getrennte Farbseiten.',
        },
        'multi-bounce-gi': {
          why: 'Mit Direktlicht allein stürzen Schatten in pechschwarze Löcher. Echtes Licht prallt von Wänden und Decken ab und öffnet jede Ecke.',
          lookFor:
            'Schalte von 0 Direkt auf 2–3 Bounces — tote schwarze Ecken öffnen sich und der ganze Raum beginnt zu atmen.',
        },
        'color-bleeding': {
          why: 'Abprallendes Licht trägt die Farbe der Fläche mit sich. Eine sonnenbeschienene rote Wand wärmt die Schattenseite weißer Objekte daneben.',
          lookFor:
            'Schau auf die abgewandte Wange der weißen Büste — steriles Grau wird zu glaubwürdigem warmem Terrakotta-Reflex.',
        },
        'rim-light': {
          why: 'Dunkle Motive verschwinden vor dunklem Hintergrund, wenn kein feines Gegenlicht ihre Kontur nachzeichnet und nach vorn holt.',
          lookFor:
            'Verfolge den warmen Lichtsaum entlang der Silhouette — sofortige Trennung, ohne die dunkle Stimmung aufzuhellen.',
        },
        'tone-mapping': {
          why: 'Helle Fenster und Lampen clippen sonst zu harten weißen Flecken, statt wie auf Film weich in den Spitzen abzurollen.',
          lookFor:
            'Vergleiche Clipped gegen ACES beim Hochdrehen der Belichtung — Wolken vor dem Fenster behalten Struktur statt reinweiß auszubrennen.',
        },
      },
    },

    'atmosphere-optics-camera': {
      title: 'Atmosphäre, Optik & Kamera',
      subtitle:
        'Licht, das in der Luft sichtbar wird, gemusterte Schatten, kontaktabhängige Halbschatten, geerdete Fugen, echter Glanz und Linsenschärfe.',
      symptom: 'Das 3D-Rendering wirkt steril, von vorn bis hinten knackscharf und luftleer',
      beforeLabel:
        'Vakuumklare Luft, glatte Lichtflecken, aufgeklebte Schatten und alles gleich scharf',
      afterLabel:
        'Sichtbare Lichtstrahlen, gefleckte Gobos, geerdete Schatten, weicher Glanz und Linsentiefe',
      imagePrompt:
        'Filmischer Innenraum aufgenommen mit 50mm-Objektiv bei f/2: weiche Sonnenstrahlen streuen sichtbar durch leichten Dunst, gefleckte Blätterschatten wandern über den Boden, Schatten bleiben am Kontaktpunkt scharf und laufen weich aus, fein abgedunkelte Fugen, dezenter Lichthof nur um die hellsten Quellen und cremiges rundes Bokeh auf fernen Lichtern.',
      verification:
        'Die Lichtrichtung ist in der Luft erkennbar, Schatten bleiben am Kontakt scharf, Fugen lesen sich dunkel, nur echte Lichtquellen glühen und das Motiv steht scharf vor weichem Grund.',
      steps: {
        'volumetric-fog': {
          why: 'Völlig klare Luft drückt die Tiefe flach. Ein dünnes Streumedium zeigt die Lichtrichtung und staffelt entfernte Ebenen sauber nach hinten.',
          lookFor:
            'Erhöhe die Nebeldichte in der Kolonnade — zwischen den Pfeilern erscheinen Sonnenstrahlen, und ferne Säulen tauchen in Dunst.',
        },
        gobos: {
          why: 'Ein nacktes Licht malt nur einen eintönigen Fleck. Ein Muster aus Blättern, Jalousien oder Sprossen erzählt von der Welt vor dem Fenster.',
          lookFor:
            'Vergleiche das leere Lichtfeld mit den gefleckten Blätterschatten, die über Wand, Boden und Bank gleiten.',
        },
        pcss: {
          why: 'Überall gleich weichgezeichnete Schatten wirken wie Sticker. Echte Schatten bleiben am Berührungspunkt scharf und fächern mit Abstand auf.',
          lookFor:
            'Hebe den Blocker höher — der PCSS-Halbschatten wird breiter, während die Kontaktkante scharf bleibt, anders als beim starren PCF-Blur.',
        },
        gtao: {
          why: 'Weiche Umgebungsabdunklung in Ecken und direkt unter Gegenständen verhindert, dass Objekte in hellen Räumen schweben.',
          lookFor:
            'Zieh den Teiler über die aufliegende Kugel — die Kontaktlinie dunkelt ab, ohne die beleuchtete Fläche schmutzig zu machen.',
        },
        bloom: {
          why: 'Kameralinsen streuen von allem Licht ein wenig, aber sichtbar wird der Lichthof nur um sehr helle Quellen. Matte Flächen daneben bleiben scharf.',
          lookFor:
            'Vergleiche AUS gegen Bloom am Neon-Blitz — der matte weiße Papieraufkleber direkt daneben bleibt gestochen scharf.',
        },
        'bokeh-depth-of-field': {
          why: 'Nichts trennt ein Filmbild schneller von rohem CG als klarer Fokus auf dem Motiv, während ferne Lichter in rundes Bokeh schmelzen.',
          lookFor:
            'Schieb den Fokus auf den Leuchtturm — Vordergrund und ferne Fensterlichter öffnen sich zu weichen leuchtenden Scheiben.',
        },
      },
    },

    'studio-native-ui': {
      title: 'Generische KI-UI auf Studioniveau heben',
      subtitle:
        'Ein klarer Schwerpunkt, optisch zentrierte Icons, konzentrische Ecken, angenehme Zeilenlänge, ruhige Zahlen und großzügige Trefferflächen.',
      symptom: 'Die Oberfläche wirkt überladen, flach oder wie ein generisches KI-Template',
      beforeLabel:
        'Alles schreit gleichzeitig, Ecken beulen aus, Zahlen zucken und Buttons sind winzig',
      afterLabel: 'Ein klarer Fokus, präzise Ecken, ruhige Spalten und mühelose Klicks',
      imagePrompt:
        'Aufgeräumte, studionative Software-Oberfläche auf ruhigen matten Neutralflächen: genau eine unverkennbare Überschrift und Hauptaktion, optisch zentrierte Icons, konzentrische Rundungen bei verschachtelten Panels, angenehm kurze Textzeilen, exakt fluchtende Tabellenziffern und großzügige, sauber getrennte Klickflächen.',
      verification:
        'Blinzle auf den Screen: Ein Schwerpunkt führt, Icons sitzen optisch mittig, verschachtelte Ecken halten gleichen Abstand, Zahlen springen nicht beim Update und kein Klick geht daneben.',
      steps: {
        'visual-hierarchy': {
          why: 'Wenn Titel, Metadaten und Buttons alle ähnlich groß und kontrastreich sind, stockt der Blick und weiß nicht, wo er anfangen soll.',
          lookFor:
            'Dreh den Blinzel-Blur hoch — in einem starken Layout springen Hauptaktion und Überschrift trotzdem zuerst heraus.',
        },
        'optical-alignment': {
          why: 'Play-Dreiecke, Pfeile und Kreise wirken bei sturer Box-Zentrierung fürs menschliche Auge sichtbar schief.',
          lookFor:
            'Schalte beim Play-Button zwischen Geometrisch und Optisch um — ein winziger Ruck nach rechts lässt ihn plötzlich perfekt sitzen.',
        },
        'concentric-border-radius': {
          why: 'Generische KI-UI nimmt überall denselben Radius, sodass innere Ecken aufquellen. Abzüglich Padding wirken alle Ebenen wie aus einem Block gefräst.',
          lookFor:
            'Wechsle von Naiv auf Konzentrisch und schau in die Eckenlupe: Der unruhige Spalt Δ wird zu einem gleichmäßigen Ring.',
        },
        'typographic-measure': {
          why: 'Zeilen von Rand zu Rand lassen das Auge beim Rücksprung stolpern. 60–75 Zeichen pro Zeile halten das Lesen entspannt.',
          lookFor:
            'Zieh die Breite über 90 Zeichen und zurück auf ~66 — der Zeilenwechsel fällt sofort leichter und der Rhythmus beruhigt sich.',
        },
        'tabular-numerals': {
          why: 'Live-Zahlen mit Proportionalziffern wackeln bei jedem Update und erzeugen Unruhe. Tabellenziffern halten Dashboards ruhig und lesbar.',
          lookFor:
            'Beobachte die Dezimallinien: Die proportionale Spalte zuckt bei jedem Tick, die tabellarische steht still.',
        },
        'fitts-law': {
          why: 'Winzige, dicht gedrängte Icons kosten Zeit und provozieren Fehlklicks — neben „Löschen“ wird das gefährlich. Großzügige Trefferflächen und Abstand schaffen Sicherheit.',
          lookFor:
            'Schalte die X-Ray-Hitboxen ein und klicke Export in beiden Modi — der Schwierigkeitsindex sinkt und versehentliche Lösch-Klicks verschwinden.',
        },
      },
    },

    'fix-dark-mode-craft': {
      title: 'Flachen oder harten Dark Mode reparieren',
      subtitle:
        'Wahrnehmungsgerechter APCA-Kontrast, hellere hohe Ebenen mit Lichtkante, ruhige Tonstufen, gleichmäßige OKLCH-Akzente und klare Hierarchie.',
      symptom:
        'Die dunkle Oberfläche wirkt grell, matschig oder strengt die Augen nach zwei Minuten an',
      beforeLabel: 'Reines #FFF vibriert auf #000, matschige Akzente und unlesbare graue Labels',
      afterLabel:
        'Ruhiger dunkler Tintengrund, klar lesbare Hierarchie und ausgewogene OKLCH-Akzente',
      imagePrompt:
        'Ruhiges Dark-Mode-Interface auf tiefem Tintengrund: nach oben sanft aufgehellte Panels, ein feiner Glanzsaum entlang jeder Oberkante, weicher Off-White-Fließtext, leise Tonstufen statt Rahmen und gleichmäßig helle Akzentfarben.',
      verification:
        'Lies einen ganzen Absatz auf abgedunkeltem Monitor: kein ermüdender Lichthof, Labels bestehen APCA Lc >= 60, erhöhte Ebenen trennen sich sauber ohne grelle Rahmen.',
      steps: {
        'apca-perceptual-contrast': {
          why: 'Alte WCAG-Verhältnisse stempeln oft Dark-Mode-Text als „PASS“ ab, der für echte Augen kaum lesbar ist. APCA berücksichtigt die dunkle Polarität.',
          lookFor:
            'Teste das Preset „Dark-Mode-Falle“ — WCAG sagt PASS, während APCA das unlesbare Label sofort entlarvt.',
        },
        'dark-mode-halation': {
          why: 'Schatten verschwinden auf dunklem Grund, sodass Ebenen verschmelzen. Mach höhere Flächen heller und fang ihre Oberkante mit einem feinen Lichtsaum auf.',
          lookFor:
            'Vergleiche #000/#FFF mit Handwerk: Das Popover schwebt jetzt klar über der Karte, und der Text hört auf zu blenden.',
        },
        'tonal-layering': {
          why: 'Statt überall Rahmen und Schlagschatten zu stapeln, stufe Flächen sanft in der Helligkeit ab, sodass Tiefe ganz leicht wirkt.',
          lookFor:
            'Unterscheide Hintergrund, Hauptfläche und erhöhte Panels allein durch saubere tonale Abstufung.',
        },
        'oklch-color-space': {
          why: 'HSL-Akzente bei „55 % Helligkeit“ machen Gelb grell-neon und Blau dunkel-matschig. OKLCH gibt jeder Farbe dieselbe wahrgenommene Helligkeit.',
          lookFor:
            'Aktiviere im OKLCH-Lab den Graustufen-Check — der OKLCH-Balken bleibt ein ruhiges gleichmäßiges Band, während HSL wild springt.',
        },
        'visual-hierarchy': {
          why: 'Wenn Titel, Metadaten und Buttons alle ähnlich laut sind, verliert der Nutzer sofort die Orientierung.',
          lookFor:
            'Dreh den Blinzel-Blur hoch — in einem klaren Layout führen Hauptaktion und Überschrift auch unscharf sofort das Auge.',
        },
      },
    },

    'tactile-game-motion-audio': {
      title: 'Greifbar & direkt: Wucht, Bewegung & Mix',
      subtitle:
        'Framegenaue Treffer-Pausen, faire Sprünge, unterbrechbare Federn, entprellte Zustände und ein Mix, in dem das Wichtige immer durchkommt.',
      symptom: 'Spiel oder App fühlt sich schwammig, träge und indirekt an und klingt matschig',
      beforeLabel:
        'Gewichtslose Treffer, verpasste Sprünge, träge Animationen, flackernde Zustände und matschiger Mix',
      afterLabel:
        'Wuchtige Einschläge, faire Steuerung, geschmeidige Umlenkung und ein klarer, aufgeräumter Mix',
      imagePrompt:
        'Wuchtiger stilisierter Action-Game-Moment: Das Bild friert bei einem schweren Treffer kurz ein mit scharfem Funkenstoß und kurzem Kamera-Ruck, der Held springt knapp hinter der Plattformkante ab, Menüs federn mit feinem Ausschwingen ein, und Treffersound wie Dialog stehen gestochen scharf über einer abgesenkten Musikspur.',
      verification:
        'Jeder Treffer landet mit lesbarem Freeze, knappe Sprünge zählen noch, Animationen lenken sofort um, Zustände flackern nie an Schwellen und Sprache schneidet sauber durch den Mix.',
      steps: {
        hitstop: {
          why: 'Die Animation beim Einschlag für 3–6 Frames einzufrieren verkauft Widerstand — als träfe man auf Masse statt auf Luft.',
          lookFor:
            'Drücke Strike mit Hitstop AUS gegen EIN — genau am Kontaktpunkt eingefroren fühlt sich die Puppe zehnmal schwerer an.',
        },
        'coyote-time': {
          why: 'Spieler drücken instinktiv einen Bruchteil zu spät nach der Kante. Rund 100 ms Kulanz machen die Steuerung fair statt kleinlich.',
          lookFor:
            'Vergleiche beide Spuren im Lab — derselbe knappe Druck lässt den strengen Läufer abstürzen, während Coyote Time die Lücke packt.',
        },
        'spring-damper': {
          why: 'Lineare oder träge Zeit-Transitions wirken robotisch; sauber gedämpfte Federn lassen Panels mit physischer Klarheit einrasten.',
          lookFor:
            'Probiere die Presets Snappy gegen Bouncy — eine kritisch gedämpfte Feder kommt schnell an, ganz ohne Nachwackeln.',
        },
        'interruptible-transitions': {
          why: 'Animationen, die erst auslaufen müssen, fühlen sich zäh an. Umlenken aus aktueller Position und Geschwindigkeit macht jede Eingabe unmittelbar.',
          lookFor:
            'Klicke schnell mitten in der Bewegung — das naive Panel springt an den Start zurück, das unterbrechbare schwenkt weich ins neue Ziel.',
        },
        hysteresis: {
          why: 'Ein einzelner Schwellenwert lässt Zustände an der Grenze flattern. Zwei Schwellen — hoch ein, tief aus — halten Hover, Sprint und Stick ruhig.',
          lookFor:
            'Gib das verrauschte Signal an die Schwelle — der einfache Vergleicher flackert wild, der Schmitt-Trigger schaltet genau einmal.',
        },
        'sidechain-ducking': {
          why: 'Die Musik bei schweren Treffern oder Sprache kurz um ein paar dB abzusenken gibt dem Vordergrund enormen Druck ohne Clipping.',
          lookFor:
            'Starte den Ton und löse das Signal aus — hör, wie Ducking den Vordergrund sauber durch die Musik schneidet.',
        },
        'audio-occlusion': {
          why: 'Geräusche hinter Wänden müssen per Tiefpass die brillanten Höhen verlieren, nicht bloß leiser werden — sofort entsteht Raumtiefe.',
          lookFor:
            'Starte den Ton und wechsle zwischen Holz- und Betonwand — hör, wie helle Obertöne in ein realistisches Dumpfen kippen.',
        },
      },
    },
  },

  faults: {
    plastic: { phrase: 'sieht nach Plastik aus' },
    floaty: { phrase: 'fühlt sich schwammig an' },
    flat: { phrase: 'wirkt zu flach' },
    'fake-light': { phrase: 'Licht wirkt künstlich' },
    sterile: { phrase: 'sieht zu sehr nach CGI aus' },
    'dead-buttons': { phrase: 'Buttons fühlen sich tot an' },
    cluttered: { phrase: 'wirkt überladen' },
    'dark-mode': { phrase: 'Dark Mode wirkt flach' },
    muddy: { phrase: 'klingt matschig' },
    flicker: { phrase: 'UI flackert' },
  },
};
