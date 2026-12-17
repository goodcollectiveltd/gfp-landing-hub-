import { useEffect, useRef, useState } from "react";
import { initTracking, track, withAttribution } from "@/lib/tracking";

// "7 REASONS" ITCH LISTICLE, CLINICAL REBUILD (v2, 17 Dec 2026). Route /p/itch-7-reasons.
//
// Rebuilt element by element from Pick Peanut sale.pickpeanut.com/bb/itch, measured at 390px into
// company-context/swipe-file/funnel-teardowns/pick-peanut-bb-itch-2026-12-16/spec-theirs/spec.md.
// KEPT from theirs: section order, element order inside every section, sizes, type scale, image aspects,
// radii, spacing, component styles (reason boxes, pills, highlighted quotes, gallery, buy box, review
// carousel, FAQ cards, vet close band, sticky bar). REPLACED: every word, every photo, proof, prices,
// fonts (Libre Baskerville/Lora/Karla -> Poppins/Inter) and colours (their green -> our red for actions and
// selected states, navy for bands and emphasis; cream -> white). Rebuild map with the full keep/replace table
// lives next to the spec. Copy: company-context/landing-copy/itch-7-reasons-2026-12-16.md (v2).
//
// The buy box shows LIVE prices only (Shopify, 16 Dec 2026) and hands the chosen tub count to the PDP via
// ?variant=; no cart on this page (an offer decision for Will). No fake timers, scarcity or sale.
// Tracking: PostHog only via tracking.ts. Never the store's Meta pixel (hard line 6).

const RED = "#EF3824"; // primary action, selected states, emphasis lines
const NAVY = "#282C5F"; // headings, bands, secondary fills
const NAVY_SOFT = "#565A86";
const INK = "#1C1D33"; // body copy
const PINK = "#FDECE9"; // selected fill and quote highlight (brand-design-spec §4: red outline, soft pink fill)
const TINT = "#EFF0F6"; // navy at ~8%: neutral pills, FAQ band, info boxes
const HAIR = "rgba(40,44,95,.16)";
const SKY = "#95D8E9"; // eyebrows on navy
const CREAM = "#F3EDE5"; // text accent on red only, never a background
const PRODUCT_URL = "https://goodforpets.co/products/5-strain-probiotic";
const VARIANTS = ["57197308674392", "57197308707160", "57197308739928"]; // 1, 2, 3 tubs
const IMG = "/lp/itch7";
const H = "'Poppins', system-ui, sans-serif";
const B = "'Inter', system-ui, sans-serif";

/** Every in-page button jumps to the buy box, as on the source page. */
function jumpToOffer(placement: string) {
  track("CTAClick", { placement, target: "offer", content_ids: ["5-strain-probiotic"], content_type: "product" });
  document.getElementById("offer")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function goToProduct(placement: string, tubs: number) {
  track("CTAClick", { placement, tubs, content_ids: ["5-strain-probiotic"], content_type: "product" });
  window.location.href = withAttribution(`${PRODUCT_URL}?variant=${VARIANTS[tubs - 1]}`);
}

/* ---------- atoms ---------- */

function Stars({ size = 18, color = RED, gap = 2 }: { size?: number; color?: string; gap?: number }) {
  return (
    <span className="inline-flex align-middle" style={{ gap }} aria-label="5 stars">
      {[...Array(5)].map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill={color} aria-hidden>
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.8z" />
        </svg>
      ))}
    </span>
  );
}

/** Source button: 342 wide, r10, Poppins w700, pointing-hand emoji, arrow. h56 in the hero, h61 in reasons. */
function Btn({ label, where, h = 61, size = 17 }: { label: string; where: string; h?: number; size?: number }) {
  return (
    <a
      href="#offer"
      onClick={(e) => { e.preventDefault(); jumpToOffer(where); }}
      className="flex w-full items-center justify-center gap-2 text-white"
      style={{ height: h, background: RED, borderRadius: 10, fontFamily: H, fontWeight: 700, fontSize: size, boxShadow: "0 8px 18px rgba(239,56,36,.28)" }}
    >
      <span aria-hidden>👉</span><span>{label}</span><span aria-hidden className="ml-2">→</span>
    </a>
  );
}

function IconLine({ icon, text }: { icon: "shield" | "van"; text: string }) {
  return (
    <div className="mt-3 flex items-center justify-center gap-3">
      {icon === "shield" ? (
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
          <path d="M17 2l12 5v8.5C29 24 24 30 17 32 10 30 5 24 5 15.5V7z" fill={NAVY} />
          <path d="M11.5 17l4 4 7.5-8" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
          <rect x="2" y="9" width="19" height="14" rx="2" fill={NAVY} />
          <path d="M21 13h6l4 5v5H21z" fill={NAVY} />
          <circle cx="9" cy="25" r="3.4" fill="#fff" stroke={NAVY} strokeWidth="2" />
          <circle cx="26" cy="25" r="3.4" fill="#fff" stroke={NAVY} strokeWidth="2" />
          <path d="M5 4h9" stroke={RED} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )}
      <span style={{ fontFamily: H, fontWeight: 800, fontSize: 13, letterSpacing: ".02em", color: NAVY, textTransform: "uppercase" }}>{text}</span>
    </div>
  );
}

/** Reason box: full width, hairline rules, pad 44/24 (the first is 18 top), photo first, then the heading. */
function Reason({ first, img, alt, aspect, split, children }: { first?: boolean; img: string; alt: string; aspect: number; split?: boolean; children: React.ReactNode }) {
  return (
    <section style={{ borderTop: `1px solid ${HAIR}`, padding: `${first ? 18 : 44}px 24px 44px` }}>
      <div className="relative overflow-hidden" style={{ borderRadius: 8, aspectRatio: String(aspect) }}>
        <img src={`${IMG}/${img}`} alt={alt} loading={first ? "eager" : "lazy"} className="h-full w-full object-cover" />
        {split && (
          <>
            <span className="absolute left-2 top-2 rounded-[4px] bg-black/60 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Before</span>
            <span className="absolute right-2 top-2 rounded-[4px] bg-white/90 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide" style={{ color: NAVY }}>Now</span>
          </>
        )}
      </div>
      <div style={{ marginTop: 28 }}>{children}</div>
    </section>
  );
}

function RH({ children }: { children: React.ReactNode }) {
  return <h2 style={{ fontFamily: H, fontWeight: 700, fontSize: 24, lineHeight: "31px", color: NAVY }}>{children}</h2>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p style={{ fontFamily: B, fontSize: 20, lineHeight: "31px", color: INK, marginTop: 16 }}>{children}</p>;
}

function Em({ children, poppins }: { children: React.ReactNode; poppins?: boolean }) {
  return poppins
    ? <p style={{ fontFamily: H, fontWeight: 800, fontSize: 18, lineHeight: "23px", color: RED, marginTop: 14 }}>{children}</p>
    : <p style={{ fontFamily: B, fontWeight: 700, fontSize: 19, lineHeight: "29px", color: RED, marginTop: 16 }}>{children}</p>;
}

function Bd({ children }: { children: React.ReactNode }) {
  return <b style={{ fontWeight: 700, color: NAVY }}>{children}</b>;
}

/** Highlighted quote: Inter 18/35 w500 on a highlighter band, as the source's marker-pen quotes. */
function HQ({ text, who }: { text: string; who: string }) {
  return (
    <p style={{ fontFamily: B, fontWeight: 500, fontSize: 18, lineHeight: "35px", color: INK, marginTop: 20 }}>
      <span style={{ background: PINK, padding: "3px 5px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>“{text}” · {who}</span>
    </p>
  );
}

function Pills({ items, filled }: { items: string[]; filled?: boolean }) {
  return (
    <div className="flex flex-wrap" style={{ gap: filled ? 10 : 7, marginTop: filled ? 16 : 10 }}>
      {items.map((t) => (
        <span key={t} className="inline-flex items-center whitespace-nowrap"
          style={filled
            ? { background: NAVY, color: "#fff", borderRadius: 30, height: 44, padding: "0 17px", fontFamily: B, fontWeight: 600, fontSize: 16, boxShadow: "0 3px 8px rgba(40,44,95,.18)" }
            : { background: "#fff", color: NAVY, border: `1px solid ${HAIR}`, borderRadius: 8, height: 36, padding: "0 10px", fontFamily: B, fontWeight: 600, fontSize: 13 }}>
          ✓&nbsp;{t}
        </span>
      ))}
    </div>
  );
}

/* ---------- buy box (S09 gallery to S10 accordions) ---------- */

// The live Shopify PDP gallery for 5 Strain Probiotic+, in the PDP's order (pulled from the Admin API, 17 Dec 2026).
const CDN = "https://cdn.shopify.com/s/files/1/0864/5050/4024/files/";
const GALLERY = [
  ["gfp-5-strain-probiotic-plus-studio.jpg?v=1792367763", "5 Strain Probiotic+ tub, 90 sprinkle capsules"],
  ["GFP-carousel-01-hook_1aaa0b55-d1cf-4dc7-b276-f119d041d258.jpg?v=1791635693", "5 Strain Probiotic+ for dogs: less scratching, less paw licking, cleaner ears"],
  ["GFP-carousel-02-formulated-to-outperform-v4.jpg?v=1791820464", "5 Strain Probiotic+ vs most probiotics"],
  ["GFP-carousel-03-murphy-before-after.jpg?v=1791635532", "Murphy the chocolate Labrador's ear before and after"],
  ["GFP-carousel-04-itch-starts-inside_ccdb10c2-d8af-44de-b097-cc0209b79430.jpg?v=1791634409", "How it works: the itch starts in the gut"],
  ["GFP-carousel-05-vet.jpg?v=1791633497", "Dr Kishan Vara, our vet"],
  ["GFP-carousel-06-owners_d7eba2ba-4a7b-4adc-9d2d-e393de99b99d.jpg?v=1791635706", "20,000+ UK dog owners"],
  ["GFP-carousel-07-whats-inside_f440c8c7-04eb-4140-98e9-c94dbfeee02d.jpg?v=1791634654", "What is inside: 5 named strains, 5 billion CFU, inulin and digestive enzymes"],
  ["GFP-carousel-08-how-to-use_777fd136-d6f0-4f29-8020-a26843011f10.jpg?v=1791646198", "How to use: twist, sprinkle on food, done"],
  ["GFP-carousel-09-what-to-expect.jpg?v=1791646211", "What to expect week by week"],
  ["GFP-carousel-10-guarantee_4d618761-cf44-4686-98d8-a00f7881be9c.jpg?v=1791634680", "90-day money-back guarantee, 51% of profits go to dog rescue"],
];
const shot = (f: string, w: number) => `${CDN}${f}&width=${w}`;

function Gallery() {
  const [i, setI] = useState(0);
  const n = GALLERY.length;
  const arrow = (dir: -1 | 1) => (
    <button aria-label={dir < 0 ? "Previous image" : "Next image"} onClick={() => setI((i + dir + n) % n)}
      className="absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full"
      style={{ [dir < 0 ? "left" : "right"]: 10, width: 44, height: 44, background: "rgba(255,255,255,.92)", color: NAVY, fontSize: 22, boxShadow: "0 2px 8px rgba(0,0,0,.18)" }}>
      {dir < 0 ? "‹" : "›"}
    </button>
  );
  return (
    <div>
      <div className="relative overflow-hidden" style={{ width: "100%", aspectRatio: "1", borderRadius: 20, background: TINT, boxShadow: "0 8px 24px rgba(40,44,95,.14)" }}>
        <img src={shot(GALLERY[i][0], 1050)} alt={GALLERY[i][1]} className="h-full w-full object-cover" />
        {arrow(-1)}{arrow(1)}
        <span className="absolute" style={{ right: 10, bottom: 12, background: "rgba(40,44,95,.72)", color: "#fff", borderRadius: 20, padding: "3px 10px", fontFamily: H, fontWeight: 700, fontSize: 12 }}>{i + 1} / {n}</span>
      </div>
      <div className="flex overflow-x-auto" style={{ gap: 8, marginTop: 12 }}>
        {GALLERY.map(([src, alt], k) => (
          <button key={src} aria-label={`View image ${k + 1}`} onClick={() => setI(k)} className="shrink-0 overflow-hidden"
            style={{ width: 62, height: 62, borderRadius: 12, border: `2px solid ${k === i ? RED : "#E4E5EE"}`, padding: 0 }}>
            <img src={shot(src, 186)} alt={alt} loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

const PRICES = { sub: [31.49, 53.54, 75.58], once: [44.99, 76.49, 107.97] };
const FULL = [44.99, 89.98, 134.97];
const SIZES = [
  { label: "Up to 25kg", caps: 1 },
  { label: "26 to 40kg", caps: 2 },
  { label: "Over 40kg", caps: 3 },
];
const BOX_REVIEWS = [
  { who: "Sarah B.", text: "for years we paid for vets' consultation and drops due to constantly recurring ear infections. Since starting your product, he hasn't had a single infection. Just wonderful." },
  { who: "Calum M.", text: "WOWZERS what a difference no more paw licking and chewing, no more gunky ears." },
  { who: "Lauren M.", text: "We spent so much money and time at the vets on several different types of antibiotics, creams, washes… By the 6 week mark, her infection had completely disappeared." },
];
const ACCORDION: [string, string, string][] = [
  ["🌿", "Ingredients", "5 strains and 5 billion CFU per capsule: Lactobacillus and Bifidobacterium strains, with inulin (chicory root) to feed them and natural digestive enzymes. Vegan capsule, meat-free flavour, no grains, starch or glycerine. Made in the UK, in a factory that makes supplements for people."],
  ["🛡️", "Our 90-Day Promise", "Your first order comes with a 90-day money-back guarantee. If you don't see a difference, email support@goodforpets.co and we'll refund it. Later orders get free 30-day returns on unopened tubs."],
  ["📦", "Delivery Info", "We deliver across the UK, Northern Ireland included, by Royal Mail Tracked 48, usually in 2 to 3 working days. Subscriptions ship free; one-off orders are £3.25."],
];

const gbp = (n: number) => `£${n.toFixed(2)}`;
const perDay = (n: number) => (n < 1 ? `${Math.round(n * 100)}p` : gbp(n));
const SHIP_ONCE = 3.25;

function Offer() {
  const [size, setSize] = useState(0);
  const [plan, setPlan] = useState<"sub" | "once">("sub");
  const [tubs, setTubs] = useState(1); // 1 tub is our best seller (127 of the last 250 orders, 17 Dec 2026)
  const [how, setHow] = useState(false);
  const [rev, setRev] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const caps = SIZES[size].caps;
  const days = Math.round((90 * tubs) / caps);
  const due = new Date(Date.now() + days * 86400000).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  const price = PRICES[plan][tubs - 1];
  const pct = (t: number) => Math.round((1 - PRICES[plan][t - 1] / FULL[t - 1]) * 100);
  const tubWord = (t: number) => `${t} tub${t > 1 ? "s" : ""}`;

  const sel = (on: boolean) => ({ background: on ? PINK : "#fff", border: `2px solid ${on ? RED : "#E6E7EF"}` });

  return (
    <section id="offer" className="scroll-mt-16" style={{ padding: "40px 20px 0" }}>
      <Gallery />

      <div className="flex flex-wrap justify-center" style={{ gap: 8, marginTop: 20 }}>
        {["🇬🇧 Made in the UK", "🩺 Made with a vet", "🛡️ 90-day guarantee"].map((t) => (
          <span key={t} className="inline-flex items-center whitespace-nowrap" style={{ background: TINT, border: `1px solid ${HAIR}`, borderRadius: 20, height: 36, padding: "0 13px", fontFamily: B, fontWeight: 600, fontSize: 15, color: NAVY }}>{t}</span>
        ))}
      </div>

      <figure className="flex items-start" style={{ marginTop: 24, gap: 14, padding: "14px 16px", border: `1px dashed ${NAVY_SOFT}`, borderRadius: 14, background: TINT }}>
        <img src={`${IMG}/kishan-face.jpg`} alt="Dr Kishan Vara MRCVS" loading="lazy" className="mt-4 shrink-0 rounded-full object-cover" style={{ width: 56, height: 56, border: `2px solid ${RED}` }} />
        <div>
          <blockquote style={{ fontFamily: B, fontWeight: 500, fontStyle: "italic", fontSize: 15, lineHeight: "22px", color: INK }}>
            “Daily probiotics and enzymes make a meaningful difference to a dog's digestion… an excellent proactive choice for dogs with sensitive stomachs, gunky ears, or recurring digestive upset.”
          </blockquote>
          <figcaption className="mt-1.5 flex flex-wrap items-center gap-x-2">
            <span style={{ fontFamily: H, fontWeight: 800, fontSize: 13, color: NAVY }}>Dr Kishan Vara MRCVS</span>
            <span style={{ fontFamily: H, fontWeight: 700, fontSize: 12, color: RED }}>✓ Our vet</span>
          </figcaption>
        </div>
      </figure>

      <div className="inline-block" style={{ marginTop: 18, background: RED, color: "#fff", borderRadius: 6, padding: "5px 10px", fontFamily: H, fontWeight: 700, fontSize: 14 }}>
        🎁 Up to 44% off your first box
      </div>

      {/* S10 product block */}
      <h2 style={{ marginTop: 24, fontFamily: H, fontWeight: 800, fontSize: 22, lineHeight: "25px", color: NAVY }}>
        5 Strain Probiotic+ <span style={{ color: RED }}>for Dogs</span>
      </h2>
      <div style={{ marginTop: 10 }}><Stars size={24} gap={4} /></div>
      <p style={{ marginTop: 6, fontFamily: B, fontSize: 15, lineHeight: "24px", color: INK, textDecoration: "underline", textUnderlineOffset: 3 }}>Over 20,000 UK owners use it</p>
      <ul style={{ marginTop: 10 }}>
        {["Calms itchy skin & paws", "Helps clear gunky ears", "Settles the tummy"].map((t) => (
          <li key={t} style={{ fontFamily: B, fontSize: 17, lineHeight: "27px", color: INK, marginTop: 8 }}>✓&nbsp; {t}</li>
        ))}
      </ul>
      <div className="flex flex-wrap" style={{ gap: 6, marginTop: 12 }}>
        {["No chicken", "No grains", "No starch", "No glycerine", "Vegan capsule", "Made in the UK"].map((t) => (
          <span key={t} className="inline-flex items-center whitespace-nowrap" style={{ background: TINT, border: `1px solid ${HAIR}`, borderRadius: 8, height: 34, padding: "0 9px", fontFamily: B, fontWeight: 600, fontSize: 14, color: NAVY }}>✓ {t}</span>
        ))}
      </div>

      <div className="text-center" style={{ marginTop: 22, background: RED, borderRadius: 12, padding: "10px 12px" }}>
        <div style={{ fontFamily: H, fontWeight: 800, fontSize: 15, lineHeight: "21px", color: CREAM }}>🎁 Subscribe &amp; save</div>
        <div style={{ fontFamily: H, fontWeight: 600, fontSize: 13, lineHeight: "21px", color: "#fff" }}>Up to 44% off your first box + free delivery</div>
      </div>

      <div className="flex items-baseline justify-between" style={{ marginTop: 18 }}>
        <span style={{ fontFamily: H, fontWeight: 800, fontSize: 17, color: NAVY }}>Your dog's size</span>
        <span style={{ fontFamily: H, fontWeight: 700, fontSize: 15, color: RED }}>{caps} capsule{caps > 1 ? "s" : ""} a day</span>
      </div>
      <div className="grid grid-cols-3" style={{ gap: 8, marginTop: 10 }}>
        {SIZES.map((s, k) => (
          <button key={s.label} onClick={() => setSize(k)}
            style={{ height: 44, borderRadius: 11, fontFamily: H, fontSize: 13, fontWeight: size === k ? 700 : 600, color: size === k ? RED : INK, background: size === k ? PINK : "#fff", border: `1px solid ${size === k ? RED : "#E2E2E2"}` }}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Tier columns, as the source's 3-up cards: badge, title, pill, price, strike, per-day footer. */}
      <div role="radiogroup" aria-label="How many tubs" className="grid grid-cols-3" style={{ gap: 8, marginTop: 24 }}>
        {[1, 2, 3].map((t) => {
          const on = tubs === t;
          const d = Math.round((90 * t) / caps);
          return (
            <button key={t} role="radio" aria-checked={on} onClick={() => setTubs(t)} className="relative flex flex-col items-center text-center"
              style={{ ...sel(on), borderRadius: 14, padding: "16px 0 0", minHeight: 200, overflow: "visible" }}>
              {t === 1 && <span className="absolute whitespace-nowrap" style={{ top: -11, left: "50%", transform: "translateX(-50%)", background: RED, color: "#fff", borderRadius: 99, padding: "2px 9px", fontFamily: H, fontWeight: 700, fontSize: 11, boxShadow: "0 2px 6px rgba(239,56,36,.3)" }}>Most popular</span>}
              {t === 3 && <span className="absolute whitespace-nowrap" style={{ top: -11, left: "50%", transform: "translateX(-50%)", background: NAVY, color: "#fff", borderRadius: 99, padding: "2px 9px", fontFamily: H, fontWeight: 700, fontSize: 11 }}>Best value</span>}
              <span style={{ fontFamily: H, fontWeight: 800, fontSize: 15, lineHeight: "19px", color: NAVY, padding: "0 6px" }}>{t === 1 ? (plan === "sub" ? "Try 1 tub" : "1 tub") : `${t} tubs`}</span>
              <span style={{ marginTop: 6, background: on ? RED : PINK, color: on ? "#fff" : RED, borderRadius: 99, padding: "2px 9px", fontFamily: H, fontWeight: 700, fontSize: 11 }}>{pct(t) > 0 ? `${pct(t)}% off` : `${d} days`}</span>
              <span style={{ marginTop: 8, fontFamily: H, fontWeight: 800, fontSize: 21, lineHeight: "26px", color: NAVY }}>{gbp(PRICES[plan][t - 1])}</span>
              <s style={{ fontFamily: H, fontSize: 13, color: "#9A9BB3", visibility: PRICES[plan][t - 1] < FULL[t - 1] ? "visible" : "hidden" }}>{gbp(FULL[t - 1])}</s>
              <span className="mt-auto flex w-full flex-col items-center justify-center" style={{ minHeight: 51, background: on ? RED : TINT, color: on ? "#fff" : NAVY, borderTop: `1px solid ${on ? RED : HAIR}`, borderRadius: "0 0 12px 12px", fontFamily: H, fontWeight: 700, fontSize: 12.5, lineHeight: "16px" }}>
                <span>{perDay(PRICES[plan][t - 1] / d)} a day</span>
                <span style={{ fontWeight: 500, fontSize: 11, opacity: 0.85 }}>lasts {d} days</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Itemised breakdown, with the next-box line inside, as the source. */}
      <div style={{ marginTop: 16, border: `2px solid ${RED}`, borderRadius: 14, padding: "12px 14px", boxShadow: "0 6px 18px rgba(40,44,95,.08)" }}>
        {[
          [`${tubWord(tubs)} × 90 capsules`, gbp(FULL[tubs - 1]), false],
          ...(FULL[tubs - 1] > price ? [[plan === "sub" ? "Your first-box saving" : `Saving on ${tubs} tubs`, `−${gbp(FULL[tubs - 1] - price)}`, true]] : []),
          ["Delivery", plan === "sub" ? "FREE" : gbp(SHIP_ONCE), plan === "sub"],
        ].map(([k, v, g]) => (
          <div key={String(k)} className="flex justify-between" style={{ fontFamily: H, fontWeight: 600, fontSize: 14, lineHeight: "26px", color: NAVY_SOFT }}>
            <span>{k}</span><span style={{ fontWeight: g ? 800 : 600, color: g ? RED : NAVY_SOFT }}>{v}</span>
          </div>
        ))}
        <div className="flex justify-between" style={{ borderTop: `1px solid ${HAIR}`, marginTop: 6, paddingTop: 8, fontFamily: H, fontWeight: 800, fontSize: 16, lineHeight: "26px", color: NAVY }}>
          <span>Today</span><span>{gbp(price + (plan === "sub" ? 0 : SHIP_ONCE))}</span>
        </div>
        <div style={{ marginTop: 10, border: `1px solid ${plan === "sub" ? RED : HAIR}`, background: plan === "sub" ? PINK : TINT, borderRadius: 12, padding: "6px 8px 6px 12px" }}>
          <div className="flex items-center" style={{ gap: 10, minHeight: 44 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={plan === "sub" ? RED : NAVY} strokeWidth="2" aria-hidden className="shrink-0">
              <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            <span className="flex-1" style={{ fontFamily: H, fontWeight: 500, fontSize: 13, lineHeight: "17px", color: INK }}>
              {plan === "sub" ? <>Your next box isn't due until <b style={{ fontWeight: 800 }}>{due}</b></> : <>{tubWord(tubs)} last{tubs === 1 ? "s" : ""} <b style={{ fontWeight: 800 }}>{days} days</b> at {caps} a day</>}
            </span>
            {plan === "sub" && (
              <button onClick={() => setHow(!how)} className="shrink-0" style={{ height: 36, background: "#fff", border: `1px solid ${RED}`, borderRadius: 10, padding: "0 10px", fontFamily: H, fontWeight: 700, fontSize: 12.5, color: RED }}>
                How it works ›
              </button>
            )}
          </div>
          {plan === "sub" && how && (
            <p style={{ margin: "4px 0 6px", fontFamily: B, fontSize: 13, lineHeight: "19px", color: INK }}>
              30% off your first box, then 20% off every box after, always with free delivery. At {caps} capsule{caps > 1 ? "s" : ""} a day, {tubWord(tubs)} last{tubs === 1 ? "s" : ""} {days} days, so each box arrives as the last one runs out. Pause, skip or cancel any time.
            </p>
          )}
        </div>
      </div>

      {/* Plan toggle: radio cards, subscribe first, as the source. */}
      <div className="grid grid-cols-2" style={{ gap: 10, marginTop: 18 }}>
        {(["sub", "once"] as const).map((p) => {
          const on = plan === p;
          return (
            <button key={p} role="radio" aria-checked={on} onClick={() => setPlan(p)} className="flex items-center text-left"
              style={{ ...sel(on), borderRadius: 14, padding: "10px 12px", minHeight: 62, gap: 10 }}>
              <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: 20, height: 20, border: `2px solid ${on ? RED : "#C9CAD8"}` }}>
                {on && <span className="rounded-full" style={{ width: 10, height: 10, background: RED }} />}
              </span>
              <span>
                <span className="block" style={{ fontFamily: H, fontWeight: 800, fontSize: 15, lineHeight: "19px", color: NAVY }}>{p === "sub" ? "Subscribe" : "One-time"}</span>
                <span className="block" style={{ fontFamily: B, fontSize: 12.5, lineHeight: "17px", color: p === "sub" ? RED : NAVY_SOFT, fontWeight: p === "sub" ? 700 : 400 }}>
                  {p === "sub" ? `Save ${Math.round((1 - PRICES.sub[tubs - 1] / FULL[tubs - 1]) * 100)}%` : "No subscription"}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <a
        href={`${PRODUCT_URL}?variant=${VARIANTS[tubs - 1]}`}
        onClick={(e) => { e.preventDefault(); goToProduct(`offer-${tubs}-${plan}`, tubs); }}
        className="flex w-full flex-col items-center justify-center text-white"
        style={{ marginTop: 16, minHeight: 84, background: RED, borderRadius: 14, boxShadow: "0 10px 22px rgba(239,56,36,.3)", padding: "10px 16px" }}
      >
        <span className="flex items-center gap-2" style={{ fontFamily: H, fontWeight: 800, fontSize: 21 }}>
          Continue for {gbp(price)}
          {price < FULL[tubs - 1] && <s style={{ fontSize: 16, fontWeight: 700, opacity: 0.65 }}>{gbp(FULL[tubs - 1])}</s>}
          <span aria-hidden>→</span>
        </span>
        <span style={{ fontFamily: H, fontWeight: 600, fontSize: 14, opacity: 0.95 }}>✓ 90-day money-back guarantee</span>
      </a>
      <p className="text-center" style={{ marginTop: 8, fontFamily: B, fontSize: 12, color: NAVY_SOFT }}>You'll check it all on the next page before you pay.</p>

      <div className="relative text-center" style={{ marginTop: 22, background: TINT, border: `1px solid ${HAIR}`, borderRadius: 14, padding: "16px 50px 12px" }}>
        <Stars size={15} />
        <p style={{ marginTop: 8, fontFamily: B, fontWeight: 500, fontSize: 15, lineHeight: "23px", color: INK, minHeight: 92 }}>“{BOX_REVIEWS[rev].text}”</p>
        <p style={{ marginTop: 8, fontFamily: H, fontWeight: 700, fontSize: 13, color: NAVY }}>{BOX_REVIEWS[rev].who}</p>
        <div className="mt-2 flex justify-center gap-1.5">
          {BOX_REVIEWS.map((_, k) => <span key={k} className="rounded-full" style={{ height: 7, width: k === rev ? 22 : 7, background: k === rev ? RED : "#CFD0DE" }} />)}
        </div>
        {([-1, 1] as const).map((d) => (
          <button key={d} aria-label={d < 0 ? "Previous review" : "Next review"} onClick={() => setRev((rev + d + BOX_REVIEWS.length) % BOX_REVIEWS.length)}
            className="absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white"
            style={{ [d < 0 ? "left" : "right"]: 6, width: 44, height: 44, border: `1px solid ${HAIR}`, color: RED, fontSize: 20 }}>
            {d < 0 ? "‹" : "›"}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        {ACCORDION.map(([icon, q, a], k) => (
          <div key={q} style={{ borderTop: `1px solid ${HAIR}`, borderBottom: k === ACCORDION.length - 1 ? `1px solid ${HAIR}` : undefined }}>
            <button onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center text-left" style={{ minHeight: 56, gap: 14, padding: "0 4px" }}>
              <span aria-hidden style={{ fontSize: 20 }}>{icon}</span>
              <span className="flex-1" style={{ fontFamily: H, fontWeight: 700, fontSize: 17, color: NAVY }}>{q}</span>
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden style={{ transform: open === k ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
                <path d="M4 7l6 6 6-6" stroke={NAVY} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {open === k && <p style={{ padding: "0 4px 14px 42px", fontFamily: B, fontSize: 15, lineHeight: "23px", color: INK }}>{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- S11 reviews band ---------- */

// Photo note: the files review-katie-s.jpeg and review-sherry.jpeg are swapped in the bank (proof-card.md).
// Katie's Shih Tzu is review-sherry.jpeg; Sherry's Pomeranians are review-katie-s.jpeg. Quotes are verbatim trims.
const WALL = [
  { who: "Katie S.", dog: "Shih Tzu", img: "/lp/review-sherry.jpeg", text: "Been on these for about 2 and a half weeks and saw a massive difference already… her ears are practically clean and no itching at all" },
  { who: "Caroline L.", dog: "Pug", img: "/lp/review-caroline.jpg", text: "Rolo has been on the 5 Strain probiotic now for a few months and he's like a new dog. His skin is no longer itchy, his fur is in great condition" },
  { who: "Sherry B.", dog: "Pomeranian", img: "/lp/review-katie-s.jpeg", text: "I had tried many others but nothing helped until I tried Good for Pets. Amazing results. He now has his full coat back." },
  { who: "Christine H.", dog: "Romanian rescue", img: "/lp/review-christine-h.png", text: "Tilly's been on these for 4 months and the difference is remarkable… we've halved our trips to the vet." },
];

function ReviewBand() {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 290, behavior: "smooth" });
  return (
    <section style={{ background: NAVY, padding: "44px 0" }}>
      <p className="text-center" style={{ fontFamily: H, fontWeight: 800, fontSize: 13, lineHeight: "21px", letterSpacing: ".06em", color: SKY }}>LOVED BY 20,000+ UK DOG OWNERS</p>
      <h2 className="text-center" style={{ fontFamily: H, fontWeight: 700, fontSize: 28, lineHeight: "45px", color: "#fff", marginTop: 2 }}>Real dogs. Real results.</h2>
      <div ref={ref} className="flex snap-x snap-mandatory overflow-x-auto" style={{ gap: 18, padding: "26px 20px 8px", scrollbarWidth: "none" }}>
        {WALL.map((r) => (
          <figure key={r.who} className="flex shrink-0 snap-start flex-col bg-white" style={{ width: 272, minHeight: 400, borderRadius: 18, padding: "24px 22px", boxShadow: "0 10px 24px rgba(0,0,0,.18)" }}>
            <Stars size={20} />
            <blockquote className="flex-1" style={{ marginTop: 12, fontFamily: B, fontWeight: 500, fontSize: 18, lineHeight: "27px", color: INK }}>“{r.text}”</blockquote>
            <figcaption className="flex items-center" style={{ borderTop: `1px solid ${HAIR}`, paddingTop: 16, marginTop: 16, gap: 12 }}>
              <img src={r.img} alt={`${r.who}'s ${r.dog}`} loading="lazy" className="shrink-0 rounded-full object-cover" style={{ width: 56, height: 56, border: `2px solid ${RED}` }} />
              <span>
                <span className="block" style={{ fontFamily: H, fontWeight: 800, fontSize: 16, lineHeight: "24px", color: NAVY }}>{r.who}</span>
                <span className="block" style={{ fontFamily: H, fontWeight: 700, fontSize: 13, lineHeight: "19px", color: RED }}>✓ UK customer · {r.dog}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex justify-center" style={{ gap: 14, marginTop: 22 }}>
        {[-1, 1].map((d) => (
          <button key={d} aria-label={d < 0 ? "Previous reviews" : "Next reviews"} onClick={() => scroll(d)} className="flex items-center justify-center rounded-full"
            style={{ width: 48, height: 48, background: d < 0 ? "rgba(255,255,255,.35)" : "#fff", color: NAVY, fontSize: 26, boxShadow: "0 4px 12px rgba(0,0,0,.2)" }}>
            {d < 0 ? "‹" : "›"}
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- S12 FAQ ---------- */

const FAQS: [string, string][] = [
  ["Will it work for my dog?", "For most dogs, yes: it's rated 4.7 stars by 20,000+ UK customers. Stools often settle in the first week or two, and skin, paws and ears usually in 4 to 8 weeks. If it doesn't help your dog, your first order is covered by our 90-day money-back guarantee."],
  ["How many capsules does my dog need?", "Up to 25kg, 1 capsule a day. 26 to 40kg, 2. Over 40kg, 3. Twist it open and sprinkle it over a meal, any time of day. Start on half for the first 5 to 7 days while the gut adjusts."],
  ["When will I see a difference?", "Tummies often settle in the first week or two. Skin, paws and ears usually take 4 to 8 weeks, because you're working on the gut underneath. Judge it over 90 days."],
  ["What if it doesn't help?", "Give it 90 days. If you don't see a difference, email support@goodforpets.co and we'll refund your first order. No questions, no hoops."],
  ["Is there a vet behind it?", "Yes. Dr Kishan Vara MRCVS, our vet, helped us make it, and it's made in the UK in a factory that makes supplements for people."],
  ["Can puppies and older dogs have it?", "Adult dogs of any age and breed. For puppies we'd wait until around 16 weeks, and it's not for pregnant or nursing dogs."],
  ["How fast is delivery, and what does it cost?", "Royal Mail Tracked 48, usually 2 to 3 working days, across the UK and Northern Ireland. Subscriptions always ship free; one-off orders are £3.25."],
  ["Where do your profits go?", "51% of our profits go to dog rescue, and we're the only pet supplement brand doing it. We share where it goes in our Donation Diaries."],
];

function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section style={{ background: TINT, padding: "44px 24px" }}>
      <div className="flex items-center" style={{ gap: 12 }}>
        <img src={`${IMG}/mascot.png`} alt="" aria-hidden style={{ width: 54, height: 54, objectFit: "contain" }} />
        <h2 style={{ fontFamily: H, fontWeight: 700, fontSize: 26, lineHeight: "34px", color: NAVY }}>Questions? Here are the answers.</h2>
      </div>
      <div style={{ marginTop: 28 }}>
        {FAQS.map(([q, a], k) => (
          <div key={q} className="bg-white" style={{ borderRadius: 16, boxShadow: "0 4px 14px rgba(40,44,95,.08)", marginTop: 12 }}>
            <button onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center justify-between text-left" style={{ padding: "18px 22px", gap: 14, minHeight: 64 }}>
              <span style={{ fontFamily: H, fontWeight: 700, fontSize: 17, lineHeight: "27px", color: NAVY }}>{q}</span>
              <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full" style={{ width: 32, height: 32, background: PINK, color: RED, fontSize: 20, fontWeight: 700, transform: open === k ? "rotate(45deg)" : "none", transition: "transform .2s" }}>+</span>
            </button>
            {open === k && <p style={{ padding: "0 22px 18px", fontFamily: B, fontSize: 16, lineHeight: "26px", color: INK }}>{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- page ---------- */

export default function SevenReasonsItchAdvertorial() {
  const [pastHero, setPastHero] = useState(false);
  const [offerVisible, setOfferVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("top-cta");
    const offer = document.getElementById("offer");
    const ios: IntersectionObserver[] = [];
    if (hero) {
      const io = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
      io.observe(hero); ios.push(io);
    }
    if (offer) {
      const io = new IntersectionObserver(([e]) => setOfferVisible(e.isIntersecting), { threshold: 0.05 });
      io.observe(offer); ios.push(io);
    }
    return () => ios.forEach((io) => io.disconnect());
  }, []);
  const showSticky = pastHero && !offerVisible;

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
    document.title = "7 Reasons Itchy Dogs Are Switching to 5 Strain Probiotic+ | Good For Pets";
    initTracking();
    track("ViewContent", { content_name: "Itch 7 Reasons", content_ids: ["5-strain-probiotic"], content_type: "product" });
    return () => { document.head.removeChild(link); };
  }, []);

  return (
    <div className="mx-auto min-h-screen max-w-[480px] overflow-x-hidden bg-white" style={{ fontFamily: B, color: INK, paddingBottom: 120 }}>
      {/* S01 offer bar, sticky header, full-bleed hero photo */}
      <div className="text-center" style={{ background: RED, padding: "9px 16px 11px", minHeight: 58 }}>
        <div style={{ fontFamily: H, fontWeight: 800, fontSize: 15, lineHeight: "20px", color: CREAM }}>🎁 Subscribe &amp; Save 🎁</div>
        <div style={{ fontFamily: H, fontWeight: 600, fontSize: 14, lineHeight: "18px", color: "#fff" }}>Up to 44% off + free delivery on your first box</div>
      </div>
      <header className="sticky top-0 z-40 flex items-center justify-center bg-white" style={{ height: 63, borderBottom: `1px solid ${HAIR}` }}>
        <img src="/lp/logo-brand.png" alt="Good For Pets" style={{ height: 34, width: "auto" }} />
      </header>
      <img src={`${IMG}/hero-kishan.jpg`} alt="Dr Kishan Vara MRCVS, our vet, in his clinic with Good For Pets supplements" className="block w-full object-cover" style={{ aspectRatio: "1.6" }} />

      {/* S02 hero copy */}
      <section className="text-center" style={{ padding: "24px 24px 14px" }}>
        <h1 style={{ fontFamily: H, fontWeight: 700, fontSize: 30, lineHeight: "35px", color: NAVY }}>
          7 Reasons Itchy Dogs Are Switching to{" "}<span className="whitespace-nowrap">5 Strain Probiotic+</span>
        </h1>
        <p style={{ marginTop: 14, fontFamily: B, fontSize: 17, lineHeight: "26px", color: INK }}>
          This little capsule <Bd>has calmed the paw licking, scratching and ear gunk</Bd> for over 20,000 UK owners' dogs so far.
        </p>
        <div id="top-cta" style={{ marginTop: 20 }}><Btn label="Save up to 44% + Free Delivery" where="hero-cta" h={56} size={15} /></div>
        <p className="flex items-center justify-center gap-2.5" style={{ marginTop: 12 }}>
          <Stars size={17} />
          <span style={{ fontFamily: B, fontWeight: 600, fontSize: 15, color: NAVY_SOFT }}>20,000+ UK customers</span>
        </p>
        <p style={{ marginTop: 14, fontFamily: H, fontWeight: 700, fontSize: 14, letterSpacing: ".06em", color: RED }}>↓ LEARN MORE BELOW ↓</p>
      </section>

      {/* S03 reason 1 */}
      <Reason first img="r1-paw.jpg" alt="A customer's dog's paw before, pink and sore, and now, calm" aspect={1.6} split>
        <RH>1. Real Owners Are Watching the Licking Stop</RH>
        <P>Thousands of UK owners tell us their dog licks, chews and scratches far less <Bd>once they're on 5 Strain Probiotic+.</Bd></P>
        <Em>Most see skin, paws and ears settle in 4 to 8 weeks.</Em>
        <P>Creams and chews work for a few hours, then wear off. One capsule a day works on the gut underneath, so it keeps going after the cream has worn off.</P>
        <figure className="text-center text-white" style={{ marginTop: 22, background: NAVY, borderRadius: 16, padding: 24 }}>
          <Stars size={17} color="#fff" gap={6} />
          <blockquote style={{ marginTop: 12, fontFamily: B, fontWeight: 500, fontSize: 18, lineHeight: "29px" }}>
            “My bulldog licked her paws bald and raw every summer for two and a half years. I tried everything including medication from the vet. Nothing worked… Within a week it started working and three weeks later there's no paw licking at all.”
          </blockquote>
          <figcaption style={{ marginTop: 14, fontFamily: H, fontWeight: 700, fontSize: 15 }}>✓ Chris B., UK</figcaption>
        </figure>
      </Reason>

      {/* S04 reason 2 */}
      <Reason img="r2-bear.jpg" alt="Bear's chest before, red and raw, and now, calm with a full white coat" aspect={1.33} split>
        <RH>2. 5 Strain Probiotic+ Helps All Kinds of Itching</RH>
        <P>Most itching isn't really a skin problem. It starts in the gut, where most of your dog's immune system lives, <Bd>and shows up wherever they scratch.</Bd></P>
        <Pills filled items={["Itchy paws", "Itchy skin", "Red belly", "Constant licking", "Chewing", "Scratching", "Gunky ears"]} />
        <Em>Settle the gut and the scratching settles with it.</Em>
        <div style={{ marginTop: 24 }}><Btn label="Break the itch cycle" where="reason2-cta" /></div>
        <IconLine icon="shield" text="90-day money-back guarantee" />
      </Reason>

      {/* S05 reason 3 */}
      <Reason img="r3-ear.jpg" alt="Murphy's ear before, gunky and inflamed, and now, clean and calm" aspect={1.25} split>
        <RH>3. It Works From the Inside, Everywhere at Once</RH>
        <P>Ears, paws, belly, armpits: the itchy spots are all over your dog, but the trigger sits in one place. About 80% of a dog's immune system lives in the gut.</P>
        <Em>One capsule puts 5 billion good bacteria into the gut each day, so it reaches every itchy spot at once.</Em>
      </Reason>

      {/* S06 reason 4 */}
      <Reason img="r4-sprinkle.jpg" alt="5 Strain Probiotic+ being sprinkled over a bowl of dog food" aspect={1.33}>
        <RH>4. It Suits Sensitive Dogs, Even the Fussy Ones</RH>
        <HQ who="Lisa F." text="Our Basset Hound suffered awful allergies & had been put on apoquel by the vets which didn't suit him… now after a few months he is a different dog. No itching, red patches or behavioural reactions." />
        <P>It's made for the dogs who react to everything, big or small, young or old.</P>
        <P>5 strains, 5 billion bacteria, inulin to feed them and natural enzymes.</P>
        <Em>That's the lot.</Em>
        <Pills items={["No chicken", "No grains", "No starch", "No glycerine", "Meat-free flavour", "Vegan capsule"]} />
        <Em>We make it in the UK, in a factory that makes supplements for people.</Em>
        <div style={{ marginTop: 20 }}><Btn label="Try it risk-free" where="reason4-cta" /></div>
        <IconLine icon="van" text="Ships Royal Mail Tracked 48" />
      </Reason>

      {/* S07 reason 5 */}
      <Reason img="r5-ugc.jpg" alt="A customer's three dogs with their tubs of 5 Strain Probiotic+" aspect={1.2}>
        <RH>5. It Settles the Tummy Too: Poos, Scooting, Grass Eating</RH>
        <HQ who="Elaine C." text="Her ears are the best they've been in a long time, she's no longer scooting or eating grass, and her eyes look so much clearer with way less tear staining." />
        <P>The inulin and enzymes help digestion as well. Firmer poos, less scooting and less grass eating usually come first, in the first few weeks, and the skin follows.</P>
      </Reason>

      {/* S08 reason 6 */}
      <Reason img="r6-capsule.jpg" alt="Twisting a 5 Strain Probiotic+ capsule open over a bowl of dog food" aspect={1.33}>
        <RH>6. It Takes 10 Seconds and Costs Less Than a Vet Visit</RH>
        <P>Medicated shampoo, ear drops, the cone, special food, steroids that worked until they stopped. You've paid for all of it.</P>
        <Em>A 90-day tub costs less than one trip to the vet.</Em>
        <P>Twist a capsule open and sprinkle it over dinner. <Bd>It takes about 10 seconds</Bd>, from as little as 28p a day.</P>
        <HQ who="Shaun M." text="I was giving my French bulldog another probiotic and still he had to have monthly injections at the vets for-so called allergies at £120 a month, I have for the last two months been using good for pets probiotic and the change is amazing" />
      </Reason>

      {/* S09 reason 7 */}
      <Reason img="r7-beagle.jpg" alt="A customer's beagle relaxing beside a tub of 5 Strain Probiotic+" aspect={1.33}>
        <RH>7. Try It for 90 Days or Get Your Money Back</RH>
        <P>An itchy dog is hard work, and you've been let down before. We're confident 5 Strain Probiotic+ will help yours.</P>
        <Em poppins>So your first order comes with a 90-day money-back guarantee.</Em>
        <P>If you don't see a difference, email us and we'll refund your first order. No questions, no hoops.</P>
        <HQ who="Dawn L." text="I use pro biotics for my dog after 2 years of vets not solving the problem and within weeks his skin totally cleared… it ain't no scam" />
        <div style={{ marginTop: 24 }}><Btn label="Try 5 Strain Probiotic+ risk-free" where="reason7-cta" size={16} /></div>
      </Reason>

      {/* S09 gallery to S10 buy box */}
      <Offer />

      {/* S11 reviews band */}
      <div style={{ marginTop: 36 }}><ReviewBand /></div>

      {/* S12 FAQ */}
      <Faq />

      {/* S13 heading + owner photo strip (their review widget sits here) */}
      <section style={{ padding: "44px 0 40px" }}>
        <h2 className="text-center" style={{ fontFamily: H, fontWeight: 800, fontSize: 24, lineHeight: "38px", color: NAVY, padding: "0 20px" }}>What UK owners are sharing</h2>
        <div className="flex overflow-x-auto" style={{ gap: 10, marginTop: 18, padding: "0 20px", scrollbarWidth: "none" }}>
          {[["g4.jpg", "spaniel"], ["g6.jpg", "terrier"], ["r7-beagle.jpg", "beagle"], ["g5.jpg", "cockapoo"]].map(([src, dog]) => (
            <img key={src} src={`${IMG}/${src}`} alt={`A customer's ${dog} with a tub of 5 Strain Probiotic+`} loading="lazy" className="shrink-0 object-cover" style={{ width: 150, height: 150, borderRadius: 12 }} />
          ))}
        </div>
      </section>

      {/* S14 vet close band */}
      <section style={{ background: NAVY, padding: "44px 24px" }}>
        <div className="mx-auto overflow-hidden" style={{ width: 260, border: "5px solid #fff", borderRadius: 24, boxShadow: "0 12px 28px rgba(0,0,0,.3)" }}>
          <img src={`${IMG}/close-kishan.jpg`} alt="Dr Kishan Vara MRCVS, our vet" loading="lazy" className="block w-full object-cover" style={{ aspectRatio: "1.33" }} />
        </div>
        <span className="inline-block" style={{ marginTop: 23, background: "rgba(255,255,255,.16)", color: "#fff", borderRadius: 20, padding: "6px 13px", fontFamily: H, fontWeight: 700, fontSize: 13 }}>TRY IT RISK-FREE</span>
        <h2 style={{ marginTop: 14, fontFamily: H, fontWeight: 700, fontSize: 26, lineHeight: "31px", color: "#fff" }}>
          Dr Kishan Vara, our vet, helped us make 5 Strain Probiotic+ for dogs <span style={{ color: SKY }}>stuck in the itch cycle.</span>
        </h2>
        <a href="#offer" onClick={(e) => { e.preventDefault(); jumpToOffer("closing-cta"); }} className="flex w-full items-center justify-between bg-white"
          style={{ marginTop: 18, borderRadius: 10, padding: "18px 24px", fontFamily: H, fontWeight: 800, fontSize: 16, lineHeight: "26px", color: RED, boxShadow: "0 8px 18px rgba(0,0,0,.2)" }}>
          <span>👉 Shop now · Save up to 44% + free delivery</span><span aria-hidden className="ml-3">→</span>
        </a>
        <p style={{ marginTop: 20, fontFamily: B, fontWeight: 600, fontSize: 14, lineHeight: "22px", color: "rgba(255,255,255,.78)" }}>✓ 90-day money-back guarantee · ✓ Free delivery on subscriptions</p>
      </section>

      <p className="text-center" style={{ padding: "28px 24px", borderTop: `1px solid ${HAIR}`, fontFamily: B, fontSize: 11, lineHeight: "18px", color: "#9A9BB3" }}>
        This is an advertorial. Good For Pets supplements support your dog's wellbeing; they are not intended to diagnose, treat, cure or prevent any disease. Individual results vary. Testimonials are individual customers' experiences. If your dog has a medical problem, speak to your vet.
      </p>

      {/* sticky bottom bar: button + trust strip, as the source */}
      <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] bg-white transition-transform duration-300"
        style={{ transform: showSticky ? "translateY(0)" : "translateY(110%)", boxShadow: "0 -6px 18px rgba(40,44,95,.12)" }}>
        <div style={{ padding: "10px 14px 8px" }}>
          <a href="#offer" onClick={(e) => { e.preventDefault(); jumpToOffer("sticky"); }} className="flex w-full items-center justify-center text-white"
            style={{ height: 55, background: RED, borderRadius: 12, fontFamily: H, fontWeight: 800, fontSize: 16 }}>
            Save up to 44% + Free Delivery <span aria-hidden className="ml-2">→</span>
          </a>
        </div>
        <div className="flex items-center justify-center gap-3 whitespace-nowrap" style={{ height: 32, background: TINT, borderTop: `1px solid ${HAIR}`, fontFamily: H, fontWeight: 700, fontSize: 12, color: NAVY }}>
          <span><span style={{ color: RED }}>★★★★★</span> 20K+ UK owners</span><span>🩺 Made with a vet</span><span>🇬🇧 Made in UK</span>
        </div>
      </div>
    </div>
  );
}
