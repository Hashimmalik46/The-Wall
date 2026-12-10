import { NOTE_COLORS } from './colors';
import { getNoteTagLabel } from './validation';
import type { Note } from '../types/note';

export type ShareResult = 'shared' | 'copied' | 'cancelled';

export function getNoteShareUrl(noteId: string): string {
  return `${window.location.origin}/?note=${encodeURIComponent(noteId)}`;
}

export async function shareNoteLink(note: Note): Promise<ShareResult> {
  const url = getNoteShareUrl(note.id);
  const snippet =
    note.content.length > 90
      ? `${note.content.slice(0, 87).trimEnd()}…`
      : note.content;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'THE WALL ’23',
        text: `“${snippet}”`,
        url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall back to clipboard if Web Share fails
    }
  }

  await navigator.clipboard.writeText(url);
  return 'copied';
}

const CANVAS_COLOR_HEX: Record<
  Note['color'],
  { bg: string; border: string; ink: string; muted: string }
> = {
  yellow: { bg: '#FFF5B8', border: '#EFE08B', ink: '#2D2922', muted: '#6A604B' },
  pink: { bg: '#FFDCE8', border: '#F2BDCE', ink: '#2E2428', muted: '#735661' },
  blue: { bg: '#DCEEFF', border: '#B9D8F5', ink: '#212A33', muted: '#506478' },
  green: { bg: '#DCF5E2', border: '#B5DFC0', ink: '#212D24', muted: '#4F6B56' },
  lavender: { bg: '#EAE2FF', border: '#CEC0F5', ink: '#282334', muted: '#5E547A' },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.trim() === '') {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        // Handle single very long word
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  return lines;
}

export async function downloadNoteAsImage(note: Note): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const palette = CANVAS_COLOR_HEX[note.color] ?? CANVAS_COLOR_HEX.yellow;
  // Ensure NoteColor palette key exists
  void NOTE_COLORS[note.color];

  const width = 1080;
  const cardWidth = 860;
  const cardPaddingX = 68;
  const innerWidth = cardWidth - cardPaddingX * 2;

  // Measure lines first so height adapts cleanly for short or 1500-char notes
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) throw new Error('Canvas is not supported in this browser.');

  const fontSize = note.content.length > 650 ? 32 : 38;
  const lineHeight = Math.round(fontSize * 1.44);
  mCtx.font = `${fontSize}px "Patrick Hand", "Segoe Print", cursive`;
  const lines = wrapCanvasText(mCtx, note.content, innerWidth);

  const tagLabel = getNoteTagLabel(note.tag);
  const tagHeaderHeight = tagLabel ? 56 : 0;
  const textBlockHeight = Math.max(160, lines.length * lineHeight);
  const cardHeight = 90 + tagHeaderHeight + textBlockHeight + 115;
  const height = Math.max(1080, cardHeight + 280);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser.');

  // 1. Warm wall background
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, width, height);

  // Subtle dot pattern
  ctx.fillStyle = 'rgba(44, 40, 37, 0.05)';
  for (let x = 24; x < width; x += 32) {
    for (let y = 24; y < height; y += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Sticky note card centered
  const cardX = (width - cardWidth) / 2;
  const cardY = (height - cardHeight) / 2 - 20;

  // Soft shadow
  ctx.save();
  ctx.shadowColor = 'rgba(44, 40, 37, 0.14)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = palette.bg;
  ctx.fillRect(cardX, cardY, cardWidth, cardHeight);
  ctx.restore();

  // Card border
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(cardX, cardY, cardWidth, cardHeight);

  // Translucent masking tape at top center
  ctx.save();
  ctx.translate(width / 2, cardY);
  ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.fillRect(-75, -16, 150, 34);
  ctx.strokeStyle = 'rgba(44, 40, 37, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-75, -16, 150, 34);
  ctx.restore();

  // 3. Optional tag pill
  let cursorY = cardY + 76;
  if (tagLabel) {
    const tagText = `#${tagLabel.toLowerCase()}`;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    const tagWidth = ctx.measureText(tagText).width + 26;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.fillRect(cardX + cardPaddingX, cursorY - 26, tagWidth, 36);
    ctx.fillStyle = '#4A433D';
    ctx.fillText(tagText, cardX + cardPaddingX + 13, cursorY - 1);
    cursorY += 56;
  }

  // 4. Note text
  ctx.font = `${fontSize}px "Patrick Hand", "Segoe Print", cursive`;
  ctx.fillStyle = palette.ink;
  for (const line of lines) {
    ctx.fillText(line, cardX + cardPaddingX, cursorY);
    cursorY += lineHeight;
  }

  // 5. Divider & Author
  const footerY = cardY + cardHeight - 78;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + cardPaddingX, footerY - 34);
  ctx.lineTo(cardX + cardWidth - cardPaddingX, footerY - 34);
  ctx.stroke();

  const displayAuthor =
    note.is_anonymous || !note.author_name?.trim()
      ? 'Anonymous'
      : note.author_name.trim();

  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = palette.ink;
  ctx.fillText(`— ${displayAuthor}`, cardX + cardPaddingX, footerY + 4);

  // 6. Subtle bottom brand mark
  ctx.font = '700 24px "Fraunces", Georgia, serif';
  ctx.fillStyle = '#6E655E';
  ctx.textAlign = 'center';
  ctx.fillText('THE WALL ’23', width / 2, height - 58);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!blob) throw new Error('Could not generate image.');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `the-wall-${note.id.slice(0, 8)}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
