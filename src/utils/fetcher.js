export async function fetchPage(url) {
  try {
    const res = await fetch(`https://r.jina.ai/${url}`)
    if (!res.ok) throw new Error('Non-OK response')
    const text = await res.text()
    return text
  } catch {
    throw new Error('Could not fetch page. Try a different URL or check if site is public.')
  }
}
