'use client';
import { combos } from '@/data/combos';
import Link from 'next/link';

export default function Combos() {
  return (
    <div className="mm-wrap mm-page">
      <p className="mm-eyebrow">GOOD FOOD IS BETTER SHARED</p>
      <h1>
        More bites.
        <br />
        <em>More happy faces.</em>
      </h1>
      <p className="mm-lead">
        Two simple value combos packed with our fresh steamed, fried, and Kurkure momos — made
        fresh daily at Naya Bazar, Sherghati.
      </p>

      <figure className="mm-combo-banner-frame">
        <img
          src="/images/branding-2026/combo-deals-poster.webp"
          alt="Momo Magic Combo Deals — Single Combo ₹49/- (6 pcs) & Family Combo ₹99/- (12 pcs)"
        />
        <figcaption>
          <span>MOMO COMBO DEALS</span>
          <strong>Single ₹49/- Only · Family ₹99/- Only</strong>
        </figcaption>
      </figure>

      <div className="mm-two mm-packages">
        {combos
          .filter((c) => c.isActive)
          .map((c) => (
            <article key={c.id}>
              <p className="mm-eyebrow">{c.serves}</p>
              <h2>{c.name}</h2>
              <p>{c.description}</p>
              <ul>
                {c.includedItems.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
              <p className="mm-combo-price">₹{c.comboPrice}/- Only</p>
              <Link className="mm-btn" href="/menu">
                Explore full menu ↗
              </Link>
            </article>
          ))}
      </div>
    </div>
  );
}
