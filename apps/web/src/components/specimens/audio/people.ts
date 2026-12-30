/** The people in the sound labs. */
import type { SpecimenPalette } from '@/components/specimens/types';
import type { Pen } from '../shared/canvas-kit';
import { mix } from '../shared/time-kit';

export interface Look {
  ink: string;
  hair: string;
  gear: string;
  paper: string;
}

/** Head and shoulders in profile, with headphones and a big microphone. `open` is the mouth. */
export function host(c: Pen, x: number, foot: number, tall: number, open: number, look: Look) {
  const u = tall / 100;
  c.save();
  c.translate(x, foot);
  c.scale(u, u);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // Shoulders.
  c.fillStyle = look.hair;
  c.beginPath();
  c.moveTo(-60, 2);
  c.bezierCurveTo(-60, -26, -34, -34, -16, -38);
  c.lineTo(8, -38);
  c.bezierCurveTo(24, -33, 38, -22, 40, 2);
  c.fill();
  head(c, open, look);
  // Headphones.
  for (const [color, grow] of [
    [look.paper, 2.6],
    [look.gear, 0],
  ] as const) {
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 6 + grow;
    c.beginPath();
    c.moveTo(-3, -101.5);
    c.lineTo(-6, -76);
    c.stroke();
    c.beginPath();
    c.ellipse(-6.5, -67, 9.5 + grow / 2, 12.5 + grow / 2, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  // The microphone hangs on its arm in front of the mouth.
  c.save();
  c.translate(x, foot);
  c.scale(u, u);
  c.lineCap = 'round';
  c.strokeStyle = look.gear;
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(48, 4);
  c.lineTo(60, -34);
  c.lineTo(47, -52);
  c.stroke();
  c.translate(43, -55);
  c.rotate(-0.16);
  for (const [color, grow] of [
    [look.paper, 1.4],
    [look.ink, 0],
  ] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(-9 - grow, -10 - grow, 26 + grow * 2, 20 + grow * 2, 9 + grow);
    c.fill();
  }
  c.fillStyle = look.gear;
  c.fillRect(6.5, -10, 2.4, 20);
  c.restore();
}

/** A head looking right, about 70 units tall. */
function head(c: Pen, open: number, look: Look) {
  // Head and neck in one line: forehead, nose, two lips, chin.
  const jaw = open * 4.5;
  c.fillStyle = look.ink;
  c.beginPath();
  c.moveTo(-17, -30);
  c.lineTo(-17, -56);
  c.bezierCurveTo(-27, -64, -27, -96, 0, -97);
  c.bezierCurveTo(17, -97, 22, -86, 21.5, -77);
  c.bezierCurveTo(21.5, -74, 23, -72, 24.5, -69.5);
  c.lineTo(28.5, -63.5);
  c.quadraticCurveTo(28.5, -61.5, 24.5, -61);
  c.quadraticCurveTo(26.5, -58.5, 25, -57.2);
  c.lineTo(17, -56);
  c.lineTo(24, -55.4 + jaw);
  c.quadraticCurveTo(25.5, -53.5 + jaw, 23, -52 + jaw);
  c.bezierCurveTo(24.5, -45 + jaw, 17, -43 + jaw * 0.8, 8, -45 + jaw * 0.5);
  c.lineTo(8, -34);
  c.bezierCurveTo(2, -26, -12, -26, -17, -30);
  c.fill();
  // Hair.
  c.fillStyle = look.hair;
  c.beginPath();
  c.moveTo(21.5, -82);
  c.bezierCurveTo(24, -102, -2, -106, -14, -98);
  c.bezierCurveTo(-32, -90, -29, -62, -17, -53);
  c.bezierCurveTo(-10, -58, -9, -66, -6, -72);
  c.bezierCurveTo(-1, -84, 12, -80, 21.5, -82);
  c.fill();
  // An eye, half shut with pleasure.
  c.strokeStyle = look.paper;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(13.5, -71.5);
  c.quadraticCurveTo(16, -69.8, 18.8, -71.5);
  c.stroke();
}

export const tones = (p: SpecimenPalette, dark: boolean): Look => ({
  ink: p.inkPrimary,
  hair: mix(p.bgCanvas, p.inkPrimary, dark ? 0.42 : 0.55),
  gear: mix(p.bgCanvas, p.inkPrimary, dark ? 0.24 : 0.28),
  paper: p.bgCanvas,
});

/** Where the ear of `sitter` is, as shares of the height given to it. */
export const EAR = [0.085, 0.85] as const;

/** Someone reading in an armchair, facing left. `x` is the middle of the chair. */
export function sitter(c: Pen, x: number, floor: number, tall: number, look: Look) {
  c.save();
  c.translate(x, floor);
  c.scale(tall / 100, tall / 100);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const limb = (color: string, width: number, points: readonly (readonly [number, number])[]) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [px, py] of points) c.lineTo(px, py);
    c.stroke();
  };
  // Armchair: legs, back, seat.
  limb(look.hair, 3, [
    [-15, -8],
    [-17, -1.5],
  ]);
  limb(look.hair, 3, [
    [30, -8],
    [33, -1.5],
  ]);
  c.fillStyle = look.gear;
  c.beginPath();
  c.moveTo(14, -8);
  c.lineTo(17, -74);
  c.quadraticCurveTo(19, -84, 30, -83);
  c.quadraticCurveTo(41, -82, 40, -70);
  c.lineTo(35, -8);
  c.fill();
  c.beginPath();
  c.roundRect(-21, -34, 52, 27, 6);
  c.fill();
  // The far leg, then the body.
  limb(look.hair, 9, [
    [10, -40],
    [-22, -41],
    [-17, -7],
  ]);
  limb(look.ink, 5.5, [
    [-18, -3],
    [-26, -2.8],
  ]);
  c.save();
  c.translate(9, -68.5);
  c.rotate(-0.1);
  c.scale(-0.37, 0.37);
  c.translate(5, 32);
  head(c, -0.25, look);
  c.restore();
  c.fillStyle = look.hair;
  c.beginPath();
  c.moveTo(3, -70);
  c.bezierCurveTo(-3, -60, -4, -46, -2, -36);
  c.lineTo(21, -34);
  c.bezierCurveTo(23, -50, 22, -64, 17, -71);
  c.quadraticCurveTo(10, -75, 3, -70);
  c.fill();
  // The near leg is crossed over the far one.
  limb(look.paper, 12.5, [
    [12, -39],
    [-27, -46],
    [-37, -21],
  ]);
  limb(look.hair, 10, [
    [12, -39],
    [-27, -46],
    [-37, -21],
  ]);
  limb(look.ink, 5.5, [
    [-38, -16],
    [-46, -19],
  ]);
  // Armrest over the hip.
  c.fillStyle = look.paper;
  c.beginPath();
  c.roundRect(-17.5, -49.5, 49, 15, 7);
  c.fill();
  c.fillStyle = look.gear;
  c.beginPath();
  c.roundRect(-16, -48, 46, 41, 6);
  c.fill();
  // An arm and a book.
  c.fillStyle = look.ink;
  c.beginPath();
  c.moveTo(-14, -56);
  c.lineTo(-31, -60);
  c.lineTo(-27, -78);
  c.lineTo(-10, -74);
  c.fill();
  limb(look.paper, 9.5, [
    [10, -64],
    [6, -51],
    [-13, -57],
  ]);
  limb(look.hair, 7.5, [
    [10, -64],
    [6, -51],
    [-11, -57],
  ]);
  limb(look.ink, 5.5, [
    [-13, -58],
    [-15, -60],
  ]);
  c.restore();
}
