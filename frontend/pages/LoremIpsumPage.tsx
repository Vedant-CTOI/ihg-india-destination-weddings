import React from 'react';
import { ArrowLeft, Check } from 'lucide-react';

interface LoremIpsumPageProps {
  onNavigateBack: () => void;
}

interface LoyaltyPackageTier {
  num: string;
  name: string;
  hotelsCount: string;
  tagline: string;
  market: string;
  propositionLevel: string[];
  hotelLevel: string[];
  oneRewards: { spend: string; reward: string }[];
}

const ONE_REWARDS_LADDER = [
  { spend: '$20K+', reward: '50,000 points' },
  { spend: '$40K+', reward: '100,000 points' },
  { spend: '$75K+', reward: '200,000 points + Platinum status' },
];

const MOBILE_LOYALTY_TIERS: LoyaltyPackageTier[] = [
  {
    num: '01',
    name: 'Essential',
    hotelsCount: '23',
    tagline: 'Smaller celebrations, made special',
    market: 'Primary, secondary & tertiary cities',
    propositionLevel: [
      'Welcome rituals',
      'Specialty lunch/dinner with family recipes',
      'Signature wedding moments – any one',
    ],
    hotelLevel: [
      'Venue and basic setup',
      'Shared coordinator',
      'F&B Tasting – 1 round',
      'Choice of curated menus – up to 5',
    ],
    oneRewards: ONE_REWARDS_LADDER,
  },
  {
    num: '02',
    name: 'Signature',
    hotelsCount: '33',
    tagline: 'The full ceremony and celebration, done at scale',
    market: 'Primary & secondary metros',
    propositionLevel: [
      'Welcome rituals',
      'Specialty lunch/dinner with family recipes',
      'Signature wedding moments – any two',
    ],
    hotelLevel: [
      'Enhanced ceremony layouts & venue set up',
      'Dedicated wedding specialist',
      'F&B Tasting – 2 rounds',
      'Choice of curated menus – up to 5',
    ],
    oneRewards: ONE_REWARDS_LADDER,
  },
  {
    num: '03',
    name: 'Grand Destination',
    hotelsCount: '9',
    tagline: 'Multi-day weddings in a destination',
    market: 'Destination-led demand',
    propositionLevel: [
      'Welcome rituals',
      'Specialty lunch/dinner with family recipes',
      'Signature wedding moments – any two',
    ],
    hotelLevel: [
      'Complimentary 2-tier wedding cake',
      'Room drops',
      'Bridal suites',
      'Dedicated hospitality area',
      'SPA Credit',
      'Early check-in & late check-out, up to 5 rooms',
      'Choice of curated menus – up to 5',
    ],
    oneRewards: ONE_REWARDS_LADDER,
  },
  {
    num: '04',
    name: 'Bespoke',
    hotelsCount: '2',
    tagline: 'Once-in-a-lifetime, crafted without limits',
    market: 'Exclusive, inspiration-led',
    propositionLevel: [
      'Welcome rituals',
      'Specialty lunch/dinner with family recipes',
      'Signature wedding moments – any two',
    ],
    hotelLevel: [
      'Dedicated hospitality suite',
      'Personalised amenities for bride/groom',
      'Choice of curated menus – up to 5',
    ],
    oneRewards: ONE_REWARDS_LADDER,
  },
];

export const LoremIpsumPage: React.FC<LoremIpsumPageProps> = ({ onNavigateBack }) => {
  return (
    <div className="lp-page min-h-screen bg-white text-black font-sans pb-24 animate-fade-in">

      {/* Top Breadcrumb Bar */}
      <div className="border-b border-neutral-200 bg-neutral-50 py-3">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-neutral-500">
            <button onClick={onNavigateBack} className="hover:text-black cursor-pointer">Home</button>
            <span>/</span>
            <span className="lp-crumb-desktop text-black font-medium">Lorem Ipsum</span>
            <span className="lp-crumb-mobile hidden text-black font-medium">Wedding Packages</span>
          </div>

          <button
            onClick={onNavigateBack}
            className="inline-flex items-center space-x-1.5 text-black hover:text-neutral-600 font-medium uppercase tracking-wider text-[11px] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Main Page</span>
          </button>
        </div>
      </div>

      {/* DESKTOP VIEW (>= 1024px) — 100% untouched from V6 */}
      <div className="lp-desktop-view max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <span data-wm="" className="lp-eyebrow text-[10px] uppercase tracking-[0.25em] text-neutral-400 font-semibold block mb-1.5">
          Lorem Ipsum
        </span>
        <h1 data-wm="" style={{ ['--d' as any]: '120ms' }} className="lp-title font-serif text-3xl sm:text-4xl font-normal text-black mb-3">
          Lorem ipsum dolor sit amet
        </h1>
        <p data-wm="" style={{ ['--d' as any]: '220ms' }} className="lp-lede text-xs sm:text-sm text-neutral-500 font-light leading-relaxed max-w-2xl mb-10">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
        </p>

        {/* Tier cards — large 16:9 visuals, stacked one below the other */}
        {/* Styled like Discover by Destination (photo + veil + number on photo, ivory/maroon/haldi). Layout unchanged. Go back = tag checkpoint-before-loyalty-page-style */}
        <div className="lp-tiers space-y-8">
          {[
            { n: '01', title: 'Tier One', img: '/hero/hero-2-photo.jpg' },
            { n: '02', title: 'Tier Two', img: '/hero/hero-3-photo.jpg' },
            { n: '03', title: 'Tier Three', img: '/hero/hero-4-photo.jpg' },
            { n: '04', title: 'Tier Four', img: '/hero/hero-5-photo.jpg' },
          ].map((tier) => (
            <div key={tier.n} data-wm="" className="lp-tier group bg-neutral-50 border border-neutral-200 rounded-2xl overflow-hidden flex flex-col sm:flex-row">
              <div data-wm="curtain" className="lp-tier-media relative overflow-hidden sm:w-3/5 aspect-[16/9] bg-[#E5E5E5] border-b sm:border-b-0 sm:border-r border-neutral-200 flex items-center justify-center">
                <div className="lp-tier-media-inner absolute inset-0">
                  <img src={tier.img} alt={tier.title} data-real-photo="" loading="lazy"
                       className="lp-tier-img absolute inset-0 w-full h-full object-cover" />
                  <div className="lp-tier-veil absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                </div>
                <span className="lp-tier-num on-photo font-serif text-5xl text-neutral-400">{tier.n}</span>
              </div>
              <div className="sm:w-2/5 p-6 flex flex-col justify-center gap-2">
                <span className="lp-tier-eyebrow text-[9px] uppercase tracking-[0.25em] text-neutral-400 font-semibold">
                  Loyalty Package
                </span>
                <h2 className="lp-tier-title font-serif text-2xl font-normal text-black leading-tight">
                  {tier.title}
                </h2>
                <p className="lp-tier-copy text-xs text-neutral-500 font-light leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MOBILE VIEW (<= 1023px) — Clean image-free editorial cards in Option 05 palette with complete PPTX package data */}
      <div className="lp-mobile-view hidden max-w-4xl mx-auto px-4 py-8">
        <div className="lp-mob-hero mb-7">
          <span className="lp-eyebrow text-[10px] uppercase tracking-[0.25em] font-semibold block mb-2">
            Wedding packages &amp; inclusions
          </span>
          <h1 className="lp-title font-serif font-normal mb-3">
            A four-tier package designed to grow value across occasions
          </h1>
          <p className="lp-lede font-light leading-relaxed">
            Each tier plays a distinct role, with proposition benefits, hotel inclusions and One Rewards value increasing with wedding complexity and spend
          </p>
        </div>

        <div className="lp-mob-cards space-y-6">
          {MOBILE_LOYALTY_TIERS.map((tier) => (
            <article key={tier.num} className="lp-mob-card">
              {/* Card Header: tier number + name + tagline + hotel count block */}
              <div className="lp-mob-head">
                <div className="lp-mob-head-copy">
                  <div className="lp-mob-tier-kicker">
                    <span className="lp-mob-num">{tier.num}</span>
                    <span className="lp-mob-kicker-rule" aria-hidden="true" />
                    <span className="lp-mob-kicker-lbl">Loyalty Package</span>
                  </div>
                  <h2 className="lp-mob-name font-serif font-normal">{tier.name}</h2>
                  <p className="lp-mob-tagline">{tier.tagline}</p>
                </div>
                <div className="lp-mob-hotels-box">
                  <span className="lp-mob-hotels-num font-serif">{tier.hotelsCount}</span>
                  <span className="lp-mob-hotels-lbl">Hotels</span>
                </div>
              </div>

              {/* Market strip */}
              <div className="lp-mob-market">
                <span className="lp-mob-sec-lbl">Market</span>
                <span className="lp-mob-market-val">{tier.market}</span>
              </div>

              {/* Proposition Level checklist */}
              <div className="lp-mob-group">
                <span className="lp-mob-group-lbl">Proposition Level</span>
                <ul className="lp-mob-list">
                  {tier.propositionLevel.map((item) => (
                    <li key={item}>
                      <Check strokeWidth={2.2} aria-hidden="true" className="lp-mob-check" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Hotel Level checklist */}
              <div className="lp-mob-group">
                <span className="lp-mob-group-lbl">Hotel Level</span>
                <ul className="lp-mob-list">
                  {tier.hotelLevel.map((item) => (
                    <li key={item}>
                      <Check strokeWidth={2.2} aria-hidden="true" className="lp-mob-check" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* IHG One Rewards band */}
              <div className="lp-mob-rewards">
                <div className="lp-mob-rewards-head">
                  <span className="lp-mob-rewards-badge">IHG One Rewards</span>
                </div>
                <ul className="lp-mob-rewards-list">
                  {tier.oneRewards.map((row) => (
                    <li key={row.spend}>
                      <span className="lp-mob-rw-spend">{row.spend}</span>
                      <span className="lp-mob-rw-arrow" aria-hidden="true">→</span>
                      <span className="lp-mob-rw-val">{row.reward}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>

    </div>
  );
};
