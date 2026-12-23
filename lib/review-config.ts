export type ReviewLanguage = 'hinglish' | 'english' | 'hindi';

export interface ActiveDishOption {
  id: string;
  label: string;
  hindiLabel: string;
  priceText: string;
  image: string;
  group: 'steam' | 'fry' | 'kurkure' | 'combo';
}

export const ACTIVE_DISH_OPTIONS: ActiveDishOption[] = [
  {
    id: 'veg-steam',
    label: 'Veg Steam',
    hindiLabel: 'वेज स्टीम',
    priceText: '₹25 / ₹50',
    image: '/images/branding-2026/dish-veg-steam.webp',
    group: 'steam',
  },
  {
    id: 'paneer-steam',
    label: 'Paneer Steam',
    hindiLabel: 'पनीर स्टीम',
    priceText: '₹35 / ₹70',
    image: '/images/branding-2026/dish-paneer-steam.webp',
    group: 'steam',
  },
  {
    id: 'veg-fry',
    label: 'Veg Fry',
    hindiLabel: 'वेज फ्राई',
    priceText: '₹30 / ₹60',
    image: '/images/branding-2026/dish-veg-fry.webp',
    group: 'fry',
  },
  {
    id: 'paneer-fry',
    label: 'Paneer Fry',
    hindiLabel: 'पनीर फ्राई',
    priceText: '₹40 / ₹80',
    image: '/images/branding-2026/dish-paneer-fry.webp',
    group: 'fry',
  },
  {
    id: 'kurkure-veg',
    label: 'Kurkure Veg',
    hindiLabel: 'कुरकुरे वेज',
    priceText: '₹50 / ₹100',
    image: '/images/branding-2026/dish-kurkure-veg.webp',
    group: 'kurkure',
  },
  {
    id: 'kurkure-paneer',
    label: 'Kurkure Paneer',
    hindiLabel: 'कुरकुरे पनीर',
    priceText: '₹60 / ₹120',
    image: '/images/branding-2026/dish-kurkure-paneer.webp',
    group: 'kurkure',
  },
  {
    id: 'single-combo',
    label: 'Single Combo',
    hindiLabel: 'सिंगल कॉम्बो',
    priceText: '₹49 Only',
    image: '/images/branding-2026/dish-combo-platter.webp',
    group: 'combo',
  },
  {
    id: 'family-combo',
    label: 'Family Combo',
    hindiLabel: 'फैमिली कॉम्बो',
    priceText: '₹99 Only',
    image: '/images/branding-2026/dish-combo-platter.webp',
    group: 'combo',
  },
];

export const HIGHLIGHT_OPTIONS = [
  { id: 'spicy-chutney', label: 'Spicy Chutney', hindi: 'तीखी चटनी' },
  { id: 'crispy-crunch', label: 'Crispy Crunch', hindi: 'कुरकुरा स्वाद' },
  { id: 'soft-fresh', label: 'Soft & Fresh', hindi: 'ताज़ा व सॉफ्ट' },
  { id: 'fast-service', label: 'Fast Service', hindi: 'फास्ट सर्विस' },
  { id: 'worth-price', label: 'Value for Money', hindi: 'बढ़िया कीमत' },
  { id: 'clean-stall', label: 'Clean & Hygienic', hindi: 'साफ़-सुथरा' },
] as const;

export const GOOGLE_PLACE_ID = 'ChIJLcDZ_2_PjDkRcgfTSfrsu7c';
export const GOOGLE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`;
