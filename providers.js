// Model providers. Every provider listed here is free to access for anyone:
// Google AI Studio's free tier and Groq's free tier (open-weight models).
// There is no paid provider in this list, by design (Equal Access AI Policy).
export const PROVIDERS = [
  {
    id: "none",
    label_en: "No model (rule engine only)",
    label_ar: "من غير موديل (محرك قواعد)",
    needsKey: false,
    freePlan: "n/a - runs on the user's device",
    note_en: "Zero network, zero cost. Used as the fallback whenever a model fails validation.",
    note_ar: "بدون إنترنت وبدون تكلفة. بيشتغل كخطة بديلة لو الموديل رجّع كلام مش صالح.",
  },
  {
    id: "gemini",
    label_en: "Google AI Studio — Gemini (free tier)",
    label_ar: "Google AI Studio — Gemini (باقة مجانية)",
    needsKey: true,
    freePlan: "Google AI Studio free tier",
    defaultModel: "gemini-2.5-flash",
    endpoint: (model) => `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    docs: "https://ai.google.dev/gemini-api/docs/pricing",
  },
  {
    id: "groq",
    label_en: "Groq — Llama (open weights, free tier)",
    label_ar: "Groq — Llama (open weights، باقة مجانية)",
    needsKey: true,
    freePlan: "Groq free tier, open-weight model",
    defaultModel: "llama-3.3-70b-versatile",
    endpoint: () => "https://api.groq.com/openai/v1/chat/completions",
    docs: "https://console.groq.com/docs/rate-limits",
  },
];

export function getProvider(id) {
  return PROVIDERS.find((p) => p.id === id) || PROVIDERS[0];
}

export async function callModel({ provider, apiKey, model, system, user, fetchImpl, timeoutMs = 45000 }) {
  const p = getProvider(provider);
  if (!p.needsKey) throw new Error("no-model provider cannot be called");
  if (!apiKey) throw new Error("missing API key for " + p.id);
  const doFetch = fetchImpl || (typeof fetch !== "undefined" ? fetch : null);
  if (!doFetch) throw new Error("no fetch available in this environment");
  const chosenModel = (model && model.trim()) || p.defaultModel;

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    let res;
    if (p.id === "gemini") {
      res = await doFetch(p.endpoint(chosenModel), {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
        }),
        signal: controller ? controller.signal : undefined,
      });
    } else {
      res = await doFetch(p.endpoint(chosenModel), {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: chosenModel,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
        signal: controller ? controller.signal : undefined,
      });
    }
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`${p.id} HTTP ${res.status}: ${text.slice(0, 400)}`);
    }
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`${p.id} returned non-JSON HTTP body: ${text.slice(0, 200)}`);
    }
    let content = "";
    let usage = null;
    if (p.id === "gemini") {
      content = (json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts || [])
        .map((x) => x.text || "")
        .join("");
      usage = json.usageMetadata || null;
    } else {
      content = (json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content) || "";
      usage = json.usage || null;
    }
    return { content, usage, model: chosenModel, provider: p.id };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function parseJsonLoose(text) {
  if (!text) throw new Error("empty model response");
  let t = String(text).trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const first = t.indexOf("{");
  const last = t.lastIndexOf("}");
  if (first >= 0 && last > first) t = t.slice(first, last + 1);
  return JSON.parse(t);
}
