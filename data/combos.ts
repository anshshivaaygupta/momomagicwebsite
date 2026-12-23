export interface ComboDeal {
  id: string;
  name: string;
  category: 'family' | 'party' | 'student' | 'weekly' | 'festival';
  description: string;
  regularPrice: number;
  comboPrice: number;
  includedItems: string[];
  preparationTime: number; // in minutes
  serves: string;
  isActive: boolean;
  isFeatured: boolean;
  badge?: string;
  offerTimer?: {
    startDate: string;
    endDate: string;
    showCountdown: boolean;
  };
  image: string;
  displayOrder: number;
}

export const combos: ComboDeal[] = [
  {
    id: 'single-combo',
    name: 'Single Combo',
    category: 'student',
    description: 'Perfect solo tasting plate with a mix of steamed, fried, and kurkure momos plus spicy red chutney.',
    regularPrice: 60,
    comboPrice: 49,
    includedItems: [
      '6 PCS Assorted Veg & Paneer Momos',
      'Mix of Steam, Fry & Kurkure',
      'Spicy Red Chutney & Mayo Dip',
    ],
    preparationTime: 10,
    serves: '1 Person · 6 PCS',
    isActive: true,
    isFeatured: true,
    badge: '₹49/- Only',
    image: '/images/branding-2026/dish-combo-platter.webp',
    displayOrder: 1,
  },
  {
    id: 'family-combo',
    name: 'Family Combo',
    category: 'family',
    description: 'Value sharing combo with 12 assorted momos across our signature steamed, fried, and kurkure varieties.',
    regularPrice: 120,
    comboPrice: 99,
    includedItems: [
      '12 PCS Assorted Veg & Paneer Momos',
      'Mix of Steam, Fry & Kurkure',
      'Extra Spicy Red Chutney & Mayo Dips',
    ],
    preparationTime: 12,
    serves: '2 People · 12 PCS',
    isActive: true,
    isFeatured: true,
    badge: '₹99/- Only',
    image: '/images/branding-2026/dish-combo-platter.webp',
    displayOrder: 2,
  },
];

export const comboCategories = [
  {
    id: 'student',
    name: 'Single Combo',
    description: '6 PCS · ₹49/- Only',
    icon: '🥟',
    color: 'golden-glow',
  },
  {
    id: 'family',
    name: 'Family Combo',
    description: '12 PCS · ₹99/- Only',
    icon: '🎉',
    color: 'vegetarian-green',
  },
];
