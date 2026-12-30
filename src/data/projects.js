// One entry per concept. Add, edit or reorder them here and the pages update themselves.
// `draft: true` keeps an entry off the site. Remove that line to publish it.
// Images are file names from src/assets/images.

const conceptText = {
  message: 'What people should understand, believe or feel about the brand.',
  guestMoment: 'What a guest can do, discover or take part in.',
  takeaway: 'What they’ll remember, share or do next.',
};

const draftTakeaway = 'Every concept gets shaped around your brand, your guests and your space.';

const all = [
  {
    slug: 'the-scent-of-somewhere',
    title: 'The Scent of Somewhere',
    description: 'A fragrance launch told as a sensory journey.',
    type: 'Concept study',
    year: '2026',
    format: 'Fragrance launch',
    cover: 'warm-portrait.webp',
    coverAlt: 'Portrait in warm low light',
    ...conceptText,
    images: ['blue-flower.webp', 'earring-portrait.webp', 'candles.jpg', 'blue-silhouette.webp'],
    next: 'made-to-move',
  },
  {
    slug: 'made-to-move',
    title: 'Made to Move',
    description: 'An athletic pop-up built around interactive stations.',
    type: 'Concept study',
    year: '2026',
    format: 'Athletic pop-up',
    cover: 'red-movement.jpg',
    coverAlt: 'People moving in red light',
    ...conceptText,
    images: ['made-to-move-1.jpg', 'made-to-move-2.jpg', 'made-to-move-3.jpg', 'made-to-move-4.jpg'],
    next: 'the-anti-booth',
  },
  {
    slug: 'the-anti-booth',
    title: 'The Anti-Booth',
    description: 'A B2B exhibit built around the demo journey.',
    type: 'Concept study',
    year: '2026',
    format: 'B2B exhibition',
    cover: 'room-of-lights.jpg',
    coverAlt: 'Silhouettes in a room of lights',
    ...conceptText,
    images: ['anti-booth-1.jpg', 'evening-event.jpg', 'anti-booth-3.jpg', 'anti-booth-4.jpg'],
    next: 'the-scent-of-somewhere',
  },
  {
    draft: true,
    slug: 'the-reveal',
    title: 'The Reveal',
    description: 'One door. One moment. Everyone sees it at once.',
    type: 'Concept',
    year: '2026',
    format: 'Launch',
    cover: 'reveal-door.jpg',
    coverAlt: 'Red light spilling through an open door',
    message: 'The whole room goes quiet, then nobody can stop talking.',
    guestMoment: 'Product launches, openings and rebrands.',
    takeaway: draftTakeaway,
    images: ['reveal-1.jpg', 'evening-event.jpg', 'made-to-move-4.jpg', 'reveal-4.jpg'],
    next: 'the-unboxing',
  },
  {
    draft: true,
    slug: 'the-unboxing',
    title: 'The Unboxing',
    description: 'A delivery that feels like an invitation.',
    type: 'Concept',
    year: '2026',
    format: 'Gifting',
    cover: 'unboxing-bag.webp',
    coverAlt: 'Model holding a sculptural bag',
    coverPosition: '50% 62%',
    message: 'The box stays on the desk long after it’s opened.',
    guestMoment: 'Clients, partners and press.',
    takeaway: draftTakeaway,
    images: ['unboxing-1.jpg', 'unboxing-2.webp', 'unboxing-2.webp', 'unboxing-4.webp'],
    next: 'the-scent-of-somewhere',
  },
  {
    draft: true,
    slug: 'first-pour',
    title: 'First Pour',
    description: 'A night your best clients clear their calendar for.',
    type: 'Concept',
    year: '2026',
    format: 'Client experience',
    cover: 'first-pour-lounge.jpg',
    coverAlt: 'Candlelit tables in a dark lounge',
    message: 'Every guest leaves knowing someone new.',
    guestMoment: 'Firms, banks, brokerages and B2B teams.',
    takeaway: draftTakeaway,
    images: ['first-pour-1.jpg', 'candles.jpg', 'reveal-4.jpg', 'first-pour-4.jpg'],
    next: 'the-scent-of-somewhere',
  },
];

export const projects = all.filter((p) => !p.draft);

// The project shown at the bottom of a project page. Falls back to the following one in the list.
export function nextProject(project) {
  return (
    projects.find((p) => p.slug === project.next && p.slug !== project.slug) ??
    projects[(projects.indexOf(project) + 1) % projects.length]
  );
}
