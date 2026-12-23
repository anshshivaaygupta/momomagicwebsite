'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { BUSINESS } from '@/lib/business';
import dynamic from 'next/dynamic';

const MomoWorld = dynamic(() => import('./MomoWorld'), { ssr: false });

export function Tilt({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={'mm-tilt ' + className}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches)
          return;
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform = `perspective(1000px) rotateX(${-(e.clientY - b.top - b.height / 2) / 45}deg) rotateY(${(e.clientX - b.left - b.width / 2) / 45}deg)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = '';
      }}
    >
      {children}
    </div>
  );
}

export default function StreetHome() {
  return (
    <>
      <section className="premium-hero">
        <img
          className="hero-backdrop"
          src="/images/real-photo/stall-front-black.webp"
          alt="Momo Magic cart at Naya Bazar, Near Post Office, Sherghati"
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="steam hero-steam" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="mm-wrap hero-content">
          <p className="mm-eyebrow">SHERGHATI · SMALL BITES, EXTRAORDINARY FLAVOUR</p>
          <h1>
            A little steam.
            <br />
            A lot of <em>magic.</em>
          </h1>
          <p>
            Soft folds. Fiery dips. Unforgettable crunch.
            <br />
            Your street-food ritual, beautifully reimagined.
          </p>
          <div className="mm-actions">
            <Link className="mm-btn" href="/menu">
              Discover the menu <span>↗</span>
            </Link>
            <Link className="mm-text-link" href="/contact">
              Find our cart →
            </Link>
          </div>
          <div className="hero-meta">
            <span>100% vegetarian menu</span>
            <span>Half plates from ₹25</span>
          </div>
        </div>
        <span className="hero-scroll">SCROLL TO TASTE THE MAGIC ↓</span>
      </section>

      <div className="premium-ticker">
        <span>STEAMED TO COMFORT</span>
        <b>✦</b>
        <span>FRIED TO GOLD</span>
        <b>✦</b>
        <span>CRUNCH THAT STAYS WITH YOU</span>
      </div>

      <section className="mm-wrap mm-section">
        <div className="mm-section-head">
          <div>
            <p className="mm-eyebrow">THREE TEXTURES. ONE OBSESSION.</p>
            <h2>
              Follow your <em>craving.</em>
            </h2>
          </div>
          <Link href="/menu" className="mm-text-link">
            All six favourites ↗
          </Link>
        </div>
        <div className="mm-three">
          {[
            {
              id: 'steamed',
              n: 'The delicate classic.',
              d: 'Soft folds. Fresh veg & paneer centres.',
              p: 25,
              img: 'veg-steam',
            },
            {
              id: 'fried',
              n: 'A golden state of mind.',
              d: 'Crisp golden shells. Satisfying bite.',
              p: 30,
              img: 'paneer-fry',
            },
            {
              id: 'kurkure',
              n: 'Turn up the crunch.',
              d: 'Bold texture. Our street-food signature.',
              p: 50,
              img: 'kurkure-veg',
            },
          ].map((x, i) => (
            <Tilt key={x.id}>
              <Link href={'/menu?category=' + x.id} className="mm-food-card">
                <div className="mm-card-image">
                  <img
                    src={'/images/dishes/' + x.img + '.webp'}
                    alt={x.id + ' momos'}
                    loading="lazy"
                    style={{ background: '#fff' }}
                  />
                  <span>
                    0{i + 1} / {x.id.toUpperCase()}
                  </span>
                </div>
                <div className="mm-card-copy">
                  <h3>{x.n}</h3>
                  <p>{x.d}</p>
                  <div>
                    <strong>From ₹{x.p}</strong>
                    <span className="mm-round-arrow">↗</span>
                  </div>
                </div>
              </Link>
            </Tilt>
          ))}
        </div>
      </section>

      <section className="mm-wrap universe-section">
        <MomoWorld />
        <div>
          <p className="mm-eyebrow">A WORLD INSIDE EVERY FOLD</p>
          <h2>
            Small enough
            <br />
            to hold.
            <br />
            <em>Big on feeling.</em>
          </h2>
          <p className="mm-lead">
            Fresh vegetables or creamy paneer. Choose steamed, golden-fried, or crunchy Kurkure
            — served hot with our signature spicy red chutney.
          </p>
          <Link href="/menu" className="mm-btn">
            Find your flavour ↗
          </Link>
        </div>
      </section>

      <section className="mm-wrap mm-story mm-section">
        <div className="mm-story-photo">
          <img
            src="/images/real-photo/chef-original.webp"
            alt="Momo Magic chef holding freshly steamed momos"
            loading="lazy"
            style={{ objectPosition: 'center 18%' }}
          />
          <span>OUR REAL LITTLE CORNER OF SHERGHATI</span>
        </div>
        <div>
          <p className="mm-eyebrow">ROOTED IN THE STREET</p>
          <h2>
            A little cart.
            <br />
            <em>A whole lot of heart.</em>
          </h2>
          <p className="mm-lead">
            Meet us near India Post in Naya Bazar. Come for your usual, stay for another plate.
            This is where our magic happens.
          </p>
          <Link href="/about" className="mm-text-link">
            Our story ↗
          </Link>
        </div>
      </section>

      <section className="mm-wrap mm-two mm-section mm-services">
        <Link href="/catering">
          <p className="mm-eyebrow">GOOD FOOD. GREAT COMPANY.</p>
          <h2>
            Bring the magic
            <br />
            to your gathering.
          </h2>
          <span>Explore catering ↗</span>
        </Link>
        <Link href="/gallery">
          <p className="mm-eyebrow">BEHIND THE BITES</p>
          <h2>
            Real moments.
            <br />
            Fresh from our cart.
          </h2>
          <span>Photos & films ↗</span>
        </Link>
      </section>

      <section className="mm-visit">
        <div className="mm-wrap">
          <div>
            <p className="mm-eyebrow">YOUR EVENING, SORTED</p>
            <h2>Meet you at Momo Magic.</h2>
            <p>Naya Bazar · Near Post Office · Sherghati</p>
          </div>
          <a
            href={BUSINESS.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="mm-btn"
          >
            Get directions ↗
          </a>
        </div>
      </section>
    </>
  );
}
