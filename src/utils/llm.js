// Groq free tier: ~12k TPM. System+prompt ~200 tokens, leaves ~28k chars safe for page content.
const GROQ_MAX_CHARS = 28000
// Gemini 2.0 flash has a large context window — no truncation needed, but cap at 100k to be safe.
const GEMINI_MAX_CHARS = 100000

function stripFences(text) {
  return text.replace(/^```[a-z]*\n?/i, '').replace(/```$/i, '').trim()
}

function parseJSON(text) {
  const cleaned = stripFences(text)
  try {
    return { data: JSON.parse(cleaned), raw: null }
  } catch {
    return { data: null, raw: cleaned }
  }
}

export async function runGroq(prompt, pageContent, apiKey) {
  const content = pageContent.length > GROQ_MAX_CHARS ? pageContent.slice(0, GROQ_MAX_CHARS) : pageContent
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      temperature: 0,
      messages: [
        {
          role: 'system',
          content:
            'You are a data extraction AI. Extract the requested information from the provided webpage content. Return ONLY valid JSON, no explanation, no markdown, no code blocks.',
        },
        {
          role: 'user',
          content: `${prompt}\n\n${content}`,
        },
      ],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Groq API error: ${res.status}`)
  }

  const json = await res.json()
  const text = json.choices[0].message.content
  return parseJSON(text)
}

export async function runGemini(prompt, pageContent, apiKey) {
  const content = pageContent.length > GEMINI_MAX_CHARS ? pageContent.slice(0, GEMINI_MAX_CHARS) : pageContent
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are a data extraction AI. Extract the requested information from the provided webpage content. Return ONLY valid JSON, no explanation, no markdown, no code blocks.\n\n${prompt}\n\n${content}`,
              },
            ],
          },
        ],
      }),
    },
  )

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Gemini API error: ${res.status}`)
  }

  const json = await res.json()
  const text = json.candidates[0].content.parts[0].text
  return parseJSON(text)
}
