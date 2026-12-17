import { Product } from '../types/mayara';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'mini-chocolate-surprise-box',
    name: 'Mini Chocolate Surprise Box',
    price: 399,
    description:
      'A lovely chocolate gift box for birthdays, friendship and special moments.',
    category: 'Chocolate Boxes',
    occasion: 'Birthdays · Friendship · Quick Surprises',
    imageUrl: '/src/assets/images/product_mini_chocolate_box_1797524666447.jpg',
    featured: true,
    inStock: true,
    prepTime: 'Made after order · Ready in 24 hours',
    includes: [
      'Handpicked assorted chocolate selection',
      'Pastel keepsake rigid gift box',
      'Rose-gold satin ribbon tie',
      'Personalized message card slot',
    ],
    sortOrder: 1,
    isDefaultFallback: true,
  },
  {
    id: 'best-friend-gift-hamper',
    name: 'Best Friend Gift Hamper',
    price: 599,
    description:
      'A thoughtful gift hamper for your best friend and someone special.',
    category: 'Gift Hampers',
    occasion: 'Friendship · Anniversaries · Appreciation',
    imageUrl: '/src/assets/images/product_best_friend_hamper_1797524667552.jpg',
    featured: true,
    inStock: true,
    prepTime: 'Made after order · Ready in 1–2 days',
    includes: [
      'Curated keepsake mug & scented candle',
      'Artisan chocolate bar & pocket journal',
      'Dried floral accent & gift box wrapping',
      'Custom ribbon bow & message card',
    ],
    sortOrder: 2,
    isDefaultFallback: true,
  },
  {
    id: 'teddy-balloon-surprise',
    name: 'Teddy Balloon Surprise',
    price: 799,
    description:
      'A creative teddy bear balloon gift for memorable surprises.',
    category: 'Balloon Surprises',
    occasion: 'Birthdays · Anniversaries · Milestones',
    imageUrl: '/src/assets/images/product_teddy_balloon_surprise_1797524666333.jpg',
    featured: true,
    inStock: true,
    prepTime: 'Made after order · Ready in 1–2 days',
    includes: [
      'Soft plush cream teddy bear centerpiece',
      'Clear hot-air decorative balloon enclosure',
      'Pastel lavender & cream mini balloons',
      'Keepsake round gift base with satin ribbon',
    ],
    sortOrder: 3,
    isDefaultFallback: true,
  },
];

export const HERO_IMAGE_URL = '/src/assets/images/hero_gift_boutique_1797524664971.jpg';
export const ABOUT_IMAGE_URL = '/src/assets/images/about_gift_craftsmanship_1797524665037.jpg';
