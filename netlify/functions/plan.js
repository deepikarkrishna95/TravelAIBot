const { groqModel, groqChat, json, planSystemPrompt, extractJsonObject, normalizePlan } = require("./_groq");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Use POST" });

  try {
    const body = JSON.parse(event.body || "{}");
    const prompt = String(body.prompt || "").slice(0, 4000);
    const context = String(body.context || "").slice(0, 8000);
    const userContent = [
      "Create a generated itinerary JSON for this prompt.",
      `Prompt: ${prompt}`,
      "",
      "Use this schema exactly:",
      `{"title":"string","budget":8000,"rationale":"string","days":[{"day":1,"date":"Thu, 14 May","summary":"string","weather":"string","stops":[{"time":"09:00","type":"transport|stay|cafe|activity|place","title":"string","place":"string","cost":0,"source":"Groq generated","optional":false}]}]}`,
      "",
      "Rules:",
      "- Generate 5 days unless prompt clearly asks otherwise.",
      "- title must match the route/location in the prompt.",
      "- place names must belong to the requested destination/route, not stale dummy context.",
      "- Include transport, stay, cafes/food, places, and activities when requested.",
      "- Respect budget intent, but if prompt asks premium/luxury, costs may exceed budget.",
      "- Use concise names that can render in a UI row.",
      "- Return JSON only.",
      "",
      "Current dummy context:",
      context,
    ].join("\n");

    const data = await groqChat([
      { role: "system", content: planSystemPrompt() },
      { role: "user", content: userContent },
    ], {
      temperature: 0.25,
      max_tokens: 1800,
      response_format: { type: "json_object" },
    });

    const content = data.choices?.[0]?.message?.content || "";
    const plan = normalizePlan(extractJsonObject(content));
    return json(200, { provider: "Groq", model: groqModel, plan });
  } catch (err) {
    return json(err.statusCode || 500, { error: "Plan generation error", detail: err.message, model: groqModel });
  }
};
