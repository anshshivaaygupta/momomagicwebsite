import type { Metadata } from 'next';
import ReviewExperience from '@/components/review/ReviewExperience';

export const metadata: Metadata = {
  title: 'Leave a Review',
  description:
    'Share your experience at Momo Magic, Naya Bazar, Sherghati. 100% vegetarian steamed, fried and Kurkure momos.',
};

export default function ReviewPage() {
  return <ReviewExperience />;
}
