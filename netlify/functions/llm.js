const { groqModel, groqChat, json, systemPrompt } = require("./_groq");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Use POST" });

  try {
    const body = JSON.parse(event.body || "{}");
    const prompt = String(body.prompt || "").slice(0, 4000);
    const context = String(body.context || "").slice(0, 8000);
    const userContent = [
      `User input: ${prompt || "Explain this TravelAIBot screen."}`,
      "",
      "Dummy app context:",
      context,
    ].join("\n");

    const data = await groqChat([
      { role: "system", content: systemPrompt() },
      { role: "user", content: userContent },
    ]);

    return json(200, {
      provider: "Groq",
      model: groqModel,
      content: data.choices?.[0]?.message?.content || "",
    });
  } catch (err) {
    return json(err.statusCode || 500, { error: "Groq proxy error", detail: err.message, model: groqModel });
  }
};
