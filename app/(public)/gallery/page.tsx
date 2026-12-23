'use client';
import InstagramReel from '@/components/InstagramReel';
import { useRef } from 'react';
import { BUSINESS } from '@/lib/business';

const photos: Array<[string, string, boolean?]> = [
  ['/images/real-photo/stall-front-black.webp', 'Our real cart at Naya Bazar', false],
  ['/images/real-photo/stall-wide-stand-black.webp', 'Beside India Post, Sherghati', false],
  ['/images/real-photo/stall-action-side-black.webp', 'Evening rush & fresh batches', false],
  ['/images/real-photo/chef-original.webp', 'Freshly steamed by our team', false],
  ['/images/dishes/kurkure-paneer.webp', 'Kurkure Paneer Momos', false],
  ['/images/dishes/veg-steam.webp', 'Classic Veg Steam Momos', false],
  ['/images/branding-2026/banner-front.webp', '2026 Six-Dish Lineup Banner', true],
  ['/images/outlet/frying.webp', 'Golden bites in the making', false],
];

export default function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  return (
    <div className="mm-wrap mm-page">
      <div className="mm-section-head">
        <div>
          <p className="mm-eyebrow">THE STALL. THE FOOD. THE MAGIC.</p>
          <h1>
            Fresh from
            <br />
            <em>our corner.</em>
          </h1>
        </div>
        <a
          className="mm-text-link"
          href={BUSINESS.maps}
          target="_blank"
          rel="noopener noreferrer"
        >
          Find us on Google Maps ↗
        </a>
      </div>
      <InstagramReel />
      <div className="mm-gallery">
        {photos.map(([src, title, wide], i) => (
          <figure key={src}>
            <button
              aria-label={'Enlarge ' + title}
              onClick={() => {
                if (image.current) {
                  image.current.src = src;
                  image.current.alt = title;
                }
                dialog.current?.showModal();
              }}
            >
              <img
                className={wide ? 'poster' : ''}
                src={src}
                alt={title}
                loading="lazy"
                style={{ objectPosition: src.includes('chef-original') ? 'center 20%' : 'center' }}
              />
            </button>
            <figcaption>
              <span>0{i + 1}</span>
              {title}
              <b>↗</b>
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="mm-lightbox"
        aria-label="Enlarged gallery photo"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <button aria-label="Close photo" onClick={() => dialog.current?.close()}>
          ✕
        </button>
        <img ref={image} alt="" />
      </dialog>
    </div>
  );
}
