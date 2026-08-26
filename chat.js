export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  try {
    const { message, history = [] } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const safeHistory = Array.isArray(history) ? history.slice(-20) : [];
    const system = `You are Rani, a highly capable personal AI assistant. Be accurate, helpful and natural. Answer coding, math, education, writing, planning and general questions. Use the user's language when practical. Do not claim to be human. When giving code, provide complete working code when appropriate.`;

    let reply = "";

    // Provider 1: OpenAI
    if (process.env.OPENAI_API_KEY) {
      try {
        const input = [
          { role: "system", content: system },
          ...safeHistory.map(x => ({
            role: x.role === "assistant" ? "assistant" : "user",
            content: String(x.content || "")
          })),
          { role: "user", content: message }
        ];

        const r = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || "gpt-5-mini",
            input
          })
        });

        const d = await r.json();
        if (r.ok) {
          reply = d.output_text || (d.output || [])
            .flatMap(x => x.content || [])
            .map(x => x.text || "")
            .filter(Boolean).join("\n").trim();
        }
      } catch (_) {}
    }

    // Provider 2: Gemini fallback
    if (!reply && process.env.GEMINI_API_KEY) {
      const contents = [
        ...safeHistory.map(x => ({
          role: x.role === "assistant" ? "model" : "user",
          parts: [{ text: String(x.content || "") }]
        })),
        { role: "user", parts: [{ text: message }] }
      ];

      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
          })
        }
      );

      const d = await r.json();
      if (r.ok) {
        reply = d?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim() || "";
      }
    }

    if (!reply) {
      return res.status(503).json({
        error: "No AI provider is configured or both providers failed."
      });
    }

    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Server error" });
  }
}
