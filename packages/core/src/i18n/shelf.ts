/**
 * Copy for the column with all the words, which every page of the dictionary
 * shares. All languages live here together: the front page shows the column too
 * and must not download a full locale pack for a dozen short lines.
 */
import type { Locale } from '../types/vocab';

export interface ShelfCopy {
  /** The label of the search field, and what it says while it is empty. */
  question: string;
  /** The first stop of the Tab key: past the words, to what is open. */
  skip: string;
  clear: string;
  home: string;
  recipes: string;
  eye: string;
  pack: string;
  words: string;
  /** Leads back to the list on a phone. */
  all: string;
  none: string;
  recipe: string;
  language: string;
  theme: string;
}

export const SHELF_COPY: Readonly<Record<Locale, ShelfCopy>> = {
  en: {
    question: 'What’s wrong with it?',
    skip: 'Skip to content',
    clear: 'Clear search',
    home: 'Home',
    recipes: 'Recipes',
    eye: 'Eye test',
    pack: 'Prompt Pack',
    words: 'Words',
    all: 'All words',
    none: 'No word for that yet. Try to say it shorter.',
    recipe: 'Recipe',
    language: 'Language',
    theme: 'Dark theme',
  },
  zh: {
    question: '哪里不对劲？',
    skip: '跳到内容',
    clear: '清除搜索',
    home: '首页',
    recipes: '配方',
    eye: '眼力测试',
    pack: '提示词包',
    words: '词',
    all: '全部词',
    none: '还没有对应的词。换个更短的说法试试。',
    recipe: '配方',
    language: '语言',
    theme: '深色主题',
  },
  ja: {
    question: 'どこがおかしい？',
    skip: '本文へ移動',
    clear: '検索を消す',
    home: 'ホーム',
    recipes: 'レシピ',
    eye: '目利きテスト',
    pack: 'プロンプトパック',
    words: '言葉',
    all: 'すべての言葉',
    none: 'まだ当てはまる言葉がありません。もっと短く言い換えてみてください。',
    recipe: 'レシピ',
    language: '言語',
    theme: 'ダークテーマ',
  },
  es: {
    question: '¿Qué falla aquí?',
    skip: 'Saltar al contenido',
    clear: 'Borrar búsqueda',
    home: 'Inicio',
    recipes: 'Recetas',
    eye: 'Prueba de ojo',
    pack: 'Paquete de prompts',
    words: 'Palabras',
    all: 'Todas las palabras',
    none: 'Todavía no hay una palabra para eso. Prueba a decirlo más corto.',
    recipe: 'Receta',
    language: 'Idioma',
    theme: 'Tema oscuro',
  },
  ko: {
    question: '어디가 이상한가요?',
    skip: '본문으로 건너뛰기',
    clear: '검색 지우기',
    home: '홈',
    recipes: '레시피',
    eye: '눈썰미 테스트',
    pack: '프롬프트 팩',
    words: '단어',
    all: '모든 단어',
    none: '아직 맞는 단어가 없어요. 더 짧게 말해 보세요.',
    recipe: '레시피',
    language: '언어',
    theme: '어두운 테마',
  },
  fr: {
    question: 'Qu’est-ce qui cloche ?',
    skip: 'Aller au contenu',
    clear: 'Effacer la recherche',
    home: 'Accueil',
    recipes: 'Recettes',
    eye: 'Test de l’œil',
    pack: 'Pack de prompts',
    words: 'Mots',
    all: 'Tous les mots',
    none: 'Pas encore de mot pour ça. Essaie de le dire plus court.',
    recipe: 'Recette',
    language: 'Langue',
    theme: 'Thème sombre',
  },
  de: {
    question: 'Was stimmt nicht?',
    skip: 'Zum Inhalt springen',
    clear: 'Suche löschen',
    home: 'Startseite',
    recipes: 'Rezepte',
    eye: 'Augentest',
    pack: 'Prompt-Paket',
    words: 'Wörter',
    all: 'Alle Wörter',
    none: 'Dafür gibt es noch kein Wort. Versuch es kürzer zu sagen.',
    recipe: 'Rezept',
    language: 'Sprache',
    theme: 'Dunkles Design',
  },
  ru: {
    question: 'Что не так?',
    skip: 'К содержанию',
    clear: 'Очистить поиск',
    home: 'Главная',
    recipes: 'Рецепты',
    eye: 'Проверка глаза',
    pack: 'Набор промптов',
    words: 'Слова',
    all: 'Все слова',
    none: 'Такого слова пока нет. Попробуй описать короче.',
    recipe: 'Рецепт',
    language: 'Язык',
    theme: 'Тёмная тема',
  },
};
