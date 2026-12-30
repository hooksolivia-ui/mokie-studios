// All of the site's shared text lives here. Edit the words between the quotes and save.

export const site = {
  title: 'Mokie Studios | Live Brand Experiences',
  description:
    'Mokie Studios is a live brand experience studio in Southern California. Brand activations, client experiences, launches, B2B experiences and gifting.',
  email: 'olivia@mokiestudios.com',
  instagram: 'https://www.instagram.com/mokiestudios',
  instagramHandle: '@mokiestudios',
  tagline: 'Live Brand Experiences',
  location: ['Beverly Hills, California'],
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

export const hero = {
  lines: ['EXPERIENTIAL MARKETING', 'ACTIVATIONS, EVENTS & GIFTING'],
  statement:
    'PUT YOUR BRAND IN THE ROOM. WE DESIGN LIVE EXPERIENCES PEOPLE REMEMBER YOU BY.',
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
  { title: 'Brief', image: 'process-01-brief.webp', text: 'We get clear on your objective, audience, budget and date.' },
  { title: 'Concept', image: 'blue-silhouette.webp', position: '31.6% 26.1%', text: 'We translate the objective into a creative idea and the story behind it.' },
  { title: 'Design', image: 'blue-flower.webp', text: 'Layout, materials, graphics and the guest journey, with renders and a budget to approve.' },
  { title: 'Production', image: 'process-04-production.webp', text: 'We source the vendors and confirm the schedule, safety, staffing and costs.' },
  { title: 'The experience', image: 'room-of-lights.jpg', text: 'We run load-in, live delivery and strike, with one production lead throughout.' },
  { title: 'Recap', image: 'evening-event.jpg', text: 'We review the metrics we agreed on, what we learned and what we recommend next.' },
];
