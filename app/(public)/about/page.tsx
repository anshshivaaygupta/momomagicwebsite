import Link from 'next/link';

export default function About() {
  return (
    <div className="mm-wrap mm-page">
      <p className="mm-eyebrow">THE STORY BEHIND THE BITES</p>
      <h1>
        Local streets.
        <br />
        <em>Lots of flavour.</em>
      </h1>
      <div className="mm-story mm-section">
        <div className="mm-story-photo">
          <img
            src="/images/real-photo/chef-original.webp"
            alt="Momo Magic chef holding freshly steamed momos"
            style={{ objectPosition: 'center 18%' }}
          />
          <span>OUR LITTLE CORNER OF SHERGHATI</span>
        </div>
        <div>
          <h2>
            Welcome to
            <br />
            Momo Magic.
          </h2>
          <p className="mm-lead">
            You&apos;ll find us in Naya Bazar, near India Post Office in Sherghati. Our menu
            focuses on 6 fresh 100% pure veg favourites — steamed, golden-fried and crunchy
            Kurkure momos with veg and paneer fillings.
          </p>
          <p className="mm-lead">
            Come for a quick half plate (5 pcs), share a full plate (10 pcs) with a friend, or
            grab our value combos starting at ₹49/- Only.
          </p>
          <div className="mm-actions">
            <Link href="/menu" className="mm-btn">
              Meet the menu ↗
            </Link>
            <Link href="/gallery" className="mm-text-link">
              See the stall &amp; food →
            </Link>
          </div>
        </div>
      </div>
      <section className="mm-three mm-section">
        <article className="checkout-panel">
          <p className="mm-eyebrow">01 · THE FILLING</p>
          <h2>Pick your centre.</h2>
          <p className="mm-lead">
            Fresh vegetable crunch or soft, spiced paneer — crafted fresh daily for fast evening
            service with zero compromise on taste.
          </p>
        </article>
        <article className="checkout-panel">
          <p className="mm-eyebrow">02 · THE TEXTURE</p>
          <h2>Set the mood.</h2>
          <p className="mm-lead">
            Keep it soft with steamed momos. Go golden with fried. Or choose Kurkure for a crisp
            crumb coating and a bigger crunch.
          </p>
        </article>
        <article className="checkout-panel">
          <p className="mm-eyebrow">03 · THE MOMENT</p>
          <h2>Make it a ritual.</h2>
          <p className="mm-lead">
            A quick stop after work, a plate shared with friends, or a gathering made a little
            tastier. Find us in Naya Bazar, near Post Office.
          </p>
        </article>
      </section>
      <div className="mm-visit-card">
        <h2>
          One small stop.
          <br />
          Your next favourite bite.
        </h2>
        <Link href="/contact" className="mm-btn">
          Plan your visit ↗
        </Link>
      </div>
    </div>
  );
}
