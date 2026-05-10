import { useState, useEffect } from 'react'
import Settings from './components/Settings'
import Scraper from './components/Scraper'
import Output from './components/Output'
import History from './components/History'

const HISTORY_KEY = 'scraper_history'

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []
  } catch {
    return []
  }
}

export default function App() {
  const [showSettings, setShowSettings] = useState(false)
  const [history, setHistory] = useState(loadHistory)
  const [currentResult, setCurrentResult] = useState(null)
  const [currentInfo, setCurrentInfo] = useState(null)
  const [activeLLM, setActiveLLM] = useState(
    () => localStorage.getItem('active_llm') || 'groq',
  )

  useEffect(() => {
    const sync = () => setActiveLLM(localStorage.getItem('active_llm') || 'groq')
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function handleResult({ url, prompt, result, templateUsed, llmUsed, timestamp }) {
    setCurrentResult(result)
    setCurrentInfo({ url, prompt, templateUsed, llmUsed, timestamp })

    const entry = {
      id: Date.now(),
      url,
      prompt,
      result,
      templateUsed,
      llmUsed,
      timestamp,
    }
    const updated = [...history, entry].slice(-100)
    setHistory(updated)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
  }

  function selectHistory(item) {
    setCurrentResult(item.result)
    setCurrentInfo({
      url: item.url,
      prompt: item.prompt,
      templateUsed: item.templateUsed,
      llmUsed: item.llmUsed,
      timestamp: item.timestamp,
    })
  }

  function clearHistory() {
    setHistory([])
    localStorage.removeItem(HISTORY_KEY)
  }

  function openSettings() {
    setShowSettings(true)
    setActiveLLM(localStorage.getItem('active_llm') || 'groq')
  }

  return (
    <div className="min-h-screen bg-bg font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-text font-semibold text-sm tracking-tight">AI Scraper</span>
          <span className="text-text/30 text-xs">@justautomatex</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-text/40 text-xs">
            {activeLLM === 'groq' ? 'Groq · llama-3.3-70b' : 'Gemini · 2.0-flash'}
          </span>
          <button
            onClick={openSettings}
            className="text-text/50 hover:text-text text-xs border border-border hover:border-text/30 px-3 py-1.5 rounded-lg transition-colors"
          >
            Settings
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 border-r border-border flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <p className="text-text/40 text-xs uppercase tracking-widest">History</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            <History history={history} onSelect={selectHistory} onClear={clearHistory} />
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">
            {/* Scraper */}
            <section>
              <Scraper onResult={handleResult} />
            </section>

            {/* Output */}
            {currentResult && currentInfo && (
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <p className="text-text/40 text-xs uppercase tracking-widest">Result</p>
                  <span className="text-text/25 text-xs">
                    {currentInfo.llmUsed} · {currentInfo.templateUsed}
                  </span>
                </div>
                <Output result={currentResult} scrapeInfo={currentInfo} />
              </section>
            )}
          </div>
        </main>
      </div>

      {showSettings && (
        <Settings
          onClose={() => {
            setShowSettings(false)
            setActiveLLM(localStorage.getItem('active_llm') || 'groq')
          }}
        />
      )}
    </div>
  )
}
