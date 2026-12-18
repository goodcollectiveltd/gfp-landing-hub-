import { useEffect, useRef, useState } from "react";
import { initTracking, track, withAttribution } from "@/lib/tracking";
import PetriDish, { type Species } from "@/components/visuals/PetriDish";

// ITCH GUT LETTER, CLINICAL REBUILD (v1, 18 Dec 2026). Route /p/itch-gut-letter.
//
// Rebuilt section by section from Pet Gently's itch sales-letter page (petgently.com/pages/skin-coat-itch-support-01),
// the page their top native persona ads land on. Measured at 390px into
// company-context/swipe-file/funnel-teardowns/petgently-itch-2026-12-18/spec-theirs/spec.md; rebuild map next to it.
// KEPT from theirs: the 23-section order, the element order inside each section, the type scale, card shapes
// (dashed hero review, size buttons, purchase rows, sub toggle box, guarantee card, savings box, ingredient
// accordion, offset-shadow "why nothing worked" cards, comparison table with the pill column, number rings,
// week-by-week timeline, FAQ, review list, close band). REPLACED: every word, every photo, proof, prices,
// fonts (Recoleta/Poppins -> Poppins/Inter), colours (their gold/green -> our red, navy; cream -> white).
// DROPPED (can't copy honestly): survey percentages, "results from week 3", free gift, the 50% + 25%-for-life
// popup, the review-score bar chart (we have no distribution data). Copy: company-context/landing-copy/
// itch-gut-letter-2026-12-18.md. Buy box Continue goes straight to Shopify checkout with the chosen tubs and plan
// (Will, 18 Dec): /cart/clear then /cart/add (variant + Subscribe and Save selling plan) then /checkout.
// Tracking: PostHog only via tracking.ts. Never the store's Meta pixel (hard line 6).

const RED = "#EF3824";
const NAVY = "#282C5F";
const NAVY_SOFT = "#565A86";
const INK = "#1C1D33";
const PINK = "#FDECE9";
const TINT = "#EFF0F6";
const HAIR = "rgba(40,44,95,.16)";
const SKY = "#95D8E9";
const VARIANTS = ["57197308674392", "57197308707160", "57197308739928"]; // 1, 2, 3 tubs
const IMG = "/lp/itch-gut";
const H = "'Poppins', system-ui, sans-serif";
const B = "'Inter', system-ui, sans-serif";
const GUT = 24; // one gutter everywhere (Will, 17 Dec)

function jumpToOffer(placement: string) {
  track("CTAClick", { placement, target: "offer", content_ids: ["5-strain-probiotic"], content_type: "product" });
  document.getElementById("offer")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// "Subscribe and Save" selling plans (30% off the first box, then 20%), by delivery days. Read from Shopify
// Admin 18 Dec 2026. The cart permalink (/cart/<variant>:1) drops selling_plan, so we use /cart/add instead.
const SUB_PLANS: [number, string][] = [
  [30, "693194850648"], [45, "693194883416"], [60, "693194916184"], [90, "693194785112"],
  [120, "693275427160"], [135, "693411512664"], [180, "693275361624"], [270, "693275394392"],
];

/** Longest plan that is not longer than the supply, so the next box never arrives late. */
function subPlanFor(days: number): string {
  let fit = SUB_PLANS[0][1];
  for (const [d, id] of SUB_PLANS) if (d <= days) fit = id;
  return fit;
}

/** Empty the cart, add exactly the chosen pack (and plan), land on checkout. */
function checkoutUrl(tubs: number, plan: "sub" | "once", days: number): string {
  const add = new URLSearchParams({ id: VARIANTS[tubs - 1], quantity: "1" });
  if (plan === "sub") add.set("selling_plan", subPlanFor(days));
  add.set("return_to", "/checkout");
  return `https://goodforpets.co/cart/clear?return_to=${encodeURIComponent(`/cart/add?${add.toString()}`)}`;
}

function goToCheckout(placement: string, tubs: number, plan: "sub" | "once", days: number) {
  track("CTAClick", { placement, tubs, plan, target: "checkout", content_ids: ["5-strain-probiotic"], content_type: "product" });
  window.location.href = withAttribution(checkoutUrl(tubs, plan, days));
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

function Tick({ size = 20, color = NAVY }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke={color} strokeWidth="2" />
      <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Section heading: theirs is Recoleta 30 to 38px with one accent phrase in gold; ours Poppins with the accent in red. */
function H2({ children, center, size = 30, line = 38, color = NAVY }: { children: React.ReactNode; center?: boolean; size?: number; line?: number; color?: string }) {
  return <h2 className={center ? "text-center" : ""} style={{ fontFamily: H, fontWeight: 700, fontSize: size, lineHeight: `${line}px`, color }}>{children}</h2>;
}
const Ac = ({ children, color = RED }: { children: React.ReactNode; color?: string }) => <span style={{ color }}>{children}</span>;

function P({ children, center, mt = 16 }: { children: React.ReactNode; center?: boolean; mt?: number }) {
  return <p className={center ? "text-center" : ""} style={{ fontFamily: B, fontSize: 16, lineHeight: "24px", color: INK, marginTop: mt }}>{children}</p>;
}
const Bd = ({ children }: { children: React.ReactNode }) => <b style={{ fontWeight: 700, color: NAVY }}>{children}</b>;

/** Numbered step: bold Poppins head, Inter body, as their "1) The gut produces..." blocks. */
function Step({ head, children }: { head: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 18 }}>
      <p style={{ fontFamily: H, fontWeight: 700, fontSize: 16, lineHeight: "22px", color: NAVY }}>{head}</p>
      <p style={{ fontFamily: B, fontSize: 16, lineHeight: "24px", color: INK, marginTop: 6 }}>{children}</p>
    </div>
  );
}

/** Framed photo: r12 with a 3px navy border, as their section photos. */
function Framed({ src, alt, aspect, pos = "center", mt = 28 }: { src: string; alt: string; aspect: number; pos?: string; mt?: number }) {
  return (
    <div className="overflow-hidden" style={{ marginTop: mt, borderRadius: 12, border: `3px solid ${NAVY}`, aspectRatio: String(aspect) }}>
      <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: pos }} />
    </div>
  );
}

/** Scrolling strip (their ticker and trust marquees). Content is doubled so the loop is seamless. */
function Marquee({ items, bg, color, h = 40, size = 15, sep = "●" }: { items: string[]; bg: string; color: string; h?: number; size?: number; sep?: string }) {
  const row = items.map((t) => (
    <span key={t} className="inline-flex items-center whitespace-nowrap" style={{ gap: 10, paddingRight: 26 }}>
      <span aria-hidden style={{ fontSize: size * 0.55, opacity: 0.85 }}>{sep}</span>{t}
    </span>
  ));
  return (
    <div className="overflow-hidden" style={{ background: bg, height: h }} aria-label={items.join(", ")}>
      <div className="gl-marq flex h-full w-max items-center" style={{ fontFamily: H, fontWeight: 500, fontSize: size, color }}>
        <div className="flex" aria-hidden>{row}</div>
        <div className="flex" aria-hidden>{row}</div>
      </div>
    </div>
  );
}

/* ---------- S02 gallery (live Shopify PDP images, PDP order, slide 2 dropped as on /p/itch-7-reasons) ---------- */

const CDN = "https://cdn.shopify.com/s/files/1/0864/5050/4024/files/";
const GALLERY = [
  ["gfp-5-strain-probiotic-plus-studio.jpg?v=1792367763", "5 Strain Probiotic+ tub, 90 sprinkle capsules"],
  ["GFP-carousel-02-formulated-to-outperform-v4.jpg?v=1791820464", "5 Strain Probiotic+ vs most probiotics"],
  ["GFP-carousel-03-murphy-before-after.jpg?v=1791635532", "Murphy the chocolate Labrador's ear before and after"],
  ["GFP-carousel-04-itch-starts-inside_ccdb10c2-d8af-44de-b097-cc0209b79430.jpg?v=1791634409", "How it works: the itch starts in the gut"],
  ["GFP-carousel-05-vet.jpg?v=1791633497", "Dr Kishan Vara, our vet"],
  ["GFP-carousel-06-owners_d7eba2ba-4a7b-4adc-9d2d-e393de99b99d.jpg?v=1791635706", "20,000+ UK dog owners"],
  ["GFP-carousel-07-whats-inside_f440c8c7-04eb-4140-98e9-c94dbfeee02d.jpg?v=1791634654", "What is inside: 5 named strains, 5 billion CFU, inulin and digestive enzymes"],
  ["GFP-carousel-08-how-to-use_777fd136-d6f0-4f29-8020-a26843011f10.jpg?v=1791646198", "How to use: twist, sprinkle on food, done"],
  ["GFP-carousel-09-what-to-expect.jpg?v=1791646211", "What owners notice, and when"],
  ["GFP-carousel-10-guarantee_4d618761-cf44-4686-98d8-a00f7881be9c.jpg?v=1791634680", "90-day money-back guarantee, 51% of profits go to dog rescue"],
];
const shot = (f: string, w: number) => `${CDN}${f}&width=${w}`;

function Gallery() {
  const [i, setI] = useState(0);
  const n = GALLERY.length;
  const arrow = (dir: -1 | 1) => (
    <button aria-label={dir < 0 ? "Previous image" : "Next image"} onClick={() => setI((i + dir + n) % n)}
      className="absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white"
      style={{ [dir < 0 ? "left" : "right"]: 8, width: 44, height: 44, border: `1px solid ${NAVY}`, color: NAVY, fontSize: 22 }}>
      {dir < 0 ? "‹" : "›"}
    </button>
  );
  return (
    <div>
      <div className="relative overflow-hidden" style={{ width: "100%", aspectRatio: "1", borderRadius: 12, background: TINT }}>
        <img src={shot(GALLERY[i][0], 1050)} alt={GALLERY[i][1]} className="h-full w-full object-cover" />
        {arrow(-1)}{arrow(1)}
      </div>
      <div className="flex overflow-x-auto" style={{ gap: 8, marginTop: 10, scrollbarWidth: "none" }}>
        {GALLERY.map(([src, alt], k) => (
          <button key={src} aria-label={`View image ${k + 1}`} onClick={() => setI(k)} className="shrink-0 overflow-hidden"
            style={{ width: 58, height: 58, borderRadius: 8, border: `2px solid ${k === i ? NAVY : "#E4E5EE"}`, padding: 0 }}>
            <img src={shot(src, 174)} alt={alt} loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- S02 buy box ---------- */

const PRICES = { sub: [31.49, 53.54, 75.58], once: [44.99, 76.49, 107.97] };
const FULL = [44.99, 89.98, 134.97];
const SHIP_ONCE = 3.25;
const SIZES = [
  { name: "Small", kg: "Up to 25kg", caps: 1, icon: 22 },
  { name: "Medium", kg: "26 to 40kg", caps: 2, icon: 27 },
  { name: "Large", kg: "Over 40kg", caps: 3, icon: 32 },
];
const gbp = (n: number) => `£${n.toFixed(2)}`;
const perDay = (n: number) => (n < 1 ? `${Math.round(n * 100)}p` : gbp(n));

function DogIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden fill={color}>
      <path d="M25.5 6.5c-1 0-1.8.5-2.3 1.2l-1 1.6-2.2.4c-.6.1-1 .6-1 1.2v1.6L12 14.1c-2.7.6-4.8 2.6-5.3 5.3L6 23.5H4.5a1 1 0 000 2H7l1.2-3.4h1.3L10 27h2.2l-.4-5h6.6l1 5h2.2l-.3-6.2c1.7-1.3 2.7-3.3 2.7-5.5v-1.8l2.7-1.3c.8-.4 1.3-1.2 1.3-2.1V9c0-1.4-1.1-2.5-2.5-2.5z" />
    </svg>
  );
}

function BuyBox() {
  const [size, setSize] = useState(0);
  const [plan, setPlan] = useState<"sub" | "once">("sub");
  const [tubs, setTubs] = useState(1);
  const caps = SIZES[size].caps;
  const days = (t: number) => Math.round((90 * t) / caps);
  const price = PRICES[plan][tubs - 1];
  const pct = Math.round((1 - price / FULL[tubs - 1]) * 100);
  const label = { fontFamily: H, fontWeight: 600, fontSize: 18, lineHeight: "18px", color: NAVY } as const;

  return (
    <div id="offer" className="scroll-mt-4">
      {/* 1. size */}
      <p style={{ ...label, marginTop: 24 }}>1. Pick your dog's size:</p>
      <div className="grid grid-cols-3" style={{ gap: 8, marginTop: 12 }}>
        {SIZES.map((s, k) => {
          const on = size === k;
          return (
            <button key={s.name} onClick={() => setSize(k)} className="flex flex-col items-center justify-end"
              style={{ height: 92, borderRadius: 12, border: `3px solid ${on ? NAVY : "rgba(40,44,95,.25)"}`, background: on ? NAVY : "#fff", paddingBottom: 9 }}>
              <DogIcon size={s.icon} color={on ? "#fff" : NAVY} />
              <span style={{ marginTop: 4, fontFamily: H, fontWeight: 600, fontSize: 13, lineHeight: "15px", color: on ? "#fff" : NAVY }}>{s.name}</span>
              <span style={{ fontFamily: H, fontWeight: 500, fontSize: 12, lineHeight: "15px", color: on ? "#fff" : NAVY_SOFT }}>{s.kg}</span>
            </button>
          );
        })}
      </div>
      <p style={{ marginTop: 8, fontFamily: B, fontSize: 13, color: NAVY_SOFT }}>{caps} capsule{caps > 1 ? "s" : ""} a day, sprinkled over food</p>

      {/* 2. box */}
      <p style={{ ...label, marginTop: 18 }}>2. Pick your box:</p>
      <div role="radiogroup" aria-label="How many tubs" style={{ marginTop: 12 }}>
        {[1, 2, 3].map((t) => {
          const on = tubs === t;
          const p = PRICES[plan][t - 1];
          return (
            <button key={t} role="radio" aria-checked={on} onClick={() => setTubs(t)} className="flex w-full items-center justify-between text-left"
              style={{ minHeight: 60, marginTop: t > 1 ? 8 : 0, borderRadius: 10, border: on ? `2px solid ${RED}` : `1px solid ${HAIR}`, background: on ? PINK : "#fff", padding: on ? "7px 11px" : "8px 12px" }}>
              <span>
                <span className="block" style={{ fontFamily: H, fontWeight: 500, fontSize: 15, lineHeight: "20px", color: NAVY }}>
                  <b style={{ fontWeight: 700 }}>{t} tub{t > 1 ? "s" : ""}</b> · {90 * t} capsules
                </span>
                <span className="block" style={{ fontFamily: H, fontWeight: 400, fontSize: 12, lineHeight: "18px", color: NAVY_SOFT }}>
                  {plan === "sub" ? "Free delivery" : `+ ${gbp(SHIP_ONCE)} delivery`} · lasts {days(t)} days
                </span>
              </span>
              <span className="flex flex-col items-end">
                <span style={{ fontFamily: H, fontWeight: 600, fontSize: 20, lineHeight: "22px", color: NAVY }}>
                  {p < FULL[t - 1] && <s style={{ fontSize: 13, fontWeight: 400, color: "#9A9BB3", marginRight: 5 }}>{gbp(FULL[t - 1])}</s>}
                  {gbp(p)}
                </span>
                <span style={{ marginTop: 3, background: on ? RED : PINK, color: on ? "#fff" : RED, borderRadius: 8, padding: "0 6px", fontFamily: H, fontWeight: 600, fontSize: 12, lineHeight: "17px" }}>
                  Only {perDay(p / days(t))} a day
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* sub banner tab + toggle box */}
      <div className="mx-auto text-center" style={{ marginTop: 16, width: "94%", background: NAVY, borderRadius: "10px 10px 0 0", padding: "3px 6px", fontFamily: B, fontWeight: 800, fontSize: 10.5, lineHeight: "17px", letterSpacing: ".02em", color: "#fff" }}>
        30% OFF YOUR FIRST BOX, THEN 20% OFF EVERY BOX
      </div>
      <div style={{ border: `2px solid ${NAVY}`, borderRadius: 10, padding: "12px 14px 14px", background: "#fff" }}>
        <div className="flex items-center justify-between">
          <button onClick={() => setPlan("once")} style={{ fontFamily: H, fontWeight: 600, fontSize: 15, color: plan === "once" ? NAVY : NAVY_SOFT, minHeight: 44 }}>One-time</button>
          <button role="switch" aria-checked={plan === "sub"} aria-label="Subscribe and save" onClick={() => setPlan(plan === "sub" ? "once" : "sub")}
            className="flex shrink-0 items-center justify-center" style={{ width: 56, height: 44 }}>
            <span className="relative block" style={{ width: 48, height: 26, borderRadius: 99, background: plan === "sub" ? NAVY : "#C9CAD8" }}>
              <span className="absolute rounded-full bg-white" style={{ top: 3, left: plan === "sub" ? 25 : 3, width: 20, height: 20, transition: "left .2s" }} />
            </span>
          </button>
          <button onClick={() => setPlan("sub")} style={{ fontFamily: H, fontWeight: 600, fontSize: 15, color: plan === "sub" ? NAVY : NAVY_SOFT, minHeight: 44 }}>Subscribe &amp;</button>
          <span style={{ background: RED, color: "#fff", borderRadius: 8, padding: "5px 7px", fontFamily: H, fontWeight: 600, fontSize: 15, lineHeight: "18px" }}>Save 30%</span>
        </div>
        <div className="grid grid-cols-2" style={{ rowGap: 6, columnGap: 10, marginTop: 10, opacity: plan === "sub" ? 1 : 0.45 }}>
          {["Free delivery", "Pause or cancel any time", "Royal Mail Tracked 48", "Next box when they need it", "30% off your first box", "20% off every box after"].map((t) => (
            <span key={t} className="flex items-center" style={{ gap: 6, fontFamily: H, fontWeight: 500, fontSize: 11, lineHeight: "14px", color: INK }}>
              <Tick size={14} color={RED} />{t}
            </span>
          ))}
        </div>
      </div>

      <div className="flex justify-center" style={{ marginTop: 18, minHeight: 35 }}>
        {pct > 0 && (
          <span style={{ background: TINT, border: `1px solid ${HAIR}`, borderRadius: 15, padding: "5px 14px", fontFamily: B, fontWeight: 700, fontSize: 15, color: NAVY }}>
            🎉 Nice! You're saving {pct}%
          </span>
        )}
      </div>

      <a href={checkoutUrl(tubs, plan, days(tubs))} onClick={(e) => { e.preventDefault(); goToCheckout(`offer-${tubs}-${plan}`, tubs, plan, days(tubs)); }}
        className="flex w-full items-center justify-center text-white"
        style={{ marginTop: 14, height: 56, background: RED, borderRadius: 30, fontFamily: H, fontWeight: 700, fontSize: 19, boxShadow: "0 6px 16px rgba(239,56,36,.28)" }}>
        CONTINUE · {price < FULL[tubs - 1] && <s style={{ fontWeight: 500, fontSize: 15, opacity: 0.7, margin: "0 6px" }}>{gbp(FULL[tubs - 1])}</s>}{gbp(price)}
      </a>

      {/* guarantee card */}
      <div className="text-center" style={{ marginTop: 28, border: `2px solid ${NAVY}`, borderRadius: 8, padding: "14px 16px 16px" }}>
        <p style={{ fontFamily: H, fontWeight: 700, fontSize: 15, lineHeight: "19px", color: NAVY }}>If it doesn't help, you don't pay.</p>
        <p style={{ marginTop: 8, fontFamily: H, fontWeight: 500, fontSize: 12, lineHeight: "17px", color: NAVY }}>
          Your first order comes with our <b style={{ fontWeight: 700 }}>90-day money-back guarantee.</b> Give it a proper go; we'll stand behind it.
        </p>
        <div className="flex items-center justify-between text-left" style={{ marginTop: 14, borderTop: `1px solid ${HAIR}`, borderBottom: `1px solid ${HAIR}`, padding: "12px 4px" }}>
          <ul>
            {["Won't eat it? Tell us.", "Doesn't help? Refunded.", "Need a break? Pause any time."].map((t) => (
              <li key={t} className="flex items-center" style={{ gap: 7, fontFamily: H, fontWeight: 500, fontSize: 12, lineHeight: "22px", color: NAVY }}><Tick size={15} color={RED} />{t}</li>
            ))}
          </ul>
          <svg width="46" height="52" viewBox="0 0 34 38" aria-hidden className="shrink-0">
            <path d="M17 2l13 5v10c0 9-5.6 15.5-13 18.5C9.6 32.5 4 26 4 17V7z" fill="none" stroke={NAVY} strokeWidth="2.4" />
            <path d="M17 2v33.5M4 17h26" stroke={NAVY} strokeWidth="2.4" />
          </svg>
        </div>
        <p style={{ marginTop: 12, fontFamily: H, fontWeight: 600, fontSize: 12, lineHeight: "17px", color: NAVY }}>Try it for 90 days. If you don't see a difference,<br />we'll refund your first order.</p>
        <p className="flex items-center justify-center" style={{ marginTop: 12, gap: 8, fontFamily: H, fontWeight: 500, fontSize: 12, color: NAVY }}>
          <span className="flex">
            {["/lp/review-caroline.jpg", "/lp/review-chris-b.jpeg", "/lp/review-elaine.jpeg"].map((s, k) => (
              <img key={s} src={s} alt="" aria-hidden className="rounded-full object-cover" style={{ width: 22, height: 22, border: "2px solid #fff", marginLeft: k ? -7 : 0 }} />
            ))}
          </span>
          4.7 stars · 20,000+ UK customers
        </p>
      </div>

      {/* savings box */}
      <p style={{ ...label, marginTop: 28 }}>Subscription savings:</p>
      <div style={{ marginTop: 10, border: `1px solid ${HAIR}`, borderRadius: 8, padding: "12px 16px" }}>
        {[["First box:", "£44.99", "£31.49"], ["Every box after (20% off):", "£44.99", "£35.99"]].map(([k, was, now], n) => (
          <div key={k} className="flex items-center justify-between" style={{ marginTop: n ? 12 : 0, fontFamily: H, fontSize: 14, lineHeight: "16px", color: NAVY }}>
            <span style={{ fontWeight: 600 }}>{k}</span>
            <span><s style={{ color: "#6E7272", marginRight: 6 }}>{was}</s><b style={{ fontWeight: 600 }}>{now}</b></span>
          </div>
        ))}
      </div>
      <div className="mx-auto text-center" style={{ width: "86%", marginTop: 8, background: NAVY, padding: "3px 6px", fontFamily: B, fontWeight: 800, fontSize: 11, lineHeight: "16px", color: "#fff" }}>
        + Free delivery on every subscription box
      </div>
    </div>
  );
}

/* ---------- S08 ingredients ---------- */

// Strain cards carry the site rebuild's live petri dishes (components/visuals/PetriDish) in place of the old icons.
const INGREDIENTS: { name: string; dose: string; icon?: string; sp?: Species | "all"; lines: string[] }[] = [
  { name: "5 named strains", dose: "5bn CFU", sp: "all", lines: ["1 billion each of 5 strains, every day", "Rebalances the gut, where the itch starts", "Helps calm the immune response behind it"] },
  { name: "L. plantarum", dose: "1bn CFU", sp: "plantarum", lines: ["One of the most studied strains for dogs' guts."] },
  { name: "L. rhamnosus", dose: "1bn CFU", sp: "rhamnosus", lines: ["Helps keep the gut lining and the immune system in balance."] },
  { name: "B. lactis", dose: "1bn CFU", sp: "lactis", lines: ["A Bifidobacterium that supports regular, firm stools."] },
  { name: "Inulin (chicory root)", dose: "250mg", icon: "/lp/inulin.png", lines: ["A prebiotic fibre that feeds the good bacteria."] },
  { name: "Enzyme complex", dose: "150mg", icon: "/lp/capsule-cutout.png", lines: ["Amylase, bromelain, protease and more, to help break down food."] },
  { name: "L. acidophilus", dose: "1bn CFU", sp: "acidophilus", lines: ["A gut-friendly Lactobacillus that helps keep the bad bacteria in check."] },
  { name: "L. brevis", dose: "1bn CFU", sp: "brevis", lines: ["Rounds out the five, for a broader spread of good bacteria."] },
];

function Ingredients() {
  const [open, setOpen] = useState<number | null>(0);
  const [all, setAll] = useState(false);
  const list = all ? INGREDIENTS : INGREDIENTS.slice(0, 6);
  return (
    <div style={{ marginTop: 26 }}>
      {list.map((g, k) => {
        const on = open === k;
        return (
          <div key={g.name} className="bg-white" style={{ marginTop: k ? 11 : 0, border: "2px solid rgba(40,44,95,.18)", borderRadius: 12, padding: 14 }}>
            <button onClick={() => setOpen(on ? null : k)} className="flex w-full items-center text-left" style={{ gap: 14, minHeight: 85 }}>
              {g.sp ? <PetriDish species={g.sp} size={85} /> : <img src={g.icon} alt="" aria-hidden className="shrink-0 object-contain" style={{ width: 85, height: 85 }} />}
              <span className="flex-1" style={{ fontFamily: H, fontWeight: 500, fontSize: 17, lineHeight: "22px", color: NAVY }}>{g.name} · {g.dose}</span>
              <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full" style={{ width: 26, height: 26, border: `2px solid ${NAVY}`, color: NAVY, fontSize: 18, lineHeight: 1 }}>{on ? "−" : "+"}</span>
            </button>
            {on && (
              <ul style={{ borderTop: `1px solid ${HAIR}`, marginTop: 12, paddingTop: 4 }}>
                {g.lines.map((l) => (
                  <li key={l} className="flex items-start" style={{ gap: 10, marginTop: 10, fontFamily: H, fontWeight: 500, fontSize: 15, lineHeight: "22px", color: NAVY }}><Tick size={22} />{l}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
      {!all && (
        <button onClick={() => setAll(true)} className="w-full bg-white" style={{ marginTop: 14, height: 54, borderRadius: 12, border: `2px solid ${NAVY}`, fontFamily: H, fontWeight: 700, fontSize: 18, color: NAVY, boxShadow: `0 3px 0 ${NAVY}` }}>
          See all 7 ingredients
        </button>
      )}
    </div>
  );
}

/* ---------- S10 why nothing else ---------- */

const WHY: { title: string; img: string; alt: string; body: string; bold: string }[] = [
  { title: "Apoquel and Cytopoint", img: "/lp/paw-before.jpg", alt: "A dog's sore, pink paw", body: "These quieten the itch signal, and for a lot of dogs they bring real relief. But they don't change what's going on in the gut, so when the dose comes down, the itch often comes back. Our advice: keep them going and add a capsule.", bold: "Give it 4 to 8 weeks, then talk to your vet about the dose." },
  { title: "Medicated shampoos and creams", img: "/lp/ear-before.jpg", alt: "A dog's gunky, inflamed ear", body: "Shampoos, sprays and creams calm the skin for a day or two. But the skin is where the itch shows up, not where it starts.", bold: "While the gut stays out of balance, the itch is back within days of the bath." },
  { title: "Food swaps and special diets", img: "/lp/pour-food.jpg", alt: "Mixing a bowl of fresh dog food", body: "Cutting out a trigger makes sense, and it can help. But while the immune system is still on high alert, it finds the next thing to react to.", bold: "That's why a new food often helps for a few weeks, then the scratching creeps back." },
  { title: "Fish oil, chews and other supplements", img: "/lp/moist-chews-real.jpg", alt: "A tub of soft supplement chews", body: "Fish oil helps the coat. A cheap chew might carry a token amount of probiotic. Each one does a little.", bold: "None of them puts 5 billion good bacteria into the gut every day, and that's the part that calms the immune system." },
];

/* ---------- S12 review carousel ---------- */

// Verbatim (testimonials.md). Photo files for Katie and Sherry are swapped in the bank: Sherry's Pomeranians are review-katie-s.jpeg.
const CAROUSEL = [
  { who: "Caroline L.", dog: "Pug", img: "/lp/review-caroline.jpg", text: "Rolo has been on the 5 Strain probiotic now for a few months and he's like a new dog. His skin is no longer itchy, his fur is in great condition and he not hyperventilating in distress." },
  { who: "Chris B.", dog: "Bulldog", img: "/lp/review-chris-b.jpeg", text: "My bulldog licked her paws bald and raw every summer for two and a half years. I tried everything including medication from the vet. Nothing worked… Within a week it started working and three weeks later there's no paw licking at all." },
  { who: "Sherry B.", dog: "Pomeranians", img: "/lp/review-katie-s.jpeg", text: "I had tried many others but nothing helped until I tried Good for Pets. Amazing results. He now has his full coat back." },
];

function ReviewCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 346, behavior: "smooth" });
  return (
    <div className="relative" style={{ marginTop: 30 }}>
      <div ref={ref} className="flex snap-x snap-mandatory overflow-x-auto" style={{ gap: 12, padding: `0 ${GUT}px 6px`, scrollPaddingLeft: GUT, scrollbarWidth: "none" }}>
        {CAROUSEL.map((r) => (
          <figure key={r.who} className="flex shrink-0 snap-start flex-col bg-white" style={{ width: 334, borderRadius: 20, border: `2px solid ${NAVY}`, padding: "20px 17px" }}>
            <div className="text-center"><Stars size={16} /></div>
            <blockquote className="flex-1" style={{ marginTop: 10, fontFamily: B, fontWeight: 500, fontSize: 16, lineHeight: "24px", color: INK }}>“{r.text}”</blockquote>
            <figcaption style={{ marginTop: 12, fontFamily: H, fontWeight: 700, fontSize: 14, color: NAVY }}>{r.who} <span style={{ color: RED, fontWeight: 600 }}>· ✓ UK customer · {r.dog}</span></figcaption>
            <img src={r.img} alt={`${r.who}'s ${r.dog}`} loading="lazy" className="w-full object-cover" style={{ marginTop: 12, aspectRatio: "1", borderRadius: 12 }} />
          </figure>
        ))}
      </div>
      {[-1, 1].map((d) => (
        <button key={d} aria-label={d < 0 ? "Previous review" : "Next review"} onClick={() => scroll(d)}
          className="absolute flex items-center justify-center rounded-full bg-white"
          style={{ top: "42%", [d < 0 ? "left" : "right"]: 6, width: 44, height: 44, border: `2px solid ${NAVY}`, color: NAVY, fontSize: 22 }}>
          {d < 0 ? "‹" : "›"}
        </button>
      ))}
    </div>
  );
}

/* ---------- S17 FAQ ---------- */

const FAQS: [string, string][] = [
  ["My dog's already on Apoquel. Why add this?", "Keep the Apoquel going and add a capsule a day. Apoquel turns the itch down; 5 Strain Probiotic+ works on the gut underneath. Give it 4 to 8 weeks, then talk to your vet about the dose. No sudden switch."],
  ["They've itched for years. Have we left it too late?", "No. Plenty of our customers' dogs had itched for years before they started. Skin, paws and ears usually settle in 4 to 8 weeks; judge it over 90 days."],
  ["Is it OK with my dog's other medicines?", "Yes. It's a daily probiotic, not a drug, and it's fine alongside your vet's treatment. If your dog has a medical condition, check with your vet."],
  ["Will my fussy dog eat it?", "It's a meat-free powder you sprinkle over food, so most dogs don't notice it. If yours won't eat it, tell us: our guarantee covers that."],
  ["How many capsules does my dog need?", "Up to 25kg, 1 a day. 26 to 40kg, 2. Over 40kg, 3. Twist it open and sprinkle it over a meal. Start on half for the first 5 to 7 days."],
  ["Can I pause or cancel the subscription?", "Yes, any time, from your account or by emailing us. No fees, no fuss."],
];

function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div style={{ marginTop: 26 }}>
      {FAQS.map(([q, a], k) => (
        <div key={q} style={{ borderBottom: `1px solid ${HAIR}` }}>
          <button onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center justify-between text-left" style={{ gap: 14, padding: "16px 0", minHeight: 68 }}>
            <span style={{ fontFamily: H, fontWeight: 600, fontSize: 16, lineHeight: "22px", color: NAVY }}>{q}</span>
            <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full" style={{ width: 26, height: 26, border: `2px solid ${NAVY}`, color: NAVY, fontSize: 18, lineHeight: 1 }}>{open === k ? "−" : "+"}</span>
          </button>
          {open === k && <p style={{ paddingBottom: 16, fontFamily: B, fontSize: 15, lineHeight: "23px", color: INK }}>{a}</p>}
        </div>
      ))}
    </div>
  );
}

/* ---------- S18 to S22 review list (verbatim, each with the customer's own dog photo) ---------- */

const LIST = [
  { who: "Katie S.", dog: "Shih Tzu", img: "/lp/review-sherry.jpeg", title: "Her ears are practically clean", text: "Since I adopted her in 2018, I've spent so much on vets for steroids, ear drops and ear cleaning but being on these and her ears are practically clean and no itching at all" },
  { who: "Elaine C.", dog: "Labradors", img: "/lp/review-elaine.jpeg", title: "No longer scooting or eating grass", text: "Her ears are the best they've been in a long time, she's no longer scooting or eating grass, and her eyes look so much clearer with way less tear staining." },
  { who: "Christine H.", dog: "Romanian rescue", img: "/lp/review-christine-h.png", title: "We've halved our trips to the vet", text: "Tilly's been on these for 4 months and the difference is remarkable… no eye problems and we've halved our trips to the vet." },
  { who: "Gareth N.", dog: "Staffy", img: `${IMG}/review-gareth.jpg`, title: "A healthy happy energetic puppy", text: "He went from the above and chewing and licking his paw to being a healthy happy energetic puppy dawg! He's still on them and enjoys eating them." },
  { who: "Tanya S.", dog: "Cockapoo", img: `${IMG}/review-tanya.jpg`, title: "Another level completely", text: "These are another level completely. What a difference they have made." },
];

/* ---------- page ---------- */

const UGC = ["/lp/ugc-1.jpg", "/lp/ugc-2.jpg", "/lp/ugc-3.jpg", "/lp/ugc-4.jpg", "/lp/ugc-5.jpg", "/lp/itch7/g4.jpg", "/lp/itch7/g5.jpg", "/lp/itch7/r7-beagle.jpg", "/lp/review-caroline.jpg"];

export default function ItchGutLetter() {
  const [pastOffer, setPastOffer] = useState(false);
  const [offerVisible, setOfferVisible] = useState(true);
  useEffect(() => {
    const offer = document.getElementById("offer");
    if (!offer) return;
    const io = new IntersectionObserver(([e]) => {
      setOfferVisible(e.isIntersecting);
      setPastOffer(!e.isIntersecting && e.boundingClientRect.top < 0);
    }, { threshold: 0 });
    io.observe(offer);
    return () => io.disconnect();
  }, []);
  const showSticky = pastOffer && !offerVisible;

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(link);
    document.title = "Still Scratching After Everything You've Tried? | Good For Pets";
    initTracking();
    track("ViewContent", { content_name: "Itch Gut Letter", content_ids: ["5-strain-probiotic"], content_type: "product" });
    return () => { document.head.removeChild(link); };
  }, []);

  const sec = (bg = "#fff", pad = "48px"): React.CSSProperties => ({ background: bg, padding: `${pad} ${GUT}px` });

  return (
    <div className="mx-auto min-h-screen max-w-[480px] overflow-x-hidden bg-white" style={{ fontFamily: B, color: INK, paddingBottom: 90 }}>
      <style>{`
        .gl-marq{animation:gl-marq 28s linear infinite}
        .gl-marq-slow{animation:gl-marq 60s linear infinite}
        .gl-marq-rev{animation:gl-marq 60s linear infinite reverse}
        @keyframes gl-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @media (prefers-reduced-motion: reduce){.gl-marq,.gl-marq-slow,.gl-marq-rev{animation:none}}
      `}</style>

      {/* S01 ticker */}
      <Marquee bg={NAVY} color="#fff" items={["Made with our vet", "Made in the UK", "51% of profits to dog rescue", "4.7 stars · 20,000+ UK customers"]} />

      {/* S02 hero + buy box */}
      <section style={{ padding: `18px ${GUT}px 40px` }}>
        <p className="flex items-center justify-center" style={{ gap: 8, fontFamily: H, fontWeight: 500, fontSize: 14, color: NAVY }}>
          <Stars size={16} /> <span><b style={{ fontWeight: 700 }}>4.7 stars</b> · 20,000+ UK customers</span>
        </p>
        <h1 className="text-center" style={{ marginTop: 12, fontFamily: H, fontWeight: 700, fontSize: 38, lineHeight: "44px", color: NAVY }}>
          Still Scratching After Everything You've Tried?
        </h1>
        <p className="text-center" style={{ marginTop: 12, fontFamily: B, fontSize: 17, lineHeight: "25px", color: INK }}>
          The licking, the red belly and the gunky ears usually start in one place: your dog's gut, where most of the immune system lives. Creams and chews only calm the surface. 5 Strain Probiotic+ works underneath, on <Bd>the gut, the immune system and the skin</Bd>, so the itch settles where it starts.
        </p>
        <ul style={{ marginTop: 16, paddingLeft: 6 }}>
          {["Less scratching, and better sleep for you both", "Calms red, sore skin and itchy paws", "Fine alongside your vet's treatment", "90 days to see a difference, or your money back"].map((t) => (
            <li key={t} className="flex items-start" style={{ gap: 10, marginTop: 8, fontFamily: H, fontWeight: 600, fontSize: 15, lineHeight: "22px", color: NAVY }}><Tick size={20} />{t}</li>
          ))}
        </ul>

        <div style={{ marginTop: 22 }}><Gallery /></div>

        <figure className="text-center" style={{ marginTop: 18, border: `2px dashed ${NAVY}`, borderRadius: 12, padding: "12px 14px" }}>
          <blockquote style={{ fontFamily: B, fontStyle: "italic", fontSize: 14, lineHeight: "21px", color: NAVY }}>
            “Our Basset Hound suffered awful allergies &amp; had been put on apoquel by the vets which didn't suit him (we also didn't want him to be on long term tablets), so we swapped to these, admittedly with some trepidation, but now after a few months <b>he is a different dog. No itching, red patches</b> or behavioural reactions. Would recommend to anyone!”
          </blockquote>
          <figcaption style={{ marginTop: 8, fontFamily: H, fontWeight: 700, fontSize: 13, color: NAVY }}>Lisa F. · <span style={{ color: RED }}>✓ Trustpilot review</span></figcaption>
        </figure>

        <BuyBox />
      </section>
      <Marquee bg="#fff" color={NAVY} h={46} size={15} sep="✓" items={["Calms itchy skin", "Helps clear gunky ears", "Settles the tummy", "5 strains, 5bn CFU", "90-day guarantee"]} />

      {/* S03 problem */}
      <section style={sec()}>
        <H2>Why Your Dog <Ac>Is Still Scratching,</Ac> After Everything You've Tried</H2>
        <P mt={22}>Owners all over the UK tell us <Bd>the same story.</Bd> Apoquel, steroids, special food, medicated shampoo, fish oil. And the dog is still scratching, with <Bd>the same signs:</Bd></P>
        <ul style={{ marginTop: 18 }}>
          {[
            ["Licking and chewing their paws,", "worst at night"],
            ["A red, sore belly and bald patches", "that won't heal, whatever cream you try"],
            ["Gunky, smelly ears again,", "a day after the drops"],
            ["Up to £100 a month on Apoquel,", "and the itch is back when you stop"],
          ].map(([b, r]) => (
            <li key={b} className="flex items-start" style={{ gap: 10, marginTop: 14 }}>
              <span style={{ marginTop: 2 }}><Tick size={22} /></span>
              <span style={{ fontFamily: B, fontSize: 16, lineHeight: "22px", color: INK }}><Bd>{b}</Bd> {r}</span>
            </li>
          ))}
        </ul>
        <P mt={26}>If you've done all of it, the vet visits, the food swaps, the creams, and you're still awake at 2am listening to them scratch, it was never really a skin problem. <Bd>The trouble sits underneath.</Bd> Nothing you put on the skin can reach it.</P>
        <Framed src="/lp/pablo-paw.jpg" alt="Holding up a dog's sore, pink paw" aspect={0.83} />
      </section>

      {/* S04 to S06 the itch loop */}
      <section style={sec(TINT, "56px")}>
        <H2>The Itch Loop: Why It <Ac>Always Returns</Ac></H2>
        <P mt={20}>If your dog still scratches after everything, you haven't let them down. Everything you've been given works on the skin, and the skin is where the itch shows, not where it starts. Here's what's really going on.</P>
        <P mt={18}><Bd>Almost every itch treatment works on the skin. The itch begins in the gut.</Bd></P>
        <P>About 80% of your dog's immune system lives in their gut. When the gut falls out of balance, the immune system overreacts, and it shows in the skin, the paws and the ears.</P>
        <Step head="1) The gut falls out of balance">The good bacteria thin out and the wrong ones take over. That's the quiet problem sitting under the itch.</Step>
        <Step head="2) The immune system goes on high alert">With the gut out of balance, the immune system overreacts to everyday things like grass, pollen, dust and food. That's the licking, the red skin and the ears.</Step>
        <Step head="3) Meds turn the itch down. The cause carries on.">Apoquel and steroids quieten the itch, and they can bring real relief. But the gut underneath hasn't changed, so when the dose comes down, the scratching comes back.</Step>
        <div className="overflow-hidden" style={{ marginTop: 28, borderRadius: 12, border: `3px solid ${NAVY}` }}>
          <img src={shot(GALLERY[3][0], 1050)} alt="The itch starts inside: how the gut drives itchy skin" loading="lazy" className="block w-full" />
        </div>
      </section>

      {/* S07 the fix */}
      <section style={sec()}>
        <H2 size={26} line={34}>The Fix: How One Capsule a Day Calms the Itch <Ac>From the Inside</Ac></H2>
        <P mt={20}><Bd>5 Strain Probiotic+ doesn't hide the itch. It goes after the cause.</Bd></P>
        <Step head="1) 5 strains rebalance the gut">5 billion good bacteria a day, 1 billion each of 5 named strains, with inulin to feed them. The gut swings back towards the good.</Step>
        <Step head="2) The immune system calms down">With the gut back in balance, the immune system stops overreacting to everyday things, so grass and pollen stop setting off a flare.</Step>
        <Step head="3) Scratching eases. Skin and ears settle.">Most owners see the tummy settle first, then skin, paws and ears over 4 to 8 weeks. Because you're working on the cause, the change lasts.</Step>
        <Framed src="/lp/ugc-2.jpg" alt="A customer's terrier sitting beside a tub of 5 Strain Probiotic+" aspect={1} pos="center 30%" />
      </section>

      {/* S08 ingredients + S09 free-from */}
      <section style={sec("#F2F4F8", "44px")}>
        <H2 center size={32} line={38}>7 Ingredients. <Ac>Each One Earns Its Place.</Ac></H2>
        <P center mt={16}>No fillers, no glycerine, no starch. Five named strains do the main work on the gut, inulin feeds them and the enzymes help digestion, <Bd>all in one capsule you sprinkle over dinner.</Bd></P>
        <Ingredients />
        <div className="mx-auto grid grid-cols-3" style={{ marginTop: 34, width: 260, rowGap: 18 }}>
          {[["No", "steroids"], ["No", "grains"], ["No", "starch"], ["No", "glycerine"], ["No", "chicken"], ["No", "fillers"]].map(([a, b]) => (
            <div key={b} className="flex flex-col items-center">
              <svg width="47" height="47" viewBox="0 0 48 48" aria-hidden>
                <circle cx="24" cy="24" r="21.5" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
                <path d="M10 38L38 10" stroke={RED} strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <span className="text-center" style={{ marginTop: 6, fontFamily: H, fontWeight: 500, fontSize: 15, lineHeight: "16px", color: NAVY }}>{a}<br />{b}</span>
            </div>
          ))}
        </div>
      </section>

      {/* S10 why nothing else */}
      <section style={sec()}>
        <H2 center size={31} line={36}>Why Nothing Else <Ac>Has Lasted.</Ac></H2>
        {WHY.map((w) => (
          <article key={w.title} className="overflow-hidden bg-white" style={{ marginTop: 34, border: `3px solid ${NAVY}`, borderRadius: 8, boxShadow: `6px 6px 0 ${NAVY}` }}>
            <div className="relative" style={{ aspectRatio: "2.1", background: TINT }}>
              <img src={w.img} alt={w.alt} loading="lazy" className="h-full w-full object-cover" />
              <span aria-hidden className="absolute flex items-center justify-center rounded-full bg-white" style={{ left: 12, top: 12, width: 34, height: 34 }}>
                <svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="14" fill={RED} /><path d="M10 10l10 10M20 10L10 20" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></svg>
              </span>
            </div>
            <div style={{ padding: "16px 14px 20px", borderTop: `3px solid ${NAVY}` }}>
              <h3 style={{ fontFamily: H, fontWeight: 700, fontSize: 21, lineHeight: "26px", color: NAVY }}>{w.title}</h3>
              <p style={{ marginTop: 10, fontFamily: B, fontWeight: 500, fontSize: 16, lineHeight: "23px", color: "#424242" }}>{w.body} <b style={{ fontWeight: 700, color: NAVY }}>{w.bold}</b></p>
            </div>
          </article>
        ))}
      </section>

      {/* S11 vet */}
      <section style={sec(TINT, "56px")}>
        <H2 center size={32} line={38}>A Word <Ac>From Our Vet</Ac></H2>
        <p className="text-center" aria-hidden style={{ marginTop: 14, fontFamily: "Georgia, serif", fontSize: 64, lineHeight: "40px", color: "rgba(40,44,95,.25)" }}>“</p>
        <blockquote className="text-center" style={{ marginTop: 8, fontFamily: B, fontStyle: "italic", fontWeight: 500, fontSize: 19, lineHeight: "27px", color: NAVY }}>
          Daily probiotics and enzymes make a meaningful difference to a dog's digestion… an excellent proactive choice for dogs with sensitive stomachs, gunky ears, or recurring digestive upset.
        </blockquote>
        <p className="text-center" style={{ marginTop: 16, fontFamily: H, fontWeight: 700, fontSize: 14, color: NAVY }}>Dr Kishan Vara MRCVS</p>
        <p className="text-center" style={{ fontFamily: H, fontWeight: 500, fontSize: 14, lineHeight: "20px", color: "rgba(40,44,95,.6)" }}>Our vet, who helped us make 5 Strain Probiotic+</p>
        <Framed src={`${IMG}/kishan-clinic.jpg`} alt="Dr Kishan Vara MRCVS, our vet, in his clinic with a tub of 5 Strain Probiotic+" aspect={0.9} pos="center 30%" mt={24} />
      </section>

      {/* S12 reviews carousel + full-bleed photo + trust strip */}
      <section style={{ paddingTop: 48 }}>
        <div style={{ padding: `0 ${GUT}px` }}><H2 center size={32} line={38}>What <Ac>UK Owners</Ac> Are Saying After the Switch</H2></div>
        <ReviewCarousel />
        <img src="/lp/ugc-4.jpg" alt="A customer's three dogs with their tubs of 5 Strain Probiotic+" loading="lazy" className="block w-full object-cover" style={{ marginTop: 36, aspectRatio: "0.81" }} />
        <div className="grid grid-cols-3" style={{ background: NAVY, padding: "22px 12px" }}>
          {[["🏭", "Made in the UK"], ["🩺", "Made with our vet"], ["❤️", "51% of profits to rescue"]].map(([i, t]) => (
            <div key={t} className="flex flex-col items-center text-center">
              <span aria-hidden style={{ fontSize: 30 }}>{i}</span>
              <span style={{ marginTop: 6, fontFamily: H, fontWeight: 600, fontSize: 12.5, lineHeight: "16px", color: "#fff" }}>{t}</span>
            </div>
          ))}
        </div>
      </section>

      {/* S13 comparison */}
      <section style={sec()}>
        <H2 center size={32} line={38}>Why Owners Choose <Ac>5 Strain Probiotic+</Ac></H2>
        <P center mt={14}>How we compare with the usual itch chews and creams.</P>
        <div style={{ marginTop: 26 }}>
          <div className="grid items-end" style={{ gridTemplateColumns: "1.5fr 1fr 1fr 1fr" }}>
            <span />
            <div className="flex flex-col items-center" style={{ background: NAVY, borderRadius: "16px 16px 0 0", padding: "12px 4px 8px" }}>
              <img src="/lp/tub-cutout.png" alt="5 Strain Probiotic+" className="object-contain" style={{ width: 56, height: 62 }} />
            </div>
            {["Itch chews", "Creams & shampoos"].map((t) => (
              <span key={t} className="text-center" style={{ padding: "0 4px 10px", fontFamily: H, fontWeight: 600, fontSize: 12, lineHeight: "15px", color: NAVY_SOFT }}>{t}</span>
            ))}
          </div>
          {([
            ["Works on the gut, where the itch starts", "warn", "no"],
            ["5 named strains, 5bn CFU a day", "warn", "no"],
            ["No steroids, glycerine or starch", "warn", "warn"],
            ["Made in a UK factory that makes supplements for people", "warn", "warn"],
            ["90-day money-back guarantee", "no", "no"],
            ["51% of profits to dog rescue", "no", "no"],
          ] as const).map(([row, a, b], k, arr) => (
            <div key={row} className="grid items-center" style={{ gridTemplateColumns: "1.5fr 1fr 1fr 1fr", borderTop: `1px solid ${HAIR}` }}>
              <span style={{ padding: "9px 4px 9px 0", fontFamily: H, fontWeight: 500, fontSize: 12, lineHeight: "16px", color: NAVY }}>{row}</span>
              <span className="flex h-full items-center justify-center" style={{ background: NAVY, borderRadius: k === arr.length - 1 ? "0 0 16px 16px" : 0, minHeight: 52 }}>
                <svg width="26" height="26" viewBox="0 0 26 26" aria-label="Yes"><circle cx="13" cy="13" r="12" fill="#fff" /><path d="M8 13.5l3.2 3.2L18 9.5" stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              {[a, b].map((v, n) => (
                <span key={n} className="flex items-center justify-center">
                  {v === "no"
                    ? <svg width="24" height="24" viewBox="0 0 24 24" aria-label="No"><circle cx="12" cy="12" r="10.5" fill="none" stroke={RED} strokeWidth="1.8" /><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke={RED} strokeWidth="1.8" strokeLinecap="round" /></svg>
                    : <svg width="24" height="24" viewBox="0 0 24 24" aria-label="Sometimes"><circle cx="12" cy="12" r="10.5" fill="none" stroke="#E8A33D" strokeWidth="1.8" /><path d="M12 7v6.5" stroke="#E8A33D" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="16.8" r="1.2" fill="#E8A33D" /></svg>}
                </span>
              ))}
            </div>
          ))}
        </div>
        <P center mt={30}>Your dog deserves more than “<Bd>one more thing to try</Bd>.” Pick the one that works on the cause, from a small UK team that gives 51% of its profits to rescue.</P>
      </section>

      {/* S14 UGC wall */}
      <section style={{ padding: "8px 0 48px" }}>
        <div style={{ padding: `0 ${GUT}px` }}><H2 center size={32} line={38}><Ac>Loved by 20,000+</Ac> UK Owners</H2></div>
        {[UGC.slice(0, 5), UGC.slice(4)].map((row, r) => (
          <div key={r} className="overflow-hidden" style={{ marginTop: r ? 6 : 24 }}>
            <div className={`${r ? "gl-marq-rev" : "gl-marq-slow"} flex w-max`} style={{ gap: 6 }}>
              {[...row, ...row].map((src, k) => (
                <img key={k} src={src} alt={k < row.length ? "A customer's dog with a tub of 5 Strain Probiotic+" : ""} aria-hidden={k >= row.length} loading="lazy" className="shrink-0 object-cover" style={{ width: 169, height: 169 }} />
              ))}
            </div>
          </div>
        ))}
        <p className="text-center" style={{ marginTop: 22, padding: `0 ${GUT + 14}px`, fontFamily: B, fontSize: 16, lineHeight: "22px", color: NAVY }}>
          Try it for <b style={{ color: RED }}>90 days.</b> If you don't see a difference, we'll refund your first order.
        </p>
      </section>

      {/* S15 real numbers */}
      <section style={sec("#fff", "8px")}>
        <H2 center size={32} line={38}>The Numbers <Ac>Behind Us</Ac></H2>
        <P center mt={14}>Straight from our own orders and reviews.</P>
        <div className="grid grid-cols-2" style={{ gap: 20, marginTop: 28 }}>
          {[["20,000+", "UK customers", "so far"], ["4.7★", "average", "from our customers' reviews"], ["51%", "of our profits", "go to dog rescue"], ["90", "days to try it,", "with your money back"]].map(([n, b, r]) => (
            <div key={n} className="mx-auto flex flex-col items-center justify-center rounded-full text-center" style={{ width: "100%", maxWidth: 160, aspectRatio: "1", border: `7px solid ${NAVY}`, padding: 12 }}>
              <span style={{ fontFamily: H, fontWeight: 700, fontSize: n.length > 4 ? 28 : 34, lineHeight: "38px", color: NAVY }}>{n}</span>
              <span style={{ fontFamily: B, fontSize: 13, lineHeight: "17px", color: INK }}><b>{b}</b> {r}</span>
            </div>
          ))}
        </div>
        <p className="text-center" style={{ marginTop: 22, paddingBottom: 48, fontFamily: B, fontStyle: "italic", fontSize: 12, lineHeight: "17px", color: "#6B7280" }}>Customer count and rating from our store and reviews, December 2026.</p>
      </section>

      {/* S16 timeline */}
      <section style={sec("#F2F4F8", "56px")}>
        <H2 center size={32} line={38}>What You'll Notice, <Ac>and When.</Ac></H2>
        <div style={{ marginTop: 30, borderLeft: `2px solid ${HAIR}`, marginLeft: 8 }}>
          {[
            ["WEEK 1", "The capsule goes in. The gut starts to shift.", "Twist it open over dinner; most dogs don't notice it's there. Start on half a dose for 5 to 7 days while the gut adjusts. Nothing to see on the skin yet: the work is happening in the gut."],
            ["WEEKS 2 TO 3", "The tummy settles first.", "Firmer poos, less scooting, less grass eating. Owners often notice this before anything else, and it's the first sign the gut is coming back into balance."],
            ["WEEKS 4 TO 8", "Skin, paws and ears calm.", "The scratching eases and the night-time licking slows. Red patches calm and ears stay cleaner for longer. This is when most owners tell us they've seen a real change."],
            ["WEEK 8+", "Keep going. Judge it over 90 days.", "Some dogs take a little longer, so give it the full 90 days. If you don't see a difference by then, we'll refund your first order."],
          ].map(([w, h, t], k) => (
            <div key={w} className="relative" style={{ padding: "0 0 26px 22px", marginTop: k ? 26 : 0, borderBottom: k < 3 ? `1px solid ${HAIR}` : undefined }}>
              <span aria-hidden className="absolute rounded-full" style={{ left: -8, top: 4, width: 14, height: 14, background: RED, border: "3px solid #F2F4F8" }} />
              <span className="inline-block" style={{ background: "#fff", borderRadius: 20, padding: "2px 10px", fontFamily: H, fontWeight: 700, fontSize: 13, lineHeight: "21px", color: RED }}>{w}</span>
              <p style={{ marginTop: 8, fontFamily: H, fontWeight: 700, fontSize: 19, lineHeight: "24px", color: NAVY, textTransform: "uppercase" }}>{h}</p>
              <p style={{ marginTop: 12, fontFamily: B, fontWeight: 500, fontSize: 16, lineHeight: "24px", color: NAVY }}>{t}</p>
            </div>
          ))}
        </div>
      </section>

      {/* S17 FAQ + rating line */}
      <section style={sec()}>
        <H2 center size={32} line={38}>Questions? <Ac>Here Are the Answers.</Ac></H2>
        <Faq />
        <div className="flex items-center justify-center" style={{ marginTop: 40, gap: 10 }}>
          <span style={{ fontFamily: H, fontWeight: 700, fontSize: 24, color: NAVY }}>4.7</span>
          <Stars size={20} />
          <span style={{ fontFamily: B, fontSize: 14, color: NAVY_SOFT }}>20,000+ UK customers</span>
        </div>
      </section>

      {/* S18 to S22 review list */}
      <section style={{ padding: `0 ${GUT}px 30px` }}>
        {LIST.map((r) => (
          <article key={r.who} style={{ borderTop: `1px solid ${HAIR}`, padding: "24px 0" }}>
            <div className="flex items-center" style={{ gap: 12 }}>
              <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: 44, height: 44, background: NAVY, color: "#fff", fontFamily: H, fontWeight: 600, fontSize: 15 }}>
                {r.who.split(" ").map((s) => s[0]).join("")}
              </span>
              <span>
                <span className="block" style={{ fontFamily: H, fontWeight: 600, fontSize: 15, lineHeight: "20px", color: NAVY }}>{r.who}</span>
                <span className="block" style={{ fontFamily: H, fontWeight: 600, fontSize: 13, lineHeight: "18px", color: RED }}>✓ UK customer · {r.dog}</span>
              </span>
            </div>
            <div style={{ marginTop: 14 }}><Stars size={18} /></div>
            <h3 style={{ marginTop: 8, fontFamily: H, fontWeight: 700, fontSize: 20, lineHeight: "26px", color: "#000" }}>{r.title}</h3>
            <p style={{ marginTop: 8, fontFamily: B, fontSize: 15, lineHeight: "23px", color: INK }}>“{r.text}”</p>
            <img src={r.img} alt={`${r.who}'s ${r.dog}`} loading="lazy" className="object-cover" style={{ marginTop: 14, width: 150, height: 200, borderRadius: 4 }} />
          </article>
        ))}
      </section>
      <Marquee bg="#fff" color={NAVY} h={46} size={15} sep="✓" items={["Calms itchy skin", "Helps clear gunky ears", "Settles the tummy", "90-day guarantee"]} />

      {/* S23 close */}
      <section className="text-center" style={{ background: NAVY, padding: `30px ${GUT}px 0` }}>
        <p style={{ fontFamily: H, fontWeight: 600, fontSize: 17, color: SKY }}>Your dog deserves to feel good</p>
        <h2 style={{ marginTop: 8, fontFamily: H, fontWeight: 700, fontSize: 34, lineHeight: "40px", color: "#fff" }}>
          Stop Hiding the Itch. <Ac color={SKY}>Settle the Gut. Get Your Dog Back.</Ac>
        </h2>
        <a href="#offer" onClick={(e) => { e.preventDefault(); jumpToOffer("closing-cta"); }} className="mt-6 flex w-full items-center justify-center text-white"
          style={{ height: 52, background: RED, borderRadius: 12, fontFamily: H, fontWeight: 700, fontSize: 17, boxShadow: "0 4px 0 rgba(0,0,0,.25)" }}>
          Calm the itch today <span aria-hidden className="ml-2">→</span>
        </a>
        <p className="flex items-center justify-center" style={{ marginTop: 12, gap: 7, fontFamily: H, fontWeight: 500, fontSize: 15, color: "#fff" }}><Tick size={18} color="#fff" /> 90-day money-back guarantee</p>
        <img src={`${IMG}/close-pablo.jpg`} alt="Pablo, a customer's springer spaniel, with a tub of 5 Strain Probiotic+" loading="lazy" className="block object-cover" style={{ marginTop: 22, marginLeft: -GUT, width: `calc(100% + ${GUT * 2}px)`, aspectRatio: "0.76" }} />
      </section>
      <footer className="text-center" style={{ background: NAVY, borderTop: "1px solid rgba(255,255,255,.12)", padding: `26px ${GUT}px 30px` }}>
        <img src="/lp/logo-brand-white.png" alt="Good For Pets" className="mx-auto" style={{ height: 30, width: "auto" }} />
        <p style={{ marginTop: 16, fontFamily: B, fontSize: 11, lineHeight: "17px", color: "rgba(255,255,255,.6)" }}>
          Good For Pets supplements support your dog's wellbeing; they are not intended to diagnose, treat, cure or prevent any disease. Individual results vary. Testimonials are individual customers' experiences. If your dog has a medical problem, speak to your vet.
        </p>
        <p style={{ marginTop: 12, fontFamily: B, fontSize: 12, color: "rgba(255,255,255,.75)" }}>© 2026 Good Collective Ltd, Lincoln</p>
      </footer>

      {/* sticky bar, as theirs near the end of the page */}
      <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] bg-white transition-transform duration-300"
        style={{ transform: showSticky ? "translateY(0)" : "translateY(110%)", boxShadow: "0 -6px 18px rgba(40,44,95,.12)", padding: `10px ${GUT}px 12px` }}>
        <a href="#offer" onClick={(e) => { e.preventDefault(); jumpToOffer("sticky"); }} className="flex w-full flex-col items-center justify-center text-white"
          style={{ minHeight: 56, background: RED, borderRadius: 30, fontFamily: H, fontWeight: 700, fontSize: 15, lineHeight: "19px", padding: "6px 12px" }}>
          <span>90-day money-back guarantee →</span>
          <span style={{ fontWeight: 500, fontSize: 12 }}>Settle the gut, calm the itch</span>
        </a>
      </div>
    </div>
  );
}
