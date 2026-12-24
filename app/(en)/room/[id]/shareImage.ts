/**
 * The session's results as a picture to post in the team's chat: the room,
 * each story with its estimate, the total, and where it was estimated. Drawn
 * here in the browser on a canvas; nothing is sent anywhere.
 */

export interface SessionImage {
  /** The headline: the room and how many stories ("Sprint 42: 8 stories estimated"). */
  title: string;
  /** Under the headline: the total, when there is one. */
  subtitle: string;
  rows: { story: string; estimate: string }[];
  /** Said under the rows when not all of them fit ("and 4 more stories"). */
  more: string;
  /** The site, at the bottom. */
  footer: string;
  rtl: boolean;
  dark: boolean;
}

/** Rows that fit a picture a chat shows without cropping. */
export const IMAGE_ROWS = 10;

const WIDTH = 1200;
const PAD = 64;
const ROW = 64;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Arabic", "PingFang SC", "Microsoft YaHei", sans-serif';

/** `text` cut to `max` pixels, with an ellipsis when it didn't fit. */
function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  const chars = Array.from(text);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(`${chars.slice(0, mid).join('')}…`).width <= max) lo = mid;
    else hi = mid - 1;
  }
  return `${chars.slice(0, lo).join('').trimEnd()}…`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The picture as a PNG; null when the browser gives no canvas. */
export function drawSessionImage(image: SessionImage): Promise<Blob | null> {
  const rows = image.rows.slice(0, IMAGE_ROWS);
  const height = PAD + 150 + rows.length * ROW + (image.more ? 56 : 16) + 88;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  const c = image.dark
    ? { paper: '#1A1C21', ink: '#FBFAF7', soft: '#B9B5AD', line: '#30333A', card: '#30333A', cardEdge: '#44464D', accent: '#F0675D' }
    : { paper: '#FBFAF7', ink: '#23262D', soft: '#6B675F', line: '#E8E5DF', card: '#FFFFFF', cardEdge: '#D5D1C9', accent: '#D6453D' };
  // Where text starts and ends: mirrored for right-to-left languages.
  const start = image.rtl ? WIDTH - PAD : PAD;
  const end = image.rtl ? PAD : WIDTH - PAD;
  const toEnd = image.rtl ? -1 : 1;
  ctx.direction = image.rtl ? 'rtl' : 'ltr';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = c.paper;
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.fillStyle = c.accent;
  ctx.fillRect(0, 0, WIDTH, 10);

  ctx.textAlign = 'start';
  ctx.fillStyle = c.ink;
  ctx.font = `700 44px ${FONT}`;
  ctx.fillText(fit(ctx, image.title, WIDTH - 2 * PAD), start, PAD + 36);
  ctx.fillStyle = c.soft;
  ctx.font = `500 28px ${FONT}`;
  if (image.subtitle) ctx.fillText(fit(ctx, image.subtitle, WIDTH - 2 * PAD), start, PAD + 92);

  let y = PAD + 150;
  const cardW = 104;
  for (const row of rows) {
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD, y);
    ctx.lineTo(WIDTH - PAD, y);
    ctx.stroke();
    // The estimate as a small card at the far end of the row.
    const cardX = image.rtl ? end : end - cardW;
    roundRect(ctx, cardX, y + 10, cardW, ROW - 20, 9);
    ctx.fillStyle = c.card;
    ctx.fill();
    ctx.strokeStyle = row.estimate ? c.accent : c.cardEdge;
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.font = `700 28px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.direction = 'ltr';
    ctx.fillText(fit(ctx, row.estimate || '—', cardW - 16), cardX + cardW / 2, y + ROW / 2 + 1);
    ctx.direction = image.rtl ? 'rtl' : 'ltr';
    ctx.textAlign = 'start';
    ctx.font = `500 30px ${FONT}`;
    ctx.fillText(fit(ctx, row.story, WIDTH - 2 * PAD - cardW - 32), start, y + ROW / 2 + 1);
    y += ROW;
  }
  if (image.more) {
    ctx.fillStyle = c.soft;
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText(image.more, start, y + 30);
    y += 40;
  }

  // The site: a red diamond, like the cards' pip, and its name.
  const footY = height - 52;
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.moveTo(start + toEnd * 11, footY - 15);
  ctx.lineTo(start + toEnd * 22, footY);
  ctx.lineTo(start + toEnd * 11, footY + 15);
  ctx.lineTo(start, footY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.soft;
  ctx.font = `600 26px ${FONT}`;
  ctx.direction = 'ltr';
  ctx.textAlign = image.rtl ? 'right' : 'left';
  ctx.fillText(image.footer, start + toEnd * 38, footY + 1);

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

/** Hand the picture to the share sheet where there is one that takes files, else save it. Returns how it went out. */
export async function sharePng(blob: Blob, name: string): Promise<'shared' | 'saved' | 'cancelled'> {
  const file = new File([blob], name, { type: 'image/png' });
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  if (coarse && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (err) {
      // Dismissing the sheet is an answer; anything else falls through to saving.
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'saved';
}
