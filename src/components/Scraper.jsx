import { useState } from 'react'
import templates from '../utils/templates'
import { fetchPage } from '../utils/fetcher'
import { runGroq, runGemini } from '../utils/llm'

export default function Scraper({ onResult }) {
  const [url, setUrl] = useState('')
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState('')
  const [error, setError] = useState('')
  const [activeTemplate, setActiveTemplate] = useState(null)

  function applyTemplate(t) {
    setPrompt(t.prompt)
    setActiveTemplate(t.id)
  }

  function handlePromptChange(e) {
    setPrompt(e.target.value)
    setActiveTemplate(null)
  }

  async function scrape() {
    setError('')
    const cleanURL = url.trim()
    const cleanPrompt = prompt.trim()

    if (!cleanURL) return setError('Enter a URL to scrape.')
    if (!cleanPrompt) return setError('Enter a prompt or choose a template.')

    const activeLLM = localStorage.getItem('active_llm') || 'groq'
    const groqKey = localStorage.getItem('groq_api_key') || ''
    const geminiKey = localStorage.getItem('gemini_api_key') || ''

    if (activeLLM === 'groq' && !groqKey)
      return setError('Groq API key not set. Open Settings to add it.')
    if (activeLLM === 'gemini' && !geminiKey)
      return setError('Gemini API key not set. Open Settings to add it.')

    try {
      setLoading('Fetching page...')
      const pageContent = await fetchPage(cleanURL)

      setLoading(`Extracting with ${activeLLM === 'groq' ? 'Groq' : 'Gemini'}...`)
      const result =
        activeLLM === 'groq'
          ? await runGroq(cleanPrompt, pageContent, groqKey)
          : await runGemini(cleanPrompt, pageContent, geminiKey)

      const usedTemplate = activeTemplate
        ? templates.find((t) => t.id === activeTemplate)?.label || 'custom'
        : 'custom'

      onResult({
        url: cleanURL,
        prompt: cleanPrompt,
        result,
        templateUsed: usedTemplate,
        llmUsed: activeLLM,
        timestamp: new Date().toISOString(),
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading('')
    }
  }

  return (
    <div className="space-y-5">
      {/* Templates */}
      <div>
        <p className="text-text/50 text-xs uppercase tracking-widest mb-2">Quick Templates</p>
        <div className="flex flex-wrap gap-2">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => applyTemplate(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeTemplate === t.id
                  ? 'bg-accent border-accent text-white'
                  : 'bg-transparent border-border text-text/70 hover:border-accent/60 hover:text-text'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* URL */}
      <div>
        <label className="block text-text/50 text-xs uppercase tracking-widest mb-2">URL</label>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/product"
          className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-text text-sm placeholder-text/30 focus:outline-none focus:border-accent transition-colors"
          onKeyDown={(e) => e.key === 'Enter' && scrape()}
        />
      </div>

      {/* Prompt */}
      <div>
        <label className="block text-text/50 text-xs uppercase tracking-widest mb-2">Prompt</label>
        <textarea
          value={prompt}
          onChange={handlePromptChange}
          placeholder="Describe what to extract..."
          rows={3}
          className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-text text-sm placeholder-text/30 focus:outline-none focus:border-accent transition-colors resize-none"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-900/20 border border-red-800/40 rounded-lg px-3 py-2.5 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Scrape Button */}
      <button
        onClick={scrape}
        disabled={!!loading}
        className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            {loading}
          </>
        ) : (
          'Scrape'
        )}
      </button>
    </div>
  )
}
