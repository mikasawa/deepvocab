/** Turns the picture into something to send: the frame, the prompt that made it, and where to try it. */

const SIDE = 0.026;

function lines(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && g.measureText(longer).width > width) {
      out.push(line);
      line = word;
    } else line = longer;
  }
  return [...out, line];
}

export async function captioned(
  picture: HTMLCanvasElement,
  prompt: string,
  address: string,
): Promise<File | undefined> {
  const { width: w } = picture;
  // small enough to look at home under the picture, large enough to read on a phone
  const size = Math.round(Math.max(w / 72, Math.sqrt(w * picture.height) / 48));
  const pad = Math.round(Math.max(w * SIDE, size * 1.4));
  await document.fonts.load(`600 ${size}px Manrope`).catch(() => undefined);
  const page = document.createElement('canvas');
  const g = page.getContext('2d');
  if (!g) return undefined;
  const font = (weight: number) => `${weight} ${size}px Manrope, system-ui, sans-serif`;
  g.font = font(500);
  const text = lines(g, prompt, w - pad * 2);
  const leading = Math.round(size * 1.5);
  page.width = w;
  page.height = picture.height + pad * 2 + leading * (text.length + 1) + Math.round(size * 0.4);
  g.fillStyle = '#f3f3f0';
  g.fillRect(0, 0, page.width, page.height);
  g.drawImage(picture, 0, 0);
  g.textBaseline = 'top';
  g.fillStyle = '#0d0e10';
  g.font = font(500);
  text.forEach((line, i) => g.fillText(line, pad, picture.height + pad + i * leading));
  g.fillStyle = '#60636b';
  g.fillText(address, pad, page.height - pad - size);
  const blob = await new Promise<Blob | null>((done) => page.toBlob(done, 'image/jpeg', 0.93));
  return blob ? new File([blob], 'deepvocab-snail.jpg', { type: blob.type }) : undefined;
}

/** A finger gets the share sheet, a mouse gets a file. */
export async function hand(file: File, coarse: boolean): Promise<boolean> {
  if (coarse && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}
