export default function History({ history, onSelect, onClear }) {
  if (!history.length) {
    return (
      <div className="px-4 py-6 text-center text-text/30 text-xs">
        No scrapes yet. Results will appear here.
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-1 px-2">
        {[...history].reverse().map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-bg transition-colors group"
          >
            <p className="text-text/80 text-xs truncate font-medium group-hover:text-text">
              {item.url.replace(/^https?:\/\//, '')}
            </p>
            <p className="text-text/40 text-xs truncate mt-0.5">{item.prompt}</p>
            <p className="text-text/25 text-xs mt-0.5">
              {new Date(item.timestamp).toLocaleString()}
            </p>
          </button>
        ))}
      </div>

      <div className="px-4 py-3 border-t border-border mt-2">
        <button
          onClick={onClear}
          className="w-full text-center text-text/30 hover:text-red-400 text-xs transition-colors py-1"
        >
          Clear history
        </button>
      </div>
    </div>
  )
}
