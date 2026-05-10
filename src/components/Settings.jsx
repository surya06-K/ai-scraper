import { useState, useEffect } from 'react'

export default function Settings({ onClose }) {
  const [groqKey, setGroqKey] = useState('')
  const [geminiKey, setGeminiKey] = useState('')
  const [activeLLM, setActiveLLM] = useState('groq')
  const [webhookURL, setWebhookURL] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setGroqKey(localStorage.getItem('groq_api_key') || '')
    setGeminiKey(localStorage.getItem('gemini_api_key') || '')
    setActiveLLM(localStorage.getItem('active_llm') || 'groq')
    setWebhookURL(localStorage.getItem('n8n_webhook_url') || '')
  }, [])

  function save() {
    localStorage.setItem('groq_api_key', groqKey.trim())
    localStorage.setItem('gemini_api_key', geminiKey.trim())
    localStorage.setItem('active_llm', activeLLM)
    localStorage.setItem('n8n_webhook_url', webhookURL.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-surface border border-border rounded-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-text font-semibold text-lg">Settings</h2>
          <button
            onClick={onClose}
            className="text-text/50 hover:text-text transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="space-y-5">
          {/* LLM Toggle */}
          <div>
            <label className="block text-text/60 text-xs uppercase tracking-widest mb-2">
              Active LLM
            </label>
            <div className="flex gap-2">
              {['groq', 'gemini'].map((llm) => (
                <button
                  key={llm}
                  onClick={() => setActiveLLM(llm)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors border ${
                    activeLLM === llm
                      ? 'bg-accent border-accent text-white'
                      : 'bg-transparent border-border text-text/60 hover:border-text/30'
                  }`}
                >
                  {llm === 'groq' ? 'Groq (llama-3.3-70b)' : 'Gemini (2.0-flash)'}
                </button>
              ))}
            </div>
          </div>

          {/* Groq API Key */}
          <div>
            <label className="block text-text/60 text-xs uppercase tracking-widest mb-2">
              Groq API Key
            </label>
            <input
              type="password"
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              placeholder="gsk_..."
              className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-text text-sm placeholder-text/30 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Gemini API Key */}
          <div>
            <label className="block text-text/60 text-xs uppercase tracking-widest mb-2">
              Gemini API Key
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-text text-sm placeholder-text/30 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* n8n Webhook */}
          <div>
            <label className="block text-text/60 text-xs uppercase tracking-widest mb-2">
              n8n Webhook URL
            </label>
            <input
              type="url"
              value={webhookURL}
              onChange={(e) => setWebhookURL(e.target.value)}
              placeholder="https://your-n8n.com/webhook/..."
              className="w-full bg-bg border border-border rounded-lg px-3 py-2.5 text-text text-sm placeholder-text/30 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          <button
            onClick={save}
            className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-lg font-medium text-sm transition-colors"
          >
            {saved ? 'Saved ✓' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  )
}
