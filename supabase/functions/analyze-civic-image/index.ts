// Supabase Edge Function: analyze-civic-image
//
// Secure backend for CivicLens AI image analysis. The Google Gemini API key is
// read from the function's environment (`GEMINI_API_KEY` secret) and never
// exposed to the browser. The browser calls this function with an authenticated
// Supabase session; `verify_jwt` is left enabled so only signed-in users can use it.
//
// Request  (POST JSON): { imageBase64: string, mimeType: string }
// Response (JSON):      { category, subcategory, title, description, priority, confidence, recommendedAction }

import 'jsr:@supabase/functions-js/edge-runtime.d.ts';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/** Civic categories the app understands — kept in sync with src/types/index.ts. */
const CATEGORIES = [
  'Road Damage',
  'Waste Management',
  'Streetlight Problems',
  'Water Leakage',
  'Damaged Footpaths',
  'Drainage Problems',
  'Public Infrastructure',
  'Other',
] as const;

const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

const GEMINI_MODEL = Deno.env.get('GEMINI_MODEL');
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

// Gemini model names are retired over time and older models become unavailable
// to new projects. Use the configured model when set, otherwise try the model
// Google currently recommends for new projects first, then other fast flash
// models as fallbacks (a retired/unknown model answers 404 and we move on).
const MODEL_CANDIDATES: string[] = GEMINI_MODEL
  ? [GEMINI_MODEL]
  : ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];

// Confirm at boot whether the function is configured, without ever printing the key.
console.log('[analyze-civic-image] boot', {
  hasApiKey: Boolean(GEMINI_API_KEY),
  models: MODEL_CANDIDATES,
});

const PROMPT = `You are CivicLens, an assistant that classifies civic infrastructure issues from a single photograph submitted by a citizen.

Identify the most likely civic issue in the image. Focus on: potholes, damaged roads and road surfaces, garbage, overflowing bins and fly-tipping, broken or unlit streetlights, water leakage and pipe bursts, damaged or uneven footpaths, blocked drains and flooding, and other public infrastructure problems.

Rules:
- Choose exactly one "category" from the allowed list.
- If the image does not clearly show a civic issue, is too blurry, dark or obstructed, or shows unrelated or unsupported content, use category "Other" and set confidence below 40.
- "confidence" is an integer from 0 to 100 describing how certain you are of the classification.
- "title" is a short citizen-facing headline of at most 12 words.
- "description" is one to three sentences describing only what is actually visible. Do not invent details.
- "recommendedAction" is a concise, practical next step for the city team.
- Do not include personal information. Return only the structured JSON.`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: [...CATEGORIES] },
    subcategory: { type: 'string' },
    title: { type: 'string' },
    description: { type: 'string' },
    priority: { type: 'string', enum: [...PRIORITIES] },
    confidence: { type: 'integer' },
    recommendedAction: { type: 'string' },
  },
  required: [
    'category',
    'subcategory',
    'title',
    'description',
    'priority',
    'confidence',
    'recommendedAction',
  ],
};

interface AnalysisResult {
  category: string;
  subcategory: string;
  title: string;
  description: string;
  priority: string;
  confidence: number;
  recommendedAction: string;
}

/** Neutral, low-confidence result used when the image cannot be interpreted. */
function unclearResult(message: string): AnalysisResult {
  return {
    category: 'Other',
    subcategory: 'Unclassified issue',
    title: 'Civic issue needs review',
    description: message,
    priority: 'medium',
    confidence: 0,
    recommendedAction: 'Send to the general triage queue for manual review.',
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

const asString = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** Parse JSON defensively — returns null instead of throwing on invalid input. */
function safeJson(text: string): Record<string, unknown> | null {
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Turn a Gemini error into a concise, citizen-safe message (never includes the key). */
function describeGeminiFailure(status: number, raw: string): string {
  const lower = raw.toLowerCase();
  if (status === 400 && (lower.includes('api key') || lower.includes('api_key'))) {
    return 'The AI service rejected its API key. Please check the GEMINI_API_KEY server secret.';
  }
  if (status === 400) {
    return 'The AI service rejected the request. Please try again.';
  }
  if (status === 401 || status === 403) {
    return 'The AI service denied access. Please check the GEMINI_API_KEY secret and that the Generative Language API is enabled.';
  }
  if (status === 404) {
    return `No supported AI model was found (tried: ${MODEL_CANDIDATES.join(', ')}). Please check the GEMINI_MODEL secret.`;
  }
  if (status === 429) {
    return 'The AI service is rate limited right now. Please try again in a moment.';
  }
  if (status >= 500) {
    return 'The AI service is temporarily unavailable. Please try again.';
  }
  return `AI analysis failed (${status}). Please try again.`;
}

function normalise(raw: Record<string, unknown>): AnalysisResult {
  const category = (CATEGORIES as readonly string[]).includes(asString(raw.category))
    ? asString(raw.category)
    : 'Other';
  const priority = (PRIORITIES as readonly string[]).includes(asString(raw.priority))
    ? asString(raw.priority)
    : 'medium';
  const confidenceValue = typeof raw.confidence === 'number' && Number.isFinite(raw.confidence)
    ? raw.confidence
    : 0;
  const subcategory = asString(raw.subcategory) || 'Unclassified issue';

  return {
    category,
    subcategory,
    title: asString(raw.title) || `${subcategory} reported`,
    description:
      asString(raw.description) || 'The AI could not produce a description for this image.',
    priority,
    confidence: Math.max(0, Math.min(100, Math.round(confidenceValue))),
    recommendedAction:
      asString(raw.recommendedAction) || 'Send to the general triage queue for manual review.',
  };
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }
  if (!GEMINI_API_KEY) {
    return json({ error: 'AI analysis is not configured on the server.' }, 503);
  }

  let body: { imageBase64?: unknown; mimeType?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid request payload.' }, 400);
  }

  let imageBase64 = asString(body.imageBase64);
  const mimeType = asString(body.mimeType) || 'image/jpeg';

  if (!imageBase64) {
    return json({ error: 'An image is required for analysis.' }, 400);
  }
  if (!mimeType.startsWith('image/')) {
    return json({ error: 'Only image files can be analysed.' }, 415);
  }
  // Accept data URLs as well as bare base64.
  if (imageBase64.startsWith('data:')) {
    const comma = imageBase64.indexOf(',');
    imageBase64 = comma === -1 ? '' : imageBase64.slice(comma + 1);
    if (!imageBase64) {
      return json({ error: 'An image is required for analysis.' }, 400);
    }
  }

  // Deriving a structured result from one photo does not need "thinking".
  // Disabling it keeps the response fast; if a model rejects the option we
  // automatically retry without it, so latency never costs correctness.
  const buildRequestBody = (disableThinking: boolean): string => {
    const generationConfig: Record<string, unknown> = {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    };
    if (disableThinking) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }
    return JSON.stringify({
      contents: [
        {
          parts: [
            { text: PROMPT },
            { inline_data: { mime_type: mimeType, data: imageBase64 } },
          ],
        },
      ],
      generationConfig,
    });
  };

  const fastBody = buildRequestBody(true);
  const plainBody = buildRequestBody(false);

  let geminiText = '';
  let usedModel = '';
  let failureStatus = 0;
  let failureText = '';
  const startedAt = Date.now();

  outer: for (const model of MODEL_CANDIDATES) {
    for (const requestBody of [fastBody, plainBody]) {
      let response: Response;
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: requestBody }
        );
      } catch (err) {
        console.error('[analyze-civic-image] Gemini request failed:', err);
        continue outer; // network hiccup — try the next candidate model
      }

      const responseText = await response.text();
      if (response.ok) {
        geminiText = responseText;
        usedModel = model;
        break outer;
      }

      failureStatus = response.status;
      failureText = responseText;
      // Log the real reason server-side so failures are diagnosable from the logs.
      console.error(
        `[analyze-civic-image] Gemini model "${model}" responded ${response.status}:`,
        responseText.slice(0, 600)
      );

      // 404 = retired/unknown model, 429/503 = transient overload. In every case
      // moving straight to the next candidate model is the fastest route to a
      // working analysis, so retry against the next model rather than giving up.
      if (response.status === 404 || response.status === 429 || response.status === 503) {
        continue outer;
      }
      // Some models reject "thinking budget 0" — retry the same model without it.
      if (response.status === 400 && requestBody === fastBody) continue;
      continue outer; // anything else — try the next candidate, else fail below
    }
  }

  if (!usedModel) {
    return json({ error: describeGeminiFailure(failureStatus, failureText) }, 502);
  }

  console.log(
    `[analyze-civic-image] analysed with "${usedModel}" in ${Date.now() - startedAt}ms`
  );

  const payload = safeJson(geminiText) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  } | null;
  const parts = payload?.candidates?.[0]?.content?.parts;
  const text: string = Array.isArray(parts)
    ? parts.map((part) => part.text ?? '').join('')
    : '';

  if (!text) {
    // No candidates usually means the content was blocked or could not be analysed.
    console.error('[analyze-civic-image] Gemini returned no text:', geminiText.slice(0, 600));
    return json(unclearResult('The image could not be analysed. Please try a clearer photograph.'));
  }

  const parsed = safeJson(text);
  if (!parsed) {
    console.error('[analyze-civic-image] Gemini text was not valid JSON:', text.slice(0, 600));
    return json(unclearResult('The AI response could not be read. Please try again.'));
  }

  return json(normalise(parsed));
});
