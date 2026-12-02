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

const LOYALTY_TIERS: LoyaltyPackageTier[] = [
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
    <div className="lp-page min-h-screen bg-white text-black font-sans pb-24">

      {/* Top Breadcrumb Bar */}
      <div className="border-b border-neutral-200 bg-neutral-50 py-3">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-neutral-500">
            <button onClick={onNavigateBack} className="hover:text-black cursor-pointer">Home</button>
            <span>/</span>
            <span className="text-black font-medium">Wedding Packages</span>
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

      {/* Main Content — Option 05 image-free stacked editorial tier cards (A3 + B1). Go back = tag checkpoint-before-loyalty-v7-layout */}
      <div className="lp-wrap max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <header className="lp-hero mb-10 lg:mb-12">
          <span className="lp-eyebrow text-[10px] uppercase tracking-[0.25em] font-semibold block mb-3">
            Wedding packages &amp; inclusions
          </span>
          <h1 className="lp-title font-serif font-normal mb-4 max-w-3xl">
            A four-tier package designed to grow value across occasions
          </h1>
          <p className="lp-lede font-light leading-relaxed max-w-2xl">
            Each tier plays a distinct role, with proposition benefits, hotel inclusions and One Rewards value increasing with wedding complexity and spend
          </p>
        </header>

        <div className="lp-cards space-y-8">
          {LOYALTY_TIERS.map((tier) => (
            <article key={tier.num} className="lp-card">
              {/* Header band: Tier kicker + title + tagline on left; angular Hotels count box on right */}
              <div className="lp-card-head">
                <div className="lp-card-head-copy">
                  <div className="lp-card-kicker">
                    <span className="lp-card-num">{tier.num}</span>
                    <span className="lp-card-kicker-rule" aria-hidden="true" />
                    <span className="lp-card-kicker-lbl">Loyalty Package</span>
                  </div>
                  <h2 className="lp-card-name font-serif font-normal">{tier.name}</h2>
                  <p className="lp-card-tagline">{tier.tagline}</p>
                </div>

                <div className="lp-card-hotels-box" aria-label={`${tier.hotelsCount} Hotels`}>
                  <span className="lp-card-hotels-num font-serif">{tier.hotelsCount}</span>
                  <span className="lp-card-hotels-lbl">Hotels</span>
                </div>
              </div>

              {/* Market strip */}
              <div className="lp-card-market">
                <span className="lp-card-sec-lbl">Market</span>
                <span className="lp-card-market-sep" aria-hidden="true" />
                <span className="lp-card-market-val">{tier.market}</span>
              </div>

              {/* Two-column inclusions split: Proposition Level | Hotel Level */}
              <div className="lp-card-inclusions">
                <div className="lp-card-group">
                  <span className="lp-card-group-lbl">Proposition Level</span>
                  <ul className="lp-card-list">
                    {tier.propositionLevel.map((item) => (
                      <li key={item}>
                        <Check strokeWidth={2.2} aria-hidden="true" className="lp-card-check" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lp-card-group lp-card-group-right">
                  <span className="lp-card-group-lbl">Hotel Level</span>
                  <ul className="lp-card-list">
                    {tier.hotelLevel.map((item) => (
                      <li key={item}>
                        <Check strokeWidth={2.2} aria-hidden="true" className="lp-card-check" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Bridal Maroon IHG One Rewards band */}
              <div className="lp-card-rewards">
                <div className="lp-card-rewards-head">
                  <span className="lp-card-rewards-badge">IHG One Rewards</span>
                </div>
                <ul className="lp-card-rewards-list">
                  {tier.oneRewards.map((row) => (
                    <li key={row.spend}>
                      <span className="lp-card-rw-spend">{row.spend}</span>
                      <span className="lp-card-rw-arrow" aria-hidden="true">→</span>
                      <span className="lp-card-rw-val">{row.reward}</span>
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
