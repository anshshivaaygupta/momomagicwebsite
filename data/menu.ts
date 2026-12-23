export interface MenuItem {
  id: string;
  name: string;
  category: 'steamed' | 'fried' | 'kurkure' | 'combo';
  type: 'veg' | 'paneer' | 'mixed';
  price: number; // Full plate price (10pc)
  halfPrice: number; // Half plate price (5pc)
  description: string;
  image: string;
  popular?: boolean;
  new?: boolean;
  spicy?: boolean;
  spiceLevel?: 'mild' | 'medium' | 'hot' | 'extra-magic';
}

export const menuItems: MenuItem[] = [
  {
    id: 'steamed-veg',
    name: 'Veg Steamed Momos',
    category: 'steamed',
    type: 'veg',
    price: 50,
    halfPrice: 25,
    description: 'Soft and juicy steamed momos filled with fresh vegetables',
    image: '/images/dishes/veg-steam.webp',
    popular: true,
    spiceLevel: 'mild',
  },
  {
    id: 'steamed-paneer',
    name: 'Paneer Steamed Momos',
    category: 'steamed',
    type: 'paneer',
    price: 70,
    halfPrice: 35,
    description: 'Steamed momos with creamy paneer filling',
    image: '/images/dishes/paneer-steam.webp',
    popular: true,
    spiceLevel: 'mild',
  },
  {
    id: 'fried-veg',
    name: 'Veg Fried Momos',
    category: 'fried',
    type: 'veg',
    price: 60,
    halfPrice: 30,
    description: 'Golden-fried momos with a crisp exterior and fresh veg filling',
    image: '/images/dishes/veg-fry.webp',
    popular: true,
    spiceLevel: 'medium',
  },
  {
    id: 'fried-paneer',
    name: 'Paneer Fried Momos',
    category: 'fried',
    type: 'paneer',
    price: 80,
    halfPrice: 40,
    description: 'Crispy golden-fried momos stuffed with spiced paneer',
    image: '/images/dishes/paneer-fry.webp',
    popular: true,
    spiceLevel: 'medium',
  },
  {
    id: 'kurkure-veg',
    name: 'Kurkure Veg Momos',
    category: 'kurkure',
    type: 'veg',
    price: 100,
    halfPrice: 50,
    description: 'Our signature crispy, crunchy Kurkure veg momos',
    image: '/images/dishes/kurkure-veg.webp',
    popular: true,
    spicy: true,
    spiceLevel: 'hot',
  },
  {
    id: 'kurkure-paneer',
    name: 'Kurkure Paneer Momos',
    category: 'kurkure',
    type: 'paneer',
    price: 120,
    halfPrice: 60,
    description: 'Crunchy Kurkure coating with creamy paneer filling',
    image: '/images/dishes/kurkure-paneer.webp',
    popular: true,
    spicy: true,
    spiceLevel: 'hot',
  },
];

export const categories = [
  {
    id: 'steamed',
    name: 'Steamed Perfection',
    description: 'Fresh & Soft',
    icon: '🥟',
    color: 'vegetarian-green',
  },
  {
    id: 'fried',
    name: 'Crispy Fried Delights',
    description: 'Golden & Crunchy',
    icon: '🔥',
    color: 'warm-orange',
  },
  {
    id: 'kurkure',
    name: 'Magic Signatures',
    description: 'Sherghati Exclusive',
    icon: '✨',
    color: 'golden-glow',
  },
];
