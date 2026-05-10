import { useState } from 'react'

function flattenToRows(data) {
  if (Array.isArray(data)) return data
  if (typeof data === 'object' && data !== null) return [data]
  return []
}

function toCSV(rows) {
  if (!rows.length) return ''
  const keys = Array.from(new Set(rows.flatMap(Object.keys)))
  const header = keys.join(',')
  const lines = rows.map((row) =>
    keys
      .map((k) => {
        const v = row[k] ?? ''
        const s = typeof v === 'object' ? JSON.stringify(v) : String(v)
        return `"${s.replace(/"/g, '""')}"`
      })
      .join(','),
  )
  return [header, ...lines].join('\n')
}

export default function Output({ result, scrapeInfo }) {
  const [view, setView] = useState('table')
  const [copyLabel, setCopyLabel] = useState('Copy')
  const [webhookStatus, setWebhookStatus] = useState('')

  if (!result) return null

  const { data, raw } = result
  const rows = data ? flattenToRows(data) : []
  const keys = rows.length ? Array.from(new Set(rows.flatMap(Object.keys))) : []
  const csvContent = toCSV(rows)

  function copyToClipboard() {
    const text = data ? JSON.stringify(data, null, 2) : raw
    navigator.clipboard.writeText(text).then(() => {
      setCopyLabel('Copied!')
      setTimeout(() => setCopyLabel('Copy'), 1500)
    })
  }

  function downloadCSV() {
    if (!csvContent) return
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scrape-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function sendToN8n() {
    const webhookURL = localStorage.getItem('n8n_webhook_url') || ''
    if (!webhookURL) {
      setWebhookStatus('No webhook URL set. Open Settings.')
      return
    }

    const payload = {
      source_url: scrapeInfo.url,
      prompt: scrapeInfo.prompt,
      extracted_data: data || {},
      template_used: scrapeInfo.templateUsed,
      llm_used: scrapeInfo.llmUsed,
      timestamp: scrapeInfo.timestamp,
      status: data ? 'success' : 'error',
    }

    try {
      setWebhookStatus('Sending...')
      const res = await fetch(webhookURL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error()
      setWebhookStatus('Sent to n8n ✓')
    } catch {
      setWebhookStatus('Data extracted but webhook delivery failed. Copy JSON manually.')
    }
    setTimeout(() => setWebhookStatus(''), 4000)
  }

  return (
    <div className="space-y-4">
      {/* View toggle + actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex gap-1 bg-bg border border-border rounded-lg p-1">
          {['table', 'json', 'csv'].map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                view === v ? 'bg-accent text-white' : 'text-text/60 hover:text-text'
              }`}
            >
              {v.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex gap-2 ml-auto flex-wrap">
          <button
            onClick={copyToClipboard}
            className="px-3 py-1.5 text-xs border border-border rounded-lg text-text/70 hover:text-text hover:border-text/30 transition-colors"
          >
            {copyLabel}
          </button>
          {rows.length > 0 && (
            <button
              onClick={downloadCSV}
              className="px-3 py-1.5 text-xs border border-border rounded-lg text-text/70 hover:text-text hover:border-text/30 transition-colors"
            >
              Download CSV
            </button>
          )}
          <button
            onClick={sendToN8n}
            className="px-3 py-1.5 text-xs bg-accent/20 border border-accent/40 rounded-lg text-accent hover:bg-accent/30 transition-colors"
          >
            Send to n8n
          </button>
        </div>
      </div>

      {/* Webhook status */}
      {webhookStatus && (
        <div
          className={`text-xs px-3 py-2 rounded-lg border ${
            webhookStatus.includes('failed') || webhookStatus.includes('No webhook')
              ? 'bg-red-900/20 border-red-800/40 text-red-400'
              : 'bg-accent/10 border-accent/30 text-accent'
          }`}
        >
          {webhookStatus}
        </div>
      )}

      {/* Raw text warning */}
      {raw && !data && (
        <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg px-3 py-2 text-yellow-400 text-xs">
          Could not parse as JSON. Try rephrasing prompt.
        </div>
      )}

      {/* Content */}
      <div className="border border-border rounded-lg overflow-hidden">
        {view === 'table' && (
          <>
            {rows.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-bg border-b border-border">
                      {keys.map((k) => (
                        <th
                          key={k}
                          className="text-left px-4 py-2.5 text-text/50 text-xs uppercase tracking-wide font-medium whitespace-nowrap"
                        >
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={i} className="border-b border-border/50 last:border-0 hover:bg-bg/50">
                        {keys.map((k) => (
                          <td key={k} className="px-4 py-2.5 text-text/80 text-xs max-w-xs">
                            <span className="block truncate">
                              {row[k] == null
                                ? '—'
                                : typeof row[k] === 'object'
                                ? JSON.stringify(row[k])
                                : String(row[k])}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <pre className="p-4 text-text/70 text-xs whitespace-pre-wrap font-mono overflow-x-auto">
                {raw || JSON.stringify(data, null, 2)}
              </pre>
            )}
          </>
        )}

        {view === 'json' && (
          <pre className="p-4 text-text/80 text-xs whitespace-pre-wrap font-mono overflow-x-auto max-h-96">
            {data ? JSON.stringify(data, null, 2) : raw}
          </pre>
        )}

        {view === 'csv' && (
          <pre className="p-4 text-text/80 text-xs whitespace-pre-wrap font-mono overflow-x-auto max-h-96">
            {csvContent || (raw ? raw : 'No tabular data to convert.')}
          </pre>
        )}
      </div>
    </div>
  )
}
