import type { Metadata } from 'next';
import './review.css';

export const metadata: Metadata = {
  title: 'Review Momo Magic | Naya Bazar, Sherghati',
  description:
    'Share your feedback for Momo Magic in Naya Bazar, Sherghati. 100% Pure Veg Steam, Fry & Kurkure Momos.',
  robots: { index: true, follow: true },
};

export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mm26-review-root">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Noto+Sans+Devanagari:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />
      {children}
    </div>
  );
}
