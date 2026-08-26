# Rani — Vercel One-Click Phone Deployment

This project is designed for Vercel. It uses Vercel Serverless Functions under `/api`, so no Termux, Node.js or local server is needed on the Android phone.

## Files

- `index.html` — Rani frontend
- `api/chat.js` — secure AI endpoint
- `api/health.js` — deployment health check
- `vercel.json` — Vercel function configuration

## Important security rule

Do NOT put API keys into `index.html`.

Add them in Vercel:
Project → Settings → Environment Variables.

Use:
OPENAI_API_KEY
GEMINI_API_KEY
OPENAI_MODEL (optional)
GEMINI_MODEL (optional)

Then redeploy.

## Phone deployment

1. Create/sign into a Vercel account.
2. Put this folder into a GitHub repository, or import the project into Vercel.
3. Deploy the repository.
4. In Vercel Project → Settings → Environment Variables, add at least one AI key.
5. Redeploy after saving the variables.
6. Open the Vercel URL on Android Chrome.

Vercel runs the `/api/chat` endpoint server-side. The browser never receives the secret environment variable.

## AI fallback

OpenAI is tried first when OPENAI_API_KEY exists.
If OpenAI fails or is unavailable, Gemini is tried automatically when GEMINI_API_KEY exists.

You can configure only Gemini if you prefer.

## Voice

Voice input uses the browser SpeechRecognition API where supported.
Voice output uses browser speechSynthesis.

For microphone access on a public Vercel HTTPS URL, allow microphone permission in Chrome.

## Test

Open:
https://YOUR-VERCEL-DOMAIN/api/health

A healthy deployment returns JSON showing whether the server can see the configured provider variables.

## Note about "one click"

Vercel supports one-click deploys from a repository/template. A ZIP file itself is a project package; it still needs to be imported/uploaded to a repository or deployment flow once. After deployment, using Rani on your phone requires only opening the website—no Termux and no API-key box.
