import type { Context } from '@netlify/functions';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const EXCLUDED_MODEL_KEYWORDS = [
  'image',
  'audio',
  'tts',
  'vision',
  'embedding',
  'aqa',
  'robotics',
  'computer-use',
];

const PREFERRED_FLASH_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-flash-latest',
];

let cachedFlashModel: string | null = null;

interface GeminiModelListItem {
  name?: string;
  supportedGenerationMethods?: string[];
}

function isExcludedModelName(name: string): boolean {
  const lower = name.toLowerCase();
  return EXCLUDED_MODEL_KEYWORDS.some((kw) => lower.includes(kw));
}

async function resolveFlashModel(apiKey: string): Promise<string> {
  if (cachedFlashModel && !isExcludedModelName(cachedFlashModel)) {
    return cachedFlashModel;
  }

  const res = await fetch(`${GEMINI_BASE}/models?key=${encodeURIComponent(apiKey)}`);
  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`Model list failed (HTTP ${res.status}): ${errBody.slice(0, 140)}`);
  }

  const data = (await res.json()) as { models?: GeminiModelListItem[] };
  const models = (data.models ?? []).filter(
    (m) =>
      typeof m.name === 'string' &&
      !isExcludedModelName(m.name) &&
      Array.isArray(m.supportedGenerationMethods) &&
      m.supportedGenerationMethods.includes('generateContent'),
  );

  const flashModels = models.filter((m) => m.name!.toLowerCase().includes('flash'));
  let chosen: string | undefined;

  for (const pref of PREFERRED_FLASH_MODELS) {
    const exact = flashModels.find((m) => m.name === `models/${pref}`);
    if (exact?.name) {
      chosen = exact.name;
      break;
    }
    const partial = flashModels.find((m) => m.name!.includes(pref));
    if (partial?.name) {
      chosen = partial.name;
      break;
    }
  }

  if (!chosen) {
    chosen = flashModels[0]?.name || models[0]?.name;
  }
  if (!chosen) {
    throw new Error('No active standard text Gemini model supporting generateContent found.');
  }

  cachedFlashModel = chosen;
  return chosen;
}

export default async (req: Request, _context: Context) => {
  const apiKey = (Netlify.env.get('GEMINI_API_KEY') ?? '').trim();

  if (req.method === 'GET') {
    return Response.json({ ok: true, configured: Boolean(apiKey) });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  if (!apiKey) {
    return Response.json(
      { error: 'GEMINI_API_KEY is not set in Netlify Environment Variables.' },
      { status: 503 },
    );
  }

  try {
    const payload = (await req.json()) as {
      parts?: Array<Record<string, unknown>>;
      expectJson?: boolean;
    };

    if (!Array.isArray(payload.parts) || payload.parts.length === 0) {
      return Response.json({ error: 'Missing parts array in request body.' }, { status: 400 });
    }

    const modelName = await resolveFlashModel(apiKey);
    const endpoint = `${GEMINI_BASE}/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body: Record<string, unknown> = {
      contents: [{ parts: payload.parts }],
    };
    if (payload.expectJson) {
      body.generationConfig = { responseMimeType: 'application/json' };
    }

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!upstream.ok) {
      const errBody = await upstream.text().catch(() => '');
      if (upstream.status === 400 || upstream.status === 404) {
        cachedFlashModel = null;
      }
      return Response.json(
        { error: `Gemini API HTTP ${upstream.status}: ${errBody.slice(0, 180)}` },
        { status: upstream.status },
      );
    }

    const data = (await upstream.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return Response.json({ error: 'Empty response from Gemini API.' }, { status: 502 });
    }

    return Response.json({
      text,
      modelUsed: modelName.replace('models/', ''),
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'Unexpected Gemini proxy error.' },
      { status: 500 },
    );
  }
};
