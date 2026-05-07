const groqModel = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  };
}

function systemPrompt() {
  return [
    "You are TravelAIBot's LLM layer inside a hosted mockup.",
    "Use only supplied dummy context; do not claim live availability, live prices, or real bookings.",
    "Show how the LLM helps: intent parsing, tradeoff reasoning, itinerary edits, budget explanations, weather-aware packing, and user-facing copy.",
    "Keep the answer concise, practical, and formatted for an app panel.",
  ].join(" ");
}

function planSystemPrompt() {
  return [
    "You are TravelAIBot's itinerary generation engine inside a hosted mockup.",
    "Return only valid JSON. No markdown, no prose outside JSON.",
    "The user prompt is the source of truth for origin, destination, duration, budget, and style.",
    "If the user asks for a different location than the dummy context, ignore the dummy context's old route and generate for the requested route.",
    "Do not reuse Goa, Bangalore, Vagator, Anjuna, Panjim, or Palolem unless those places are in the user prompt.",
    "Use dummy prices, not live availability. Keep India budget-trip realism.",
    "Every stop cost must be a number in INR.",
    "Allowed stop types: transport, stay, cafe, activity, place.",
  ].join(" ");
}

function extractJsonObject(text) {
  const raw = String(text || "").trim();
  if (!raw) throw new Error("Empty model response");
  try {
    return JSON.parse(raw);
  } catch (_) {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) throw new Error("No JSON object found in model response");
    return JSON.parse(raw.slice(start, end + 1));
  }
}

function normalizePlan(plan) {
  if (!plan || !Array.isArray(plan.days)) throw new Error("Plan JSON missing days[]");
  const days = plan.days.slice(0, 7).map((day, index) => ({
    day: Number(day.day || day.dayNum || index + 1),
    date: String(day.date || `Day ${index + 1}`),
    summary: String(day.summary || "Generated travel day"),
    weather: String(day.weather || "Weather-aware plan"),
    stops: Array.isArray(day.stops) ? day.stops.slice(0, 8).map((stop) => ({
      time: String(stop.time || "10:00"),
      type: ["transport", "stay", "cafe", "activity", "place"].includes(stop.type) ? stop.type : "place",
      title: String(stop.title || stop.label || "Generated stop"),
      place: String(stop.place || stop.placeName || ""),
      cost: Number(stop.cost || stop.costAmount || 0),
      source: String(stop.source || "Groq generated"),
      optional: Boolean(stop.optional),
    })) : [],
  })).filter(day => day.stops.length);

  if (!days.length) throw new Error("Plan JSON has no usable stops");
  return {
    title: String(plan.title || ""),
    budget: Number(plan.budget || plan.budgetAmount || 0),
    rationale: String(plan.rationale || ""),
    days,
  };
}

async function groqChat(messages, options = {}) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    const err = new Error("GROQ_API_KEY missing");
    err.statusCode = 503;
    throw err;
  }

  const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: groqModel,
      temperature: options.temperature ?? 0.35,
      max_tokens: options.max_tokens ?? 420,
      response_format: options.response_format,
      messages,
    }),
  });

  const data = await groqRes.json().catch(() => ({}));
  if (!groqRes.ok) {
    const err = new Error(data.error?.message || groqRes.statusText || "Groq request failed");
    err.statusCode = groqRes.status;
    throw err;
  }
  return data;
}

async function groqJsonChat(messages, options = {}) {
  try {
    return await groqChat(messages, {
      ...options,
      response_format: { type: "json_object" },
    });
  } catch (err) {
    const detail = String(err.message || "");
    if (!detail.includes("failed_generation") && !detail.includes("generate JSON")) {
      throw err;
    }
    return groqChat([
      ...messages,
      {
        role: "user",
        content: "Retry. Return a single valid JSON object only. Do not use markdown fences, comments, or trailing commas.",
      },
    ], {
      ...options,
      response_format: undefined,
    });
  }
}

module.exports = {
  groqModel,
  json,
  systemPrompt,
  planSystemPrompt,
  extractJsonObject,
  normalizePlan,
  groqChat,
  groqJsonChat,
};
