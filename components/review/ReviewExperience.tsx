'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  ACTIVE_DISH_OPTIONS,
  HIGHLIGHT_OPTIONS,
  GOOGLE_REVIEW_URL,
  type ReviewLanguage,
} from '@/lib/review-config';
import { BUSINESS, whatsappUrl } from '@/lib/business';

export default function ReviewExperience() {
  const [selectedDishes, setSelectedDishes] = useState<string[]>(['kurkure-paneer']);
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([
    'spicy-chutney',
    'crispy-crunch',
  ]);
  const [language, setLanguage] = useState<ReviewLanguage>('hinglish');
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<{ text: string; isError?: boolean } | null>(null);
  const [latencyLabel, setLatencyLabel] = useState<string>('');
  const abortRef = useRef<AbortController | null>(null);
  const initialDoneRef = useRef(false);

  const featuredDish =
    ACTIVE_DISH_OPTIONS.find((d) => d.id === selectedDishes[selectedDishes.length - 1]) ||
    ACTIVE_DISH_OPTIONS[5];

  const fetchFreshReview = useCallback(
    async (dishes: string[], highlights: string[], lang: ReviewLanguage) => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setCopied(false);
      setStatus(null);

      try {
        const res = await fetch('/api/review/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dishes, highlights, language: lang }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (typeof data?.review === 'string' && data.review.trim()) {
          setReviewText(data.review.trim());
          if (typeof data.latencyMs === 'number') {
            setLatencyLabel(`${(data.latencyMs / 1000).toFixed(1)}s`);
          }
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setReviewText(
          lang === 'hindi'
            ? 'यहाँ के मोमोज़ ताज़ा और गरमा-गरम मिले, तीखी चटनी के साथ स्वाद बहुत अच्छा लगा।'
            : lang === 'english'
              ? 'Fresh, hot momos with great spicy chutney. Quick service near Post Office in Naya Bazar.'
              : 'Momo Magic ke momos ekdum fresh aur tasty mile, red chutney ke sath maza aa gaya. Service bhi fast thi.'
        );
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (initialDoneRef.current) return;
    initialDoneRef.current = true;
    fetchFreshReview(selectedDishes, selectedHighlights, language);
  }, [fetchFreshReview, selectedDishes, selectedHighlights, language]);

  function toggleDish(id: string) {
    setSelectedDishes((prev) => {
      const next = prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : prev.length >= 3
          ? [...prev.slice(1), id]
          : [...prev, id];
      fetchFreshReview(next, selectedHighlights, language);
      return next;
    });
  }

  function toggleHighlight(id: string) {
    setSelectedHighlights((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 4
          ? [...prev.slice(1), id]
          : [...prev, id];
      fetchFreshReview(selectedDishes, next, language);
      return next;
    });
  }

  function switchLanguage(nextLang: ReviewLanguage) {
    setLanguage(nextLang);
    fetchFreshReview(selectedDishes, selectedHighlights, nextLang);
  }

  async function copyTextSafe(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async function handleCopyAndOpen() {
    const text = reviewText.trim();
    if (!text) return;

    const ok = await copyTextSafe(text);
    if (ok) {
      setCopied(true);
      setStatus({
        text: 'Copied. Google Reviews is open — paste your note, pick your stars, and post.',
      });
    } else {
      setStatus({
        text: 'Auto-copy was blocked by your browser. Copy the text above and open the direct Google link below.',
        isError: true,
      });
    }

    const win = window.open(GOOGLE_REVIEW_URL, '_blank', 'noopener,noreferrer');
    if (!win) {
      window.location.href = GOOGLE_REVIEW_URL;
    }
  }

  const issueHref = whatsappUrl('Momo Magic Feedback / Suggestion', {
    Location: 'Naya Bazar, Near Post Office, Sherghati',
    Note: 'Hi, I would like to share feedback about my visit.',
  });

  // Use clean studio dish photos matching the site's editorial look
  const studioImageFor = (id: string) =>
    id === 'single-combo' || id === 'family-combo'
      ? '/images/branding-2026/dish-combo-platter.webp'
      : `/images/dishes/${id}.webp`;

  return (
    <div className="mm-review-2026">
      <div className="mm-wrap mm-page">
        <div className="mm-section-head">
          <div>
            <p className="mm-eyebrow">NAYA BAZAR · SHERGHATI · 100% VEG</p>
            <h1>
              Share your <em>experience.</em>
            </h1>
            <p className="mm-lead">
              Select the plates you tried to draft a fresh, editable review — then paste it on
              Google Reviews in seconds.
            </p>
          </div>
          <a
            className="mm-text-link"
            href={BUSINESS.maps}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on Google Maps ↗
          </a>
        </div>

        <div className="checkout-steps" aria-hidden="true">
          <span>01 · Select dishes</span>
          <span>02 · Review &amp; edit draft</span>
          <span>03 · Copy &amp; post on Google</span>
        </div>

        <div className="checkout-layout">
          {/* Left Panel: Selection Controls (native checkout-panel aesthetic) */}
          <section className="checkout-panel mm-review-controls" aria-label="Review preferences">
            <div className="mm-review-block">
              <div className="mm-review-head">
                <p className="mm-eyebrow">01 · WHAT YOU TRIED</p>
                <span>Select up to 3</span>
              </div>
              <div className="mm-review-dish-grid" role="group" aria-label="Dishes tried">
                {ACTIVE_DISH_OPTIONS.map((dish) => {
                  const active = selectedDishes.includes(dish.id);
                  return (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => toggleDish(dish.id)}
                      aria-pressed={active}
                      className={`mm-review-dish ${active ? 'is-active' : ''}`}
                    >
                      <span className="mm-review-thumb">
                        <img src={studioImageFor(dish.id)} alt="" loading="lazy" />
                      </span>
                      <span className="mm-review-dish-text">
                        <strong>{dish.label}</strong>
                        <small>{dish.priceText}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mm-review-block">
              <div className="mm-review-head">
                <p className="mm-eyebrow">02 · WHAT STOOD OUT</p>
                <span>Optional</span>
              </div>
              <div className="mm-tabs" role="group" aria-label="Highlights">
                {HIGHLIGHT_OPTIONS.map((tag) => {
                  const active = selectedHighlights.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleHighlight(tag.id)}
                      aria-pressed={active}
                      className={active ? 'active' : ''}
                    >
                      {language === 'hindi' ? tag.hindi : tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mm-review-block">
              <div className="mm-review-head">
                <p className="mm-eyebrow">03 · LANGUAGE</p>
                <span>Switch tone</span>
              </div>
              <div className="mm-tabs" role="group" aria-label="Review language">
                {(
                  [
                    ['hinglish', 'Hinglish'],
                    ['english', 'English'],
                    ['hindi', 'हिंदी'],
                  ] as const
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => switchLanguage(code)}
                    aria-pressed={language === code}
                    className={language === code ? 'active' : ''}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right Panel: Sticky Draft & Direct Google Action */}
          <aside className="checkout-panel mm-review-draft-panel" aria-label="Generated review draft">
            <div key={featuredDish.id} className="mm-review-featured mm-review-pop">
              <img
                src={studioImageFor(featuredDish.id)}
                alt={featuredDish.label}
                className="mm-review-featured-img"
              />
              <div>
                <p className="mm-eyebrow">SELECTED PLATE</p>
                <h2>{featuredDish.label}</h2>
                <span>
                  {featuredDish.priceText} · 100% Pure Veg
                </span>
              </div>
            </div>

            <div className="mm-review-draft-bar">
              <span className="mm-review-stars" aria-label="5 stars">
                ★★★★★
              </span>
              <button
                type="button"
                className="mm-review-regen"
                onClick={() => fetchFreshReview(selectedDishes, selectedHighlights, language)}
                disabled={loading}
              >
                {loading ? 'Drafting…' : 'New draft ↻'}
              </button>
            </div>

            {loading ? (
              <div className="mm-review-skeleton" role="status" aria-label="Writing fresh draft">
                <span />
                <span />
                <span />
              </div>
            ) : (
              <label className="mm-review-label">
                Editable feedback draft {latencyLabel ? `· ${latencyLabel}` : ''}
                <textarea
                  value={reviewText}
                  onChange={(e) => {
                    setReviewText(e.target.value);
                    setCopied(false);
                  }}
                  rows={4}
                  maxLength={500}
                />
              </label>
            )}

            <button
              type="button"
              className="mm-btn"
              onClick={handleCopyAndOpen}
              disabled={loading || !reviewText.trim()}
            >
              <span>{copied ? 'Copied — open Google again' : 'Copy & open Google Review'}</span>
              <span>↗</span>
            </button>

            {status && (
              <div
                role="status"
                aria-live="polite"
                className={`checkout-alert mm-review-status ${status.isError ? 'is-error' : ''}`}
              >
                {status.text}
              </div>
            )}

            <div className="mm-review-guide">
              <div className="checkout-row">
                <span>01 · Clipboard</span>
                <strong>Auto-copied on click</strong>
              </div>
              <div className="checkout-row">
                <span>02 · Google Maps</span>
                <strong>Paste &amp; select stars</strong>
              </div>
              <div className="checkout-row">
                <span>03 · Optional</span>
                <strong>Edit words anytime</strong>
              </div>
            </div>

            <div className="mm-review-secondary-links">
              <a
                className="mm-text-link"
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Google Review directly ↗
              </a>
              <a
                className="mm-text-link"
                href={issueHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Suggestion? WhatsApp us →
              </a>
            </div>
          </aside>
        </div>

        {/* Native Site Exploration Section */}
        <section className="mm-section mm-review-explore">
          <div className="mm-section-head">
            <div>
              <p className="mm-eyebrow">WHILE YOU ARE HERE</p>
              <h2>
                Explore <em>Momo Magic.</em>
              </h2>
            </div>
            <Link href="/" className="mm-text-link">
              Back to home ↗
            </Link>
          </div>

          <div className="mm-three mm-review-links-grid">
            <Link href="/menu" className="mm-food-card mm-review-link-card">
              <div className="mm-card-copy">
                <p className="mm-eyebrow">01 / MENU</p>
                <h3>Six fresh favourites.</h3>
                <p>Veg and paneer — steamed, golden-fried, or crunchy Kurkure from ₹25.</p>
                <div>
                  <strong>View menu</strong>
                  <span className="mm-round-arrow">↗</span>
                </div>
              </div>
            </Link>

            <Link href="/combo-deals" className="mm-food-card mm-review-link-card">
              <div className="mm-card-copy">
                <p className="mm-eyebrow">02 / COMBOS</p>
                <h3>Simple value deals.</h3>
                <p>Single Combo (6 pcs) at ₹49/- Only and Family Combo (12 pcs) at ₹99/- Only.</p>
                <div>
                  <strong>See combos</strong>
                  <span className="mm-round-arrow">↗</span>
                </div>
              </div>
            </Link>

            <Link href="/order/menu" className="mm-food-card mm-review-link-card">
              <div className="mm-card-copy">
                <p className="mm-eyebrow">03 / ORDER</p>
                <h3>Pick your next plate.</h3>
                <p>Browse half and full plates straight from our Naya Bazar stall menu.</p>
                <div>
                  <strong>Order now</strong>
                  <span className="mm-round-arrow">↗</span>
                </div>
              </div>
            </Link>
          </div>
        </section>
      </div>

      <section className="mm-visit">
        <div className="mm-wrap">
          <div>
            <p className="mm-eyebrow">YOUR EVENING, SORTED</p>
            <h2>Meet you at Momo Magic.</h2>
            <p>Naya Bazar · Near Post Office · Sherghati · 2 PM – 10 PM</p>
          </div>
          <Link href="/" className="mm-btn">
            Back to home <span>↗</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
