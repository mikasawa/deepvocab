import type { StageCopy } from '../shared/time-stage';

/** The article on the page of the Typographic Measure lab, with the words around it. */
export const PIER_STORY: StageCopy<{
  long: string;
  good: string;
  short: string;
  edge: string;
  caption: string;
  title: string;
  text: readonly string[];
}> = {
  en: {
    long: 'Lines too long',
    good: 'Easy to read',
    short: 'Lines too short',
    edge: 'Edge of the page',
    caption: 'Drag the edge of the page.',
    title: 'The reading room at the end of the pier',
    text: [
      'At the end of the pier, a small reading room faces the sea. The windows are set low, so that a reader looking up from a book can see the horizon. Each morning the librarian writes the time of the next tide on a slate beside the door, and under it the name of whoever still has the second volume of the atlas.',
      'By noon the light has crossed the long oak table and reached the shelves. People come in from the beach, shake the sand from their shoes and sit down to read. Nobody asks for a card. If you want to take a book home, you leave something of your own in its place: a letter, a shell, a book you did not finish.',
      'In winter there are days when only the gulls come. The librarian lights the stove anyway, puts the kettle on and reads aloud to the empty chairs, because a room like this, she says, should not get used to silence.',
      'A bell rings once when the last ferry leaves for the mainland. Those who live on the island stay a little longer. Those who do not close their books, count the pages they have left and run.',
      'On summer evenings the door stays open. The wind turns the pages of the books left on the table and sometimes stops at one that nobody has read yet. The next morning the librarian begins there and reads on until the sun reaches the table.',
    ],
  },
  ru: {
    long: 'Строки слишком длинные',
    good: 'Читать легко',
    short: 'Строки слишком короткие',
    edge: 'Край страницы',
    caption: 'Потяни за край страницы.',
    title: 'Читальня на краю причала',
    text: [
      'На краю причала стоит маленькая читальня с видом на море. Окна здесь низкие, и стоит поднять глаза от книги, как вдали покажется горизонт. Каждое утро библиотекарь пишет на доске у двери время следующего прилива, а под ним имя того, кто до сих пор не вернул второй том атласа.',
      'К полудню солнце пересекает длинный дубовый стол и добирается до полок. Люди заходят с пляжа, вытряхивают песок из обуви и садятся читать. Билет здесь не спрашивают. Хочешь унести книгу домой, оставь вместо неё что-нибудь своё: письмо, ракушку, книгу, которую так и не дочитал.',
      'Зимой бывают дни, когда прилетают одни чайки. Библиотекарь всё равно топит печь, ставит чайник и читает вслух пустым стульям: такой комнате, говорит она, нельзя привыкать к тишине.',
      'Когда последний паром уходит на материк, один раз звонит колокол. Те, кто живёт на острове, сидят ещё немного. Остальные закрывают книги, считают, сколько страниц осталось, и бегут.',
      'Летними вечерами дверь не закрывают. Ветер листает оставленные на столе книги и иногда замирает на странице, которую ещё никто не читал. Утром библиотекарь начинает с неё и читает, пока солнце не дойдёт до стола.',
    ],
  },
  zh: {
    long: '每行太长',
    good: '读起来舒服',
    short: '每行太短',
    edge: '页面边缘',
    caption: '拖动页面的边缘。',
    title: '栈桥尽头的阅览室',
    text: [
      '栈桥的尽头有一间小小的阅览室，正对着大海。窗户开得很低，读书的人一抬头就能看见海平线。每天早晨，管理员都会在门边的石板上写下下一次涨潮的时间，再在下面写上那个还没归还地图集第二册的人的名字。',
      '到了中午，阳光越过长长的橡木桌，照到书架上。人们从沙滩走进来，抖掉鞋里的沙子，坐下来看书。这里没有人要你出示借书证。想把书带回家，就留下一样自己的东西：一封信、一枚贝壳，或者一本没读完的书。',
      '冬天里，有些日子只有海鸥来。管理员照样生起炉子，烧上一壶水，对着空椅子大声朗读。她说，这样的房间不该习惯安静。',
      '最后一班渡轮开往大陆时，钟会响一声。住在岛上的人再多坐一会儿。不住在岛上的人合上书，数一数还剩多少页，然后跑起来。',
      '夏天的晚上，门一直开着。海风翻动桌上的书页，有时会停在谁也没读过的那一页。第二天早晨，管理员从那一页读起，读到太阳照到桌子为止。',
    ],
  },
  ja: {
    long: '一行が長すぎる',
    good: '読みやすい',
    short: '一行が短すぎる',
    edge: 'ページの端',
    caption: 'ページの端をドラッグしてみよう。',
    title: '桟橋の先の読書室',
    text: [
      '桟橋の先に、海に向いた小さな読書室がある。窓は低く作られていて、本から顔を上げると水平線が見える。司書は毎朝、扉のそばの石板に次の満潮の時刻を書き、その下に、地図帳の第二巻をまだ返していない人の名前を書く。',
      '昼になると、光は長い樫の机を渡って本棚に届く。浜辺から来た人たちは靴の砂を払い、腰を下ろして読みはじめる。貸出カードを求められることはない。本を持ち帰りたければ、代わりに自分のものを何か置いていく。手紙でも、貝殻でも、読み終えられなかった本でもいい。',
      '冬には、かもめしか来ない日もある。それでも司書はストーブに火を入れ、やかんをかけ、空の椅子に向かって声に出して読む。こういう部屋を静けさに慣れさせてはいけない、と彼女は言う。',
      '最後の船が本土へ向かうとき、鐘が一度だけ鳴る。島に住む人はもう少しだけ残る。そうでない人は本を閉じ、残りのページを数えて、走りだす。',
      '夏の夜は扉を開けたままにしておく。海からの風が机の上の本をめくり、ときどき、まだ誰も読んでいないページで止まる。次の朝、司書はそのページから読みはじめ、日の光が机に届くまで読みつづける。',
    ],
  },
  es: {
    long: 'Líneas demasiado largas',
    good: 'Se lee bien',
    short: 'Líneas demasiado cortas',
    edge: 'Borde de la página',
    caption: 'Arrastra el borde de la página.',
    title: 'La sala de lectura al final del muelle',
    text: [
      'Al final del muelle hay una pequeña sala de lectura que mira al mar. Las ventanas son bajas, y basta con levantar la vista del libro para ver el horizonte. Cada mañana la bibliotecaria escribe en una pizarra, junto a la puerta, la hora de la próxima marea y, debajo, el nombre de quien todavía tiene el segundo tomo del atlas.',
      'A mediodía la luz ya ha cruzado la larga mesa de roble y llega a los estantes. La gente entra desde la playa, se sacude la arena de los zapatos y se sienta a leer. Nadie pide un carné. Si quieres llevarte un libro a casa, dejas algo tuyo en su lugar: una carta, una concha, un libro que no terminaste.',
      'En invierno hay días en que solo vienen las gaviotas. La bibliotecaria enciende la estufa de todos modos, pone agua a calentar y lee en voz alta a las sillas vacías, porque una sala así, dice, no debe acostumbrarse al silencio.',
      'Suena una campana cuando el último ferri sale hacia tierra firme. Quienes viven en la isla se quedan un poco más. Los demás cierran el libro, cuentan las páginas que les faltan y echan a correr.',
      'En las noches de verano la puerta se queda abierta. El viento pasa las páginas de los libros que quedaron en la mesa y a veces se detiene en una que nadie ha leído todavía. A la mañana siguiente la bibliotecaria empieza por ella y sigue leyendo hasta que el sol llega a la mesa.',
    ],
  },
  ko: {
    long: '줄이 너무 길어요',
    good: '읽기 편해요',
    short: '줄이 너무 짧아요',
    edge: '페이지 가장자리',
    caption: '페이지 가장자리를 끌어 보세요.',
    title: '부두 끝의 열람실',
    text: [
      '부두 끝에 바다를 바라보는 작은 열람실이 있다. 창이 낮아서 책을 읽다 고개를 들면 수평선이 보인다. 사서는 아침마다 문 옆 석판에 다음 밀물 시간을 적고, 그 아래에 지도책 둘째 권을 아직 돌려주지 않은 사람의 이름을 적는다.',
      '정오가 되면 햇빛이 긴 참나무 탁자를 건너 책장에 닿는다. 사람들은 해변에서 들어와 신발의 모래를 털고 앉아 책을 읽는다. 아무도 대출증을 보자고 하지 않는다. 책을 집에 가져가고 싶으면 그 자리에 자기 물건을 하나 두고 가면 된다. 편지도 좋고, 조개껍데기도 좋고, 끝내 다 읽지 못한 책도 좋다.',
      '겨울에는 갈매기만 찾아오는 날도 있다. 그래도 사서는 난로를 피우고 주전자를 올린 다음 빈 의자들에게 소리 내어 책을 읽어 준다. 이런 방은 고요에 익숙해지면 안 된다고 그는 말한다.',
      '마지막 배가 육지로 떠날 때 종이 한 번 울린다. 섬에 사는 사람들은 조금 더 머문다. 그렇지 않은 사람들은 책을 덮고, 남은 쪽수를 세어 보고, 달리기 시작한다.',
      '여름밤에는 문을 열어 둔다. 바닷바람이 탁자 위에 놓인 책장을 넘기다가 이따금 아직 아무도 읽지 않은 쪽에서 멈춘다. 다음 날 아침 사서는 그 쪽부터 읽기 시작해 햇빛이 탁자에 닿을 때까지 읽는다.',
    ],
  },
  fr: {
    long: 'Lignes trop longues',
    good: 'Facile à lire',
    short: 'Lignes trop courtes',
    edge: 'Bord de la page',
    caption: 'Fais glisser le bord de la page.',
    title: 'La salle de lecture au bout de la jetée',
    text: [
      'Au bout de la jetée, une petite salle de lecture regarde la mer. Les fenêtres sont basses : il suffit de lever les yeux de son livre pour voir l’horizon. Chaque matin, la bibliothécaire écrit sur une ardoise, près de la porte, l’heure de la prochaine marée et, juste en dessous, le nom de celui qui a encore le deuxième tome de l’atlas.',
      'À midi, la lumière a traversé la longue table de chêne et atteint les étagères. Les gens arrivent de la plage, secouent le sable de leurs chaussures et s’assoient pour lire. Personne ne demande de carte. Pour emporter un livre, on laisse à sa place quelque chose à soi : une lettre, un coquillage, un livre qu’on n’a pas fini.',
      'En hiver, certains jours, seules les mouettes viennent. La bibliothécaire allume quand même le poêle, met de l’eau à chauffer et lit à voix haute pour les chaises vides. Une salle comme celle-ci, dit-elle, ne doit pas s’habituer au silence.',
      'Une cloche sonne une fois quand le dernier ferry part pour le continent. Ceux qui habitent l’île restent encore un peu. Les autres ferment leur livre, comptent les pages qui leur restent et courent.',
      'Les soirs d’été, la porte reste ouverte. Le vent tourne les pages des livres laissés sur la table et s’arrête parfois à l’une d’elles que personne n’a encore lue. Le lendemain matin, la bibliothécaire commence par celle-là et lit jusqu’à ce que le soleil atteigne la table.',
    ],
  },
  de: {
    long: 'Zeilen zu lang',
    good: 'Gut zu lesen',
    short: 'Zeilen zu kurz',
    edge: 'Rand der Seite',
    caption: 'Zieh am Rand der Seite.',
    title: 'Der Lesesaal am Ende des Stegs',
    text: [
      'Am Ende des Stegs steht ein kleiner Lesesaal mit Blick aufs Meer. Die Fenster sitzen tief, und wer vom Buch aufschaut, sieht den Horizont. Jeden Morgen schreibt die Bibliothekarin die Zeit der nächsten Flut auf eine Tafel neben der Tür und darunter den Namen dessen, der noch immer den zweiten Band des Atlas hat.',
      'Gegen Mittag ist das Licht über den langen Eichentisch gewandert und hat die Regale erreicht. Die Leute kommen vom Strand herein, schütteln den Sand aus den Schuhen und setzen sich zum Lesen. Niemand fragt nach einem Ausweis. Wer ein Buch mitnehmen will, lässt etwas Eigenes da: einen Brief, eine Muschel, ein Buch, das er nie zu Ende gelesen hat.',
      'Im Winter gibt es Tage, an denen nur die Möwen kommen. Die Bibliothekarin heizt trotzdem den Ofen, setzt Wasser auf und liest den leeren Stühlen vor. So ein Raum, sagt sie, darf sich nicht an die Stille gewöhnen.',
      'Wenn die letzte Fähre zum Festland ablegt, läutet einmal eine Glocke. Wer auf der Insel wohnt, bleibt noch ein wenig. Alle anderen klappen ihr Buch zu, zählen die Seiten, die noch fehlen, und rennen los.',
      'An Sommerabenden bleibt die Tür offen. Der Wind blättert in den Büchern, die auf dem Tisch liegen, und hält manchmal bei einer Seite an, die noch niemand gelesen hat. Am nächsten Morgen fängt die Bibliothekarin dort an und liest weiter, bis die Sonne den Tisch erreicht.',
    ],
  },
};
