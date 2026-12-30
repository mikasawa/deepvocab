import { describe, expect, it } from 'vite-plus/test';
import { LAB_SPECIMEN_IDS } from '@deepvocab/core/types';
import { PHONE_ROOM } from '@/components/word/room';

const SOURCES: Record<string, string> = import.meta.glob(
  '../components/specimens/*/*-specimen.tsx',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);

describe('room kept for a lab on a phone', () => {
  it('is the height the lab asks for', () => {
    let checked = 0;
    for (const id of LAB_SPECIMEN_IDS) {
      const source = Object.entries(SOURCES).find(([path]) => path.endsWith(`/${id}-specimen.tsx`));
      expect(source, id).toBeDefined();
      const asked = source?.[1].match(/phoneHeight=\{(\d+)\}/)?.[1];
      // It has a second height for tablets, in its own CSS.
      if (!asked || id === 'state-architecture') continue;
      expect(PHONE_ROOM[id], id).toContain(`${asked}px`);
      checked++;
    }
    expect(checked).toBeGreaterThan(15);
  });
});
