# AI Scraper — Project Context

## What This Is
A personal AI web scraping tool built for @justautomatex
(Surya). Uses Jina Reader + Groq/Gemini to extract
structured data from any public URL using natural
language prompts. Built as a standalone React+Vite app.

## Owner
Surya — freelance automation developer, n8n specialist,
India. Brand: @justautomatex

## Core Architecture
- Frontend only, no backend
- Jina Reader handles page fetching (no proxy needed)
- Groq or Gemini handles extraction (user switches)
- All config stored in localStorage
- No database — session + localStorage only

## LLM Providers
- Groq: llama-3.3-70b-versatile (fast, preferred)
- Gemini: gemini-2.0-flash (fallback/alternative)
- Switchable via toggle in Settings
- API keys stored in localStorage, never hardcoded

## Adding New Templates
Templates live in src/utils/templates.js as an array.
To add a new template, add one object:
{ id, label, icon, prompt }
No other files need changing.

## n8n Webhook Payload Format
Always send this exact structure — never change it:
{
  "source_url": "https://...",
  "prompt": "user's prompt",
  "extracted_data": { ...JSON result... },
  "template_used": "PriceRadar or custom",
  "llm_used": "groq or gemini",
  "timestamp": "ISO string",
  "status": "success or error"
}

## Error Handling Rules
- Jina fetch fails → "Could not fetch page.
  Try a different URL or check if site is public."
- LLM returns invalid JSON → show raw text +
  "Could not parse as JSON. Try rephrasing prompt."
- Webhook POST fails → "Data extracted but webhook
  delivery failed. Copy JSON manually."

## Style Guide
- Background: #1A1714
- Accent: #6B7C35
- Text: #DDD4C0
- Font: DM Sans
- Minimal UI — work tool, not a demo

## Future Features To Add Later
- Bulk URL mode (multiple URLs, one prompt)
- Scheduled scraping via n8n cron trigger
- Direct Google Sheets export
- Python FastAPI wrapper for n8n HTTP node
- New templates: Justdial, IndiaMART, Nykaa, Meesho
