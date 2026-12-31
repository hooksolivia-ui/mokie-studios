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
  // Where the contact form sends inquiries. Paste a form service address here (Web3Forms or Formspree),
  // and its access key if it gives you one. While it is empty, the form opens an email draft instead.
  formEndpoint: '',
  formKey: '',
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

// `image` is a file name from src/assets/images. `position` is optional.
export const processIntro = 'A considered methodology guiding the entire project lifecycle.';

export const process = [
  {
    title: 'Define.', image: 'process-01-brief.webp',
    text: 'Brand discovery informs the project brief, aligning your identity, audience and business objectives.',
  },
  {
    title: 'Design.', image: 'blue-flower.webp',
    text: 'The approved brief takes shape through creative development, with visual concepts, a defined production scope and a detailed budget.',
  },
  {
    title: 'Deliver.', image: 'room-of-lights.jpg',
    text: 'The vision leaves the page and enters the physical world, with every aspect of production and execution expertly managed.',
  },
  {
    title: 'Debrief.', image: 'evening-event.jpg',
    text: 'A comprehensive post-experience report reviews performance against the business objectives established at the outset, evaluating audience response, key metrics and attributable ROI.',
  },
];
