export const BRAND_INFO = {
  name: 'ALVERO',
  fullName: 'ALVERO MARKETING',
  subtitle: 'THE MARKETING AGENCY',
  email: 'alvero.inn@gmail.com',
  logoPath: '/public/assets/aistudio/758691207_18074254604405354_8782770826009493624_n_0590d8de.jpg',
  founder: {
    name: 'Anuj Shaurya Sharma',
    role: 'Co-Founder',
    photoPath: '/public/assets/aistudio/1788444721481_8f5449bf.png',
    bio: 'Leading creative direction, brand growth systems, and performance storytelling at Alvero — pairing sharp cultural instinct with measurable commercial outcomes.'
  }
};

export const CHAPTERS = [
  {
    id: 'slide-1',
    key: 'brand',
    navLabel: 'Brand',
    indexLabel: '01',
    targetScroll: 0.0,
    activeRange: [-0.08, 0.13]
  },
  {
    id: 'slide-2',
    key: 'strategy',
    navLabel: 'Strategy',
    indexLabel: '02',
    targetScroll: 0.21,
    activeRange: [0.145, 0.295]
  },
  {
    id: 'slide-3',
    key: 'services',
    navLabel: 'Services',
    indexLabel: '03',
    targetScroll: 0.39,
    activeRange: [0.31, 0.475]
  },
  {
    id: 'slide-4',
    key: 'work',
    navLabel: 'Work',
    indexLabel: '04',
    targetScroll: 0.57,
    activeRange: [0.49, 0.655]
  },
  {
    id: 'slide-5',
    key: 'impact',
    navLabel: 'Impact',
    indexLabel: '05',
    targetScroll: 0.75,
    activeRange: [0.67, 0.825]
  },
  {
    id: 'slide-6',
    key: 'studio',
    navLabel: 'Studio',
    indexLabel: '06',
    targetScroll: 0.94,
    activeRange: [0.84, 1.05]
  }
];

export const SERVICES = [
  {
    id: 'social-media',
    number: '01',
    title: 'Social Media Management',
    summary: 'Editorial calendars, channel stewardship and community care—one consistent brand voice.',
    tag: 'Always-On Channels',
    icon: 'orbit'
  },
  {
    id: 'content-strategy',
    number: '02',
    title: 'Content Strategy',
    summary: 'Positioning-led content pillars that connect audience insight to commercial goals.',
    tag: 'Narrative Architecture',
    icon: 'compass'
  },
  {
    id: 'reels-shortform',
    number: '03',
    title: 'Reels & Short-form Content',
    summary: 'Short-form stories built for retention, discovery and organic reach.',
    tag: 'Vertical Cinema',
    icon: 'play'
  },
  {
    id: 'branding',
    number: '04',
    title: 'Branding & Web Design',
    summary: 'Distinctive identities and conversion-minded digital experiences.',
    tag: 'Identity Systems',
    icon: 'spark'
  },
  {
    id: 'ugc-campaigns',
    number: '05',
    title: 'UGC Campaigns',
    summary: 'Creator-led proof that feels native, earns trust and cuts through fatigue.',
    tag: 'Creator Proof',
    icon: 'frame'
  },
  {
    id: 'influencer-marketing',
    number: '06',
    title: 'Influencer Marketing',
    summary: 'Thoughtful creator matching, clear briefs and accountable partnerships.',
    tag: 'Creator Partnerships',
    icon: 'network'
  },
  {
    id: 'performance-marketing',
    number: '07',
    title: 'Performance Marketing',
    summary: 'Full-funnel Meta and Google campaigns focused on qualified demand.',
    tag: 'Meta & Google Ads',
    icon: 'pulse'
  }
];

export const IMPACT_STATS = [
  {
    id: 'organic-reach',
    value: '8.7M+',
    label: 'Organic Reach',
    note: 'Verified agency portfolio milestone'
  },
  {
    id: 'engagements',
    value: '425K+',
    label: 'Engagements',
    note: 'Saves, shares & active conversations'
  },
  {
    id: 'leads-generated',
    value: '+3.1x',
    label: 'Leads Generated',
    note: 'Lift across performance campaigns'
  },
  {
    id: 'profile-visits',
    value: '+4.6x',
    label: 'Profile Visits',
    note: 'High-intent brand discovery lift'
  }
];

export const PORTFOLIO_ITEMS = [
  {
    id: 'servokon',
    brand: 'Servokon',
    tagline: 'Rakhe Sab Control Mein',
    authenticity: 'Past Client · Supplied Deck',
    authenticityType: 'client',
    category: 'Brand & Digital Presence',
    services: ['Social Media Marketing', 'Campaign Designing', 'Performance Creative'],
    description: 'Featured in the Alvero past-client roster. Structured digital storytelling and campaign visibility for a power-conditioning leader.',
    metric: 'Client Roster',
    accent: '#e26c62',
    monogram: 'SK',
    image: null
  },
  {
    id: 'sycoriaan',
    brand: 'Sycoriaan',
    tagline: 'Matrimonial Services Ltd · Since 1996',
    authenticity: 'Past Client · Supplied Deck',
    authenticityType: 'client',
    category: 'Heritage Brand Growth',
    services: ['Content Strategy', 'Lead Generation', 'Google & Meta Ads'],
    description: 'Heritage trust translated into modern high-intent lead acquisition and dignified social storytelling for a legacy matchmaking house.',
    metric: 'Since 1996',
    accent: '#f0b27a',
    monogram: 'SY',
    image: null
  },
  {
    id: 'orange-skincare',
    brand: 'The Orange Skincare',
    tagline: 'Modern Beauty & Skincare',
    authenticity: 'Past Client · Supplied Deck',
    authenticityType: 'client',
    category: 'D2C Beauty & Reels',
    services: ['Reels & Short-form', 'UGC Campaigns', 'Influencer Marketing'],
    description: 'Creator-led visual storytelling and social-first product moments crafted to turn casual viewers into loyal skincare buyers.',
    metric: 'D2C Social',
    accent: '#f28b50',
    monogram: 'OS',
    image: null
  },
  {
    id: 'olitia',
    brand: 'Olitia — The Olive Tea',
    tagline: 'Wellness & Lifestyle Beverage',
    authenticity: 'Past Client · Supplied Deck',
    authenticityType: 'client',
    category: 'Consumer Brand Storytelling',
    services: ['Content Creation', 'Branding', 'Social Media Management'],
    description: 'Refined editorial positioning and educational short-form content introducing olive-leaf wellness culture to modern audiences.',
    metric: 'Wellness Brand',
    accent: '#d9b98b',
    monogram: 'OL',
    image: null
  },
  {
    id: 'detailing-street',
    brand: 'Detailing Street',
    tagline: 'Automotive Care & Craft',
    authenticity: 'Past Client · Supplied Deck',
    authenticityType: 'client',
    category: 'Automotive Visual Content',
    services: ['Reels Production', 'Meta Ads', 'Campaign Designing'],
    description: 'High-contrast transformation reels and local performance funnels built to capture enthusiast attention and studio bookings.',
    metric: 'Auto Studio',
    accent: '#e0586d',
    monogram: 'DS',
    image: null
  },
  {
    id: 'reel-462k',
    brand: 'Hospitality & Lifestyle Reel',
    tagline: '462K Organic Views · Supplied Creative',
    authenticity: 'Reel Performance · Supplied Portfolio',
    authenticityType: 'reel',
    category: 'Short-form Viral Story',
    services: ['Reels & Short-form', 'Hook Scripting', 'Creator Direction'],
    description: 'Featured in the Alvero Performance Metrics showcase — conversational hook pacing and warm atmospheric framing.',
    metric: '462K Views',
    accent: '#e3768c',
    monogram: '462K',
    image: 'assets/portfolio-3.webp',
    caseStudy: {
      objective: 'Earn organic attention for a hospitality and lifestyle story.',
      strategy: 'Pair a conversational opening hook with warm, atmospheric pacing.',
      creative: 'Creator-led short-form reel with an intimate, lifestyle-first frame.'
    }
  },
  {
    id: 'reel-226k',
    brand: 'Boutique Stay Spotlight',
    tagline: '226K Organic Views · Supplied Creative',
    authenticity: 'Reel Performance · Supplied Portfolio',
    authenticityType: 'reel',
    category: 'Creator & Destination Reel',
    services: ['Content Strategy', 'UGC Direction', 'Organic Reach'],
    description: 'Featured in the Alvero Performance Metrics showcase — warm editorial lifestyle framing driving organic discovery.',
    metric: '226K Views',
    accent: '#ee9b61',
    monogram: '226K',
    image: 'assets/portfolio-2.webp',
    caseStudy: {
      objective: 'Increase organic discovery for a boutique stay.',
      strategy: 'Use warm editorial framing and UGC direction to make the destination feel personal.',
      creative: 'On-location creator reel spotlighting the stay and its setting.'
    }
  },
  {
    id: 'reel-125k',
    brand: 'Mobility & Lifestyle Capture',
    tagline: '125K Organic Views · Supplied Creative',
    authenticity: 'Reel Performance · Supplied Portfolio',
    authenticityType: 'reel',
    category: 'Brand-in-Motion Reel',
    services: ['Short-form Production', 'Visual Pacing', 'Creator Collaboration'],
    description: 'Featured in the Alvero Performance Metrics showcase — kinetic outdoor storytelling capturing lifestyle utility.',
    metric: '125K Views',
    accent: '#d4a36a',
    monogram: '125K',
    image: 'assets/portfolio-4.webp',
    caseStudy: {
      objective: 'Capture attention around a mobility and lifestyle experience.',
      strategy: 'Build a kinetic outdoor story around movement and everyday utility.',
      creative: 'Creator collaboration with short-form, on-location vehicle visuals.'
    }
  },
  {
    id: 'reel-104k',
    brand: 'Editorial Hook Campaign',
    tagline: '104K Organic Views · Supplied Creative',
    authenticity: 'Reel Performance · Supplied Portfolio',
    authenticityType: 'reel',
    category: 'UGC & Retention Creative',
    services: ['UGC Campaigns', 'Copy Hook', 'Social Distribution'],
    description: 'Featured in the Alvero Performance Metrics showcase — direct-to-camera narrative hook designed for high completion.',
    metric: '104K Views',
    accent: '#d96f86',
    monogram: '104K',
    image: 'assets/portfolio-1.webp',
    caseStudy: {
      objective: 'Hold attention through a direct-to-camera narrative hook.',
      strategy: 'Lead with a clear spoken hook and shape the reel for social distribution.',
      creative: 'UGC-style, direct-to-camera reel with an editorial opening line.'
    }
  },
  {
    id: 'partner-mark-slot',
    brand: 'Partner Brand Case [Editable]',
    tagline: 'Featured Monogram Client · Supplied Deck',
    authenticity: 'Editable Client Slot · Supplied Deck',
    authenticityType: 'editable',
    category: 'Website & Performance',
    services: ['Website Designing', 'Brand Identity', 'Campaign Designing'],
    description: 'Editable placeholder slot corresponding to the featured partner emblem in the Alvero portfolio deck. Add exact client scope here.',
    metric: 'Editable Slot',
    accent: '#c93b76',
    monogram: 'H.',
    image: null
  }
];

/**
 * Clamp a value into [0, 1].
 */
export function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Compute normalized target scroll [0..1] safely.
 */
export function computeNormalizedScroll(scrollY, scrollHeight, viewportHeight) {
  const maxScroll = Math.max(0, scrollHeight - viewportHeight);
  if (maxScroll <= 0) return 0;
  return clamp01(scrollY / maxScroll);
}

/**
 * Compute per-dash fill percentages [0..100] across N story chapters.
 */
export function computeDashProgress(scroll, count = CHAPTERS.length) {
  const safeScroll = clamp01(scroll);
  const fills = [];
  const step = 1 / count;
  for (let i = 0; i < count; i++) {
    const start = i * step;
    const progress = clamp01((safeScroll - start) / step);
    fills.push(Number((progress * 100).toFixed(2)));
  }
  return fills;
}

/**
 * Return the active chapter index for a given normalized scroll, or -1 if between transitions.
 */
export function getActiveChapterIndex(scroll, chapters = CHAPTERS) {
  for (let i = 0; i < chapters.length; i++) {
    const [start, end] = chapters[i].activeRange;
    if (scroll >= start && scroll <= end) {
      return i;
    }
  }
  return -1;
}

/**
 * Compute smooth camera orbit target & lookAt offset adapted for desktop vs mobile viewports.
 * Preserves the original 360-degree orbital sweep while giving mobile screens clear vertical separation
 * between the 3D sculpture and the lower editorial overlay.
 */
export function computeCameraPose(scroll, isMobile = false) {
  const s = clamp01(scroll);
  const phi = s * Math.PI * 2.0;
  const baseY = isMobile ? 0.55 : 0.35;
  const y = baseY + Math.sin(s * Math.PI) * 0.65;
  const baseRadius = isMobile ? 5.65 : 4.25;
  const radius = baseRadius - Math.sin(s * Math.PI) * 0.55;

  const x = radius * Math.sin(phi);
  const z = radius * Math.cos(phi);

  const transitionProgress = Math.min(1.0, s / 0.24);
  const easeFactor = (Math.cos(transitionProgress * Math.PI) + 1.0) * 0.5;
  const lookAtX = isMobile ? 0 : -0.95 * easeFactor;
  const lookAtY = isMobile ? -0.82 : -0.14;

  return {
    position: { x, y, z },
    lookAt: { x: lookAtX, y: lookAtY, z: 0 }
  };
}

/**
 * Filter portfolio items by authenticity type ('all' | 'client' | 'reel' | 'editable').
 */
export function filterPortfolioItems(filterKey = 'all', items = PORTFOLIO_ITEMS) {
  if (!filterKey || filterKey === 'all') return items;
  if (filterKey === 'clients') {
    return items.filter((item) => item.authenticityType === 'client' || item.authenticityType === 'editable');
  }
  if (filterKey === 'reels') {
    return items.filter((item) => item.authenticityType === 'reel');
  }
  return items.filter((item) => item.authenticityType === filterKey);
}
