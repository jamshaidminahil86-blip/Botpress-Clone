import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HeroMobiusCanvas } from '../components/HeroMobiusCanvas';
import { HeroChatDemo } from '../components/HeroChatDemo';
import { HalftonePrismCanvas } from '../components/HalftonePrismCanvas';

const CDN = 'https://cdn.prod.website-files.com/635c4eeb78332f7971255095';

type ProofTile = {
  id: string;
  gridArea: string;
  name: string;
  logo: string;
  href?: string;
  stat?: string;
  label?: string;
  sublabel?: string;
  layout?: 'col' | 'row' | 'mark';
};

const PROOF_TILES: ProofTile[] = [
  {
    id: 'hd-tile-1',
    gridArea: '3 / 1 / 5 / 2',
    name: 'VR Bank Südpfalz',
    logo: `${CDN}/6ac561eaff4880dadc80ced2_3ebe845ae3804d9985121c920393752b_proof-logo_VRbank.png`,
    href: '/solutions',
    stat: '$613k',
    label: 'Saved through support automation',
    layout: 'col',
  },
  {
    id: 'hd-tile-2',
    gridArea: '1 / 1 / 2 / 2',
    name: 'American Express',
    logo: `${CDN}/6a1605e10598084063597e20_42a69d437312087b53eef51dd08edd08_proof-logo_amex.png`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-3',
    gridArea: '2 / 1 / 3 / 2',
    name: 'Kia',
    logo: `${CDN}/6a625c75355bffa86cf2bffd_e3cebe877c15714af27fc19fdaf3d366_proof-logo_kia.png`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-4',
    gridArea: '2 / 2 / 3 / 3',
    name: 'Polestar',
    logo: `${CDN}/6a1605e04332b05205b77bb0_proof-logo_polestar.svg`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-5',
    gridArea: '3 / 2 / 5 / 4',
    name: 'Super Dispatch',
    logo: `${CDN}/6ac66d250e8223f847aeaac8_proof-logo_superdispatch.png`,
    href: '/solutions',
    stat: '66%',
    label: 'AI resolution',
    sublabel: 'Up from 21% in 90 days · 89.5% CSAT',
    layout: 'col',
  },
  {
    id: 'hd-tile-6',
    gridArea: '2 / 5 / 3 / 7',
    name: 'ASISPO',
    logo: `${CDN}/6ac40ff39cafe78a8d4d2175_f1abe46081bfad5a6d3e584eec8018f9_proof-logo_asispo.png`,
    href: '/solutions',
    stat: '95%',
    label: 'Containment rate',
    layout: 'row',
  },
  {
    id: 'hd-tile-7',
    gridArea: '1 / 2 / 2 / 3',
    name: 'Converse',
    logo: `${CDN}/6a625c7519b68c977d1ae509_21b7455859f74374f54251234050bd35_proof-logo_converse.svg`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-8',
    gridArea: '3 / 5 / 4 / 7',
    name: 'Extendly',
    logo: `${CDN}/6ac4089ee4611b112b5dfb88_proof-logo_extendly.png`,
    href: '/solutions',
    stat: '500%',
    label: 'More AI-resolved tickets',
    layout: 'row',
  },
  {
    id: 'hd-tile-9',
    gridArea: '2 / 3 / 3 / 4',
    name: 'MTN',
    logo: `${CDN}/6a625c7572a67b55e3b3ed24_proof-logo_mtn.svg`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-10',
    gridArea: '2 / 4 / 3 / 5',
    name: 'Suzano',
    logo: `${CDN}/6a625c75d43e976365be8759_79f83d95f3a43225b5706b6de9a8f2a2_proof-logo_suzano.svg`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-11',
    gridArea: '1 / 5 / 2 / 6',
    name: 'Ingenico',
    logo: `${CDN}/6a625fe54b29ac24d71032dd_proof-logo_ingenico.svg`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-12',
    gridArea: '4 / 5 / 5 / 7',
    name: 'engineon',
    logo: `${CDN}/6ac40ff3dc1239b90923e486_ec16cd1fb0b5ab00efbf5dee263639e3_proof-logo_engineon.png`,
    href: '/solutions',
    stat: '$92k',
    label: 'Annual cost saving',
    layout: 'row',
  },
  {
    id: 'hd-tile-13',
    gridArea: '1 / 4 / 2 / 5',
    name: 'VML',
    logo: `${CDN}/6a1605e1ed85b2c17b06c4f9_proof-logo_vml.png`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-14',
    gridArea: '3 / 4 / 5 / 5',
    name: "Fromages d'ici",
    logo: `${CDN}/6ac561f1aaff98b13199ad3d_proof-logo_fromaged%27ici.png`,
    href: '/solutions',
    stat: '99.77%',
    label: 'Queries answered',
    layout: 'col',
  },
  {
    id: 'hd-tile-15',
    gridArea: '1 / 3 / 2 / 4',
    name: 'American Eagle',
    logo: `${CDN}/6ae3827d3741ff239e0c387c_proof-logo_american-eagle.svg`,
    layout: 'mark',
  },
  {
    id: 'hd-tile-16',
    gridArea: '1 / 6 / 2 / 7',
    name: 'Tekion',
    logo: `${CDN}/6ae3827da1484f2337048941_proof-logo_tekion.svg`,
    layout: 'mark',
  },
];

const LEARNING_STEPS = [
  {
    step: 0,
    num: '01',
    badgeBg: '#99cccd',
    key: 'Resolve',
    desc: 'A rep resolves a ticket the AI agent couldn’t answer.',
    image: `${CDN}/6b07705b5fc137988ebb820b_hd-story-1-v2.avif`,
    alt: 'A rep resolves a customer ticket in Botpress Desk',
  },
  {
    step: 1,
    num: '02',
    badgeBg: '#dcbdb5',
    key: 'Learn',
    desc: 'Botpress spots the knowledge gap behind it and drafts the fix for your team to apply.',
    image: `${CDN}/6b07705b575aab82517a190c_hd-story-2-v2.avif`,
    alt: 'Botpress identifies the missing answer and drafts a knowledge update',
  },
  {
    step: 2,
    num: '03',
    badgeBg: '#ed9229',
    key: 'Repeat',
    desc: 'The AI agent answers it next time, and auto-resolution keeps climbing.',
    image: `${CDN}/6b07705be19cb66094f1803c_hd-story-3-v2.avif`,
    alt: 'Auto-resolution rate climbs as the knowledge base grows',
  },
];

const CHANNEL_ROW_ONE = [
  { name: 'Webchat', icon: `${CDN}/6b07705a0fab3f403d00d421_hd-ch-webchat-v2.svg` },
  { name: 'WhatsApp', icon: `${CDN}/6aff470a443ab6c5b3be60cc_hd-ch-whatsapp.svg` },
  { name: 'Messenger', icon: `${CDN}/6aff4709c3b70b0204b04958_hd-ch-messenger.svg` },
  { name: 'Instagram', icon: `${CDN}/6aff4709443ab6c5b3be607d_hd-ch-instagram.svg` },
  { name: 'Slack', icon: `${CDN}/6aff4709c3b70b0204b04967_hd-ch-slack.svg` },
];

const CHANNEL_ROW_TWO = [
  { name: 'Voice', icon: `${CDN}/6b0628164183eb352bb83ca1_hd-ch-voice.svg` },
  { name: 'Teams', icon: `${CDN}/6b062816072e614fe2f7c7b0_hd-ch-teams.svg` },
  { name: 'SMS', icon: `${CDN}/6b0628164b91f0a99f32e2e3_hd-ch-sms.svg` },
  { name: 'Telegram', icon: `${CDN}/6aff470915fa16e62a76a153_hd-ch-telegram.svg` },
  { name: 'Email', icon: `${CDN}/6b07705a2c3b59bfc4b6b7cd_hd-ch-gmail.svg` },
];

function ProofTileGrid() {
  return (
    <ul aria-label="Customers" role="list" className="hd-track">
      {PROOF_TILES.map((tile) => (
        <li
          key={tile.id}
          style={{ gridArea: tile.gridArea }}
          className="relative min-w-0 rounded-[0.5rem] bg-[#f8f7f4] border border-[#dad6ce]/60 flex items-center justify-center overflow-hidden"
        >
          {tile.layout === 'col' && tile.href ? (
            <Link
              to={tile.href}
              className="absolute inset-0 p-4 flex flex-col justify-between items-start text-[#1c1a17] hover:bg-white transition-colors"
            >
              <img
                src={tile.logo}
                alt={tile.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-6 max-w-[75%] object-contain object-left grayscale opacity-90"
              />
              <div className="space-y-1">
                <div className="text-[1.45rem] font-medium tracking-[-0.045em] leading-none text-[#1c1a17]">
                  {tile.stat}
                </div>
                <div className="text-[12px] leading-snug text-[#625d54] max-w-[14rem]">
                  {tile.label}
                </div>
                {tile.sublabel && (
                  <div className="text-[11px] leading-tight text-[#8b857c] pt-0.5">
                    {tile.sublabel}
                  </div>
                )}
              </div>
              <span aria-hidden="true" className="text-xs text-[#625d54] self-end">
                ↗
              </span>
            </Link>
          ) : tile.layout === 'row' && tile.href ? (
            <Link
              to={tile.href}
              className="absolute inset-0 px-4 py-3 grid grid-cols-[1fr_1.4fr_auto] items-center gap-3 text-[#1c1a17] hover:bg-white transition-colors"
            >
              <img
                src={tile.logo}
                alt={tile.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-5 max-w-full object-contain object-left grayscale opacity-90"
              />
              <div>
                <div className="text-[1.35rem] font-medium tracking-[-0.045em] leading-none text-[#1c1a17]">
                  {tile.stat}
                </div>
                <div className="text-[11.5px] leading-tight text-[#625d54] mt-1">
                  {tile.label}
                </div>
              </div>
              <span aria-hidden="true" className="text-xs text-[#625d54]">
                ↗
              </span>
            </Link>
          ) : (
            <img
              src={tile.logo}
              alt={tile.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="max-w-[68%] max-h-[2rem] w-auto h-auto object-contain grayscale opacity-85"
            />
          )}
        </li>
      ))}
    </ul>
  );
}

export function HomePage() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Scroll-linked IntersectionObserver for Section #improve ("Resolve / Learn / Repeat")
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step'));
            if (!Number.isNaN(idx)) setActiveStep(idx);
          }
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-[#f8f7f4] text-[#1c1a17]">
      {/* 1. HD-HERO — Light Warm Beige (#f1f0ea) matching <body class="light beige"> + WebGL Mobius Prism Rings */}
      <section className="relative -mt-16 pt-36 sm:pt-44 pb-60 sm:pb-72 px-4 sm:px-8 lg:px-[8.33vw] bg-[#f1f0ea] text-[#050404] overflow-hidden isolate">
        {/* Authentic WebGL Halftone Mobius Prism Rings */}
        <HeroMobiusCanvas />
        <div className="bp-paper-dots absolute inset-0 -z-10" aria-hidden="true" />
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />

        <div className="relative z-10 max-w-[60rem] mx-auto text-center flex flex-col items-center gap-6">
          {/* G2 4.5 Rating Social Proof Link */}
          <a
            href="https://www.g2.com/products/botpress/reviews"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[#050404]/80 hover:text-[#050404] transition-colors text-sm whitespace-nowrap"
          >
            <svg className="w-[18px] h-[18px]" viewBox="-36.72 -19.24 748.01 780.17" aria-hidden="true">
              <g fill="#FF492C">
                <path d="m501.22 521c26.9 46.68 53.5 92.83 80.08 138.93-117.7 90.11-300.82 101-436.38-2.77-156-119.51-181.64-323.43-98.12-470.22 96.06-168.84 275.82-206.18 391.56-178.8-3.13 6.8-72.45 150.61-72.45 150.61s-5.48.36-8.58.42c-34.21 1.45-59.69 9.41-87 23.53a206.93 206.93 0 0 0-109.84 159.76 201.71 201.71 0 0 0 13.68 100.29c11 26.82 26.56 50.64 47.42 70.75 32 30.88 70.08 50 114.22 56.33 41.8 6 82 .06 119.67-18.87 14.13-7.09 26.15-14.92 40.2-25.66 1.79-1.16 3.38-2.63 5.54-4.3z" />
                <path d="m501.48 111.61c-6.83-6.72-13.16-12.92-19.46-19.16-3.76-3.72-7.38-7.59-11.23-11.22-1.38-1.31-3-3.1-3-3.1s1.31-2.78 1.87-3.92c7.37-14.79 18.92-25.6 32.62-34.2a90.65 90.65 0 0 1 50.72-14.01c22.93.45 44.25 6.16 62.24 21.54 13.28 11.35 20.09 25.75 21.29 42.94 2 29-10 51.21-33.83 66.71-14 9.12-29.1 16.17-44.24 24.52-8.35 4.61-15.49 8.66-23.65 17-7.18 8.37-7.53 16.26-7.53 16.26l108.47-.14v48.31h-167.43v-4.67c-.64-23.74 2.13-46.08 13-67.64 10-19.78 25.54-34.26 44.21-45.41 14.38-8.59 29.52-15.9 43.93-24.45 8.89-5.27 15.17-13 15.12-24.21 0-9.62-7-18.17-17-20.84-23.58-6.36-47.58 3.79-60.06 25.37-1.82 3.15-3.68 6.28-6.04 10.32zm209.81 358.04-91.41-157.86h-180.89l-92 159.49h182.22l89.92 157.11z" />
              </g>
            </svg>
            <span className="text-[14px]">4.5 rating</span>
            <span className="inline-flex items-center gap-0.5 text-[#050404]" aria-hidden="true">
              {'★★★★★'.split('').map((s, i) => (
                <span key={i} className="text-[13px] leading-none">
                  {s}
                </span>
              ))}
            </span>
          </a>

          <h1 className="text-[clamp(2.5rem,5.4vw,4.5rem)] font-normal tracking-[-0.045em] leading-[1.08] text-[#050404]">
            AI agents trained on your best support reps.
          </h1>

          <p className="text-[17px] sm:text-[18px] text-[#403d36] leading-relaxed max-w-[36rem]">
            Built on how your team actually works, Botpress resolves routine tickets end to end and brings in a rep when a customer needs a person.
          </p>

          <div>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 min-h-[3.2rem] px-6 rounded-[0.6rem] bg-[#050404] hover:bg-[#3c3e3c] border border-[#050404] text-[#f8f7f4] text-[15px] font-medium transition-colors whitespace-nowrap"
            >
              <span>Get a demo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. H-PROOF — Overlapping -18rem over Hero bottom into Earth-200 (#26241f) */}
      <section aria-label="Customer proof and live support agent" className="bg-[#26241f] pb-8">
        <div className="-mt-48 sm:-mt-56 px-4 sm:px-8 lg:px-[8.33vw] relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_minmax(21rem,1fr)] gap-4 items-stretch">
            {/* Left: Customer Proof Plate + 70s Infinite Mosaic Marquee */}
            <div className="bg-[#e7e3da] rounded-[1rem] p-3 sm:p-4 overflow-hidden min-w-0 flex items-center shadow-lg">
              <div className="hd-marquee w-full">
                <ProofTileGrid />
                <div aria-hidden="true" className="contents">
                  <ProofTileGrid />
                </div>
              </div>
            </div>

            {/* Right: Official Animated HeroChat Frosted Glass Support Agent */}
            <HeroChatDemo />
          </div>
        </div>
      </section>

      {/* 3. MANIFESTO — Deep Espresso (#26241f) with Off-White (#f1f0ea) + #99cccd highlight */}
      <section className="bg-[#26241f] text-[#f1f0ea] py-20 lg:py-28 px-4 sm:px-8 lg:px-[8.33vw]">
        <div className="max-w-[80rem] mx-auto space-y-16">
          <div className="flex flex-col items-center text-center gap-8">
            <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-normal tracking-[-0.035em] leading-[1.1] text-[#f1f0ea]">
              Your team is your advantage.
            </h2>

            <div className="relative h-[17rem] sm:h-[20rem] w-[17rem] sm:w-[20rem] mx-auto">
              <HalftonePrismCanvas
                preset="R19 · Long jack 2"
                fill="#EBE7E1"
                ink="#341106"
                dotSize={7.4}
                mobileDotSize={8}
                rate={6}
              />
            </div>

            <h3 className="text-[clamp(1.25rem,2.1vw,1.75rem)] font-normal tracking-[-0.02em] leading-[1.35] text-[#dad6ce] max-w-[50rem]">
              The market is selling cheaper AI answers as a substitute for your team. We think that’s backwards.{' '}
              <span className="text-[#99cccd]">
                The goal is getting what your best people know into every conversation
              </span>
              .
            </h3>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-3 items-start pt-8 sm:pt-10 border-t border-white/10 text-center">
            <li className="flex min-w-0 flex-col items-center px-2 pb-8 sm:px-4 sm:pb-0 border-b border-white/10 sm:border-b-0 sm:border-r">
              <div className="flex h-[4.25rem] items-end justify-center whitespace-nowrap text-[clamp(2.75rem,5.5vw,4rem)] font-light tracking-[-0.055em] leading-none text-[#f1f0ea] tabular-nums">
                76<span className="text-[0.3em] font-medium">%</span>
              </div>
              <p className="mt-3 min-h-[2.25rem] max-w-[15rem] text-[14px] sm:text-[15px] leading-[1.5] text-[#dad6ce]">
                average AI resolution rate
              </p>
            </li>
            <li className="flex min-w-0 flex-col items-center px-2 py-8 sm:px-4 sm:py-0 border-b border-white/10 sm:border-b-0 sm:border-r">
              <div className="flex h-[4.25rem] items-end justify-center whitespace-nowrap text-[clamp(2.75rem,5.5vw,4rem)] font-light tracking-[-0.055em] leading-none text-[#f1f0ea] tabular-nums">
                3–5<span className="ml-[0.12em] text-[0.42em] font-medium tracking-normal">days</span>
              </div>
              <p className="mt-3 min-h-[2.25rem] max-w-[15rem] text-[14px] sm:text-[15px] leading-[1.5] text-[#dad6ce]">
                to go live, no migration
              </p>
            </li>
            <li className="flex min-w-0 flex-col items-center px-2 pt-8 sm:px-4 sm:pt-0">
              <div className="flex h-[4.25rem] items-end justify-center whitespace-nowrap text-[clamp(2.75rem,5.5vw,4rem)] font-light tracking-[-0.055em] leading-none text-[#f1f0ea] tabular-nums">
                $0<span className="ml-[0.12em] text-[0.42em] font-medium tracking-normal">per seat</span>
              </div>
              <p className="mt-3 min-h-[2.25rem] max-w-[15rem] text-[14px] sm:text-[15px] leading-[1.5] text-[#dad6ce]">
                pay for conversations, not headcount
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* 4. #IMPROVE (bp-home-learn) — Light Warm Beige (#f1f0ea) Sticky 3-Step Learning Loop */}
      <section
        id="improve"
        className="bg-[#f1f0ea] text-[#050404] py-24 lg:py-32 px-4 sm:px-8 lg:px-[8.33vw]"
      >
        <div className="max-w-[80rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Sticky Header + Interactive Steps */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-10">
            <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-normal tracking-[-0.035em] leading-[1.1] text-[#050404]">
              The AI agent learns from every ticket your reps solve.
            </h2>

            <ol className="hidden lg:grid gap-8">
              {LEARNING_STEPS.map((item) => {
                const isOn = activeStep === item.step;
                return (
                  <li key={item.num}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStep(item.step);
                        stepRefs.current[item.step]?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'center',
                        });
                      }}
                      className={`text-left grid grid-cols-[2rem_1fr] gap-x-3 gap-y-1 transition-opacity duration-300 cursor-pointer ${
                        isOn ? 'opacity-100' : 'opacity-40 hover:opacity-80'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: item.badgeBg }}
                        className="row-span-2 inline-flex items-center justify-center px-2 py-0.5 text-[12px] text-[#050404] font-mono rounded-[2px] self-start mt-0.5"
                      >
                        {item.num}
                      </span>
                      <span className="text-[13px] uppercase tracking-[0.08em] font-medium text-[#050404]">
                        {item.key}
                      </span>
                      <span className="text-[15px] text-[#625d54] leading-relaxed max-w-[24rem]">
                        {item.desc}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right Scrolling Visual Cards */}
          <div className="lg:col-span-6 lg:col-start-7 space-y-14 lg:space-y-28">
            {LEARNING_STEPS.map((item, idx) => (
              <div
                key={item.num}
                data-step={idx}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                className="space-y-4"
              >
                {/* Mobile step caption */}
                <div className="lg:hidden grid grid-cols-[2rem_1fr] gap-2 items-start">
                  <span
                    style={{ backgroundColor: item.badgeBg }}
                    className="inline-flex items-center justify-center px-2 py-0.5 text-[12px] text-[#050404] font-mono rounded-[2px]"
                  >
                    {item.num}
                  </span>
                  <div>
                    <div className="text-xs uppercase tracking-[0.08em] font-medium text-[#050404]">
                      {item.key}
                    </div>
                    <p className="text-sm text-[#625d54] mt-1">{item.desc}</p>
                  </div>
                </div>

                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto rounded-[6px] border border-[#dad6ce] shadow-sm block"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. #RESOLVE (escalation) — Warm White (#f8f7f4) 3-Column Escalation Trio */}
      <section
        id="resolve"
        className="bg-[#f8f7f4] text-[#050404] py-24 lg:py-36 px-4 sm:px-8 lg:px-[8.33vw]"
      >
        <div className="max-w-[90rem] mx-auto">
          <div className="max-w-[42rem] space-y-4 mb-16">
            <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-normal tracking-[-0.035em] leading-[1.1] text-[#050404]">
              Escalation never means starting over.
            </h2>
            <p className="text-[16px] sm:text-[17px] text-[#625d54] leading-relaxed max-w-[36rem]">
              Describe what your AI agent should do, set exactly when it hands off, and your reps take over without the customer repeating a thing.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <li className="flex flex-col">
              <img
                src={`${CDN}/6b07705a5670026e2da2fda8_hd-esc-build-v2.avif`}
                alt="Build it by describing it in plain words"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-[6px] border border-[#e7e3da] block"
              />
              <p className="mt-7 text-[16.5px] leading-[1.45] text-[#625d54] max-w-[44ch]">
                <span className="font-medium text-[#110f0d]">Build it by describing it.</span>{' '}
                Tell your AI agent what to do in plain words and connect your knowledge base. No engineering team needed, or our experts build it with you.
              </p>
            </li>
            <li className="flex flex-col">
              <img
                src={`${CDN}/6b07705b5fc137988ebb81f4_hd-esc-rules-v2.avif`}
                alt="Set your escalation rules"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-[6px] border border-[#e7e3da] block"
              />
              <p className="mt-7 text-[16.5px] leading-[1.45] text-[#625d54] max-w-[44ch]">
                <span className="font-medium text-[#110f0d]">You decide when it hands off.</span>{' '}
                Set your escalation rules: a request for a person, high-stakes topics, a missing answer or a frustrated customer.
              </p>
            </li>
            <li className="flex flex-col">
              <img
                src={`${CDN}/6b07705a447dc3a69de7eecc_hd-esc-desk-v2.avif`}
                alt="Your rep picks up with full conversation context"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-[6px] border border-[#e7e3da] block"
              />
              <p className="mt-7 text-[16.5px] leading-[1.45] text-[#625d54] max-w-[44ch]">
                <span className="font-medium text-[#110f0d]">Your rep picks up with everything.</span>{' '}
                The same conversation, every step the AI agent took, a summary and a suggested reply, in the tool your team already uses.
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* 6. MID-CTA — Moss Green (#525d28) + Sunset Visual + Overlapping #9bb1c8 Quote Block */}
      <section className="relative bg-[#525d28] text-[#f8f7f4] py-20 lg:py-28 px-4 sm:px-8 lg:px-[8.33vw]">
        <div className="max-w-[80rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sunset Visual Banner across top columns */}
          <div className="lg:col-span-9 rounded-[6px] overflow-hidden shadow-lg">
            <img
              src={`${CDN}/6af4eb76b6f372ee2ade655a_07bdbd762a611ad23a9fdf401217f3ee_voice-stage-sunset.avif`}
              alt="Botpress full coverage platform"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-[280px] sm:h-[360px] object-cover block"
            />
          </div>

          {/* Overlapping Fog-Blue Quote Card (#9bb1c8) */}
          <div className="lg:col-span-8 lg:col-start-4 lg:-mt-24 bg-[#9bb1c8] text-[#110f0d] rounded-[6px] px-7 py-8 sm:px-10 sm:py-10 shadow-xl grid grid-cols-[1fr_auto] gap-8 items-end relative z-10 min-h-[340px]">
            <div className="flex h-full flex-col justify-between gap-10">
              <blockquote className="font-serif-bp text-[clamp(1.35rem,2.3vw,1.95rem)] leading-[1.35] text-[#110f0d]">
                “As a customer experience manager, you really need to demand an engine built for full coverage. Not just to close out tickets.”
              </blockquote>
              <div>
                <div className="text-[15px] font-medium text-[#110f0d]">Andrew Dell</div>
                <div className="text-[13px] text-[#403d36]">
                  Support Operations Architect, Super Dispatch
                </div>
              </div>
            </div>
            <img
              src={`${CDN}/6b09e888339affc3eda7bc19_6ce4f83081a195fb6fc4a62b738cef58_andrew-dell.avif`}
              alt="Photo of Andrew Dell"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-[140px] h-[140px] rounded-[2px] object-cover object-top border border-black/15"
            />
          </div>

          {/* Right CTA Column */}
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-8 space-y-5">
            <h2 className="text-[clamp(1.5rem,2.4vw,2rem)] font-normal tracking-[-0.03em] leading-[1.2] text-[#f8f7f4]">
              See what full coverage looks like for your team.
            </h2>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 min-h-[3.2rem] px-6 rounded-[0.6rem] bg-[#f8f7f4] hover:bg-[#dbded8] text-[#050404] text-[15px] font-medium transition-colors whitespace-nowrap"
            >
              <span>Get a demo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. #CHANNELS — Warm White (#f8f7f4) + Dual Counter-Scrolling Icon Rails */}
      <section
        id="channels"
        className="bg-[#f8f7f4] text-[#050404] py-24 lg:py-32 px-4 sm:px-8 lg:px-10"
      >
        <div className="max-w-[90rem] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="flex flex-col justify-between gap-10 min-w-0">
            <div className="space-y-4">
              <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-normal tracking-[-0.035em] leading-[1.1] text-[#050404] max-w-[30rem]">
                One AI agent for chat, email and phone.
              </h2>
              <p className="text-[16.5px] text-[#625d54] leading-relaxed max-w-[26rem]">
                Whether a customer is on WhatsApp, Instagram or a call, they get the same knowledge, the same actions and the same handoff to your team.{' '}
                <Link to="/ai-chatbots" className="text-[#050404] underline hover:opacity-75">
                  See Voice
                </Link>
              </p>
            </div>

            <div>
              {/* Row 1 (32s forward) */}
              <div className="hd-rail">
                <ul className="hd-rail-track" role="list">
                  {CHANNEL_ROW_ONE.map((ch) => (
                    <li
                      key={ch.name}
                      className="w-[88px] h-[88px] rounded-[14px] bg-white border border-[#e7e3da] flex flex-col items-center justify-center gap-2 shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                    >
                      <img
                        src={ch.icon}
                        alt={ch.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-[30px] h-[30px]"
                      />
                      <span className="text-[12.5px] text-[#8b857c] leading-none whitespace-nowrap">
                        {ch.name}
                      </span>
                    </li>
                  ))}
                </ul>
                <ul className="hd-rail-track" aria-hidden="true">
                  {CHANNEL_ROW_ONE.map((ch) => (
                    <li
                      key={`dup-${ch.name}`}
                      className="w-[88px] h-[88px] rounded-[14px] bg-white border border-[#e7e3da] flex flex-col items-center justify-center gap-2 shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                    >
                      <img
                        src={ch.icon}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-[30px] h-[30px]"
                      />
                      <span className="text-[12.5px] text-[#8b857c] leading-none whitespace-nowrap">
                        {ch.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Row 2 (38s reverse) */}
              <div className="hd-rail hd-rail-rev mt-3">
                <ul className="hd-rail-track" role="list">
                  {CHANNEL_ROW_TWO.map((ch) => (
                    <li
                      key={ch.name}
                      className="w-[88px] h-[88px] rounded-[14px] bg-white border border-[#e7e3da] flex flex-col items-center justify-center gap-2 shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                    >
                      <img
                        src={ch.icon}
                        alt={ch.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-[30px] h-[30px]"
                      />
                      <span className="text-[12.5px] text-[#8b857c] leading-none whitespace-nowrap">
                        {ch.name}
                      </span>
                    </li>
                  ))}
                </ul>
                <ul className="hd-rail-track" aria-hidden="true">
                  {CHANNEL_ROW_TWO.map((ch) => (
                    <li
                      key={`dup-${ch.name}`}
                      className="w-[88px] h-[88px] rounded-[14px] bg-white border border-[#e7e3da] flex flex-col items-center justify-center gap-2 shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                    >
                      <img
                        src={ch.icon}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-[30px] h-[30px]"
                      />
                      <span className="text-[12.5px] text-[#8b857c] leading-none whitespace-nowrap">
                        {ch.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-[10px] overflow-hidden border border-[#e7e3da] shadow-lg">
            <img
              src={`${CDN}/6b09e6e0e83cbe0e02b8cfa8_hd-channels-stage-v4.jpg`}
              alt="Omnichannel AI agent stage across Webchat, WhatsApp, email, and voice"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-auto block object-cover"
            />
          </div>
        </div>
      </section>

      {/* 8. #ENTERPRISE (bp-home-trust) — Stone Beige (#e7e3da) Asymmetric Governance Bento */}
      <section
        id="enterprise"
        className="bg-[#e7e3da] text-[#050404] py-24 lg:py-32 px-4 sm:px-8 lg:px-[8.33vw]"
      >
        <div className="max-w-[80rem] mx-auto">
          <div className="max-w-[44rem] space-y-4 mb-16">
            <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-normal tracking-[-0.035em] leading-[1.1] text-[#050404]">
              Your AI agent only acts on conditions your team sets.
            </h2>
            <p className="text-[16.5px] text-[#1a1e22] leading-relaxed max-w-[42rem]">
              Set what your AI agent can say and do, what needs a person’s approval, and what’s off-limits entirely.{' '}
              <Link to="/solutions" className="text-[#050404] underline hover:opacity-75">
                Visit the Trust Center
              </Link>
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Tile 1: Certified and compliant (#dacbbd wide col-span-2) */}
            <li className="lg:col-span-2 bg-[#dacbbd] text-[#1c1a17] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <img
                src={`${CDN}/6b09b6128dc15fe0460b5df0_hd-trust-certs-v3.avif`}
                alt="SOC 2 badge"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full max-w-[308px] h-auto self-center my-auto"
              />
              <p className="text-[16.5px] leading-[1.45] text-[#403d36] max-w-[48ch]">
                <span className="font-medium text-[#110f0d]">Certified and compliant.</span>{' '}
                SOC 2 Type II, audited annually against security, availability and confidentiality criteria. Compliant with EU data protection and US healthcare data privacy standards.
              </p>
            </li>

            {/* Tile 2: Spam stays off your bill (vertical row-span-2 with viber prism bg) */}
            <li
              className="lg:row-span-2 rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden"
              style={{
                backgroundColor: '#d9d5cc',
                backgroundImage: `url(${CDN}/6a74da6ef1d4aef064847262_74525bc51e73a996cf1e61032e8d3805_viber_bg.avif)`,
                backgroundPosition: '50% 100%',
                backgroundSize: 'cover',
              }}
            >
              <img
                src={`${CDN}/6b09b612ac885ed43e7651ca_hd-trust-spam-v3.avif`}
                alt="Three tickets flagged as spam, not counted toward the quota"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full max-w-[334px] h-auto self-center my-auto relative z-10"
              />
              <div className="relative z-10 rounded-[6px] bg-[#110f0d]/75 backdrop-blur-sm p-4 border border-white/10">
                <p className="text-[16px] leading-[1.45] text-[#dad6ce]">
                  <span className="font-medium text-[#f8f7f4]">Spam stays off your bill.</span>{' '}
                  Spam is flagged automatically or by your team. Your AI agent stops replying, and it doesn’t count toward your conversation quota.
                </p>
              </div>
            </li>

            {/* Tile 3: Guardrails you define (explicit dark #26241f card inside .light) */}
            <li className="bg-[#26241f] text-[#dad6ce] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <img
                src={`${CDN}/6b09b6129ad9b75c8dd64168_hd-trust-trail-v3.avif`}
                alt="Refund guardrails: up to $100 the agent acts, over $100 it asks a person"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full max-w-[310px] h-auto self-center my-auto"
              />
              <p className="text-[16px] leading-[1.45] text-[#dad6ce]">
                <span className="font-medium text-[#f1f0ea]">Guardrails you define.</span>{' '}
                Control what your AI agent says and does.
              </p>
            </li>

            {/* Tile 4: Private LLM gateway (Light Off-White #f1f0ea matching --_bp2025---brand-earth-900 in .light) */}
            <li className="bg-[#f1f0ea] text-[#625d54] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <img
                src={`${CDN}/6b09b6129ad9b75c8dd64149_hd-trust-gateway-v3.avif`}
                alt="Private LLM gateway stripping card numbers and emails"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full max-w-[124px] h-auto self-center my-auto"
              />
              <p className="text-[16px] leading-[1.45] text-[#625d54]">
                <span className="font-medium text-[#110f0d]">Private LLM gateway.</span>{' '}
                Personal and sensitive data is stripped before anything reaches an LLM provider, and nothing is used for training.
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* 9. #DEMO (bp_cta-final) — Fog Blue (#9bb1c8) + Animated Halftone Field Motif */}
      <section
        id="demo"
        className="bg-[#9bb1c8] text-[#110f0d] py-24 lg:py-32 px-4 sm:px-8 lg:px-[8.33vw] relative overflow-hidden"
      >
        <div className="max-w-[80rem] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div className="space-y-6 max-w-[40rem]">
            <h2 className="text-[clamp(2.5rem,5vw,4.25rem)] font-normal tracking-[-0.045em] leading-[1.06] text-[#110f0d]">
              Your AI agent’s best day is{' '}
              <span className="text-[#485d28]">always tomorrow.</span>
            </h2>
            <p className="text-[18px] text-[#26241f] max-w-[30rem] leading-relaxed">
              Your team and your AI agent get better together. Bring us your tickets.
            </p>
            <div>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 min-h-[3.2rem] px-6 rounded-[0.6rem] bg-[#050404] hover:bg-[#26241f] text-[#f8f7f4] text-[15px] font-medium transition-colors whitespace-nowrap"
              >
                <span>Get a demo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Live WebGL HalftonePrism Field Turn Trio Accent */}
          <div className="hidden lg:block w-[24rem] xl:w-[28rem] h-[21rem] xl:h-[24rem] shrink-0">
            <HalftonePrismCanvas
              preset="R21 · Field Turn trio"
              fill="#EBE7E1"
              ink="#381910"
              dotSize={4.65}
              mobileDotSize={6}
              rate={8}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
