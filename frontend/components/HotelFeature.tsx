import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Phone, Mail, Clock, MapPin, Maximize2, Armchair, Layers, Plus, Minus, Building2, X, Users } from 'lucide-react';
/* Icon style for the Hotel 1 page: thin outline (Lucide), 1.25 stroke, inherits the surrounding text colour. */
const IC = { strokeWidth: 1.25, 'aria-hidden': true } as const;
import { HotelProperty, HotelVenueSpace } from '../types';
import { SplitText, PALETTE, CountUp } from './webMotion';
import { useMobileLayout } from './useMobileLayout';

/* ════════════════════════════════════════════════════════════════════════════════════════
   HOTEL 1 FEATURE PAGE — WEB VERSION ONLY.
   Same design language as the landing page: no containers, full-bleed colour bands,
   1px hairlines for structure, hairline-led eyebrows, Arpona titles, thin progress lines
   and round outline arrows. Copy is identical to the standard page; data is untouched.
   ════════════════════════════════════════════════════════════════════════════════════════ */

export const FEATURE_HOTEL_ID = 'six-senses-fort-barwara';

export const FEATURE_HERO = '/hero/hotel1-hero.jpg'; // client photo: lawn set for dinner at dusk
const FEATURE_ABOUT = '/hero/hotel1-about.jpg'; // client photo: hotel facade + lawn setup
// Fallback pool (only used for venues without their own photos) — self-hosted, no external downloads
const POOL = [
  '/venues/hotel1-petal-1.jpg', '/venues/hotel1-tulip-1.jpg', '/venues/hotel1-orchid-1.jpg', '/venues/hotel1-lotus-1.jpg',
  '/venues/hotel1-petal-3.jpg', '/venues/hotel1-tulip-3.jpg', '/venues/hotel1-orchid-3.jpg', '/venues/hotel1-lotus-3.jpg'
];
// Client venue photos (folder order; pre-cropped to true 16:9, 1920×1080 max). Dummy pool only as a fallback.
const set = (slug: string, n: number) => Array.from({ length: n }, (_, k) => ({ url: `/venues/hotel1-${slug}-${k + 1}.jpg`, pos: '50% 50%' }));
const VENUE_PHOTOS: Record<number, { url: string; pos: string }[]> = {
  0: set('lotus', 4),
  1: set('orchid', 4),
  2: set('tulip', 8),
  3: set('petal', 8)
};
const venuePhotos = (vIndex: number): { url: string; pos: string }[] =>
  VENUE_PHOTOS[vIndex] || [0, 1, 2].map((k) => ({ url: POOL[(vIndex * 3 + k) % POOL.length], pos: '50% 50%' }));
const venueGallery = (vIndex: number) => venuePhotos(vIndex).map((p) => p.url);

/* Client copy for Hotel 1's page (Web only). Text is verbatim as supplied; blank fields keep the current text.
   The site data (constants.ts) is untouched, so other pages and the Mobile view still show "Hotel 1". */
export const HOTEL_COPY = {
  name: 'Crowne Plaza Today',
  brand: 'Crowne Plaza',
  city: 'Gurugram',
  location: 'Crowne Plaza Today Gurgaon, Sector 29, National Highway-8, Gurgaon – 122001, New Delhi(NCR), India',
  capacity: 200,            // single figure (no range)
  roomsCount: 236,
  genre: 'City',
  airportDistance: 'Lorem ipsum from Lorem ipsum', // placeholder until the airport is confirmed
  aboutHeading: 'Weddings at Crowne Plaza Today Gurugram',
  aboutUs: [
    'Every wedding tells a unique story, and at Crowne Plaza Today Gurugram, we bring your vision to life with elegant venues, bespoke culinary experiences and thoughtful hospitality. Set in the heart of Gurugram, the hotel offers a sophisticated setting for celebrating love, family and the beginning of a beautiful new chapter.',
    'From vibrant haldi and mehendi ceremonies to glamorous sangeet evenings, engagement celebrations and grand wedding receptions, our versatile event spaces provide the perfect backdrop for every occasion. Whether you are planning an intimate gathering or a larger celebration, our venues can be tailored to reflect your style, traditions and personal preferences.',
    'Food is at the heart of every Indian wedding. Our culinary team curates bespoke menus featuring an extensive selection of Indian and international cuisines, thoughtfully crafted to complement each celebration and delight guests across generations.',
    'Our dedicated events team works closely with you to bring every detail together, from venue styling and seating arrangements to customised menus and seamless event coordination. With contemporary guest accommodation, attentive service and a focus on personalised experiences, we ensure that your family and guests feel equally well cared for throughout the festivities.',
    'At Crowne Plaza Today Gurugram, every celebration is an opportunity to create lasting memories. Let us set the stage for your special moments, bringing together cherished traditions, contemporary elegance and the people who matter most for a wedding that is truly yours.'
  ],
  mandapType: 'Banquet and Lawns',
  venuesHeading: 'Curated Venues & Banquet Spaces',
  venuesParagraph: '' // removed at client request
};
/** Hotel 1 with the client copy applied (display only). */
export const withHotelCopy = (h: HotelProperty): HotelProperty => ({
  ...h,
  name: HOTEL_COPY.name, brand: HOTEL_COPY.brand, city: HOTEL_COPY.city, location: HOTEL_COPY.location,
  capacityMin: HOTEL_COPY.capacity, capacityMax: HOTEL_COPY.capacity, roomsCount: HOTEL_COPY.roomsCount,
  priceBand: '', // not supplied — hidden from the hero label
  genre: HOTEL_COPY.genre, airportDistance: HOTEL_COPY.airportDistance, mandapType: HOTEL_COPY.mandapType,
  aboutUs: HOTEL_COPY.aboutUs.join('\n\n')
});

type Slide = { url: string; caption: string; isDraftDrawing: boolean; notes?: string; pos?: string };
type PreviewFn = (i: number, slides: Slide[]) => void;

const INK = '#3a0618'; // deep maroon type on the light bands
const CYCLE_MS = 5000;
const SAFFRON = PALETTE.saffron; // festive accent (garland-on-velvet)
const LINE = 'rgba(58,6,24,.35)'; // venue-row hairlines (slightly stronger)
const EASE = 'cubic-bezier(0.16,1,0.3,1)';
const VENUE_TINT = '#FDF4E7';
const BAND = '#F9E3C4'; // saffron ~25% — band shown around photos that are not 16:9
// photos fill the 16:9 frame's full height; any non-16:9 photo leaves BAND visible at the sides
// VENUE_TINT = saffron #ED8C0C at 10% on white — light band behind the venues section
const WIPE = 'cubic-bezier(0.77,0,0.18,1)';

const Eyebrow: React.FC<{ children: React.ReactNode; light?: boolean; d?: number; line?: string }> = ({ children, light, d = 0, line }) => (
  <div data-wm="" style={{ ['--d' as any]: `${d}ms`, color: light ? 'rgba(255,255,255,.72)' : INK }}
       className="flex items-center gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.32em]">
    <span className="block w-8 h-px" style={{ background: line || SAFFRON }} />
    <span>{children}</span>
  </div>
);

/* ── Hero ─────────────────────────────────────────────────────────────────────────────── */
export const FeatureHero: React.FC<{ hotel: HotelProperty; onExpand: () => void }> = ({ hotel, onExpand }) => {
  const secRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const mobile = useMobileLayout();
  useEffect(() => {
    if (mobile || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const tick = () => {
      const s = secRef.current;
      if (s) {
        const r = s.getBoundingClientRect();
        const y = Math.min(Math.max(-r.top, 0), r.height);
        if (imgRef.current) imgRef.current.style.transform = `translate3d(0, ${y * 0.32}px, 0) scale(1.06)`;
        if (copyRef.current) {
          copyRef.current.style.transform = `translate3d(0, ${y * -0.12}px, 0)`;
          copyRef.current.style.opacity = String(Math.max(1 - (y / r.height) * 1.6, 0));
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mobile]);

  /* MOBILE: 16:9 photo with the title on it; map-pin address on a slim maroon band below */
  if (mobile) return (
    <div className="hf-mhero">
      <div className="relative w-full overflow-hidden text-white" style={{ aspectRatio: '16 / 9', backgroundColor: '#000' }}>
        <img src={FEATURE_HERO} alt={hotel.name} className="absolute inset-0 w-full h-full object-cover hero-zoom" style={{ objectPosition: '50% 62%' }} />
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(0,0,0,0.38)' }} />
        <div className="absolute inset-x-0 bottom-0 h-[65%] pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75), transparent)' }} />
        <div className="absolute inset-x-0 top-0 h-16 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.45), transparent)' }} />
        <div className="on-photo absolute inset-x-0 bottom-0 px-[18px] pb-4">
          <h1 className="hf-mhero-title font-normal text-white"><span className="mask-line"><span>{hotel.name}</span></span></h1>
        </div>
      </div>
      <div className="hf-maddr soft-rise flex items-start gap-2.5 px-[18px] py-3 text-white/85" style={{ backgroundColor: '#3a0618', animationDelay: '500ms' }}>
        <MapPin {...IC} className="w-4 h-4 shrink-0 mt-[1px] text-white/80" /><span>{hotel.location}</span>
      </div>
    </div>
  );

  return (
    <div ref={secRef} className="grain relative w-full overflow-hidden text-white"
         style={{ height: 'max(480px, calc(100svh - 145px))', backgroundColor: '#000' }}>
      <div ref={imgRef} className="absolute inset-0 will-change-transform">
        <img src={FEATURE_HERO} alt={hotel.name} className="w-full h-full object-cover hero-zoom" style={{ objectPosition: '50% 62%' }} />
      </div>
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(0,0,0,0.42)' }} />
      <div className="absolute inset-x-0 bottom-0 h-[70%] pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.4) 50%, transparent)' }} />
      <div className="absolute inset-x-0 top-0 h-48 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)' }} />


      <div ref={copyRef} className="on-photo absolute inset-x-0 bottom-0 z-10 will-change-transform">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          {/* small brand · city label removed at client request */}
          <h1 className="font-normal leading-[0.95] tracking-[-0.02em] text-[clamp(2.5rem,5.6vw,5.6rem)]">
            <span className="mask-line"><span>{hotel.name}</span></span>
          </h1>
          <div className="soft-rise mt-6 pt-5 border-t border-white/20 flex items-center justify-between text-[11px] uppercase tracking-[0.28em] text-white/70" style={{ animationDelay: '700ms' }}>
            <span className="flex items-center gap-2.5"><MapPin {...IC} className="w-4 h-4 shrink-0 text-white/80" /><span>{hotel.location}</span></span>
            <span className="hidden sm:block w-px h-10 bg-white/20 overflow-hidden"><span className="scroll-cue block w-full h-full bg-white" /></span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Venue carousel: slow cross-fade, thin progress lines, round outline arrows ─────────── */
/* Venue photo popup: maroon backdrop, whole photo (uncropped), round outline ✕ and arrows. Closes on ✕, Esc or backdrop click. */
const Lightbox: React.FC<{ slides: Slide[]; start: number; alt: string; onClose: () => void }> = ({ slides, start, alt, onClose }) => {
  const [n, setN] = useState(start);
  const step = (d: number) => setN((x) => (x + d + slides.length) % slides.length);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, []);
  const btn = 'w-11 h-11 rounded-full border border-white/40 text-white flex items-center justify-center transition-all duration-500 hover:bg-white hover:text-[#3a0618] cursor-pointer';
  // Rendered straight into <body> so it always covers the screen (not the animated section it was opened from).
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${alt} photos`}
         className="hf-lightbox fixed inset-0 z-[200] flex flex-col items-center justify-center gap-5 p-6 animate-fade-in"
         style={{ backgroundColor: 'rgba(58,6,24,.94)' }} onClick={onClose}>
      {/* photo, centred on screen, with the close button on its top-right corner */}
      <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
        <img key={n} src={slides[n].url} alt={alt} className="block object-contain soft-rise"
             style={{ maxWidth: 'min(88vw, 1200px)', maxHeight: 'calc(100vh - 150px)' }} />
        <button type="button" aria-label="Close photo" onClick={onClose}
                className={`group/x absolute -top-5 -right-5 ${btn}`} style={{ backgroundColor: 'rgba(58,6,24,.9)' }}>
          <X {...IC} className="w-5 h-5 transition-transform duration-700 group-hover/x:rotate-90" />
        </button>
      </div>
      <div className="flex items-center justify-center gap-6 text-white" onClick={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={btn}><ChevronLeft {...IC} className="w-5 h-5" /></button>
        <span className="text-[11px] tracking-[0.3em] tabular-nums">{n + 1} / {slides.length}</span>
        <button type="button" aria-label="Next photo" onClick={() => step(1)} className={btn}><ChevronRight {...IC} className="w-5 h-5" /></button>
      </div>
    </div>,
    document.body
  );
};

const LineCarousel: React.FC<{ slides: Slide[]; alt: string; onPreview: PreviewFn; light?: boolean }> = ({ slides, alt, onPreview }) => {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);
  const go = (n: number) => { setI(((n % slides.length) + slides.length) % slides.length); setCycle((c) => c + 1); };
  const [box, setBox] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const swiped = useRef(false);
  return (<>
    {box !== null && <Lightbox slides={slides} start={box} alt={alt} onClose={() => setBox(null)} />}
    <div className="hf-carousel relative w-full h-full overflow-hidden group/lc cursor-pointer" style={{ backgroundColor: BAND }}
         onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
         onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true); }}
         onTouchEnd={(e) => {
           const dx = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
           touchX.current = null; setPaused(false);
           if (Math.abs(dx) > 36) { swiped.current = true; go(dx < 0 ? i + 1 : i - 1); setTimeout(() => { swiped.current = false; }, 300); }
         }}
         onClick={() => { if (!swiped.current) setBox(i); }} title="Click to enlarge">
      {slides.map((s, k) => (
        <img key={s.url + k} src={s.url} alt={`${alt} — ${s.caption}`}
             className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${k === i ? 'about-drift' : ''}`}
             style={{ opacity: k === i ? 1 : 0, objectFit: 'contain', objectPosition: '50% 50%', background: 'transparent' }} />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-1/3 pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(0,0,0,.5), transparent)' }} />
      <div className="absolute inset-x-0 bottom-0 p-5 flex items-end gap-5 text-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex-1 flex gap-3">
          {slides.map((_, k) => (
            <button key={k} type="button" onClick={() => go(k)} className="flex-1 py-3 cursor-pointer" aria-label={`Show picture ${k + 1}`}>
              <span className="block h-px bg-white/35 overflow-hidden">
                {k === i
                  ? <span key={`b-${cycle}`} className="hero-progress block h-full"
                          style={{ background: SAFFRON, animationDuration: `${CYCLE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                          onAnimationEnd={() => go(i + 1)} />
                  : <span className={`block h-full bg-white origin-left ${k < i ? 'opacity-40' : 'scale-x-0'}`} />}
              </span>
            </button>
          ))}
        </div>
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous venue picture"
                  className="w-10 h-10 rounded-full border border-white/50 flex items-center justify-center transition-all duration-500 cursor-pointer hover:bg-white hover:text-[#3a0618]">
            <ChevronLeft {...IC} className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next venue picture"
                  className="w-10 h-10 rounded-full border border-white/50 flex items-center justify-center transition-all duration-500 cursor-pointer hover:bg-white hover:text-[#3a0618]">
            <ChevronRight {...IC} className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </>);
};

const DETAIL_ICON: Record<string, React.FC<any>> = { 'Venue Size': Maximize2, 'Seating Capacity': Armchair, 'Floating Capacity': Users, 'Location': Building2 };
const BULLETED = ['Seating Capacity', 'Floating Capacity'];
const HIGHLIGHTS: [string, string][] = [
  ['Venue Size', 'Lorem ipsum sq.ft'],
  ['Seating Capacity', 'Cluster · Classroom · Theatre'],
  ['Floating Capacity', 'Lorem ipsum guests'],
  ['In-Built Stage', 'Lorem ipsum'],
  ['Location', 'Indoor / Outdoor / Poolside'],
  ['Vendor Policies', 'In-House / Outside'],
  ['Venue Timing Slots', 'Lorem ipsum']
];

/* Client copy per venue (Hotel 1, web). Blank/missing fields keep the current text. Text is verbatim as supplied. */
type VenueCopy = { name?: string; capacity?: string; description?: string; highlights?: Partial<Record<string, string>>;
  draftTitle?: string; draftNotes?: string;
  onlySupplied?: boolean }; // true = hide every field the client left blank
const VENUE_COPY: Record<number, VenueCopy> = {
  0: {
    onlySupplied: true,
    name: 'Lotus',
    description: 'Spanning 1,356 sq. ft., this versatile indoor venue offers a refined setting for intimate celebrations, social gatherings, corporate events and pre-wedding functions. Designed to accommodate a range of event formats, the space combines comfort and functionality, ensuring a seamless experience for hosts and guests. An additional breakout area provides flexibility for smaller gatherings, private discussions, pre-function arrangements or dedicated event activities. Whether hosting an engagement ceremony, an intimate family celebration or a professional gathering, the venue can be tailored to suit the occasion. With adaptable layouts and essential event facilities, it offers a practical yet elegant space for memorable experiences.',
    highlights: {
      'Venue Size': '1356 sq. ft.',
      'Seating Capacity': '70 pax in theatre style, 36 pax in cluster style, 30 pax in classroom style, 30 pax in u-shape',
      'Floating Capacity': 'Lorem ipsum, Lorem ipsum',
      'Location': 'First Floor'
    }
  },
  1: {
    onlySupplied: true,
    name: 'Orchid',
    description: 'An elegant banquet space designed for intimate pre-wedding celebrations and special gatherings, complemented by an attached pre-function area for a seamless guest experience. Ideal for hosting engagements, mehendi, haldi, cocktail evenings and close-knit family functions, the versatile venue offers the perfect setting for creating cherished memories. Equipped with modern technology and essential event facilities, it ensures a smooth and effortless celebration. With flexible arrangements to accommodate diverse themes and décor preferences, the space brings together comfort, functionality and sophistication, making it an ideal choice for couples and families seeking a stylish, intimate setting for their special occasions.',
    highlights: {
      'Venue Size': '1506 sq. ft.',
      'Seating Capacity': '120 pax in theatre style, 64 pax in cluster, 45 pax in U-Shape, 60 pax in classroom',
      'Floating Capacity': 'Lorem ipsum, Lorem ipsum',
      'Location': 'Ground Floor'
    }
  },
  2: {
    onlySupplied: true,
    name: 'Tulip Ballroom',
    description: 'The Tulip Ballroom offers a lavish and versatile setting for grand weddings, elegant receptions and distinguished social celebrations. Designed to create memorable experiences, the expansive venue combines sophisticated ambience with thoughtful functionality, making it ideal for hosting celebrations of varying scales. Complemented by three dedicated breakout spaces, the ballroom offers flexibility for multiple event formats, private gatherings and customised arrangements. A dedicated pre-function area provides an inviting space for guest welcomes, curated experiences and seamless event transitions. The impressive ceiling height enhances the sense of grandeur, offering ample scope for spectacular décor, statement installations and immersive event designs. Equipped with modern technology and essential audio-visual facilities, the venue ensures a seamless experience for hosts and guests alike. With a dedicated entry through De Peter, the Tulip Ballroom offers a distinctive arrival experience, bringing together elegance, convenience and versatility for weddings, receptions and special occasions that deserve an extraordinary setting.',
    highlights: {
      'Venue Size': '5100 sq. ft.',
      'Seating Capacity': '500 pax in theatre, 224 pax in cluster, 230 pax in classroom, 145 pax in u-shape',
      'Floating Capacity': 'Lorem ipsum, Lorem ipsum',
      'Location': 'Ground Floor'
    }
  },
  3: {
    onlySupplied: true,
    name: 'Petal Lawn',
    description: 'Set amidst lush green surroundings, our open-air lawn offers a picturesque setting for weddings, pre-wedding festivities and memorable social celebrations. Featuring a thoughtfully designed cabana and a separate entry for added exclusivity, the venue provides a beautiful canvas for hosting bespoke events under the open sky. From vibrant mehendi and haldi ceremonies to elegant sundowners, intimate wedding functions and grand outdoor celebrations, the versatile space can be transformed to complement every occasion and vision. The natural greenery, open-air ambience and thoughtfully planned layout create an inviting atmosphere for guests to celebrate and connect. Whether envisioned as a charming daytime celebration or an enchanting evening affair, the lawn lends itself to customised décor, curated dining experiences and personalised event setups.',
    highlights: {
      'Venue Size': '7440 sq. ft.',
      'Seating Capacity': '250 pax in round tables setup, 500 pax in theatre setup',
      'Floating Capacity': 'Lorem ipsum, Lorem ipsum',
      'Location': 'Ground Floor'
    }
  }
};
const copyFor = (v: number): VenueCopy => VENUE_COPY[v] || {};

/* Venue copy: first 4 lines shown with a soft fade; "Read more" opens the full paragraph (same text, nothing reworded). */
const ClampText: React.FC<{ text: string; className?: string; lines?: number }> = ({ text, className = '', lines = 4 }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [h, setH] = useState<{ closed: number; full: number }>({ closed: 0, full: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 20;
      setH({ closed: Math.round(lh * lines), full: el.scrollHeight });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [text, lines]);
  const needs = h.full > h.closed + 2;
  const fade = 'linear-gradient(to bottom, #000 55%, transparent)';
  return (
    <div data-wm="" style={{ ['--d' as any]: '240ms' }}>
      <p ref={ref} className={`${className} overflow-hidden`}
         style={{ opacity: 0.85, maxHeight: needs ? (open ? h.full : h.closed) : undefined, transition: `max-height 1200ms ${EASE}`,
                  WebkitMaskImage: needs && !open ? fade : undefined, maskImage: needs && !open ? fade : undefined }}>
        {text}
      </p>
      {needs && (
        <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }} aria-expanded={open}
                className="group/rm mt-3 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] cursor-pointer">
          <span>{open ? 'Read less' : 'Read more'}</span>
          <span className="w-5 h-5 rounded-full border flex items-center justify-center transition-transform duration-700 group-hover/rm:rotate-90" style={{ borderColor: 'rgba(58,6,24,.35)' }}>{open ? <Minus {...IC} className="w-3 h-3" /> : <Plus {...IC} className="w-3 h-3" />}</span>
        </button>
      )}
    </div>
  );
};

/* About copy: first paragraph shown; "Read more" opens the rest with a slow height reveal (reversible). */
const AboutText: React.FC<{ text: string }> = ({ text }) => {
  const paras = text.split(/\n\n+/).filter(Boolean);
  const [open, setOpen] = useState(false);
  const rest = paras.slice(1);
  return (
    <div data-wm="" style={{ ['--d' as any]: '300ms' }} className="max-w-xl">
      <div className="text-[13.5px] leading-[1.65] space-y-3" style={{ opacity: 0.92 }}>
        {paras[0] && <p>{paras[0]}</p>}
        {rest.length > 0 && (
          <div className="grid" style={{ gridTemplateRows: open ? '1fr' : '0fr', transition: `grid-template-rows 1200ms ${EASE}` }}>
            <div className="overflow-hidden space-y-3" style={{ opacity: open ? 1 : 0, transition: `opacity 1200ms ${EASE}` }} aria-hidden={!open}>
              {rest.map((para, k) => <p key={k}>{para}</p>)}
            </div>
          </div>
        )}
      </div>
      {rest.length > 0 && (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
                className="group/rm mt-4 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] cursor-pointer">
          <span>{open ? 'Read less' : 'Read more'}</span>
          <span className="w-5 h-5 rounded-full border flex items-center justify-center transition-transform duration-700 group-hover/rm:rotate-90" style={{ borderColor: 'rgba(58,6,24,.35)' }}>{open ? <Minus {...IC} className="w-3 h-3" /> : <Plus {...IC} className="w-3 h-3" />}</span>
        </button>
      )}
    </div>
  );
};

/* ── Body ─────────────────────────────────────────────────────────────────────────────── */
export const FeatureBody: React.FC<{
  hotel: HotelProperty;
  onPreview: PreviewFn;
  onNavigateToInquiry: (name: string) => void;
}> = ({ hotel, onPreview, onNavigateToInquiry }) => {
  const VENUE_LIMIT = 4; // Hotel 1 feature page shows the first 4 venues only (constants.ts untouched)
  const venues: HotelVenueSpace[] = (hotel.curatedSpaces || []).slice(0, VENUE_LIMIT);
  const [current, setCurrent] = useState(0);
  // Hover swap (venue label -> small photo). Pointer devices only; touch keeps the text labels.
  const [hovered, setHovered] = useState<number | null>(null);
  const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const jumpRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mobile = useMobileLayout();

  // Track the venue currently in view while scrolling (passive rAF-throttled scroll-spy)
  useEffect(() => {
    let raf = 0;
    const syncActiveVenue = () => {
      raf = 0;
      const barBottom = jumpRef.current?.getBoundingClientRect().bottom || 140;
      const focusY = barBottom + Math.min(180, window.innerHeight * 0.24);
      let activeIdx = 0;
      for (let idx = 0; idx < venues.length; idx++) {
        const el = document.getElementById(`venue-anchor-${idx}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= focusY) {
          activeIdx = idx;
        }
      }
      // Ensure last venue highlights cleanly when scrolled to bottom of page
      if (venues.length > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        activeIdx = venues.length - 1;
      }
      setCurrent((prev) => (prev === activeIdx ? prev : activeIdx));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncActiveVenue);
    };
    syncActiveVenue();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [venues.length]);

  // Smoothly glide the horizontal sticky venue carousel to keep the active venue in view
  useEffect(() => {
    const strip = stripRef.current;
    const btn = btnRefs.current[current];
    if (!strip || !btn) return;
    const maxScroll = strip.scrollWidth - strip.clientWidth;
    if (maxScroll <= 1) return;
    let targetLeft = 0;
    if (current > 0) {
      const stripRect = strip.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      targetLeft =
        strip.scrollLeft +
        (btnRect.left - stripRect.left) -
        (stripRect.width - btnRect.width) / 2;
      targetLeft = Math.max(0, Math.min(targetLeft, maxScroll));
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.scrollTo({ left: targetLeft, behavior: reduced ? 'auto' : 'smooth' });
  }, [current]);

  const jump = (v: number) => {
    setCurrent(v);
    const el = document.getElementById(`venue-anchor-${v}`);
    if (!el) return;
    const off = (jumpRef.current?.getBoundingClientRect().bottom || 64) + 12;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
  };

  const transitTime = hotel.airportDistance ? hotel.airportDistance.split('from')[0].trim() : 'International Hub';
  const transitFrom = hotel.airportDistance ? hotel.airportDistance.split('from')[1]?.trim() || 'Nearest Hub' : 'Arrival Gate';

  const facts: { label: string; value: React.ReactNode; sub: string; word?: boolean }[] = [
    { label: 'Setting', value: hotel.genre, sub: hotel.city, word: true },
    { label: 'Rooms', value: <CountUp to={hotel.roomsCount} duration={1800} delay={180} />, sub: 'Keys, Suites & Villas' },
    { label: 'Capacity', value: hotel.capacityMin === hotel.capacityMax ? <CountUp to={hotel.capacityMax} duration={1800} /> : <><CountUp to={hotel.capacityMin} duration={1400} />–<CountUp to={hotel.capacityMax} duration={2000} /></>, sub: 'Guests' },
    { label: 'No. of Venues', value: <CountUp to={venues.length} duration={1400} delay={360} />, sub: 'Curated Spaces' },
    { label: 'Transit', value: transitTime, sub: transitFrom, word: true }
  ];

  const W = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';

  return (
    <div className="hotel-feature-body">
      {/* B. Facts — full-bleed maroon band, figures between hairline dividers */}
      <section className="text-white" style={{ backgroundColor: PALETTE.maroon, borderTop: '1px solid #fff', borderBottom: '1px solid #fff' }}>
        <div className={`${W} py-14`}>
          {/* no top hairline; five equal columns, each centred, split by thin vertical lines */}
          <div className="hf-facts grid grid-cols-2 sm:grid-cols-5">
            {facts.map((f, k) => (
              <div key={f.label} data-wm="" style={{ ['--d' as any]: `${k * 140}ms` }}
                   className={`px-4 py-2 text-center flex flex-col items-center ${k < facts.length - 1 ? 'sm:border-r border-white/20' : ''}`}>
                <span className="block text-[10px] uppercase tracking-[0.28em] text-white/60 mb-4">{f.label}</span>
                <div className="h-[clamp(2.4rem,3.4vw,3.2rem)] flex items-center justify-center">
                  <div className={f.word
                    ? 'font-arpona text-[clamp(1.05rem,1.35vw,1.35rem)] leading-[1.15] line-clamp-2'
                    : 'font-arpona text-[clamp(2rem,3.2vw,3.2rem)] leading-none whitespace-nowrap'}
                       style={{ color: '#fff' }}>{f.value}</div>
                </div>
                <span className="block mt-3 text-[11px] text-white/65 truncate max-w-full">{f.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* C. About — marigold band split in half; photo fills the right half edge to edge */}
      <section className="hf-about relative grid grid-cols-1 lg:grid-cols-2" style={{ backgroundColor: SAFFRON, color: INK }}>
        <div className="px-4 sm:px-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-12 py-10 lg:py-12 space-y-4 self-center">
          <Eyebrow line={INK}>About Us — {hotel.name}</Eyebrow>
          <h2 className="text-[clamp(1.6rem,2.3vw,2.3rem)] leading-[1.05] tracking-[-0.015em]">
            <SplitText text={HOTEL_COPY.aboutHeading} />
          </h2>
          <AboutText text={hotel.aboutUs || hotel.overview || ''} />
          {/* Signature Mandap Spec line removed at client request */}
        </div>
        <div data-wm="curtain" className="hf-about-photo relative min-h-[260px] lg:min-h-[340px]">
          <div className="absolute inset-0 overflow-hidden">
            <img src={FEATURE_ABOUT} alt={`${hotel.name} lawn and hotel`} className="w-full h-full object-cover about-drift" style={{ objectPosition: '42% 50%' }} />
          </div>
        </div>
      </section>

      {/* D + E. Venues — saffron band, open alternating rows separated by hairlines */}
      <section className="hf-venues" style={{ backgroundColor: VENUE_TINT, color: INK, borderTop: '1px solid rgba(58,6,24,.12)' }}>
        <div className={`${W} pt-20 pb-10`}>
          <Eyebrow>Celebration Grounds</Eyebrow>
          <h3 className="mt-6 font-arpona text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[1.02] tracking-[-0.015em]">
            <SplitText text={HOTEL_COPY.venuesHeading} />
          </h3>
          {HOTEL_COPY.venuesParagraph && (
          <p data-wm="" style={{ ['--d' as any]: '300ms', opacity: 0.85 }} className="mt-5 text-[15px] leading-[1.7] max-w-2xl">
            {HOTEL_COPY.venuesParagraph}
          </p>
          )}
        </div>

        {/* jump bar — venue numbers on a hairline; current one underlined */}
        <div ref={jumpRef} className="hf-jumpbar sticky top-[146px] z-20" style={{ backgroundColor: 'rgba(253,244,231,.97)' }}>
          <div ref={stripRef} className={`${W} relative border-y flex items-start justify-center gap-7 overflow-x-auto overflow-y-hidden no-scrollbar`} style={{ borderColor: 'rgba(58,6,24,.2)' }}>
            {/* hotel name — pinned left inside the same band (context while scrolling); venue buttons unchanged.
                Web: phone + email under the name (go back = tag checkpoint-before-cta-footer-contrast) */}
            <div className="hf-bar-hotel absolute left-4 sm:left-6 lg:left-8 top-1/2 -translate-y-1/2 flex flex-col gap-[6px]">
              <span className="font-arpona text-[17px] leading-none whitespace-nowrap pointer-events-none" style={{ color: INK }}>
                {hotel.name}
              </span>
              {!mobile && (
                <span className="hf-bar-contact flex flex-col gap-[4px] text-[13px] font-semibold leading-[1.25] whitespace-nowrap">
                  <a href="tel:+919876543210" className="inline-flex items-center gap-1.5 font-semibold"><Phone strokeWidth={1.75} aria-hidden="true" className="w-3.5 h-3.5 shrink-0" /><span>+91 98765 43210</span></a>
                  <a href="mailto:weddings@ihg.com" className="inline-flex items-center gap-1.5 font-semibold"><Mail strokeWidth={1.75} aria-hidden="true" className="w-3.5 h-3.5 shrink-0" /><span>weddings@ihg.com</span></a>
                </span>
              )}
            </div>
            {venues.map((venue, v) => {
              const isCurrent = current === v;
              const isHover = hovered === v;
              const ph = venuePhotos(v)[0];
              const vName = copyFor(v).name || `Venue ${v + 1}`;
              return (
              <button key={v} ref={(el) => { btnRefs.current[v] = el; }} type="button" onClick={() => jump(v)} aria-label={`${vName} - ${venue.capacity}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      onMouseEnter={() => canHover && setHovered(v)} onMouseLeave={() => setHovered((h) => (h === v ? null : h))}
                      className={`hf-jb-btn relative shrink-0 h-[104px] text-left text-[11px] uppercase tracking-[0.22em] cursor-pointer ${isCurrent ? 'is-active' : ''}`}
                      style={{
                        width: 120,
                        opacity: isCurrent || isHover ? 1 : 0.84,
                        transition: `opacity 400ms ${EASE}`
                      }}>
                {/* All venue photos shown upfront with venue name cleanly below */}
                <span aria-hidden="true" className="hf-jb-photo absolute left-0 top-[8px] w-[120px] h-[68px] overflow-hidden pointer-events-none block">
                  <img src={ph.url} alt="" className="w-full h-full object-cover"
                       style={{ objectPosition: ph.pos, transform: isCurrent || isHover ? 'scale(1.04)' : 'scale(1)', transition: `transform 700ms ${EASE}` }} />
                  <span className="absolute inset-0 pointer-events-none"
                        style={{ boxShadow: isCurrent ? 'inset 0 0 0 2px #89384A' : 'inset 0 0 0 1px rgba(58,48,38,0.18)', transition: `box-shadow 400ms ${EASE}` }} />
                </span>
                <span className="hf-jb-sub absolute left-0 right-0 bottom-[6px] text-[9.5px] font-medium tracking-[0.2em] whitespace-nowrap truncate"
                      style={{ opacity: isCurrent ? 1 : 0.78, transition: `opacity 400ms ${EASE}, color 400ms ${EASE}` }}>
                  {vName}
                </span>
                <span className="hf-jb-line absolute left-0 right-0 bottom-[-1px] h-px origin-left transition-transform duration-700"
                      style={{ height: 2, transform: `scaleX(${isCurrent ? 1 : 0})` }} />
              </button>
              );
            })}
          </div>
        </div>

        <div className={`${W} pb-24`}>
          {venues.map((venue, v) => {
            const slides: Slide[] = [
              ...venuePhotos(v).map((ph, k) => ({ url: ph.url, pos: ph.pos, caption: `Ceremony Vista 0${k + 1}`, isDraftDrawing: false })),
              // draft layout slide only when a real drawing file exists (placeholder graphics are skipped)
              ...(venue.draftLayoutImage && !venue.draftLayoutImage.startsWith('data:') ? [{
                url: venue.draftLayoutImage,
                caption: copyFor(v).onlySupplied ? (copyFor(v).draftTitle || '') : (copyFor(v).draftTitle || venue.draftLayoutTitle || 'Draft Drawing Layout & Seating Architecture'),
                isDraftDrawing: true,
                notes: copyFor(v).onlySupplied ? (copyFor(v).draftNotes || '') : (copyFor(v).draftNotes || venue.layoutNotes || 'Technical draft drawing showing staging, mandap orientation, and guest flow.')
              }] : [])
            ];
            const flip = v % 2 === 1;
            return (
              <article key={v} id={`venue-anchor-${v}`} data-v={v}
                       className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 py-14 border-b items-center"
                       style={{ borderColor: LINE }}>
                <div data-wm="curtain" className={`lg:col-span-7 relative aspect-video self-center ${flip ? 'lg:order-2' : ''}`}>
                  <div className="absolute inset-0">
                    <LineCarousel slides={slides} alt={venue.name} onPreview={onPreview} />
                  </div>
                </div>
                <div className={`lg:col-span-5 flex flex-col justify-center ${flip ? 'lg:order-1' : ''}`}>
                  {!(copyFor(v).onlySupplied && !copyFor(v).capacity) && (
                  <div data-wm="" className="flex items-center gap-3 text-[11px] uppercase tracking-[0.32em]"
                       style={{ color: SAFFRON, fontWeight: 500 }}>
                    <span className="block w-8 h-px" style={{ background: SAFFRON }} />
                    <span>{copyFor(v).capacity || venue.capacity}</span>
                  </div>
                  )}
                  <h4 data-wm="" style={{ ['--d' as any]: '120ms' }} className={`${copyFor(v).onlySupplied && !copyFor(v).capacity ? '' : 'mt-5'} font-arpona text-[clamp(1.8rem,2.6vw,2.6rem)] leading-[1.04]`}>
                    {copyFor(v).name || venue.name || 'Placeholder Text'}
                  </h4>
                  <ClampText className={`mt-4 ${(copyFor(v).description || '').length > 300 ? 'text-[13px] leading-[1.6]' : 'text-[14px] leading-[1.7]'}`}
                             text={copyFor(v).description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.'} />
                  <dl data-wm="" style={{ ['--d' as any]: '360ms', borderColor: LINE }} className={`${copyFor(v).onlySupplied ? 'mt-6' : 'mt-8'} border-t grid grid-cols-2`}>
                    {(copyFor(v).onlySupplied ? HIGHLIGHTS.filter(([k]) => copyFor(v).highlights?.[k]) : HIGHLIGHTS).map(([k, fallback], h, list) => { const val = copyFor(v).highlights?.[k] || fallback; const single = copyFor(v).onlySupplied ? (list.length <= 3 || BULLETED.includes(k) || k === 'Venue Size' || k === 'Location') : false; return (
                      <div key={k} data-spec={k} className={`py-3.5 border-b ${single ? 'col-span-2' : h % 2 === 0 ? 'pr-5 border-r' : 'pl-5'}`} style={{ borderColor: LINE }}>
                        <dt className="hf-spec-dt text-[12px] uppercase tracking-[0.22em] font-semibold flex items-center gap-2">{(() => { const I = DETAIL_ICON[k]; return I ? <I {...IC} className="w-3.5 h-3.5 shrink-0" /> : null; })()}<span>{k}</span></dt>
                        <dd className="mt-1 text-[16px]">{BULLETED.includes(k)
                          ? <ul className="flex flex-wrap gap-x-4 gap-y-1">{val.split(/\s*,\s*/).filter(Boolean).map((it, b) => (
                              <li key={b} className="flex items-center gap-2"><span aria-hidden="true" className="w-1 h-1 rounded-full shrink-0" style={{ background: SAFFRON }} />{it}</li>))}</ul>
                          : val}</dd>
                      </div>
                    ); })}
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* F. Contact Us — full-bleed maroon closing band (replaces Wedding Director) */}
      <section className="text-white" style={{ backgroundColor: PALETTE.maroon, borderTop: '1px solid #fff', borderBottom: '1px solid #fff' }}>
        <div className={`${W} py-14`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <Eyebrow light>Get in Touch</Eyebrow>
              <h4 data-wm="" style={{ ['--d' as any]: '120ms' }} className="mt-3 font-arpona text-[clamp(1.5rem,2.1vw,2.1rem)] leading-[1.05]">
                Contact Us — {hotel.name}
              </h4>
            </div>
            <div data-wm="" style={{ ['--d' as any]: '360ms' }} className="lg:col-span-5 flex flex-col gap-4">
              <div className="hf-cta-contacts border-t border-white/20 text-[13px] grid grid-cols-1 sm:grid-cols-3">
                <a href="tel:+919876543210" className="hf-contact-link flex items-center gap-2 pt-3 sm:pr-3 text-[14.5px] font-semibold text-white hover:opacity-85 transition-opacity whitespace-nowrap">
                  <Phone {...IC} strokeWidth={1.75} className="w-4 h-4 shrink-0" /><span>+91 98765 43210</span>
                </a>
                <a href="mailto:weddings@ihg.com" className="hf-contact-link flex items-center gap-2 pt-3 sm:px-3 sm:border-l border-white/20 text-[14.5px] font-semibold text-white hover:opacity-85 transition-opacity whitespace-nowrap">
                  <Mail {...IC} strokeWidth={1.75} className="w-4 h-4 shrink-0" /><span>weddings@ihg.com</span>
                </a>
                <div className="flex items-center gap-2 pt-3 sm:pl-3 sm:border-l border-white/20 text-white/85 whitespace-nowrap text-[12.5px]">
                  <Clock {...IC} className="w-3.5 h-3.5 shrink-0 text-white/60" /><span>Mon–Sat · 09:00–19:00 IST</span>
                </div>
              </div>
              <button type="button" onClick={() => onNavigateToInquiry(hotel.name)}
                      className="group/cta self-start bg-white text-black pl-6 pr-1.5 py-1.5 rounded-full tracking-[0.18em] uppercase text-[10px] inline-flex items-center gap-3 transition-colors hover:bg-neutral-200 cursor-pointer">
                <span>Begin the Conversation</span>
                <span className="w-8 h-8 rounded-full text-white flex items-center justify-center transition-transform duration-500 group-hover/cta:translate-x-1" style={{ backgroundColor: SAFFRON }}>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
