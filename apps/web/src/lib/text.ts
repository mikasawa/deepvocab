/**
 * Splits at spaces and leaves each space on the word before it. Not a lookbehind:
 * Safari learned those in 16.4, and before that the whole script fails to parse.
 */
export const splitWords = (text: string): string[] => text.match(/[^ ]* |[^ ]+$/g) ?? [text];
