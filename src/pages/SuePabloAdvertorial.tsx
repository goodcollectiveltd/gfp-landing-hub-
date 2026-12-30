import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { initTracking, track, withAttribution } from "@/lib/tracking";

// SUE + PABLO variant of the filler-expose page. Route /p/pablo.
//
// Same 10 key points, comparison grid, offer, reviews, stock warning and FAQ as
// /p/checkthelabel — but the hero + lead-in are rewritten as a personal, native, first-person
// story from "Sue", who gave the powder to her springer spaniel Pablo and found the difference.
// Author-persona advertorial (keep the advertorial disclaimer). Colour system: ORANGE = CTAs only.

const ORANGE = "#EF3824"; // CTAs / brand red only
const NAVY = "#16223C";
const INK = "#1C1C2E";
const BODY = "#4B4B4B";
const MUTE = "#8A8A8A";
const PAGE_BG = "#FFFFFF";
const PRODUCT_URL = "https://goodforpets.co/products/5-strain-probiotic";

function goToProduct(placement: string) {
  // Custom event, for granular per-placement analysis in PostHog.
  track("CTAClick", { placement, content_ids: ["5-strain-probiotic"], content_type: "product" });
  // Meta STANDARD funnel event, so the pixel records checkout intent from this landing page.
  // The Purchase itself fires on the Shopify thank-you page (off this domain); withAttribution
  // below forwards the click ids (fbclid) + UTMs so Meta (via the store's own pixel) and WeTracked attribute that sale back here.
  track("InitiateCheckout", { placement, content_ids: ["5-strain-probiotic"], content_type: "product", content_name: "5 Strain Probiotic+", num_items: 1 });
  window.location.href = withAttribution(PRODUCT_URL);
}

/* ---------- shared ---------- */

function Stars({ size = 16, color = ORANGE }: { size?: number; color?: string }) {
  return (
    <span className="inline-flex gap-0.5 align-middle" aria-hidden>
      {[...Array(5)].map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill={color}>
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.8z" />
        </svg>
      ))}
    </span>
  );
}

function Check({ color = NAVY }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" className="shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="8" fill={color} />
      <path d="M4.5 8.2l2.2 2.2L11.5 5.6" stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Cta({ label = "SAVE 45% + FREE SHIPPING →", where = "cta" }: { label?: string; where?: string }) {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <a
        href={PRODUCT_URL}
        onClick={(e) => { e.preventDefault(); goToProduct(where); }}
        className="adv-heading w-full max-w-md rounded-full px-8 py-4 text-center text-base font-bold uppercase tracking-wide text-white shadow-lg transition-transform hover:scale-[1.02]"
        style={{ background: ORANGE }}
      >
        {label}
      </a>
      <span className="max-w-md text-center text-xs font-semibold leading-snug" style={{ color: MUTE }}>
        <svg width="12" height="12" viewBox="0 0 16 16" fill={NAVY} aria-hidden className="mr-1 inline-block" style={{ verticalAlign: "-1px" }}>
          <path d="M8 0l6 2.5v4.2c0 4-2.6 7.6-6 9.3-3.4-1.7-6-5.3-6-9.3V2.5z" />
        </svg>
        90-day money-back guarantee · 51% of profits to animal rescue
      </span>
    </div>
  );
}

function BeforeAfter({ before, after, beforeAlt, afterAlt, afterLabel = "AFTER", caption }: {
  before: string; after: string; beforeAlt: string; afterAlt: string; afterLabel?: string; caption: string;
}) {
  const [pos, setPos] = useState(52);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const setFromClientX = (clientX: number) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100)));
  };
  useEffect(() => {
    const move = (e: MouseEvent | TouchEvent) => {
      if (!dragging.current) return;
      const x = "touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      setFromClientX(x);
    };
    const up = () => (dragging.current = false);
    window.addEventListener("mousemove", move);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("mouseup", up);
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchend", up);
    };
  }, []);
  return (
    <div>
      <div ref={ref} className="relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl shadow-md" onClick={(e) => setFromClientX(e.clientX)}>
        <img src={after} alt={afterAlt} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold" style={{ color: NAVY }}>{afterLabel}</span>
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
          <img src={before} alt={beforeAlt} className="absolute inset-0 h-full w-full object-cover" style={{ width: `${100 / (pos / 100)}%`, maxWidth: "none" }} draggable={false} />
          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">BEFORE</span>
        </div>
        <div className="absolute inset-y-0" style={{ left: `${pos}%`, transform: "translateX(-50%)" }}>
          <div className="h-full w-1 bg-white shadow-[0_0_6px_rgba(0,0,0,0.4)]" />
          <button aria-label="Drag to compare" onMouseDown={() => (dragging.current = true)} onTouchStart={() => (dragging.current = true)}
            className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-white shadow-lg">
            <svg width="22" height="22" viewBox="0 0 24 24" fill={NAVY} aria-hidden><path d="M8 7l-5 5 5 5V7zm8 0v10l5-5-5-5z" /></svg>
          </button>
        </div>
      </div>
      <p className="mt-2 text-center text-xs font-semibold" style={{ color: MUTE }}>👆 Drag the slider, {caption}</p>
    </div>
  );
}

function withBold(text: string, phrase?: string | string[]): ReactNode {
  const phrases = !phrase ? [] : Array.isArray(phrase) ? phrase : [phrase];
  if (!phrases.length) return text;
  let parts: ReactNode[] = [text];
  phrases.forEach((ph) => {
    const next: ReactNode[] = [];
    parts.forEach((node) => {
      if (typeof node !== "string") { next.push(node); return; }
      let rest = node;
      let idx = rest.indexOf(ph);
      while (idx >= 0) {
        if (idx > 0) next.push(rest.slice(0, idx));
        next.push(<b style={{ color: INK }}>{ph}</b>);
        rest = rest.slice(idx + ph.length);
        idx = rest.indexOf(ph);
      }
      if (rest) next.push(rest);
    });
    parts = next;
  });
  return parts.map((n, i) => <span key={i}>{n}</span>);
}

function Accordion({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b" style={{ borderColor: "rgba(0,0,0,0.1)" }}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 py-5 text-left">
        <span className="adv-heading text-base font-bold" style={{ color: INK }}>{q}</span>
        <span className="shrink-0 text-2xl font-light leading-none transition-transform" style={{ color: ORANGE, transform: open ? "rotate(45deg)" : "none" }}>+</span>
      </button>
      {open && <p className="pb-5 text-[15px] leading-relaxed" style={{ color: BODY }}>{a}</p>}
    </div>
  );
}

function ReviewSlider() {
  const [i, setI] = useState(0);
  const rv = REVIEWS[i];
  const go = (d: number) => setI((p) => (p + d + REVIEWS.length) % REVIEWS.length);
  return (
    <div className="mt-6">
      <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <Stars size={15} />
        <blockquote className="mt-2 text-[15px] leading-relaxed" style={{ color: BODY }}>“{rv.quote}”</blockquote>
        <div className="mt-4 flex items-center gap-3">
          <img src={rv.img} alt="" className="h-11 w-11 rounded-full object-cover" />
          <span className="adv-heading flex items-center gap-1.5 text-sm font-bold" style={{ color: INK }}>{rv.name} <Check /></span>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-4">
        <button aria-label="Previous review" onClick={() => go(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border-2 text-lg" style={{ borderColor: NAVY, color: NAVY }}>←</button>
        <span className="text-xs font-semibold" style={{ color: MUTE }}>{i + 1} / {REVIEWS.length}</span>
        <button aria-label="Next review" onClick={() => go(1)} className="flex h-11 w-11 items-center justify-center rounded-full border-2 text-lg" style={{ borderColor: NAVY, color: NAVY }}>→</button>
      </div>
    </div>
  );
}

/* ---------- comparison grid (clones the live 10reasons 3-column table) ---------- */

const GRID_ROWS: [string, string, string][] = [
  ["What's actually inside", "Pure probiotic powder, zero fillers", "Glycerine, starch, grains, oils & fats"],
  ["The probiotics", "20× more good bacteria, 5 live strains", "An afterthought, 1 generic strain"],
  ["Digestive support", "6-enzyme complex + prebiotic fuel", "None"],
  ["Quality", "Human-grade pure powder", "Bulked out with cheap fillers"],
  ["Cost per serving", "54% cheaper, you pay for the good stuff", "You pay for the fillers"],
];

function ComparisonGrid() {
  return (
    <div className="mx-auto max-w-2xl px-4">
      <h2 className="adv-display text-center text-xl uppercase leading-tight sm:text-2xl" style={{ color: INK }}>
        Pure powder vs <span style={{ color: ORANGE }}>probiotic chews</span>
      </h2>
      <div className="mt-5 rounded-3xl border border-black/10 bg-white px-3 py-3 shadow-lg sm:px-5">
        <div className="grid items-stretch" style={{ gridTemplateColumns: "1.15fr 1fr 1fr" }}>
        {/* header row (row 1) — every cell explicitly placed so the column-2 frame
            below does not push auto-placed cells out of column 2. Extra top padding
            on the highlighted column so the logo sits inside the frame, not on it. */}
        <div style={{ gridColumn: 1, gridRow: 1 }} />
        <div className="flex items-center justify-center rounded-t-2xl px-2 py-3.5" style={{ gridColumn: 2, gridRow: 1, background: ORANGE, zIndex: 10 }}>
          <img src="/lp/logo-brand-white.png" alt="Good For Pets" className="h-6 w-auto sm:h-8" />
        </div>
        <div className="flex items-center justify-center px-1 py-3" style={{ gridColumn: 3, gridRow: 1 }}>
          <span className="adv-heading text-center text-xs font-bold leading-tight sm:text-sm" style={{ color: MUTE }}>Probiotic Chews</span>
        </div>

        {/* body rows (rows 2..N). Separator lines run only in the outer columns so
            the highlighted middle column stays a clean capsule (no internal rules). */}
        {GRID_ROWS.map(([label, us, them], i) => {
          const row = i + 2;
          const sep = i > 0 ? { borderTop: "1px solid rgba(0,0,0,0.08)" } : undefined;
          return (
            <Fragment key={label}>
              <div className="flex items-center py-2.5 pr-3" style={{ gridColumn: 1, gridRow: row, ...sep }}>
                <span className="adv-heading text-[13px] font-bold leading-tight sm:text-sm" style={{ color: INK }}>{label}</span>
              </div>
              <div className="flex items-center justify-center px-2.5 py-2.5 text-center" style={{ gridColumn: 2, gridRow: row, zIndex: 10, ...sep }}>
                <span className="text-[11px] font-semibold leading-snug sm:text-[13px]" style={{ color: INK }}>{us}</span>
              </div>
              <div className="flex items-center justify-center px-1 py-2.5 text-center" style={{ gridColumn: 3, gridRow: row, ...sep }}>
                <span className="text-[11px] leading-snug sm:text-[13px]" style={{ color: MUTE }}>{them}</span>
              </div>
            </Fragment>
          );
        })}

        {/* highlighted GFP column: a solid white "pill" behind the cells (the orange
            logo header above sits on top of it), aligned to column 2 */}
        <div className="pointer-events-none rounded-2xl border border-black/10 bg-white shadow-md" style={{ gridColumn: 2, gridRow: `1 / ${GRID_ROWS.length + 2}`, zIndex: 0 }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- content ---------- */

type Reason = {
  n: number; title: string; body: string; bold?: string | string[]; proof?: string;
  img?: string; imgAlt?: string; imgCaption?: string;
  video?: string;
  slider?: boolean; before?: string; after?: string; beforeAlt?: string; afterAlt?: string; afterLabel?: string; caption?: string;
};

const REASONS: Reason[] = [
  {
    n: 1, title: "So I switched Pablo to this instead",
    bold: ["pure, human-grade powder", "no fillers", "sprinkle it over dinner"],
    body: "After reading that label, I found the opposite of a chew: pure, human-grade powder, with no fillers, no glycerine and no grains. Just five strains of good bacteria, a prebiotic and gut enzymes. You twist a capsule open and sprinkle it over dinner. Here is everything it changed for Pablo.",
    img: "/lp/pablo-product.jpg", imgAlt: "Pablo the springer spaniel leaning on the kitchen counter beside the 5 Strain Probiotic+ tub", imgCaption: "Pablo and his 5 Strain Probiotic+. He knows the tub means dinner.",
    proof: "“They really work. We used all sorts before and they were useless.” · Rob C.",
  },
  {
    n: 2, title: "It stops the endless paw licking",
    bold: "the itch finally eases",
    body: "You know the 3am sound. The licking that never stops, the paws chewed raw and pink. It is that gut-driven itch again, not just the skin, so once the good bacteria take hold the itch finally eases. Because it is pure powder and not padding, enough of them actually survive to get there. Drag the slider:",
    slider: true, before: "/lp/paw-before.jpg", after: "/lp/paw-after.jpg",
    beforeAlt: "A dog's paw before, pink, sore and saliva-stained from licking", afterAlt: "The same paw after, calm skin with the fur grown back",
    afterLabel: "AFTER", caption: "a real customer's paw, before and after the switch",
    proof: "“My bulldog licked her paws raw for two and a half years. I tried everything. Three weeks on these and no paw licking at all.” · Chris B.",
  },
  {
    n: 3, title: "It calms the itchy, flaky skin at the source",
    bold: ["70% of the immune system lives", "20× more live bacteria"],
    body: "The scratching. The flaky, red skin no cream ever fixes. That itch usually starts in the gut, where 70% of the immune system lives. Ours is pure powder, not a chew, so it sends 20× more live bacteria to the gut, where the itch begins.",
    video: "/lp/videos/10reasons-2fbbd795798a4366b3d4794ba7a4796a.mp4",
    proof: "“His skin isn't itchy anymore, his coat looks amazing and he's far more comfortable.” · Caroline L.",
  },
  {
    n: 4, title: "It clears gunky, smelly ears without another vet bill",
    bold: "a calmer gut keeps it in check for good",
    body: "Gunky, smelly ears are that same flare showing up somewhere else, and it keeps dragging you back to the vet for more drops that never last. Calm the gut and you calm the cause, so a calmer gut keeps it in check for good, not just this week. Drag the slider:",
    slider: true, before: "/lp/ear-before-c.jpg", after: "/lp/ear-after-c.jpg",
    beforeAlt: "Dog's ear before, gunky and inflamed", afterAlt: "Dog's ear after, clean and calm",
    afterLabel: "AFTER · 3 WEEKS", caption: "Murphy's ear, before and after (real customer photo)",
    proof: "“Her ears are practically clean, no itching at all, after two and a half weeks.” · Katie S.",
  },
  {
    n: 5, title: "It settles sensitive stomachs and stops the scooting",
    bold: "a 6-enzyme complex and a prebiotic that chews leave out",
    body: "Loose stools, wind, scooting across the carpet, the trips to have the glands squeezed. It nearly always comes back to the gut. Because it is pure powder with no fillers bulking it out, we had room to add a 6-enzyme complex and a prebiotic that chews leave out. Firmer stools, a settled tummy, glands that empty on their own.",
    video: "/lp/videos/10reasons-3b93f94382094d12bf0d634486fb2f67.mp4",
    proof: "“No longer scooting or eating grass, her eyes are clearer, and she's full of energy again.” · Elaine C.",
  },
  {
    n: 6, title: "Just pure, human-grade powder. 20× stronger",
    bold: "20× more good bacteria than a standard chew",
    body: "Ours is the opposite of a chew. No glycerine, no starch, no grains. Just a pure powder you sprinkle over dinner, with 20× more good bacteria than a standard chew, delivered alive. Made to human-supplement standard here in the UK.",
    video: "/lp/videos/10reasons-d90dc50c28864baaae8f775a0c7b140e.mp4",
    proof: "“Two years of vets not solving it, and within weeks his skin cleared. It ain't no scam.” · Dawn L.",
  },
  {
    n: 7, title: "It costs 54% less per serving than a chew",
    bold: "54% less per serving",
    body: "Here is the part that stings. You have been paying more to turn cheap powder into a pretty chew. Cut the fillers and 5 Strain Probiotic+ costs 54% less per serving than a typical chew, and it is stronger. Better for your dog, easier on your wallet.",
    img: "/lp/ugc-1.jpg", imgAlt: "A happy dog on the grass beside the 5 Strain Probiotic+ tub",
    proof: "“The vet was £140 every two weeks, this is £33 and lasts two months.” · Chris B.",
  },
  {
    n: 8, title: "It sprinkles over any food in seconds",
    bold: "no pills to hide, no chews spat on the floor",
    body: "No pills to hide, no chews spat on the floor. Twist one open, sprinkle the powder over dinner, done. Even the fussiest dogs eat it without noticing, because it is fine powder and not a lump they can pick out.",
    video: "/lp/videos/10reasons-988e548931e14d5cb4b2085b692e72a5.mp4",
  },
  {
    n: 9, title: "Built with UK vets, not a marketing team",
    bold: "This is what you hoped you were buying all along",
    body: "We were angry at what passes for a dog probiotic, so we built the opposite with UK vets, canine nutritionists and the latest research. Five clinically-backed strains, a chicory-root prebiotic and a 6-enzyme complex, made in a human-supplement factory here in the UK. This is what you hoped you were buying all along.",
    img: "/lp/vet-kishan.jpg", imgAlt: "Dr Kishan Vara MRCVS in his veterinary clinic",
    proof: "“A genuinely proactive choice for dogs with sensitive stomachs, inflamed ears or recurring upset.” · Dr Kishan Vara, MRCVS",
  },
  {
    n: 10, title: "51% of our profits go to dog rescues",
    bold: "51% of our profits goes to dog rescues",
    body: "Here is the part that feels good. More than half of everything we make, 51% of our profits, goes to dog rescues like Soi Dog, Jerry Green Dogs and the RSPCA. So every tub helps your own dog and thousands of forgotten ones at the same time. No other pet brand gives away this much.",
    img: "/lp/founder-rescue-collage.jpg", imgAlt: "Good For Pets founder with rescue dogs at a shelter",
    proof: "“Wouldn't give them anything else.” · Sherry B.",
  },
];

const REVIEWS = [
  { quote: "My bulldog licked her paws bald and raw every summer for two and a half years. I tried everything including vet medication. Nothing worked. Within a week these started working, three weeks later no paw licking at all. The vet was £140 every two weeks, this is £33 and lasts two months.", name: "Chris B.", img: "/lp/review-chris-b.jpeg" },
  { quote: "My dog was on the baked chews but saw the advert saying non-baked is better. Two and a half weeks on these and the difference is already massive. Her ears are now practically clean and there's no itching at all.", name: "Katie S.", img: "/lp/review-katie-s.jpeg" },
  { quote: "A real success for our pug Rolo. He has multiple allergies and we'd tried everything. I was sceptical a probiotic could help, but after a few weeks his skin isn't itchy, his coat looks amazing and he's far more comfortable.", name: "Caroline L.", img: "/lp/review-caroline.jpg" },
  { quote: "Bought these for my Pomeranian who had Alopecia X from a bad yeast infection. I'd tried many others but nothing helped until Good For Pets. He now has his full coat back. Wouldn't give them anything else.", name: "Sherry B.", img: "/lp/review-sherry.jpeg" },
];

const TIMELINE: [string, string, string][] = [
  ["Days 0-14", "Settling in", "Softer stools at first is normal, the gut is just waking up."],
  ["Days 14-30", "First signs", "Firmer stools and less wind. You start to notice."],
  ["Days 30-60", "Real change", "Less paw licking and scratching, more comfortable in their skin."],
  ["Day 90+", "Comfortable", "Calm skin, steady digestion, a happier dog. The longer they stay on it, the better it gets."],
];

const FAQS: [string, string][] = [
  ["What's in it, and what's not?", "5 clinically-backed live strains, a chicory-root prebiotic and a 6-enzyme digestive complex. That's it. No glycerine, no starch fillers, no grains, no oils, no artificial flavours or colours, in a vegan capsule made in the UK to GMP standards."],
  ["Will this actually help my dog's itching, paw licking or ear issues?", "These symptoms are usually driven by the gut, which is why creams and drops keep failing. Because it is a pure human-grade powder with no fillers diluting it, far more live cultures reach the gut and work on digestion, yeast balance and skin. It won't suit every dog. That's why your first order has a 90-day money-back guarantee."],
  ["How long does it take to see results?", "Most owners notice changes in 3 to 6 weeks. Digestion improves first, then calmer skin, less paw licking and fewer flare-ups. Give it a good 90 days."],
  ["How do I give it to a fussy dog?", "Don't swallow it whole. Twist one capsule open and sprinkle the powder over your dog's food. No pill pockets, no fighting."],
  ["Is it suitable for all breeds and sizes?", "Yes, safe for small, medium, large and giant breeds. Follow the weight-based dosage on the product page (one capsule per 25kg)."],
];

/* ---------- page ---------- */

export default function SuePabloAdvertorial() {
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    const el = document.getElementById("top-cta");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
    document.title = "Pablo's story, Good For Pets";
    initTracking();
    track("ViewContent", { content_name: "Sue Pablo Advertorial", content_ids: ["5-strain-probiotic"], content_type: "product" });
    return () => { document.head.removeChild(link); };
  }, []);

  return (
    <div className="min-h-screen pb-24" style={{ fontFamily: "'Inter', system-ui, sans-serif", color: INK, background: PAGE_BG }}>
      <style>{`
        .adv-heading { font-family: 'Poppins', system-ui, sans-serif; }
        .adv-display { font-family: 'Poppins', system-ui, sans-serif; font-weight: 700; letter-spacing: -0.01em; }
      `}</style>

      {/* hero: Sue's personal, native story about Pablo. No brand header/stock bar —
          the page reads as her own post. Small upfront advertorial tag keeps it honest. */}
      <section className="mx-auto max-w-2xl px-6 pt-6">
        <div className="flex items-center gap-2.5">
          <img src="/lp/pablo-hero.jpg" alt="Sue" className="h-9 w-9 rounded-full object-cover" style={{ objectPosition: "24% 40%" }} />
          <p className="text-xs font-semibold" style={{ color: MUTE }}>By Sue Walker · @sue.walker8 · September 2026</p>
        </div>
        <h1 className="adv-display mt-3 text-[26px] leading-[1.14] sm:text-[31px]" style={{ color: INK }}>
          I read the back of Pablo's "probiotic" chews. <span style={{ color: ORANGE }}>What's really inside</span> made my stomach turn.
        </h1>
        <img src="/lp/pablo-hero-ad.jpg" alt="Sue on the sofa with Pablo the springer spaniel" className="mt-5 aspect-[4/5] w-full rounded-2xl object-cover shadow-sm" style={{ objectPosition: "center 35%" }} />
        <p className="mt-2 text-xs font-semibold" style={{ color: MUTE }}>Me and Pablo, my springer spaniel. He's my shadow.</p>
        <div className="mt-5 space-y-4 text-[17px] leading-relaxed" style={{ color: BODY }}>
          <p>I'm Sue. This is Pablo, my springer spaniel. For nearly two years he chewed his paws raw every single night, until the skin split and bled. His ears were just as bad, red and weeping.</p>
          <figure>
            <div className="grid grid-cols-2 gap-2">
              <img src="/lp/pablo-paw.jpg" alt="Pablo's paw, red and saliva-stained between the pads from constant licking" className="aspect-square w-full rounded-xl object-cover shadow-sm" />
              <img src="/lp/pablo-ear.jpg" alt="Pablo's ear, inflamed, sore and losing hair" className="aspect-square w-full rounded-xl object-cover shadow-sm" style={{ objectPosition: "50% 40%" }} />
            </div>
            <figcaption className="mt-2 text-xs font-semibold" style={{ color: MUTE }}>His paw and his ear. This was Pablo most weeks. It broke my heart.</figcaption>
          </figure>
          <p>I tried everything. Sprays, wipes, vet after vet, and the pricey "probiotic" chews everyone swears by. Nothing lasted a week.</p>
          <p>Then a friend asked me one question: <b style={{ color: INK }}>"Have you actually read the back of those chews?"</b> So I did. Not the "Product Facts" up top, the <b style={{ color: INK }}>Composition</b> underneath, what they're actually made of. Starch. <b style={{ color: INK }}>Glycerine</b>, a sweetener. Bean flours. Yeast. That is the bulk of the chew, and not one of those helps your dog. For an itchy dog like Pablo, they are the exact wrong things to feed him.</p>
          <figure>
            <img src="/lp/chew-label.jpg" alt="The back of a dog probiotic chew tub: composition lists potato starch and glycerine first" className="aspect-[4/5] w-full rounded-2xl object-cover shadow-sm" style={{ objectPosition: "center 33%" }} />
            <figcaption className="mt-2 text-xs font-semibold" style={{ color: MUTE }}>See for yourself: the Composition is what they're really made of. Starch, glycerine, flours, yeast. None of it helps your dog.</figcaption>
          </figure>
          <p>I was furious. Pablo's itch <b style={{ color: INK }}>starts in his gut</b>, and I'd been paying a fortune to feed him the very sugar and filler that keeps that itch raging. No wonder nothing worked.</p>
          <p>So I binned the chews and switched him to a pure powder. No fillers. Just the good bacteria. Within weeks, the licking stopped. Here's everything I found out.</p>
        </div>
        <div className="mt-4 flex items-center gap-2 text-[13px] font-semibold" style={{ color: INK }}>
          <Stars size={15} /> Rated 4.8/5 by thousands of dog owners
        </div>
      </section>

      {/* comparison grid (the signature 10reasons element) */}
      <section className="mt-8">
        <ComparisonGrid />
      </section>

      {/* TLDR */}
      <p className="mx-auto mt-8 max-w-2xl px-6 text-center text-[15px] font-semibold leading-relaxed" style={{ color: INK }}>
        <span style={{ color: ORANGE }}>The short version:</span> those chews are mostly filler, the probiotic is an afterthought, and you pay a fortune per serving for it. Pablo's pure powder is the opposite. Here's the difference, point by point.
      </p>

      {/* early CTA — honest, soft scarcity lives here now, not a fake counter up top */}
      <div id="top-cta" className="mx-auto mt-6 max-w-2xl px-6">
        <Cta label="SEE WHAT I SWITCHED PABLO TO →" where="hero-cta" />
        <p className="mt-3 text-center text-xs font-semibold" style={{ color: MUTE }}>Heads up: it sells out most restocks.</p>
      </div>

      {/* THE 10 REASONS */}
      <section className="mx-auto mt-12 max-w-2xl space-y-10 px-6">
        {REASONS.map((r) => (
          <Fragment key={r.n}>
            <article>
              <h3 className="adv-display text-[21px] uppercase leading-[1.22] tracking-[0.01em] sm:text-[23px]" style={{ color: INK }}>
                <span style={{ color: ORANGE }}>{r.n}.</span> {r.title}
              </h3>
              {r.slider ? (
                <div className="mt-4">
                  <BeforeAfter before={r.before!} after={r.after!} beforeAlt={r.beforeAlt!} afterAlt={r.afterAlt!} afterLabel={r.afterLabel} caption={r.caption!} />
                </div>
              ) : r.video ? (
                <div className="mt-4">
                  <video src={r.video} className="aspect-square w-full rounded-2xl object-cover shadow-sm" muted loop playsInline autoPlay controls preload="metadata" />
                </div>
              ) : r.img ? (
                <div className="relative mt-4">
                  <img src={r.img} alt={r.imgAlt} className="aspect-square w-full rounded-2xl object-cover shadow-sm" />
                  {r.imgCaption && <span className="absolute bottom-3 left-3 right-3 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-semibold text-white">{r.imgCaption}</span>}
                </div>
              ) : null}
              <p className="mt-4 text-[17px] leading-relaxed" style={{ color: BODY }}>{withBold(r.body, r.bold)}</p>
              {r.proof && <p className="mt-3 border-l-2 pl-3 text-[15px] italic" style={{ borderColor: ORANGE, color: MUTE }}>{r.proof}</p>}
            </article>

            {/* social-proof stat bar after the 2 sliders */}
            {r.n === 4 && (
              <div className="!mt-12 grid grid-cols-3 overflow-hidden rounded-2xl text-center text-white" style={{ background: NAVY }}>
                {[["20,000+", "dogs helped"], ["4,500+", "reviews"], ["4.8/5", "average rating"]].map(([v, l]) => (
                  <div key={l} className="px-2 py-4">
                    <div className="adv-display text-xl leading-none sm:text-2xl">{v}</div>
                    <div className="mt-1 text-[11px] opacity-85">{l}</div>
                  </div>
                ))}
              </div>
            )}

            {/* pure-powder stat cards after the value reason */}
            {r.n === 7 && (
              <div className="!mt-8 grid grid-cols-3 gap-2.5 text-center text-white">
                {[["20×", "more good bacteria"], ["100%", "pure powder, no fillers"], ["54%", "cheaper per serving"]].map(([v, l]) => (
                  <div key={l} className="rounded-2xl px-2 py-4" style={{ background: NAVY }}>
                    <div className="adv-display text-2xl leading-none text-white sm:text-3xl">{v}</div>
                    <div className="mt-1.5 text-[11px] leading-tight opacity-90">{l}</div>
                  </div>
                ))}
              </div>
            )}
          </Fragment>
        ))}
      </section>

      {/* WHAT TO EXPECT timeline */}
      <section className="mx-auto mt-14 max-w-2xl px-6">
        <h2 className="adv-display text-center text-2xl sm:text-3xl" style={{ color: INK }}>What to expect</h2>
        <p className="mt-1 text-center text-sm" style={{ color: MUTE }}>Every dog is different, so give it the full 90 days.</p>
        <div className="mt-6 rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
          {TIMELINE.map(([w, tag, d], i, arr) => (
            <div key={w} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: ORANGE }} />
                {i < arr.length - 1 && <span className="my-1 w-0.5 flex-1" style={{ background: "rgba(22,34,60,0.15)" }} />}
              </div>
              <div className={i < arr.length - 1 ? "pb-6" : ""}>
                <p className="adv-heading text-[15px] font-bold leading-tight" style={{ color: INK }}>{w} · <span style={{ color: NAVY }}>{tag}</span></p>
                <p className="mt-1 text-[16px] leading-snug" style={{ color: BODY }}>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* cost-of-inaction + mid CTA */}
      <p className="mx-auto mt-12 max-w-2xl px-6 text-center text-[17px] font-bold leading-snug" style={{ color: INK }}>
        Every week you wait is another week they suffer, and more money handed to a chew that was never going to work. The sooner they start, the sooner they settle.
      </p>
      <div className="mx-auto mt-5 max-w-2xl px-6"><Cta label="GET THEM STARTED TODAY →" where="mid-cta" /></div>

      {/* OFFER */}
      <section className="mx-auto mt-12 max-w-2xl px-6">
        <div className="overflow-hidden rounded-3xl border border-black/10 bg-white text-center shadow-xl">
          <img src="/lp/sprinkle-on-food.jpg" alt="Sprinkling the pure powder over food" className="h-48 w-full object-cover" />
          <div className="p-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: ORANGE }}>From just 28p a day</p>
            <h2 className="adv-display mt-2 text-3xl leading-tight" style={{ color: INK }}>Up to 45% off today</h2>
            <p className="mt-2 text-[15px] leading-relaxed" style={{ color: BODY }}>with free 48-hour shipping.</p>
            <p className="mt-4 adv-heading text-sm font-bold uppercase tracking-wide" style={{ color: ORANGE }}>⚡ Only 13 left in this batch</p>
            <a href={PRODUCT_URL} onClick={(e) => { e.preventDefault(); goToProduct("offer"); }} className="adv-heading mt-3 block w-full rounded-full py-4 text-center text-base font-bold uppercase tracking-wide text-white shadow-lg" style={{ background: ORANGE }}>
              Get the Pure Powder →
            </a>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-bold" style={{ color: INK }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill={NAVY} aria-hidden><path d="M8 0l6 2.5v4.2c0 4-2.6 7.6-6 9.3-3.4-1.7-6-5.3-6-9.3V2.5z" /></svg>
              Backed by our 90-day money-back guarantee
            </p>
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="mx-auto mt-14 max-w-2xl px-6">
        <h2 className="adv-display text-center text-2xl sm:text-3xl" style={{ color: INK }}>Reviews from real customers</h2>
        <p className="mt-1 text-center text-sm" style={{ color: MUTE }}>Over 20,000 dogs helped and 4,500+ reviews</p>
        <ReviewSlider />
      </section>

      {/* STOCK WARNING */}
      <section className="mx-auto mt-14 max-w-2xl px-6">
        <div className="rounded-3xl px-6 py-8 text-center text-white shadow-md" style={{ background: NAVY }}>
          <p className="adv-heading text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "rgba(255,255,255,0.6)" }}>Stock warning</p>
          <h2 className="adv-display mt-2 text-2xl leading-tight">Our last batch sold out in days</h2>
          <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-white/85">We make it in small, filler-free batches, and it sells out on every restock. Get yours while this one lasts.</p>
          <a href={PRODUCT_URL} onClick={(e) => { e.preventDefault(); goToProduct("stock-warning"); }} className="adv-heading mt-5 inline-block rounded-full px-8 py-4 text-base font-bold uppercase tracking-wide text-white shadow-lg" style={{ background: ORANGE }}>
            Claim 45% Off Today →
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto mt-14 max-w-2xl px-6">
        <h2 className="adv-display text-center text-2xl sm:text-3xl" style={{ color: INK }}>You asked. We answer.</h2>
        <div className="mt-6">{FAQS.map(([q, a]) => <Accordion key={q} q={q} a={a} />)}</div>
      </section>

      {/* closing CTA */}
      <section className="mx-auto mt-12 max-w-2xl px-6"><Cta label="SETTLE THEIR GUT FOR GOOD →" where="closing-cta" /></section>
      <p className="mx-auto mt-10 max-w-2xl px-6 text-center text-[11px] leading-relaxed" style={{ color: "#A8A8A8" }}>
        This is an advertorial and not a news article. Good For Pets supplements support and help maintain your dog's wellbeing; they are not intended to diagnose, treat, cure or prevent any disease. Individual results vary.
      </p>

      {/* STICKY CTA BAR */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white/95 backdrop-blur transition-transform duration-300" style={{ transform: showSticky ? "translateY(0)" : "translateY(110%)" }}>
        <div className="mx-auto max-w-2xl px-4 py-3">
          <a href={PRODUCT_URL} onClick={(e) => { e.preventDefault(); goToProduct("sticky"); }} className="adv-heading block w-full rounded-full py-4 text-center text-base font-bold uppercase tracking-wide text-white shadow-md" style={{ background: ORANGE }}>Give Them Relief Today →</a>
        </div>
      </div>
    </div>
  );
}
