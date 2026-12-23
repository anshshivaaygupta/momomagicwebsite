'use client';
import { SOCIAL } from '@/lib/social';
import { BUSINESS, whatsappUrl } from '@/lib/business';

export default function Contact() {
  return (
    <div className="mm-wrap mm-page">
      <p className="mm-eyebrow">COME SAY HELLO</p>
      <h1>
        Your next momo stop.
        <br />
        <em>Naya Bazar.</em>
      </h1>
      <figure className="cinematic-cart">
        <img
          src="/images/real-photo/stall-wide-stand-black.webp"
          alt="Momo Magic cart and standee right beside India Post in Naya Bazar, Sherghati"
        />
        <figcaption>
          OUR ACTUAL CART &amp; STANDEE · RIGHT BESIDE INDIA POST, NAYA BAZAR, SHERGHATI
        </figcaption>
      </figure>
      <div className="review-links">
        <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer">
          Instagram ↗
        </a>
        <a href={SOCIAL.justdial} target="_blank" rel="noopener noreferrer">
          Find us on Justdial ↗
        </a>
        <a href="/review">Leave a Google review ↗</a>
      </div>
      <div className="mm-two mm-section">
        <div className="mm-contact-info">
          <h2>Find the magic.</h2>
          <p className="mm-lead">{BUSINESS.address}</p>
          <a className="mm-btn" href={BUSINESS.maps} target="_blank" rel="noopener noreferrer">
            Open Google Maps ↗
          </a>
          <dl>
            <dt>Call the stall</dt>
            <dd>
              <a href={'tel:+' + BUSINESS.whatsapp}>+91 99559 55191</a>
            </dd>
            <dt>Email us</dt>
            <dd>
              <a href={'mailto:' + BUSINESS.email}>{BUSINESS.email}</a>
            </dd>
            <dt>Planning a visit?</dt>
            <dd>
              2 PM–10 PM, as listed on our Instagram profile. Check Google Maps or call for
              today&apos;s availability.
            </dd>
          </dl>
        </div>
        <iframe
          className="mm-map"
          src={BUSINESS.embed}
          title="Momo Magic location in Sherghati"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <section className="mm-contact-form">
        <div>
          <p className="mm-eyebrow">LET&apos;S TALK MOMOS</p>
          <h2>Got a question?</h2>
          <p>Fill this in to open a WhatsApp message. Our team will help with your enquiry.</p>
        </div>
        <form
          className="mm-form"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            window.location.assign(whatsappUrl('Website enquiry', Object.fromEntries(d)));
          }}
        >
          <label>
            Your name
            <input name="Name" required minLength={2} autoComplete="name" />
          </label>
          <label>
            Mobile number
            <input
              name="Phone"
              type="tel"
              required
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              autoComplete="tel-national"
            />
          </label>
          <label className="mm-full">
            How can we help?
            <textarea name="Message" required rows={3} maxLength={1000} />
          </label>
          <button className="mm-btn mm-full">Continue to WhatsApp ↗</button>
        </form>
      </section>
    </div>
  );
}
