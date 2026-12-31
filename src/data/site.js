// All of the site's shared text lives here. Edit the words between the quotes and save.

export const site = {
  title: 'Mokie Studios | Live Brand Experiences',
  description:
    'Mokie Studios is a live brand experience studio in Southern California. Brand activations, client experiences, launches, B2B experiences and gifting.',
  email: 'olivia@mokiestudios.com',
  instagram: 'https://www.instagram.com/mokiestudios',
  instagramHandle: '@mokiestudios',
  tagline: 'Live Brand Experiences',
  location: 'Beverly Hills, California',
  // Where the contact form sends messages. Paste a form service address here
  // (for example Formspree). While it is empty, the form opens an email draft instead.
  formEndpoint: '',
};

export const nav = [
  { label: 'Studio', href: '/about' },
  { label: 'Services', href: '/#services' },
  { label: 'Process', href: '/#process' },
  { label: 'Concepts', href: '/project' },
];

export const footerNav = [
  { label: 'Home', href: '/' },
  { label: 'Studio', href: '/about' },
  { label: 'Services', href: '/#services' },
  { label: 'Concepts', href: '/project' },
  { label: 'Contact', href: '/contact' },
];

// The homepage shows these in capitals. That is set in the styling, not typed here.
export const hero = {
  lines: ['Live brand experiences,', 'from concept to execution.'],
  headline: 'The competitive advantage of connection.',
  statement: 'Building business value through the power of shared experience.',
};

export const about = {
  headline: 'Remarkable businesses deserve remarkable experiences.',
  paragraphs: [
    'We design and produce live brand experiences that connect businesses with their clients, partners and guests, building trust, loyalty and referrals.',
    'We turn the moments you share with your people into lasting relationships.',
  ],
};

export const services = [
  {
    title: 'Activations',
    text: 'Pop-ups, immersive installations, retail experiences, product sampling, and sponsorship activations. Awareness, engagement, customer acquisition. Target budget: $20k+*',
  },
  {
    title: 'Client & Partner Experiences',
    text: 'Private dinners, executive hospitality, VIP gatherings, client appreciation, networking and referral events. Awareness, publicity, market introduction, recognition. Target budget: $10k+*',
  },
  {
    title: 'Launches & Milestones',
    text: 'Product launches, service launches, grand openings, rebrands, premieres, and corporate celebrations. Creative direction, demos, guest flow, venue, technical and live production. Target budget: $20k+*',
  },
  {
    title: 'B2B & Industry Experiences',
    text: 'Trade show exhibits, conference experiences, hospitality lounges, industry receptions, and branded environments. Lead generation, industry presence, competitive differentiation. Target budget: $20k+*',
  },
  {
    title: 'Gifting & Send-Outs',
    text: 'PR boxes, executive gifts, client appreciation, welcome kits, and custom mailers. Relationship nurturing, product discovery, brand recognition. Target budget: $2k+*',
  },
];

export const servicesNote =
  '*Target budgets are for the total project. Every project is scoped individually.';

// `image` is a file name from src/assets/images. `position` is optional.
export const process = [
  {
    title: 'Define.', image: 'process-01-brief.webp',
    text: "Discovery into your brand's identity, market position and business objectives establishes a purposeful strategic direction for the experience.",
  },
  {
    title: 'Design.', image: 'blue-flower.webp',
    text: 'The approved brief informs creative development, bringing your experience to life through visual renderings, detailed designs and a comprehensive production plan and budget.',
  },
  {
    title: 'Deliver.', image: 'room-of-lights.jpg',
    text: 'Your experience comes to life through full-service production, thoughtful craftsmanship and meticulous attention to detail.',
  },
  {
    title: 'Debrief.', image: 'evening-event.jpg',
    text: 'A comprehensive post-experience report evaluates performance against your original business objectives, highlighting key metrics, commercial outcomes and measurable ROI.',
  },
];
