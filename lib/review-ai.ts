import crypto from 'crypto';
import { insert, query } from '@/lib/db';
import {
  ACTIVE_DISH_OPTIONS,
  HIGHLIGHT_OPTIONS,
  type ReviewLanguage,
} from '@/lib/review-config';

export { ACTIVE_DISH_OPTIONS, HIGHLIGHT_OPTIONS, type ReviewLanguage };

const STYLE_PERSONAS = [
  'Very crisp 1-sentence casual note written by a college student on a phone.',
  'Warm 2-sentence note mentioning evening snack craving.',
  'Short straightforward note highlighting taste and portion value.',
  'Friendly local note like someone telling a friend in Sherghati.',
  'Enthusiastic yet grounded 1-2 line note (not overly dramatic or salesy).',
  'Simple everyday tone focusing mostly on texture and chutney.',
  'Quick takeaway appreciation note.',
];

// In-memory ring buffer complements DB persistence during transient cold starts / DB errors.
const recentMemoryReviews: string[] = [];

function normalizeForHash(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
}

function sha256(text: string): string {
  return crypto.createHash('sha256').update(normalizeForHash(text)).digest('hex');
}

function tokenSet(text: string): Set<string> {
  return new Set(
    normalizeForHash(text)
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

function similarity(a: string, b: string): number {
  const sa = tokenSet(a);
  const sb = tokenSet(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  return inter / (sa.size + sb.size - inter);
}

function cleanReviewText(raw: string): string {
  let s = raw.trim();
  // Remove surrounding quotes or markdown formatting
  s = s.replace(/^["'`]+|["'`]+$/g, '').trim();
  s = s.replace(/^\*+|\*+$/g, '').trim();
  s = s.replace(/\s+/g, ' ');
  // Block any accidental discontinued menu words
  s = s.replace(/\b(cheese\s*corn|soya|jhol|gravy|soup|pizza)\b/gi, '').replace(/\s{2,}/g, ' ').trim();
  return s;
}

async function ensureReviewTable() {
  try {
    await query(
      `CREATE TABLE IF NOT EXISTS generated_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text_hash TEXT UNIQUE NOT NULL,
        review_text TEXT NOT NULL,
        language TEXT NOT NULL DEFAULT 'hinglish',
        dishes TEXT,
        highlights TEXT,
        provider TEXT,
        model TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`
    );
  } catch {
    // Non-fatal; schema file also creates table.
  }
}

async function getRecentReviews(language: ReviewLanguage, limit = 22): Promise<string[]> {
  try {
    await ensureReviewTable();
    const rows = await query<{ review_text: string }>(
      `SELECT review_text FROM generated_reviews WHERE language = ? ORDER BY id DESC LIMIT ?`,
      [language, limit]
    );
    const dbTexts = rows.map((r) => r.review_text).filter(Boolean);
    return Array.from(new Set(dbTexts)).slice(0, limit);
  } catch {
    return recentMemoryReviews.slice(0, limit);
  }
}

async function saveReview(params: {
  text: string;
  language: ReviewLanguage;
  dishes: string[];
  highlights: string[];
  provider: string;
  model: string;
}): Promise<number | null> {
  const hash = sha256(params.text);
  recentMemoryReviews.unshift(params.text);
  if (recentMemoryReviews.length > 40) recentMemoryReviews.pop();
  try {
    await ensureReviewTable();
    const id = await insert(
      `INSERT OR IGNORE INTO generated_reviews (text_hash, review_text, language, dishes, highlights, provider, model)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        hash,
        params.text,
        params.language,
        params.dishes.join(','),
        params.highlights.join(','),
        params.provider,
        params.model,
      ]
    );
    return id || null;
  } catch {
    return null;
  }
}

function buildPrompts(opts: {
  dishes: string[];
  highlights: string[];
  language: ReviewLanguage;
  recent: string[];
  attemptSeed: number;
}) {
  const persona = STYLE_PERSONAS[Math.floor(Math.random() * STYLE_PERSONAS.length)];
  const avoidSnippets = opts.recent
    .slice(0, 10)
    .map((t, i) => `${i + 1}. "${t.slice(0, 75)}"`)
    .join('\n');

  const langRule =
    opts.language === 'hindi'
      ? 'Write strictly in natural everyday Devanagari Hindi (1–2 short sentences). Avoid English sentences.'
      : opts.language === 'english'
        ? 'Write strictly in plain, natural Indian English (1–2 short sentences). NEVER use Hindi/Hinglish words like aur, hai, tha, kaafi, ekdum, bahut, mast, badiya, yaha, mein, sath.'
        : 'Write strictly in casual, authentic Hinglish (Roman Hindi + light English, 1–2 short sentences).';

  const systemPrompt = [
    'You draft short, natural customer feedback notes for Momo Magic, a 100% pure veg momo stall near Post Office, Naya Bazar, Sherghati (Bihar).',
    'ONLY active menu items exist: Veg Steam, Paneer Steam, Veg Fry, Paneer Fry, Kurkure Veg, Kurkure Paneer, Single Combo (Rs 49), Family Combo (Rs 99).',
    'NEVER mention Soya, Cheese Corn, Gravy, Jhol, Soup, Pizza, cold drinks, or delivery.',
    langRule,
    `Style hint: ${persona}`,
    'Rules: Output ONLY the final review text. No quotes, no hashtags, no emojis overload (0 or 1 max), no bullet points, no "Here is your review", never mention star ratings or AI.',
    'Do not repeat clichés like "best momos in the world" or "must visit paradise". Vary sentence openers and length naturally.',
  ].join(' ');

  const userParts = [
    `Dishes tried: ${opts.dishes.length ? opts.dishes.join(', ') : 'Veg Steam Momos'}`,
    opts.highlights.length ? `Liked: ${opts.highlights.join(', ')}` : 'Liked: fresh taste and chutney',
    `Variation token: ${Date.now().toString(36)}-${opts.attemptSeed}`,
  ];
  if (avoidSnippets) {
    userParts.push(
      `IMPORTANT: Write a completely fresh phrasing and opening. Do NOT copy or closely echo these recent notes:\n${avoidSnippets}`
    );
  }
  return { systemPrompt, userPrompt: userParts.join('\n\n') };
}

async function callGemini(model: string, systemPrompt: string, userPrompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8500);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.98,
            topP: 0.95,
            maxOutputTokens: 130,
          },
        }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const parts: Array<{ text?: string }> = data?.candidates?.[0]?.content?.parts || [];
    const text = cleanReviewText(parts.map((p) => p.text || '').join(''));
    return text.length >= 18 ? text : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callCodeCraft(systemPrompt: string, userPrompt: string): Promise<{ text: string; model: string } | null> {
  const apiKey = process.env.CODECRAFT_API_KEY?.trim();
  if (!apiKey) return null;
  const baseUrl = (process.env.CODECRAFT_BASE_URL || 'https://codecraftapi.com/v1').replace(/\/+$/, '');
  const model = process.env.CODECRAFT_MODEL?.trim() || 'gpt-5.6-luna';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 130,
        temperature: 0.95,
        stream: false,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || '';
    const text = cleanReviewText(raw);
    return text.length >= 18 ? { text, model } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function buildLocalFallback(dishes: string[], highlights: string[], language: ReviewLanguage, recent: string[]): string {
  const dish = dishes[0] || 'Veg Steam Momo';
  const secondDish = dishes[1];
  const dishText = secondDish ? `${dish} aur ${secondDish}` : dish;
  const dishTextEn = secondDish ? `${dish} and ${secondDish}` : dish;

  const pool: Record<ReviewLanguage, string[]> = {
    hinglish: [
      `Yaha ke ${dishText} ka taste kaafi fresh tha, red chutney ke sath mast laga.`,
      `Shaam ko ${dishText} try kiya, garam-garam mila aur flavour ekdum badhiya tha.`,
      `Naya Bazar mein ${dishText} ke liye badiya spot hai, service bhi jaldi mil gayi.`,
      `Aaj ${dish} khaya, stuffing fresh thi aur price ke hisaab se worth hai.`,
      `${dishText} ka texture aur spicy chutney dono pasand aaye, phir se aana hai.`,
      `Dosto ke sath ${dishText} khaya, sabko pasand aaya aur stall bhi saaf tha.`,
    ],
    english: [
      `Tried the ${dishTextEn} today and loved how fresh and hot it was served.`,
      `Good stop near Post Office in Naya Bazar — the ${dishTextEn} paired well with the spicy chutney.`,
      `Quick service and honest taste. The ${dish} was genuinely worth the price.`,
      `Really liked the ${dishTextEn}; neat stall and tasty chutney.`,
      `Simple, clean, and fresh — enjoyed a plate of ${dish} with friends this evening.`,
    ],
    hindi: [
      `यहाँ के ${dishText} ताज़ा और गरमा-गरम मिले, तीखी चटनी के साथ स्वाद बहुत अच्छा लगा।`,
      `नया बाज़ार में ${dish} के लिए बढ़िया जगह है, साफ़-सफ़ाई और सर्विस भी अच्छी है।`,
      `शाम में दोस्तों के साथ ${dishText} खाया, कीमत के हिसाब से बिल्कुल सही लगा।`,
      `${dish} का स्वाद और चटनी दोनों पसंद आए, फिर से आने का मन है।`,
    ],
  };

  const candidates = pool[language] || pool.hinglish;
  const fresh = candidates.filter((c) => recent.every((r) => similarity(c, r) < 0.65));
  const list = fresh.length ? fresh : candidates;
  const pick = list[Math.floor(Math.random() * list.length)];
  if (highlights.length && !pick.toLowerCase().includes('chutney') && language === 'hinglish' && highlights.some((h) => /chutney/i.test(h))) {
    return `${pick} Chutney bhi kaafi teekhi aur tasty thi.`;
  }
  return pick;
}

export async function generateFreshReview(input: {
  dishIds: string[];
  highlightIds: string[];
  language: ReviewLanguage;
}) {
  const start = Date.now();
  const validDishes = ACTIVE_DISH_OPTIONS.filter((d) => input.dishIds.includes(d.id)).map((d) => d.label);
  const dishes = validDishes.length ? validDishes.slice(0, 4) : ['Kurkure Paneer'];
  const validHighlights = HIGHLIGHT_OPTIONS.filter((h) => input.highlightIds.includes(h.id)).map((h) => h.label);
  const recent = await getRecentReviews(input.language, 24);

  const primaryPref = (process.env.REVIEW_AI_PRIMARY || 'gemini').toLowerCase().trim();
  const geminiPrimary = process.env.GEMINI_PRIMARY_MODEL?.trim() || 'gemini-3.1-flash-lite';
  const geminiFallback = process.env.GEMINI_FALLBACK_MODEL?.trim() || 'gemini-3.5-flash-lite';

  type AttemptResult = { text: string; provider: string; model: string } | null;

  const tryChain = async (attemptSeed: number): Promise<AttemptResult> => {
    const { systemPrompt, userPrompt } = buildPrompts({
      dishes,
      highlights: validHighlights,
      language: input.language,
      recent,
      attemptSeed,
    });

    const steps: Array<() => Promise<AttemptResult>> =
      primaryPref === 'codecraft'
        ? [
            async () => {
              const r = await callCodeCraft(systemPrompt, userPrompt);
              return r ? { text: r.text, provider: 'codecraft', model: r.model } : null;
            },
            async () => {
              const t = await callGemini(geminiPrimary, systemPrompt, userPrompt);
              return t ? { text: t, provider: 'gemini', model: geminiPrimary } : null;
            },
            async () => {
              const t = await callGemini(geminiFallback, systemPrompt, userPrompt);
              return t ? { text: t, provider: 'gemini', model: geminiFallback } : null;
            },
          ]
        : [
            async () => {
              const t = await callGemini(geminiPrimary, systemPrompt, userPrompt);
              return t ? { text: t, provider: 'gemini', model: geminiPrimary } : null;
            },
            async () => {
              const t = await callGemini(geminiFallback, systemPrompt, userPrompt);
              return t ? { text: t, provider: 'gemini', model: geminiFallback } : null;
            },
            async () => {
              const r = await callCodeCraft(systemPrompt, userPrompt);
              return r ? { text: r.text, provider: 'codecraft', model: r.model } : null;
            },
          ];

    for (const step of steps) {
      const result = await step();
      if (result) return result;
    }
    return null;
  };

  let chosen: AttemptResult = await tryChain(1);
  let duplicateAvoided = false;

  // Reject near-duplicate against last 24 saved reviews and retry once if needed.
  if (chosen && recent.some((r) => sha256(r) === sha256(chosen!.text) || similarity(r, chosen!.text) > 0.72)) {
    duplicateAvoided = true;
    const retry = await tryChain(2);
    if (retry && recent.every((r) => sha256(r) !== sha256(retry.text))) {
      chosen = retry;
    }
  }

  if (!chosen) {
    chosen = {
      text: buildLocalFallback(dishes, validHighlights, input.language, recent),
      provider: 'local-fallback',
      model: 'smart-combinator',
    };
  }

  const reviewId = await saveReview({
    text: chosen.text,
    language: input.language,
    dishes,
    highlights: validHighlights,
    provider: chosen.provider,
    model: chosen.model,
  });

  return {
    review: chosen.text,
    reviewId,
    provider: chosen.provider,
    model: chosen.model,
    duplicateAvoided,
    latencyMs: Date.now() - start,
  };
}
