/**
 * Chat map. The round "scroll down" button stretches into a glass strip with the whole conversation in miniature.
 * The lens on the strip is exactly what the screen shows now: drag it and the chat flies along.
 *
 * The strip and the button are the same piece of glass, so the change can be stopped and reversed on any frame.
 */
import { type Item } from './bubbles';
import { LensFlex } from './flex';
import { Glass } from './glass';
import { clamp, lerp, part, rubber, Spring, SPRINGS } from './motion';

export const BUTTON = { x: 336, y: 754, size: 40 };
const RIGHT = BUTTON.x + BUTTON.size, BOTTOM = BUTTON.y + BUTTON.size;
export const STRIP = { top: 126, w: 60 };
const INSET = 10, SIDE = 6, DRAW = 4;                    // map margins inside the strip, drawing density
const VIEW = { top: 114, bottom: 806 };                  // visible part of the list: between the header and the input field
const PANEL = 'rgb(72 72 72 / .5)', DEEP = 'rgb(30 30 33 / .74)';
const RISE = { stiffness: 210, damping: 23.5 }, FALL = { stiffness: 330, damping: 34 };

const el = (cls: string, parent: Element, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.append(n); return n; };

export class ChatMap {
  open = false;
  /** The finger is dragging the lens. */
  held = false;
  /** The button is visible: the list is scrolled up. */
  readonly visible = new Spring(0, { stiffness: 420, damping: 32 });
  readonly press = new Spring(0, SPRINGS.touch);
  private rise = new Spring(0, RISE);
  private widen = new Spring(0, SPRINGS.liquid);
  private lens = new Spring(0, SPRINGS.lift);
  private pill = new Spring(0, SPRINGS.liquid);
  private pillWidth = new Spring(110, { stiffness: 520, damping: 44 });
  private roll = new Spring(1, { stiffness: 620, damping: 48 });
  private flex = new LensFlex();
  private strip: Glass;
  private glass: Glass;
  private tag: Glass;
  private canvas: HTMLCanvasElement;
  private arrow: HTMLElement;
  private date: HTMLElement;
  private label = '';
  private widths = new Map<string, number>();
  private ky = 1;
  /** Centre of the lens on the screen. */
  y = 0;
  private start = { finger: 0, lens: 0, absolute: false, offset: 0 };
  private goal = 0;
  private origin?: number;

  constructor(parent: Element, arrow: string) {
    this.strip = new Glass(parent, { blur: 6, bezel: 14, thickness: 17, saturate: 1.15, shadow: 0.1, side: 0.2 });
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'map';
    parent.append(this.canvas);
    this.arrow = el('label', parent, arrow);
    this.glass = new Glass(parent, { blur: 0.1, bezel: 12, thickness: 16, magnify: 1.16, detail: 2, saturate: 1, tint: 'rgba(255,255,255,.07)', shadow: 0.16, rim: 1.35, side: 0.42 });
    this.tag = new Glass(parent, { blur: 5, bezel: 12, thickness: 15, saturate: 1.15, tint: DEEP, shadow: 0.12, side: 0.2 });
    this.date = el('date', parent, '<span></span><span></span>');
    this.pillWidth.unit = 100;
  }

  private get inner() { return { top: STRIP.top + INSET, height: BOTTOM - STRIP.top - INSET * 2 }; }
  /** Lens height: what one screen takes on the map, but never smaller than a finger can hold. */
  private get lensHeight() { return Math.max(46, (VIEW.bottom - VIEW.top) * this.ky + 8); }
  private get bounds() { const { top, height } = this.inner, h = this.lensHeight / 2 - 4; return [top + h, top + height - h]; }
  get resting() { return !this.held && [this.visible, this.press, this.rise, this.widen, this.lens, this.pill, this.pillWidth, this.roll].every((s) => s.resting) && this.flex.settled; }

  /** Painted once: after that the map is only moved and stretched together with the glass. */
  paint(items: Item[], height: number) {
    const { height: tall } = this.inner, c = this.canvas, wide = STRIP.w - SIDE * 2;
    c.width = STRIP.w * DRAW; c.height = tall * DRAW;
    c.style.width = `${STRIP.w}px`; c.style.height = `${tall}px`;
    this.ky = tall / height;
    const ctx = c.getContext('2d')!, kx = wide / 384, ky = this.ky;
    ctx.scale(DRAW, DRAW);
    const own = ctx.createLinearGradient(0, 0, 0, tall);
    own.addColorStop(0, '#b56ad0'); own.addColorStop(0.5, '#9a5cff'); own.addColorStop(1, '#3f8dff');
    for (const it of items) {
      const m = it.m;
      if (!m) { ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fillRect(STRIP.w / 2 - 5, it.y * ky + 17 * ky - 0.3, 10, 0.6); continue; }
      const x = SIDE + (it.x - 9) * kx, y = it.y * ky, w = it.w * kx, h = Math.max(1.5, it.h * ky - 0.35), color = m.mine ? own : 'rgba(255,255,255,.42)';
      const image = it.node.querySelector('img');
      if (m.photo && image) {
        ctx.save();
        ctx.beginPath(); ctx.roundRect(x, y, w, h, 2.6); ctx.clip();
        const k = Math.max(w / image.naturalWidth, h / image.naturalHeight), sw = w / k, sh = h / k;
        ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
        ctx.restore();
      } else if (m.voice) {
        ctx.fillStyle = color;
        for (let i = 0; i < w / 2.4; i++) { const t = h * (0.35 + 0.6 * Math.abs(Math.sin(i * 1.9 + it.index))); ctx.beginPath(); ctx.roundRect(x + i * 2.4, y + (h - t) / 2, 1.3, t, 0.65); ctx.fill(); }
      } else {
        ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(h / 2, 1.6)); ctx.fill();
        // A file keeps its round icon on the map.
        if (m.file) { ctx.fillStyle = m.mine ? '#fff' : '#3e88f7'; ctx.beginPath(); ctx.arc(x + h / 2 + 0.6, y + h / 2, h * 0.34, 0, 7); ctx.fill(); }
      }
    }
  }

  /** List offset → lens centre, and back. The ends of the list match the ends of the map. */
  private lensAt(scroll: number, max: number) { const [a, b] = this.bounds; return lerp(a, b, clamp(scroll / max)); }
  private scrollAt(y: number, max: number) { const [a, b] = this.bounds; return clamp((y - a) / (b - a)) * max; }

  show(scroll: number, max: number) {
    if (this.open) return;
    this.open = true;
    this.origin = scroll;
    this.goal = this.y = this.lensAt(scroll, max);
    this.rise.to(1, RISE); this.widen.to(1, { stiffness: 190, damping: 19 });
  }
  hide() {
    this.open = this.held = false;
    this.rise.to(0, FALL); this.widen.to(0, { stiffness: 420, damping: 38 });
    this.lens.to(0); this.pill.to(0, { stiffness: 560, damping: 46 });
  }
  /** Grabbed at the button: the lens does not jump to the finger, they meet at the top edge. Grabbed on the strip: it goes under the finger. */
  grab(finger: number, absolute: boolean) {
    this.held = true;
    this.start = { finger, lens: this.y, absolute, offset: finger - this.y };
    this.goal = this.y;
    this.lens.to(1); this.pill.to(1, SPRINGS.liquid);
  }
  drag(finger: number) {
    const [a, b] = this.bounds, s = this.start, d = finger - s.finger;
    const y = s.absolute ? finger : d < 0 ? s.lens + d * (s.lens - a) / Math.max(60, s.finger - a - 24) : s.lens + d * Math.max(1, (b - s.lens) / 60);
    this.goal = y < a ? a + rubber(y - a, 14) : y > b ? b + rubber(y - b, 14) : y;
  }
  /** The lens is not held and the list moves on its own: the lens follows it. */
  follow(scroll: number, max: number) { if (!this.held) this.goal = this.y = this.lensAt(scroll, max); }
  target(max: number) { return this.scrollAt(this.y, max); }
  inside(x: number, y: number) { return x > RIGHT - STRIP.w - 16 && x < RIGHT + 26 && y > STRIP.top - 12 && y < BOTTOM + 14; }
  get startedAt() { return this.origin; }

  step(dt: number) {
    if (this.held) {
      if (this.start.absolute) { this.start.offset *= Math.exp(-dt * 24); this.y = this.goal - this.start.offset; } else this.y = this.goal;
    }
    for (const s of [this.visible, this.press, this.rise, this.widen, this.lens, this.pill, this.pillWidth, this.roll]) s.step(dt);
    this.flex.step(this.y, this.lensHeight, STRIP.w + 14, this.lens.target === 1, dt);
  }

  setDate(text: string) {
    if (text === this.label) return;
    const [old, now] = this.date.children as unknown as HTMLElement[];
    old.textContent = this.label || text; now.textContent = text;
    this.label = text;
    if (!this.widths.has(text)) { now.style.right = 'auto'; this.widths.set(text, Math.ceil(now.offsetWidth)); now.style.right = ''; }
    this.pillWidth.to(this.widths.get(text)! + 30);
    if (this.pill.value < 0.05) { this.pillWidth.set(this.pillWidth.target); this.roll.set(1); } else { this.roll.value = 0; this.roll.to(1); }
  }

  draw() {
    const p = this.rise.value, q = this.widen.value, v = clamp(this.visible.value, 0, 1.1), e = this.press.value * (1 - clamp(p * 3));
    const body = clamp(p), swell = Math.sin(Math.PI * body);
    // Volume does not come from nowhere: the strip is a little narrower while it grows, then it widens.
    const w = (lerp(BUTTON.size, STRIP.w, q) - swell * 5 + e * 5) * v, top = lerp(BUTTON.y, STRIP.top, p) - e * 2.5, bottom = BOTTOM + e * 2.5, h = (bottom - top) * v;
    const cx = RIGHT - lerp(BUTTON.size, STRIP.w, q) / 2, cy = (top + bottom) / 2, x = cx - w / 2;
    this.strip.fade(clamp(v * 1.4));
    this.strip.tint = `color-mix(in srgb, ${DEEP} ${(part(body, 0, 0.5) * 100).toFixed(1)}%, ${PANEL})`;
    if (w > 4) this.strip.setShape({ x, y: cy - h / 2, w, h, r: w / 2 });
    this.strip.glow(cx, BOTTOM - 20, e * 0.7);
    this.arrow.style.transform = `translate(${cx - 20}px,${BUTTON.y}px) scale(${(v * (1 + e * 0.06) * (1 - 0.3 * part(body, 0, 0.25))).toFixed(3)})`;
    this.arrow.style.opacity = String(clamp(v) * (1 - part(body, 0, 0.16)));

    // The map stretches together with the glass: the conversation unfolds like an accordion instead of fading in.
    const tall = Math.max(0, bottom - top - INSET * 2), shown = part(body, 0.05, 0.4);
    this.canvas.style.visibility = shown > 0.004 ? '' : 'hidden';
    this.canvas.style.opacity = shown.toFixed(3);
    this.canvas.style.transform = `translate(${x.toFixed(2)}px,${(top + INSET).toFixed(2)}px) scale(${(w / STRIP.w).toFixed(4)},${(tall / this.inner.height).toFixed(4)})`;
    this.canvas.style.clipPath = `inset(0 0 0 0 round ${STRIP.w / 2}px)`;

    const ready = part(body, 0.55, 0.95), lift = clamp(this.lens.value);
    const at = lerp(bottom - INSET, top + INSET, (this.inner.top + this.inner.height - this.y) / this.inner.height);
    const f = this.flex, lw = lerp(STRIP.w - 6, STRIP.w + 14, this.lens.value) * f.sy, lh = lerp(this.lensHeight - 8, this.lensHeight, this.lens.value) * f.sx, ly = at + f.dx * f.sx;
    const seen = ready * (this.open ? 1 : lift);
    this.glass.fade(seen);
    if (seen > 0.004) this.glass.setShape({ x: cx - lw / 2, y: ly - lh / 2, w: lw, h: lh, r: Math.min(lw, lh) / 2 });

    const z = clamp(this.pill.value, 0, 1.08) * ready, pw = this.pillWidth.value * lerp(0.4, 1, z), ph = 36 * lerp(0.5, 1, z), right = lerp(cx, RIGHT - STRIP.w - 20, z);
    this.tag.fade(clamp(z * 1.3));
    this.date.style.visibility = z > 0.01 ? '' : 'hidden';
    if (z > 0.01) {
      this.tag.setShape({ x: right - pw, y: ly - ph / 2, w: pw, h: ph, r: ph / 2 });
      this.date.style.width = `${this.pillWidth.value}px`;
      this.date.style.transform = `translate(${(right - pw / 2 - this.pillWidth.value / 2).toFixed(2)}px,${(ly - 18).toFixed(2)}px) scale(${lerp(0.6, 1, z).toFixed(3)})`;
      this.date.style.opacity = String(part(z, 0.4, 1));
      const [old, now] = this.date.children as unknown as HTMLElement[], t = clamp(this.roll.value);
      old.style.opacity = String(1 - part(t, 0, 0.6)); now.style.opacity = String(part(t, 0.3, 1));
      old.style.transform = `translateY(${(-9 * t).toFixed(2)}px)`; now.style.transform = `translateY(${(9 * (1 - t)).toFixed(2)}px)`;
    }
  }
}
