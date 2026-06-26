import type { Product } from '@/types'

// Mock catalogue used as a fallback when no backend API is reachable.
// This keeps the app fully functional for local development per the PRD.
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Nordic Oak Cabin Chair',
    description:
      'Hand-crafted solid oak chair with a natural oil finish. Built to last generations.',
    price: 249,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=60',
    category: 'Furniture',
    rating: 4.8,
    stock: 12,
  },
  {
    id: 2,
    title: 'Wool Throw Blanket',
    description: 'Heavyweight merino wool throw, perfect for cool cabin evenings.',
    price: 89,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=800&q=60',
    category: 'Textiles',
    rating: 4.6,
    stock: 40,
  },
  {
    id: 3,
    title: 'Cast Iron Lantern',
    description: 'Rustic cast iron lantern with frosted glass. Indoor and outdoor safe.',
    price: 64,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?auto=format&fit=crop&w=800&q=60',
    category: 'Lighting',
    rating: 4.4,
    stock: 25,
  },
  {
    id: 4,
    title: 'Reclaimed Wood Coffee Table',
    description: 'Sustainably sourced reclaimed timber with a steel base. One-of-a-kind grain.',
    price: 420,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=800&q=60',
    category: 'Furniture',
    rating: 4.9,
    stock: 6,
  },
  {
    id: 5,
    title: 'Ceramic Pour-Over Set',
    description: 'Minimalist ceramic pour-over coffee dripper with matching mug.',
    price: 48,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=60',
    category: 'Kitchen',
    rating: 4.5,
    stock: 60,
  },
  {
    id: 6,
    title: 'Linen Cushion Cover',
    description: 'Stonewashed linen cushion cover in warm earth tones. 45x45cm.',
    price: 32,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e6?auto=format&fit=crop&w=800&q=60',
    category: 'Textiles',
    rating: 4.3,
    stock: 80,
  },
  {
    id: 7,
    title: 'Brass Wall Hook Set',
    description: 'Set of four solid brass wall hooks. Develops a beautiful patina over time.',
    price: 38,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1581539250439-c96689b516dd?auto=format&fit=crop&w=800&q=60',
    category: 'Hardware',
    rating: 4.2,
    stock: 100,
  },
  {
    id: 8,
    title: 'Stoneware Dinner Set',
    description: 'Twelve-piece reactive-glaze stoneware dinner set. Dishwasher safe.',
    price: 156,
    currency: 'USD',
    image:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=60',
    category: 'Kitchen',
    rating: 4.7,
    stock: 18,
  },
]
