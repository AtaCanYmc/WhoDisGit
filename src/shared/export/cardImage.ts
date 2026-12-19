import { CARD_SIZES, drawCard, type CardContent, type CardFormat } from './card';
import type { ThemeMode } from '../../types/github';

const PIXELS_PER_UNIT = 2;
const AVATAR_PIXELS = 224;

async function loadImage(source: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.crossOrigin = 'anonymous'; // Otherwise the browser would not let the page read the picture again.
  image.src = source;
  await image.decode();
  return image;
}

function canvasOf(image: HTMLImageElement, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No canvas.');
  context.drawImage(image, 0, 0, width, height);
  return canvas;
}

/** The avatar as part of the file. Null when the image server does not allow it. */
export async function readAvatar(url: string): Promise<string | null> {
  try {
    return canvasOf(await loadImage(url), AVATAR_PIXELS, AVATAR_PIXELS).toDataURL('image/png');
  } catch {
    return null;
  }
}

/** Everything happens in this page. Nothing is sent anywhere. */
export async function cardFile(type: 'png' | 'svg', content: CardContent, format: CardFormat, theme: ThemeMode): Promise<Blob> {
  const { cardFontCss } = await import('./cardFonts');
  const svg = drawCard(content, format, theme, cardFontCss);
  if (type === 'svg') return new Blob([svg], { type: 'image/svg+xml' });
  const { width, height } = CARD_SIZES[format];
  // A data address, because the page policy does not allow blob images.
  const canvas = canvasOf(await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`), width * PIXELS_PER_UNIT, height * PIXELS_PER_UNIT);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image.'))), 'image/png'));
}
