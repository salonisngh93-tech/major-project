// Real jewelry photography from Unsplash (stable CDN URLs).
function photo(id) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&h=600&q=80`
}

export const CATEGORIES = ['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Bangles']

export const SEED_PRODUCTS = [
  {
    id: 'p-seed-1',
    name: 'Crimson Solitaire Ring',
    category: 'Rings',
    metal: '18K Rose Gold',
    gemstone: 'Ruby',
    weight: '4.2g',
    price: 84500,
    stock: 6,
    image: photo('1605100804763-247f67b3557e'),
    description:
      'A radiant Burmese ruby cradled in an 18K rose gold band, hand-finished by our master setters.',
    createdAt: '2026-01-04T10:00:00.000Z'
  },
  {
    id: 'p-seed-2',
    name: 'Scarlet Drop Necklace',
    category: 'Necklaces',
    metal: '22K Yellow Gold',
    gemstone: 'Garnet',
    weight: '12.8g',
    price: 162000,
    stock: 3,
    image: photo('1599643478518-a784e5dc4c8f'),
    description:
      'A cascade of deep garnet droplets strung on a 22K gold chain — a statement of timeless opulence.',
    createdAt: '2026-01-06T10:00:00.000Z'
  },
  {
    id: 'p-seed-3',
    name: 'Rose Halo Earrings',
    category: 'Earrings',
    metal: '18K White Gold',
    gemstone: 'Pink Sapphire',
    weight: '5.6g',
    price: 73250,
    stock: 8,
    image: photo('1535632066927-ab7c9ab60908'),
    description:
      'Pink sapphires ringed by a halo of pavé diamonds, suspended in luminous white gold.',
    createdAt: '2026-01-08T10:00:00.000Z'
  },
  {
    id: 'p-seed-4',
    name: 'Vermillion Tennis Bracelet',
    category: 'Bracelets',
    metal: '18K Rose Gold',
    gemstone: 'Spinel',
    weight: '9.1g',
    price: 118900,
    stock: 4,
    image: photo('1611652022419-a9419f74343d'),
    description:
      'Forty-two matched red spinels flow seamlessly along a flexible rose-gold line bracelet.',
    createdAt: '2026-01-10T10:00:00.000Z'
  },
  {
    id: 'p-seed-5',
    name: 'Imperial Ruby Bangle',
    category: 'Bangles',
    metal: '22K Yellow Gold',
    gemstone: 'Ruby',
    weight: '21.4g',
    price: 245000,
    stock: 2,
    image: photo('1515562141207-7a88fb7ce338'),
    description:
      'A regal 22K gold bangle inlaid with a procession of pigeon-blood rubies. A true heirloom piece.',
    createdAt: '2026-01-12T10:00:00.000Z'
  },
  {
    id: 'p-seed-6',
    name: 'Ember Stud Earrings',
    category: 'Earrings',
    metal: '14K Rose Gold',
    gemstone: 'Rhodolite',
    weight: '2.8g',
    price: 38400,
    stock: 12,
    image: photo('1576022162028-1c3a4a4a0e0c'),
    description:
      'Everyday elegance — warm rhodolite studs in a minimalist four-prong rose gold setting.',
    createdAt: '2026-01-14T10:00:00.000Z'
  }
]
