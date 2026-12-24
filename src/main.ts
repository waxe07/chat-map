/**
 * A Telegram iOS chat with a chat map: hold the round "scroll down" button and it stretches into a glass strip with the whole
 * conversation in miniature. Drag the lens and the chat follows the finger, release and you are at the message.
 *
 * Metrics follow the Telegram iOS sources (4334a02, 30 Nov 2026), screen 402 x 874. There the button only has
 * a tap (ChatHistoryNavigationButtons: isGestureEnabled = false), so a hold does not get in the way of anything.
 */
import attachUrl from '../assets/attach.png';
import avatarUrl from '../assets/leo.webp';
import micUrl from '../assets/mic.png';
import stickerUrl from '../assets/sticker.png';
import wallUrl from '../assets/wallpaper.webp';
import { buildChat, FLOOR, H, TOP, W, type Item } from './bubbles';
import { FRIEND } from './chat';
import { Glass, settled } from './glass';
import { ICONS } from './icons';
import { BUTTON, ChatMap } from './map';
import { clamp, part, Scroller, smooth, Spring, SPRINGS, Tracker } from './motion';
import { PHOTOS } from './photos';

if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) document.body.classList.add('apple');
const phone = document.getElementById('phone')!;
const el = (cls: string, html = '', parent: Element = phone) => {
  const node = document.createElement('div');
  node.className = cls; node.innerHTML = html;
  parent.append(node);
  return node;
};
const move = (node: HTMLElement, x: number, y: number, scale = 1) => { node.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${scale.toFixed(4)})`; };
const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = src; });

const PANEL = 'rgb(72 72 72 / .5)';
const CENTER = 460;                                      // middle of the visible part of the list
const HOLD = 0.17;                                       // how long to hold the button to open the map

el('wall').style.backgroundImage = `url(${wallUrl})`;
const list = el('list');
el('edge top'); el('edge bottom');

const panel = (x: number, y: number, w: number, h: number) => {
  const glass = new Glass(phone, { blur: 3.5, bezel: 14, thickness: 17, detail: 2, tint: PANEL, saturate: 1.15, shadow: 0.08 });
  glass.setShape({ x, y, w, h, r: h / 2 });
};
const icon = (html: string, x: number, y: number, size: number) => { const n = el('label', html); n.style.width = n.style.height = `${size}px`; move(n, x, y); return n; };
const picture = (url: string, size: number) => `<img src="${url}" width="${size}" height="${size}" alt="">`;

let scene: { items: Item[]; days: { y: number; label: string; node: HTMLElement }[]; height: number };
const scroll = new Scroller();
const later: { at: number; run: () => void }[] = [];
const after = (seconds: number, run: () => void) => later.push({ at: clock + seconds, run });
const floating = new Spring(0, { stiffness: 260, damping: 32 });
let clock = 0, moved = -9, lastScroll = 0;
let lit: { item: Item; at: number } | undefined;
/** Where the first tap on the button returns to after a jump: the place you left. */
let back: number | undefined;
let map: ChatMap;

async function start() {
  const names = Object.keys(PHOTOS), images = await Promise.all(names.map((n) => loadImage(PHOTOS[n])));
  await document.fonts?.ready;
  scene = await buildChat(list, Object.fromEntries(names.map((n, i) => [n, images[i]])));
  scroll.max = TOP + scene.height - FLOOR;
  scroll.place(scroll.max);

  panel(16, 64, 44, 44); icon(ICONS.back, 16, 64, 44);
  const title = el('label title', `<div>${FRIEND}<small>online</small></div>`), wide = Math.max(118, title.offsetWidth + 48);
  title.style.width = `${wide}px`; title.style.height = '44px';
  panel((W - wide) / 2, 64, wide, 44);
  phone.append(title); move(title, (W - wide) / 2, 64);
  panel(W - 60, 64, 44, 44);
  const face = document.createElement('img');
  face.className = 'face'; face.src = avatarUrl; phone.append(face); move(face, W - 57, 67);
  panel(26, 806, 40, 40); icon(picture(attachUrl, 30), 26, 806, 40);
  panel(72, 806, 258, 40);
  const hint = el('hint', 'Message'); move(hint, 85, 806);
  icon(picture(stickerUrl, 24), 294, 808, 36).style.opacity = '.62';
  panel(336, 806, 40, 40); icon(picture(micUrl, 30), 336, 806, 40);

  map = new ChatMap(phone, ICONS.down);
  map.paint(scene.items, scene.height);
  el('island'); el('clock', '9:41'); el('system', ICONS.system);
  listen();
  fit();
  wake();
  Object.assign(window, { __settled: settled, __scene: { scroll, map, scene, get running() { return running; }, get lit() { return lit?.item.index; } }, __ready: true });
}

// ---------- frame ----------
const screenY = (y: number) => TOP + y - scroll.value;
/** The message closest to the middle of the screen. Photos, voice messages and files pull harder: they are what people look for. */
function nearest(at = scroll.value) {
  let best: Item | undefined, score = Infinity;
  for (const it of scene.items) {
    if (!it.m) continue;
    const mid = TOP + it.y + it.h / 2 - at, d = Math.max(0, Math.abs(mid - CENTER) - it.h / 2) - (it.m.photo ? 150 : it.m.voice || it.m.file ? 40 : 0);
    if (d < score) { score = d; best = it; }
  }
  return best!;
}

function frame(dt: number) {
  clock += dt;
  for (let i = later.length - 1; i >= 0; i--) if (later[i].at <= clock) later.splice(i, 1)[0].run();
  map.step(dt);
  if (map.held) {
    // The list follows the lens very closely: a bit of smoothing hides uneven touch events.
    const goal = map.target(scroll.max);
    scroll.place(scroll.value + (goal - scroll.value) * (1 - Math.exp(-dt * 46)));
  } else {
    scroll.step(dt);
    map.follow(scroll.value, scroll.max);
  }
  const speed = Math.abs(scroll.value - lastScroll) / Math.max(dt, 1e-3);
  if (speed > 20) moved = clock;
  lastScroll = scroll.value;
  floating.to(clock - moved < 0.5 && !map.open ? 1 : 0).step(dt);
  map.visible.to(map.open || scroll.value < scroll.max - 90 ? 1 : 0);
  let day = 0;
  while (day < scene.days.length - 1 && screenY(scene.days[day + 1].y) < CENTER - 40) day++;
  const { label } = scene.days[day];
  if (map.held && label !== today) navigator.vibrate?.(3);
  today = label;
  map.setDate(label);
  draw();
}
let today = '';

function draw() {
  const s = scroll.value;
  list.style.transform = `translate3d(0,${(TOP - s).toFixed(2)}px,0)`;
  for (const it of scene.items) {
    const y = screenY(it.y), shown = y < H + 60 && y + it.h > -60;
    if (shown !== it.shown) { it.shown = shown; it.node.style.display = shown ? '' : 'none'; }
    // The colour of outgoing messages depends on the place on the screen: a bubble is a window into one shared gradient.
    if (shown && it.m?.mine && it.fill) it.fill.style.backgroundPosition = `${(6 - it.x).toFixed(1)}px ${(-y).toFixed(1)}px`;
  }
  scene.days.forEach((d, i) => {
    const y = screenY(d.y), next = scene.days[i + 1], limit = next ? screenY(next.y) - 34 : 1e6, stuck = y < 112, at = stuck ? Math.min(112, limit) : y;
    if (!scene.items.find((it) => it.node === d.node)!.shown && !stuck) return;
    const current = stuck && limit > 60;
    d.node.style.display = current || !stuck ? '' : 'none';
    d.node.style.transform = `translate(0,${(at + s - TOP).toFixed(2)}px)`;
    d.node.style.opacity = stuck ? String(clamp(floating.value)) : '1';
  });
  if (lit) {
    const t = clock - lit.at, a = part(t, 0, 0.16) * (1 - smooth(part(t, 0.42, 1.25)));
    if (lit.item.flash) lit.item.flash.style.opacity = (a * (lit.item.m!.photo ? 0.24 : 0.3)).toFixed(3);
    if (t > 1.3) lit = undefined;
  }
  map.draw();
}

// ---------- actions ----------
const place = (it: Item) => clamp(TOP + it.y + it.h / 2 - CENTER, 0, scroll.max);
function land(velocity: number) {
  back = map.startedAt;
  // Dragged to the very end: the end is what is needed, not the message next to it.
  if (scroll.value < 24 || scroll.value > scroll.max - 24) { scroll.glide(scroll.value < 24 ? 0 : scroll.max, velocity); map.hide(); return; }
  const it = nearest();
  scroll.glide(place(it), velocity, SPRINGS.native);
  map.hide();
  after(0.16, () => { lit = { item: it, at: clock }; });
}
function goDown() {
  // Left from almost the bottom: no need for a second tap, go straight to the bottom.
  const near = back !== undefined && back > scroll.max - 600, goal = back !== undefined && !near && back > scroll.value + 200 ? back : scroll.max;
  back = undefined;
  scroll.glide(goal, 0, { stiffness: 120, damping: 22 });
}

// ---------- gestures ----------
type Grab = { kind: 'scroll' | 'button' | 'map' | 'dismiss'; x: number; y: number; moved: boolean; tracker: Tracker };
let grab: Grab | undefined;
const local = (e: PointerEvent) => { const b = phone.getBoundingClientRect(), k = b.width / W; return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
const openMap = (y: number) => { map.press.to(0); map.show(scroll.value, scroll.max); map.grab(y, false); navigator.vibrate?.(8); if (grab) grab.kind = 'map'; };

function listen() {
  phone.addEventListener('pointerdown', (e) => {
    if (grab) return;
    const [x, y] = local(e), now = performance.now(), tracker = new Tracker();
    phone.setPointerCapture(e.pointerId);
    tracker.reset(y, now);
    grab = { kind: 'scroll', x, y, moved: false, tracker };
    if (map.open) {
      if (map.inside(x, y)) { grab.kind = 'map'; map.grab(y, true); map.drag(y); } else grab.kind = 'dismiss';
    } else if (map.visible.target && Math.hypot(x - BUTTON.x - 20, y - BUTTON.y - 20) < 30) {
      const own = grab;
      grab.kind = 'button';
      map.press.to(1);
      after(HOLD, () => { if (grab === own && own.kind === 'button') openMap(own.y); });
    } else scroll.grab();
    wake();
  });
  phone.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const [, y] = local(e), now = performance.now();
    if (!grab.moved && Math.abs(y - grab.y) > (grab.kind === 'button' ? 7 : 5)) {
      grab.moved = true;
      if (grab.kind === 'button') openMap(grab.y);        // moved without waiting for the hold
    }
    grab.tracker.push(y, now);
    if (grab.kind === 'map') map.drag(y);
    if (grab.kind === 'scroll') { scroll.drag(grab.y - y); grab.y = y; }
    wake();
  });
  const finish = () => {
    if (!grab) return;
    const g = grab, v = g.tracker.velocity(performance.now());
    grab = undefined;
    map.press.to(0);
    if (g.kind === 'scroll') scroll.release(-v);
    if (g.kind === 'button') goDown();
    if (g.kind === 'dismiss') { map.hide(); }
    if (g.kind === 'map') { if (g.moved) land(0); else map.held = false; }   // held and released: the map stays open
    wake();
  };
  phone.addEventListener('pointerup', finish);
  phone.addEventListener('pointercancel', finish);
  phone.addEventListener('wheel', (e) => { if (map.open) return; scroll.grab(); scroll.drag(e.deltaY); scroll.release(0); wake(); }, { passive: true });
}

// ---------- loop: runs only while something moves ----------
let running = false, last = 0;
function wake() {
  if (running || !map) return;
  running = true;
  last = 0;
  requestAnimationFrame(loop);
}
function loop(now: number) {
  frame(last ? Math.min((now - last) / 1000, 1 / 24) : 1 / 60);
  last = now;
  if (grab || later.length || lit || !scroll.resting || clock - moved < 0.9 || !floating.resting || !map.resting) requestAnimationFrame(loop); else running = false;
}

// On a computer: a phone in a frame that fits the window. On a phone: full screen.
function fit() {
  const w = innerWidth, h = innerHeight, bare = new URLSearchParams(location.search).has('bare');
  const wide = !bare && w > 520, k = bare ? 1 : wide ? Math.min(1.15, (h - 60) / (H + 24)) : Math.min(w / W, h / H);
  document.body.classList.toggle('framed', wide);
  phone.style.transform = k === 1 ? '' : `scale(${k})`;
  (window as any).__scale = k;
}
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', () => { fit(); wake(); });
start();
