import { NextRequest, NextResponse } from 'next/server';
import {
  ACTIVE_DISH_OPTIONS,
  HIGHLIGHT_OPTIONS,
  type ReviewLanguage,
} from '@/lib/review-config';
import { generateFreshReview } from '@/lib/review-ai';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Simple in-memory per-IP rate limit to protect AI quota (25 requests / 10 min).
const buckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = buckets.get(ip);
  if (!entry || now > entry.resetAt) {
    buckets.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 25;
}

const VALID_DISH_IDS = new Set(ACTIVE_DISH_OPTIONS.map((d) => d.id));
const VALID_HIGHLIGHT_IDS = new Set<string>(HIGHLIGHT_OPTIONS.map((h) => h.id));
const VALID_LANGS = new Set<ReviewLanguage>(['hinglish', 'english', 'hindi']);

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Thoda ruk kar phir try karein (too many requests).' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawDishes = Array.isArray(body?.dishes) ? body.dishes : [];
    const rawHighlights = Array.isArray(body?.highlights) ? body.highlights : [];
    const rawLang = typeof body?.language === 'string' ? body.language.toLowerCase() : 'hinglish';

    const dishIds = rawDishes
      .filter((id: unknown): id is string => typeof id === 'string' && VALID_DISH_IDS.has(id))
      .slice(0, 4);

    const highlightIds = rawHighlights
      .filter((id: unknown): id is string => typeof id === 'string' && VALID_HIGHLIGHT_IDS.has(id))
      .slice(0, 4);

    const language: ReviewLanguage = VALID_LANGS.has(rawLang as ReviewLanguage)
      ? (rawLang as ReviewLanguage)
      : 'hinglish';

    const result = await generateFreshReview({
      dishIds,
      highlightIds,
      language,
    });

    return NextResponse.json(result, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('Review generation failed:', err);
    return NextResponse.json(
      { error: 'Could not generate feedback right now. Please try again.' },
      { status: 500 }
    );
  }
}
