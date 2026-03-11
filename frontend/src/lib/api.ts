import { Message, Mode } from './types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function sendTextMessage(
  message: string,
  history: Message[],
  onChunk: (chunk: string, provider: string) => void,
  onDone: (provider: string) => void,
  onError: (error: string) => void
) {
  try {
    const conversationHistory = history
      .filter(m => !m.isStreaming)
      .map(m => ({ role: m.role, content: m.content }))

    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        mode: 'text',
        conversation_history: conversationHistory,
        stream: true,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()

    if (!reader) throw new Error('No response body')

    let finalProvider = 'AI'

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value, { stream: true })
      const lines = text.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.done) {
              finalProvider = data.provider || finalProvider
              onDone(finalProvider)
            } else if (data.content) {
              finalProvider = data.provider || finalProvider
              onChunk(data.content, finalProvider)
            }
          } catch {
            // ignore parse errors
          }
        }
      }
    }
  } catch (error: any) {
    onError(error.message || 'Connection failed')
  }
}

export async function generateImage(prompt: string): Promise<{ url: string; provider: string }> {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: prompt, mode: 'image', stream: false }),
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data = await response.json()
  return { url: data.response, provider: data.provider || 'Image AI' }
}

export async function generateVideo(prompt: string): Promise<{ url: string; provider: string }> {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: prompt, mode: 'video', stream: false }),
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data = await response.json()
  return { url: data.response, provider: data.provider || 'Video AI' }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
