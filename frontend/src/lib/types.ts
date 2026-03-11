export type Mode = 'text' | 'image' | 'video'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  mode: Mode
  provider?: string
  timestamp: Date
  isStreaming?: boolean
  mediaUrl?: string
}

export interface ChatState {
  messages: Message[]
  isLoading: boolean
  mode: Mode
  currentProvider?: string
}
