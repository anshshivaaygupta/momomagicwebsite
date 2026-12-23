'use client';

import { useState } from 'react';

interface DishCardImageProps {
  slug: string;
  alt: string;
  badgeText?: React.ReactNode;
  priority?: boolean;
}

export function getDishCardImages(imageOrId: string) {
  const key = imageOrId
    .replace(/^.*\//, '')
    .replace(/\.(webp|jpg|png)$/i, '')
    .replace(/^steamed-/, '')
    .replace(/^fried-/, '');

  const normalized = imageOrId.includes('steamed-veg') || key === 'veg-steam'
    ? 'veg-steam'
    : imageOrId.includes('steamed-paneer') || key === 'paneer-steam'
      ? 'paneer-steam'
      : imageOrId.includes('fried-veg') || key === 'veg-fry'
        ? 'veg-fry'
        : imageOrId.includes('fried-paneer') || key === 'paneer-fry'
          ? 'paneer-fry'
          : imageOrId.includes('kurkure-veg') || key === 'kurkure-veg'
            ? 'kurkure-veg'
            : 'kurkure-paneer';

  return {
    branded: `/images/dishes-2026-cards/${normalized}.webp`,
    plain: `/images/dishes/${normalized}.webp`,
  };
}

export default function DishCardImage({ slug, alt, badgeText, priority }: DishCardImageProps) {
  const [view, setView] = useState<'branded' | 'plain'>('branded');
  const imgs = getDishCardImages(slug);

  return (
    <div
      className="mm-card-image mm-dual-image"
      onMouseEnter={() => setView('plain')}
      onMouseLeave={() => setView('branded')}
    >
      <img
        src={imgs.branded}
        alt={`${alt} — 2026 Momo Magic card`}
        loading={priority ? 'eager' : 'lazy'}
        className={`mm-dual-img ${view === 'branded' ? 'is-visible' : ''}`}
      />
      <img
        src={imgs.plain}
        alt={`${alt} — clean plate photo`}
        loading="lazy"
        className={`mm-dual-img mm-dual-plain ${view === 'plain' ? 'is-visible' : ''}`}
      />
      {badgeText ? <span className="mm-dual-badge">{badgeText}</span> : null}
      <div
        className="mm-dual-switch"
        role="group"
        aria-label={`Image view for ${alt}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <button
          type="button"
          className={view === 'branded' ? 'is-active' : ''}
          aria-pressed={view === 'branded'}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setView('branded');
          }}
        >
          1 · Chef
        </button>
        <button
          type="button"
          className={view === 'plain' ? 'is-active' : ''}
          aria-pressed={view === 'plain'}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setView('plain');
          }}
        >
          2 · Dish
        </button>
      </div>
    </div>
  );
}
