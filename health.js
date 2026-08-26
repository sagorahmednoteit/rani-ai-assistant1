export default function handler(req, res) {
  res.status(200).json({
    ok: true,
    openai: Boolean(process.env.OPENAI_API_KEY),
    gemini: Boolean(process.env.GEMINI_API_KEY)
  });
}
