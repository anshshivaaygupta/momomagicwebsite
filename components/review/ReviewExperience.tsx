'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ACTIVE_DISH_OPTIONS,
  HIGHLIGHT_OPTIONS,
  GOOGLE_REVIEW_URL,
  type ReviewLanguage,
} from '@/lib/review-config';
import { BUSINESS, whatsappUrl } from '@/lib/business';
import { SOCIAL } from '@/lib/social';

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
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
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
            ? 'यहाँ के मोमोज़ बहुत ताज़ा और गरमा-गरम मिले, तीखी चटनी के साथ स्वाद लाजवाब लगा।'
            : lang === 'english'
              ? 'Hot, fresh momos with really tasty spicy chutney. Quick service near Post Office in Naya Bazar.'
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

  // Auto-generate a fresh draft immediately on load so customer has zero waiting friction.
  useEffect(() => {
    if (initialDoneRef.current) return;
    initialDoneRef.current = true;
    fetchFreshReview(selectedDishes, selectedHighlights, language);
  }, [fetchFreshReview, selectedDishes, selectedHighlights, language]);

  function toggleDish(id: string) {
    setSelectedDishes((prev) => {
      let next: string[];
      if (prev.includes(id)) {
        next = prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      } else {
        next = prev.length >= 3 ? [...prev.slice(1), id] : [...prev, id];
      }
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
      // Fall through to execCommand fallback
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

    // Open Google review directly in click gesture to avoid mobile popup blockers
    const ok = await copyTextSafe(text);
    if (ok) {
      setCopied(true);
      setStatus({
        text: 'Copied! Google Reviews khul gaya — bas Paste karein, stars dein & Post karein.',
      });
    } else {
      setStatus({
        text: 'Auto-copy blocked hua — box se text copy karein aur neeche Google link kholein.',
        isError: true,
      });
    }

    const win = window.open(GOOGLE_REVIEW_URL, '_blank', 'noopener,noreferrer');
    if (!win) {
      window.location.href = GOOGLE_REVIEW_URL;
    }
  }

  const issueHref = whatsappUrl('Momo Magic Feedback / Suggestion', {
    Place: 'Naya Bazar, Near Post Office, Sherghati',
    Message: 'Hi, I wanted to share feedback about my visit.',
  });

  return (
    <>
      <div className="mm26-wave-top" aria-hidden="true" />
      <div className="mm26-gold-rule" aria-hidden="true" />

      <div className="mm26-shell">
        {/* Top Brand Bar */}
        <motion.header
          className="mm26-topbar"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <Link href="/" className="mm26-brand-lockup">
            <span className="mm26-logo-badge">
              <img src="/images/brand/logo.webp" alt="Momo Magic" />
            </span>
            <span className="mm26-brand-meta">
              <strong>Momo Magic</strong>
              <span>Naya Bazar • Sherghati</span>
            </span>
          </Link>

          <span className="mm26-veg-pill">
            <span className="mm26-veg-box" aria-hidden="true">
              <i />
            </span>
            100% PURE VEG
          </span>
        </motion.header>

        {/* Hero Card synced with Selected Dish Cutout */}
        <motion.section
          className="mm26-hero-card"
          initial={{ opacity: 0, y: 16, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mm26-hero-ribbon" aria-hidden="true" />
          <div className="mm26-hero-grid">
            <div>
              <span className="mm26-eyebrow">⚡ 10-Second Review</span>
              <h1 className="mm26-hero-title">
                Bite into
                <span>Happiness!</span>
              </h1>
              <p className="mm26-hero-sub">
                Jo momo khaya usko tap karein — fresh feedback note ready milega. Chahein to
                apne words me edit bhi kar sakte hain.
              </p>
            </div>

            <div className="mm26-plate-stage">
              <div className="mm26-plate-halo" aria-hidden="true" />
              <AnimatePresence mode="wait">
                <motion.img
                  key={featuredDish.id}
                  src={featuredDish.image}
                  alt={featuredDish.label}
                  className="mm26-plate-img"
                  initial={{ opacity: 0, scale: 0.86, rotate: -6 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.9, rotate: 6 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
              <span className="mm26-plate-tag">
                {featuredDish.label} • {featuredDish.priceText}
              </span>
            </div>
          </div>
        </motion.section>

        {/* Interactive Review Builder Card */}
        <motion.main
          className="mm26-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Step 1: Dishes */}
          <div className="mm26-step-head">
            <span className="mm26-step-title">
              <i className="mm26-step-num">1</i>
              Kya try kiya?
            </span>
            <span className="mm26-step-hint">Up to 3</span>
          </div>

          <div className="mm26-dish-grid" role="group" aria-label="Select dishes you tried">
            {ACTIVE_DISH_OPTIONS.map((dish) => {
              const selected = selectedDishes.includes(dish.id);
              return (
                <motion.button
                  key={dish.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleDish(dish.id)}
                  className={`mm26-dish-chip ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                >
                  <span className="mm26-dish-thumb">
                    <img src={dish.image} alt="" loading="lazy" />
                  </span>
                  <span className="mm26-dish-copy">
                    <strong>{dish.label}</strong>
                    <small>
                      {dish.hindiLabel} · {dish.priceText}
                    </small>
                  </span>
                  <span className="mm26-dish-check" aria-hidden="true">
                    ✓
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Step 2: Highlights */}
          <div className="mm26-step-head">
            <span className="mm26-step-title">
              <i className="mm26-step-num">2</i>
              Kya pasand aaya?
            </span>
            <span className="mm26-step-hint">Tap highlights</span>
          </div>

          <div className="mm26-pill-wrap" role="group" aria-label="Select highlights">
            {HIGHLIGHT_OPTIONS.map((tag) => {
              const selected = selectedHighlights.includes(tag.id);
              return (
                <motion.button
                  key={tag.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleHighlight(tag.id)}
                  className={`mm26-tag-pill ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                >
                  {language === 'hindi' ? tag.hindi : tag.label}
                </motion.button>
              );
            })}
          </div>

          {/* Step 3: Language */}
          <div className="mm26-lang-row" role="group" aria-label="Choose review language">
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
                className={`mm26-lang-btn ${language === code ? 'is-active' : ''}`}
                aria-pressed={language === code}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Live Review Draft */}
          <div className="mm26-draft-box">
            <div className="mm26-draft-top">
              <span className="mm26-stars" aria-label="5 stars">
                ★★★★★
              </span>
              <button
                type="button"
                className="mm26-refresh-btn"
                onClick={() => fetchFreshReview(selectedDishes, selectedHighlights, language)}
                disabled={loading}
              >
                {loading ? 'Writing…' : '↻ Naya Likho'}
              </button>
            </div>

            {loading ? (
              <div className="mm26-shimmer" aria-live="polite" aria-label="Generating fresh review">
                <span />
                <span />
                <span />
              </div>
            ) : (
              <textarea
                aria-label="Your review text (editable)"
                className="mm26-textarea"
                value={reviewText}
                onChange={(e) => {
                  setReviewText(e.target.value);
                  setCopied(false);
                }}
                maxLength={500}
                rows={3}
              />
            )}

            <div className="mm26-draft-meta">
              <span>Fresh draft · Unique har baar</span>
              <span>{latencyLabel ? `Ready in ${latencyLabel}` : 'Tap to edit'}</span>
            </div>
          </div>

          {/* Big Primary Action CTA */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={handleCopyAndOpen}
            disabled={loading || !reviewText.trim()}
            className={`mm26-cta ${copied ? 'is-copied' : ''}`}
          >
            {copied ? '✓ Copied! Google Reviews Kholein' : 'Copy & Open Google Review ↗'}
          </motion.button>

          <div className="mm26-steps-strip" aria-hidden="true">
            <div className="mm26-mini-step">
              <b>1.</b> Auto Copy
            </div>
            <div className="mm26-mini-step">
              <b>2.</b> Google pe Paste
            </div>
            <div className="mm26-mini-step">
              <b>3.</b> Stars & Post
            </div>
          </div>

          <AnimatePresence>
            {status && (
              <motion.div
                role="status"
                aria-live="polite"
                className={`mm26-status ${status.isError ? 'is-error' : ''}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
              >
                {status.text}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mm26-sub-links">
            <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">
              Direct Google Review ↗
            </a>
            <a href={issueHref} target="_blank" rel="noopener noreferrer">
              Issue / Suggestion? WhatsApp
            </a>
          </div>
        </motion.main>

        {/* Authentic Trust Strip with Real Chef Photo */}
        <motion.section
          className="mm26-trust-strip"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45 }}
        >
          <div className="mm26-trust-avatar">
            <img src="/images/real-photo/chef-original.webp" alt="Momo Magic team chef" loading="lazy" />
          </div>
          <div>
            <strong>Thank You for Visiting Us!</strong>
            <p>
              Fresh batches daily · 2 PM – 10 PM · Near India Post, Naya Bazar, Sherghati.
              Aapka feedback humari team ka morale badhata hai.
            </p>
          </div>
        </motion.section>

        {/* 2026 Six-Dish Banner Showcase */}
        <motion.div
          className="mm26-banner-preview"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
        >
          <img
            src="/images/branding-2026/banner-front.webp"
            alt="Momo Magic 6 core dishes: Veg Steam, Veg Fry, Paneer Steam, Paneer Fry, Kurkure Veg, Kurkure Paneer"
            loading="lazy"
          />
        </motion.div>

        {/* Website Discovery Bento */}
        <section aria-label="Explore Momo Magic website">
          <div className="mm26-explore-head">
            <h2>Explore Momo Magic</h2>
            <span>Visit full site →</span>
          </div>

          <div className="mm26-explore-grid">
            <Link href="/menu" className="mm26-nav-tile is-primary">
              <span className="mm26-tile-icon" aria-hidden="true">
                🥟
              </span>
              <strong>Full Menu</strong>
              <small>6 Fresh Dishes · ₹25 se start</small>
            </Link>

            <Link href="/order/menu" className="mm26-nav-tile">
              <span className="mm26-tile-icon" aria-hidden="true">
                🛍️
              </span>
              <strong>Order Now</strong>
              <small>Pick your plate & combo</small>
            </Link>

            <Link href="/combo-deals" className="mm26-nav-tile">
              <span className="mm26-tile-icon" aria-hidden="true">
                🎉
              </span>
              <strong>Combo Deals</strong>
              <small>Single ₹49 • Family ₹99</small>
            </Link>

            <Link href="/" className="mm26-nav-tile">
              <span className="mm26-tile-icon" aria-hidden="true">
                🏠
              </span>
              <strong>Home Page</strong>
              <small>Story, Gallery & Location</small>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="mm26-footer">
          <div>
            <strong>100% Pure Veg</strong> · FSSAI Lic. <code>20424201001152</code>
          </div>
          <div>
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer">
              @momo_magic01
            </a>{' '}
            ·{' '}
            <a href={`tel:+${BUSINESS.whatsapp}`}>+91 99559 55191</a> ·{' '}
            <a href={BUSINESS.maps} target="_blank" rel="noopener noreferrer">
              Maps ↗
            </a>
          </div>
          <div>Naya Bazar, Near Post Office, Sherghati, Bihar 824211</div>
        </footer>
      </div>
    </>
  );
}
