/* Everything printed inside the world: floor words, project screens, posters, skill labels. */
import { CanvasTexture, SRGBColorSpace } from 'three';

const SANS = '"Sora", system-ui, sans-serif';
const MONO = '"DM Mono", ui-monospace, monospace';

const INK = '#0b0a14';
const PAPER = '#eceaf0';
const VIOLET = '#8b5cf6';
const AMBER = '#ffc46b';

/* Canvas text needs the web fonts in memory first. Gives up after 2s and uses fallbacks. */
export const loadPrintFonts = () =>
  Promise.race([
    Promise.all([document.fonts.load(`600 40px ${SANS}`), document.fonts.load(`400 20px ${MONO}`)]),
    new Promise((resolve) => setTimeout(resolve, 2000)),
  ]).catch(() => {});

function sheet(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/* Draws wrapped text. */
function write(ctx, text, x, y, maxWidth, lineHeight) {
  let line = '';
  let cursor = y;
  text.split(' ').forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      ctx.fillText(line, x, cursor);
      cursor += lineHeight;
      line = word;
    } else {
      line = next;
    }
  });
  ctx.fillText(line, x, cursor);
}

function type(ctx, font, color, spacing = '0px') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.letterSpacing = spacing;
}

/* White on transparent; the mesh tints it. */
export const floorWord = (word) =>
  sheet(2048, 512, (ctx, w) => {
    type(ctx, `800 400px ${SANS}`, '#fff', '-8px');
    const scale = Math.min(1.5, (w - 40) / ctx.measureText(word).width);
    ctx.setTransform(scale, 0, 0, 1, w / 2, 0);
    ctx.textAlign = 'center';
    ctx.fillText(word, 0, 400);
  });

export function skillLabel(name) {
  const width = 80 + name.length * 34;
  const texture = sheet(width, 104, (ctx, w, h) => {
    ctx.fillStyle = '#f7f6fa';
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 48);
    ctx.fill();
    type(ctx, `500 50px ${SANS}`, INK, '-1px');
    ctx.textAlign = 'center';
    ctx.fillText(name, w / 2, 70, w - 50);
  });
  return { texture, ratio: width / 104 };
}

const loadImage = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

export async function projectScreen(project) {
  const shot = project.image ? await loadImage(project.image.src) : null;

  return sheet(1440, 900, (ctx, w, h) => {
    ctx.fillStyle = '#0d0b1f';
    ctx.fillRect(0, 0, w, h);

    if (shot) {
      ctx.drawImage(shot, 0, 0, w, h);
      return;
    }

    type(ctx, `400 30px ${MONO}`, PAPER);
    ctx.fillText(project.index, 72, 100);
    ctx.fillStyle = '#a9a5bd';
    ctx.fillText(project.category, 150, 100);
    ctx.textAlign = 'right';
    ctx.fillText(project.status, w - 72, 100);
    ctx.textAlign = 'left';

    type(ctx, `600 124px ${SANS}`, PAPER, '-6px');
    write(ctx, project.name, 68, 290, w - 300, 128);

    if (project.isReserved) {
      ctx.strokeStyle = VIOLET;
      ctx.lineWidth = 4;
      ctx.setLineDash([18, 16]);
      ctx.beginPath();
      ctx.roundRect(72, 520, w - 144, 290, 36);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 44, 665);
      ctx.lineTo(w / 2 + 44, 665);
      ctx.moveTo(w / 2, 621);
      ctx.lineTo(w / 2, 709);
      ctx.stroke();
      return;
    }

    /* The stack, drawn as a connected row. */
    const gap = 34;
    const box = (w - 144 - gap * (project.stack.length - 1)) / project.stack.length;
    ctx.textAlign = 'center';
    project.stack.forEach((name, i) => {
      const x = 72 + i * (box + gap);
      ctx.strokeStyle = VIOLET;
      ctx.lineWidth = 4;
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(x - gap, 680);
        ctx.lineTo(x, 680);
        ctx.stroke();
      }
      ctx.strokeStyle = '#5c5780';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, 620, box, 120, 24);
      ctx.stroke();
      type(ctx, `400 25px ${MONO}`, PAPER);
      ctx.fillText(name, x + box / 2, 689, box - 24);
    });
  });
}

/* Posters along the journey. Steps that haven't happened yet print as dashed outlines. */
export const journeyPoster = (step, index) =>
  sheet(720, 1280, (ctx, w, h) => {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    type(ctx, `400 30px ${MONO}`, '#5a566b');
    ctx.fillText(step.period, 56, 92);
    ctx.fillStyle = VIOLET;
    ctx.fillRect(56, 122, 60, 6);
    type(ctx, `600 62px ${SANS}`, INK, '-3px');
    write(ctx, step.title, 54, 212, w - 100, 70);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 5; i += 1) {
      const s = 1 - i * 0.18;
      const cy = 800;
      ctx.lineWidth = 12 * s;
      ctx.strokeStyle = i === index ? VIOLET : INK;
      ctx.setLineDash(step.state === 'future' ? [4, 26 * s] : []);
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(w / 2 + side * 130 * s, cy - 200 * s);
        ctx.lineTo(w / 2 + side * 270 * s, cy);
        ctx.lineTo(w / 2 + side * 130 * s, cy + 200 * s);
        ctx.stroke();
      });
    }
    ctx.setLineDash([]);
    type(ctx, `700 150px ${SANS}`, '#c9c5d3', '-8px');
    ctx.fillText(step.marker, 48, h - 64, w - 96);
  });
