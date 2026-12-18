// PetriDish: one strain's live petri dish, ported from the site rebuild (pdp-plus mockup and demo theme
// #203707089240, "Five strains. A billion of each."). Real dish photos with the cells drawn on a canvas clipped to
// the agar, from one sprite sheet of the strain cut-outs (strains.webp, 159 KB). Rigid bodies only: slow drift and
// rotation, two depths, an occasional division across the cell's width. Each dish runs only while on screen and the
// tab is visible; prefers-reduced-motion gets one still frame with a cell mid-division.
// species "all" mixes the five strains in the clear dish.
import { useEffect, useRef } from "react";

export type Species = "acidophilus" | "brevis" | "lactis" | "rhamnosus" | "plantarum";
type Rect = [number, number, number, number];
type Cell = { sp: Species; w: number; h: number; len: number; r: Rect; split?: { ax: [number, number]; pt: [number, number]; a: Rect; b: Rect }; blur?: { img: HTMLCanvasElement; pad: number } | null };

const BASE = "/lp/itch-gut/petri";
const DISH: Record<Species | "all", { src: string; srcSet?: string }> = {
  acidophilus: { src: `${BASE}/petri-1-560.jpg` },
  brevis: { src: `${BASE}/petri-2-560.jpg` },
  lactis: { src: `${BASE}/petri-3-560.jpg` },
  rhamnosus: { src: `${BASE}/petri-4-560.jpg` },
  plantarum: { src: `${BASE}/petri-5-560.jpg` },
  all: { src: `${BASE}/petri-0-320.jpg` },
};
const INSET = 0.114; // the agar circle inside the dish photo
const SCALE: Record<Species, number> = { acidophilus: 0.95, brevis: 0.85, lactis: 0.62, rhamnosus: 1.05, plantarum: 1 };
const COUNT: Record<Species | "all", number> = { acidophilus: 7, brevis: 7, lactis: 10, rhamnosus: 10, plantarum: 5, all: 10 };

const CELLS: Cell[] = [{"sp":"acidophilus","w":265,"h":480,"len":514.3,"r":[0,0,132,240],"split":{"ax":[0.4154,0.9096],"pt":[134.3,224.1],"a":[134,0,132,240],"b":[268,0,132,240]}},{"sp":"acidophilus","w":480,"h":251,"len":497.7,"r":[402,0,240,126]},{"sp":"acidophilus","w":480,"h":283,"len":506.3,"r":[644,0,240,142]},{"sp":"brevis","w":480,"h":390,"len":552.8,"r":[886,0,240,195],"split":{"ax":[-0.7999,-0.6001],"pt":[264.7,215.8],"a":[1128,0,240,195],"b":[0,242,240,195]}},{"sp":"brevis","w":480,"h":383,"len":562.0,"r":[242,242,240,192]},{"sp":"brevis","w":405,"h":480,"len":560.5,"r":[484,242,202,240]},{"sp":"lactis","w":480,"h":404,"len":542.3,"r":[688,242,240,202],"split":{"ax":[-0.8123,0.5832],"pt":[238.7,220.7],"a":[930,242,240,202],"b":[1172,242,240,202]}},{"sp":"lactis","w":480,"h":303,"len":496.2,"r":[0,484,240,152]},{"sp":"lactis","w":480,"h":473,"len":521.5,"r":[242,484,240,236]},{"sp":"lactis","w":434,"h":480,"len":553.7,"r":[484,484,217,240],"split":{"ax":[0.6463,0.7631],"pt":[200.9,233.3],"a":[703,484,217,240],"b":[922,484,217,240]}},{"sp":"lactis","w":396,"h":480,"len":535.8,"r":[1141,484,198,240]},{"sp":"lactis","w":351,"h":449,"len":483.9,"r":[0,726,176,224]},{"sp":"rhamnosus","w":360,"h":321,"len":412.5,"r":[178,726,180,160],"split":{"ax":[-0.7709,0.6369],"pt":[184.3,147.3],"a":[360,726,180,160],"b":[542,726,180,160]}},{"sp":"rhamnosus","w":480,"h":461,"len":624.7,"r":[724,726,240,230]},{"sp":"rhamnosus","w":480,"h":353,"len":561.4,"r":[966,726,240,176]},{"sp":"rhamnosus","w":480,"h":387,"len":577.8,"r":[0,958,240,194]},{"sp":"rhamnosus","w":480,"h":226,"len":490.6,"r":[242,958,240,113]},{"sp":"rhamnosus","w":470,"h":480,"len":626.6,"r":[484,958,235,240]},{"sp":"plantarum","w":480,"h":473,"len":600.4,"r":[721,958,240,236],"split":{"ax":[-0.7097,-0.7045],"pt":[242.4,242.2],"a":[963,958,240,236],"b":[0,1200,240,236]}},{"sp":"plantarum","w":353,"h":480,"len":534.8,"r":[242,1200,176,240],"split":{"ax":[0.5298,0.8481],"pt":[163.0,218.6],"a":[420,1200,176,240],"b":[598,1200,176,240]}},{"sp":"plantarum","w":480,"h":324,"len":519.6,"r":[776,1200,240,162],"split":{"ax":[-0.8815,0.4722],"pt":[264.2,159.8],"a":[1018,1200,240,162],"b":[0,1442,240,162]}}];

// ---- one sprite sheet and one animation loop shared by every dish on the page ----
let sheetP: Promise<HTMLImageElement> | null = null;
function loadSheet() {
  if (!sheetP) sheetP = new Promise((res, rej) => {
    const im = new Image(); im.decoding = "async"; im.onload = () => {
      const canBlur = (() => { try { const c = document.createElement("canvas").getContext("2d"); return !!c && "filter" in c; } catch { return false; } })();
      if (canBlur) CELLS.forEach((c) => { // a soft copy for the far layer, made once per sprite
        const pad = 10, cv = document.createElement("canvas"); cv.width = c.r[2] + pad * 2; cv.height = c.r[3] + pad * 2;
        const x = cv.getContext("2d")!; x.filter = "blur(3.5px)"; x.drawImage(im, c.r[0], c.r[1], c.r[2], c.r[3], pad, pad, c.r[2], c.r[3]); c.blur = { img: cv, pad };
      });
      res(im);
    };
    im.onerror = rej; im.src = `${BASE}/strains.webp`;
  });
  return sheetP;
}

let seed = 91226;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Live = { d: Cell; far: boolean; x: number; y: number; h: number; v: number; rot: number; vr: number; k: number; a: number; want: number; div: { t0: number; dur: number; dir: number; p: number } | null; hold: number };

class Dish {
  on = false; t = rnd() * 3; nextDiv = lerp(2, 5, rnd()); D = 0; cells: Live[] = [];
  ctx: CanvasRenderingContext2D;
  constructor(public cv: HTMLCanvasElement, public sheet: HTMLImageElement, public list: Cell[], n: number) {
    this.ctx = cv.getContext("2d")!; this.fit();
    for (let i = 0; i < n; i++) this.cells.push(this.spawn(i, false));
  }
  fit() {
    const w = this.cv.getBoundingClientRect().width, dpr = Math.min(2, window.devicePixelRatio || 1), px = Math.max(2, Math.round(w * dpr));
    if (px !== this.cv.width) { this.cv.width = this.cv.height = px; } this.D = px;
  }
  spawn(i: number, fadeIn: boolean): Live {
    const d = this.list[(i + Math.floor(rnd() * this.list.length)) % this.list.length], far = rnd() < 0.3;
    let x = 0, y = 0, tries = 0, ok;
    do {
      const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.74; x = Math.cos(a) * r; y = Math.sin(a) * r; ok = true;
      for (const o of this.cells) if (o && Math.hypot(o.x - x, o.y - y) < 0.42) { ok = false; break; }
    } while (!ok && ++tries < 14);
    return { d, far, x, y, h: rnd() * 6.283, v: lerp(0.018, 0.042, rnd()) * (far ? 0.7 : 1), rot: rnd() * 360,
      vr: (rnd() < 0.5 ? -1 : 1) * lerp(3, 9, rnd()), k: far ? 0.64 : lerp(0.86, 1.04, rnd()), a: fadeIn ? 0 : 1, want: 1, div: null, hold: 0 };
  }
  update(dt: number) {
    const t = (this.t += dt), cs = this.cells;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      c.h += (rnd() - 0.5) * 1.2 * dt;
      const rr = Math.hypot(c.x, c.y);
      if (rr > 0.7) { const want = Math.atan2(-c.y, -c.x), df = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h)); c.h += df * Math.min(1, dt * 1.2 * (rr - 0.7) * 8); }
      c.x += Math.cos(c.h) * c.v * dt; c.y += Math.sin(c.h) * c.v * dt; c.rot += c.vr * dt;
      c.a += (c.want - c.a) * Math.min(1, dt * 1.4);
      for (const o of cs) { if (o === c || o.far !== c.far) continue; const dx = c.x - o.x, dy = c.y - o.y, dd = Math.hypot(dx, dy) || 1; if (dd < 0.36) { c.x += (dx / dd) * (0.36 - dd) * dt * 0.35; c.y += (dy / dd) * (0.36 - dd) * dt * 0.35; } }
      if (c.div) { c.div.p = Math.min(1, (t - c.div.t0) / c.div.dur); if (c.div.p >= 1 && !c.hold) c.hold = t + lerp(3, 6, rnd()); }
      if (c.hold && t > c.hold) { c.want = 0; if (c.a < 0.02) cs[i] = this.spawn(i, true); }
    }
    if ((this.nextDiv -= dt) <= 0) { this.divide(t); this.nextDiv = lerp(6, 10, rnd()); }
  }
  divide(t: number) {
    const cand = this.cells.filter((c) => c.d.split && !c.div && !c.far && c.a > 0.9 && Math.hypot(c.x, c.y) < 0.55);
    if (!cand.length) return;
    cand[Math.floor(rnd() * cand.length)].div = { t0: t, dur: 6.5, dir: rnd() < 0.5 ? -1 : 1, p: 0 };
  }
  draw() {
    const g = this.ctx, D = this.D, R = D / 2, sh = this.sheet;
    const put = (r: Rect, w: number, h: number) => g.drawImage(sh, r[0], r[1], r[2], r[3], 0, 0, w, h);
    g.clearRect(0, 0, D, D);
    const order = this.cells.slice().sort((a, b) => (a.far ? 0 : 1) - (b.far ? 0 : 1));
    for (const c of order) {
      const d = c.d, sp = d.split, s = (D * 0.36 * SCALE[d.sp] * c.k) / Math.max(d.w, d.h);
      g.save(); g.globalAlpha = Math.max(0, Math.min(1, c.a)) * (c.far ? 0.55 : 1);
      g.translate(R + c.x * R, R + c.y * R); g.rotate((c.rot * Math.PI) / 180); g.scale(s, s); g.translate(-d.w / 2, -d.h / 2);
      if (c.div && sp) {
        const p = c.div.p, hinge = Math.sin(Math.min(p / 0.25, 1) * Math.PI * 0.5) * 2.2 * c.div.dir, sep = ease(Math.max(0, (p - 0.2) / 0.8)),
          gap = sep * d.len * 0.16, turn = ((hinge + sep * 9 * c.div.dir) * Math.PI) / 180, ax = sp.ax, pt = sp.pt;
        g.save(); g.translate(-ax[0] * gap, -ax[1] * gap); g.translate(pt[0], pt[1]); g.rotate(-turn); g.translate(-pt[0], -pt[1]); put(sp.a, d.w, d.h); g.restore();
        g.save(); g.translate(ax[0] * gap, ax[1] * gap); g.translate(pt[0], pt[1]); g.rotate(turn * 0.6); g.translate(-pt[0], -pt[1]); put(sp.b, d.w, d.h); g.restore();
      } else if (c.far && d.blur) { const k = d.w / d.r[2]; g.drawImage(d.blur.img, -d.blur.pad * k, -d.blur.pad * k, d.blur.img.width * k, d.blur.img.height * k); }
      else put(d.r, d.w, d.h);
      g.restore();
    }
  }
}

const live = new Set<Dish>();
let raf = 0, last = 0;
function frame(now: number) {
  raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now; let any = false;
  live.forEach((d) => { if (d.on) { any = true; d.update(dt); d.draw(); } });
  if (any && !document.hidden) raf = requestAnimationFrame(frame);
}
function kick() {
  if (raf || document.hidden) return;
  if ([...live].some((d) => d.on)) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });

export default function PetriDish({ species, size, className }: { species: Species | "all"; size: number; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let dish: Dish | null = null, io: IntersectionObserver | null = null, dead = false;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onResize = () => { if (dish) { dish.fit(); dish.draw(); } };
    const start = () => loadSheet().then((sheet) => {
      if (dead || !cv.current || !wrap.current) return;
      const list = species === "all" ? CELLS : CELLS.filter((c) => c.sp === species);
      dish = new Dish(cv.current, sheet, list, COUNT[species]);
      window.addEventListener("resize", onResize, { passive: true });
      if (reduce) { const c = dish.cells.find((c) => c.d.split && !c.far); if (c) c.div = { t0: 0, dur: 1, dir: 1, p: 0.62 }; dish.draw(); return; }
      dish.update(0); dish.draw(); live.add(dish);
      io = new IntersectionObserver(([e]) => { if (dish) dish.on = e.isIntersecting; kick(); }, { threshold: 0.05 });
      io.observe(wrap.current);
    }).catch(() => {});
    // the sprite (159 KB) loads only when a dish comes within 600px of the screen
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); start(); } }, { rootMargin: "600px 0px" });
    if (wrap.current) near.observe(wrap.current);
    return () => { dead = true; near.disconnect(); io?.disconnect(); window.removeEventListener("resize", onResize); if (dish) live.delete(dish); };
  }, [species]);
  const inset = `${INSET * 100}%`;
  return (
    <div ref={wrap} aria-hidden className={`relative shrink-0 ${className || ""}`} style={{ width: size, height: size }}>
      <img src={DISH[species].src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <canvas ref={cv} className="absolute" style={{ left: inset, top: inset, width: `calc(100% - 2 * ${inset})`, height: `calc(100% - 2 * ${inset})`, borderRadius: "50%", clipPath: "circle(50% at 50% 50%)" }} />
    </div>
  );
}
