/**
 * The message list: bubbles, photos, voice messages, files, dates. Metrics and the bubble shape follow the Telegram iOS sources 4334a02
 * (ChatMessageBubbleImages, ChatMessageItemCommon, ChatMessageDateAndStatusNode) and were checked against a frame of the real app.
 */
import { HISTORY, MESSAGES, type Message } from './chat';

export const W = 402, H = 874;
export const TOP = 122, FLOOR = 795;                     // where the list starts under the header, where the last message stands
const EDGE = 9, RADIUS = 16, MERGED = 8;                 // from the screen edge to the bubble body, corner radii
const MAX = W - 36 - EDGE;                               // the widest line
const PITCH = 22.4, PAD = 10.6;                          // line pitch at 17 pt, top and bottom padding together
const PHOTO = { w: 300, h: 380 };

export type Item = {
  m?: Message; day: number; index: number;
  /** Place in the list and the bubble body without the tail. */
  x: number; y: number; w: number; h: number;
  node: HTMLElement; fill?: HTMLElement; flash?: HTMLElement; shown: boolean;
};

/** Bubble outline. r - four corners: top left, top right, bottom right, bottom left. The tail takes 4.8 pt at the bottom corner. */
export function bubblePath(x: number, y: number, w: number, h: number, r: number[], tail: boolean, mine: boolean) {
  const [a, b, c, d] = r.map((v) => Math.min(v, h / 2)), R = x + w, B = y + h, f = (n: number) => n.toFixed(2);
  const arc = (rad: number, px: number, py: number) => `A${rad} ${rad} 0 0 1 ${f(px)} ${f(py)}`;
  let s = `M${f(x + a)} ${f(y)}H${f(R - b)}${arc(b, R, y + b)}`;
  s += tail && mine ? `V${f(B - 8.5)}A11.5 10.5 0 0 0 ${f(R + 4.8)} ${f(B)}Q${f(R - 3.2)} ${f(B)} ${f(R - 6.5)} ${f(B - 2.76)}A16 16 0 0 1 ${f(R - 16)} ${f(B)}` : `V${f(B - c)}${arc(c, R - c, B)}`;
  s += tail && !mine ? `H${f(x + 16)}A16 16 0 0 1 ${f(x + 6.5)} ${f(B - 2.76)}Q${f(x + 3.2)} ${f(B)} ${f(x - 4.8)} ${f(B)}A11.5 10.5 0 0 0 ${f(x)} ${f(B - 8.5)}` : `H${f(x + d)}${arc(d, x, B - d)}`;
  return `${s}V${f(y + a)}${arc(a, x + a, y)}Z`;
}

const div = (cls: string, parent: Element, html = '') => {
  const n = document.createElement('div');
  n.className = cls; n.innerHTML = html;
  parent.append(n);
  return n;
};
const CHECKS = '<svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M1 5.3l2.9 3L9.600 1.400"/><path d="M6.900 7.600l.7.7L13.900 1.400"/></svg>';
const status = (m: Message) => `<span class="time">${m.time}${m.mine ? CHECKS : ''}</span>`;
const PLAY = '<svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="currentColor"/><path class="tri" d="M18.300 14.600c0-1.200 1.300-1.900 2.300-1.300l10.200 7.100c.9.6.9 2 0 2.600l-10.200 7.200c-1 .6-2.300-.1-2.300-1.300z"/></svg>';

const DOCUMENT = '<svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="currentColor"/><path class="doc" transform="translate(7 7)" fill-rule="evenodd" d="M15.61 6L15.5 6C16.24 6 16.84 6.6 16.84 7.34L16.84 11C16.84 12.2 17.8 13.17 19 13.17L22.66 13.17C23.4 13.17 24 13.77 24 14.5L24 15.5L24 22C24 23.11 23.11 24 22 24L8 24C6.89 24 6 23.11 6 22L6 8C6 6.9 6.89 6 8 6ZM20.17 7.18L22.83 9.83C23.46 10.47 23.87 11.3 23.97 12.18C23.59 11.96 23.14 11.84 22.66 11.84L19 11.84C18.54 11.84 18.16 11.46 18.16 11L18.16 7.34C18.16 6.86 18.04 6.42 17.82 6.04C18.71 6.14 19.54 6.54 20.17 7.18Z"/></svg>';

/** Voice waveform: always the same for the same message. */
export function waveform(seed: number, count: number) {
  let s = seed * 7919 + 13;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, (_, i) => Math.max(0.08, (0.35 + 0.65 * Math.abs(Math.sin(i * 0.23 + seed))) * (0.25 + 0.75 * rnd()) * Math.min(1, i / 3 + 0.3, (count - i) / 4)));
}

export async function buildChat(list: HTMLElement, photos: Record<string, HTMLImageElement>) {
  const items: Item[] = [], days: { y: number; label: string; node: HTMLElement }[] = [];
  let y = 0;
  const merges = (a?: Message, b?: Message) => !!a && !!b && a.mine === b.mine && a.day === b.day && b.minute - a.minute < 10;
  MESSAGES.forEach((m, index) => {
    const before = MESSAGES[index - 1], after = MESSAGES[index + 1];
    if (!before || before.day !== m.day) {
      const node = div('day', list, `<span>${HISTORY[m.day][0]}</span>`);
      y += 6;
      node.style.transform = `translate(0,${y}px)`;
      days.push({ y, label: HISTORY[m.day][0], node });
      items.push({ day: m.day, index: -1, x: 0, y, w: W, h: 34, node, shown: true });
      y += 34 + 4;
    } else y += merges(before, m) ? 2.3 : 6.7;
    const up = merges(before, m), down = merges(m, after), node = div(`msg ${m.mine ? 'mine' : ''}`, list);
    let w = 0, h = 0, fill: HTMLElement | undefined;
    const small = up ? MERGED : RADIUS, low = down ? MERGED : RADIUS;
    const corners = m.mine ? [RADIUS, small, low, RADIUS] : [small, RADIUS, RADIUS, low], tail = !down;

    if (m.photo) {
      const image = photos[m.photo], k = Math.min(PHOTO.w / image.naturalWidth, PHOTO.h / image.naturalHeight);
      const pw = Math.round(image.naturalWidth * k), ph = Math.round(image.naturalHeight * k);
      w = pw + 2; h = ph + 2;
      fill = div('fill', node);
      image.className = 'photo';
      image.style.cssText = `width:${pw}px;height:${ph}px`;
      const inner = corners.map((r) => r - 1);
      image.style.clipPath = `path("${bubblePath(0, 0, pw, ph, inner, false, m.mine)}")`;
      node.append(image);
      div('chip', node, status(m)).style.cssText = 'right:7px;bottom:7px';
    } else if (m.voice) {
      // Width grows with duration: from 120 to almost the full line at 30 seconds.
      w = Math.round(120 + (MAX - 36 - 120) * (Math.min(30, m.voice) - 2) / 28 * 0.86 + 21); h = 58;
      fill = div('fill', node);
      const room = w - 62 - 16, count = Math.floor(room / 3), bars = waveform(index, count).map((v, i) => { const t = Math.max(2, v * 16); return `<rect x="${i * 3}" y="${(18 - t).toFixed(1)}" width="2" height="${t.toFixed(1)}" rx="1"/>`; }).join('');
      div('voice', node, `${PLAY}<svg class="wave" width="${room}" height="18" fill="currentColor">${bars}</svg><i>0:${String(m.voice).padStart(2, '0')}</i>`);
      div('stamp', node, status(m));
    } else if (m.file) {
      fill = div('fill', node);
      const box = div('file', node, `${DOCUMENT}<b></b><i></i>`), [, name, size] = box.children as unknown as HTMLElement[];
      name.textContent = m.file.name; size.textContent = m.file.size;
      // The time shares a line with the file size, so a narrow bubble needs room for both.
      w = Math.ceil(64 + Math.max(name.offsetWidth, size.offsetWidth + (m.mine ? 66 : 48)) + 12); h = 58;
      div('stamp', node, status(m));
    } else {
      fill = div('fill', node);
      const text = div('text', node, `<span></span><u class="gap${m.mine ? ' wide' : ''}"></u>`);
      text.firstElementChild!.textContent = m.text!;
      text.style.maxWidth = `${MAX - 22}px`;
      const lines = Math.round(text.offsetHeight / PITCH);
      w = Math.max(40, Math.ceil(text.offsetWidth * 3) / 3 + 22); h = PAD + PITCH * lines;
      div('stamp', node, status(m));
    }
    const x = m.mine ? W - EDGE - w : EDGE;
    node.style.width = `${w}px`; node.style.height = `${h}px`;
    node.style.transform = `translate(${x}px,${y}px)`;
    let flash: HTMLElement | undefined;
    if (fill) {
      const shape = `path("${bubblePath(6, 0, w, h, corners, tail && !m.photo, m.mine)}")`;
      fill.style.clipPath = shape;
      flash = div('flash', node);
      flash.style.clipPath = shape;
    }
    items.push({ m, day: m.day, index, x, y, w, h, node, fill, flash, shown: true });
    y += h;
  });
  return { items, days, height: y + 6 };
}
