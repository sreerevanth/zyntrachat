'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, ChevronDown } from 'lucide-react'
import { Message, Mode } from '@/lib/types'
import { sendTextMessage, generateImage, generateVideo, generateId } from '@/lib/api'
import { MessageBubble } from './MessageBubble'
import { TypingIndicator } from './TypingIndicator'
import { ChatInput } from './ChatInput'
import { WelcomeScreen } from './WelcomeScreen'

export function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [mode, setMode] = useState<Mode>('text')
  const [currentProvider, setCurrentProvider] = useState<string>('')
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback((smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' })
  }, [])

  // Auto-scroll on new messages
  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Track scroll position for scroll-to-bottom button
  const handleScroll = () => {
    if (!scrollRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 200)
  }

  const handleSend = useCallback(async (content: string) => {
    if (isLoading) return

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content,
      mode,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)
    setCurrentProvider('')

    // Add placeholder AI message
    const aiMsgId = generateId()
    const aiMsg: Message = {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      mode,
      timestamp: new Date(),
      isStreaming: true,
    }
    setMessages(prev => [...prev, aiMsg])

    try {
      if (mode === 'text') {
        await sendTextMessage(
          content,
          messages.filter(m => m.mode === 'text'),
          (chunk, provider) => {
            setCurrentProvider(provider)
            setMessages(prev => prev.map(m =>
              m.id === aiMsgId ? { ...m, content: m.content + chunk, provider } : m
            ))
          },
          (provider) => {
            setMessages(prev => prev.map(m =>
              m.id === aiMsgId ? { ...m, isStreaming: false, provider } : m
            ))
            setIsLoading(false)
            setCurrentProvider('')
          },
          (error) => {
            setMessages(prev => prev.map(m =>
              m.id === aiMsgId ? {
                ...m,
                content: `Unable to connect to AI services. Please ensure the backend is running and API keys are configured.\n\nError: ${error}`,
                isStreaming: false,
                provider: 'Error'
              } : m
            ))
            setIsLoading(false)
            setCurrentProvider('')
          }
        )
      } else if (mode === 'image') {
        const result = await generateImage(content)
        setMessages(prev => prev.map(m =>
          m.id === aiMsgId ? {
            ...m,
            content,
            mediaUrl: result.url,
            provider: result.provider,
            isStreaming: false
          } : m
        ))
        setIsLoading(false)
      } else if (mode === 'video') {
        const result = await generateVideo(content)
        setMessages(prev => prev.map(m =>
          m.id === aiMsgId ? {
            ...m,
            content,
            mediaUrl: result.url,
            provider: result.provider,
            isStreaming: false
          } : m
        ))
        setIsLoading(false)
      }
    } catch (error: any) {
      setMessages(prev => prev.map(m =>
        m.id === aiMsgId ? {
          ...m,
          content: `Connection error: ${error.message}. Please check that the backend server is running.`,
          isStreaming: false,
          provider: 'Error'
        } : m
      ))
      setIsLoading(false)
    }
  }, [isLoading, messages, mode])

  const handleWelcomePrompt = useCallback((prompt: string, promptMode: Mode) => {
    setMode(promptMode)
    setTimeout(() => handleSend(prompt), 50)
  }, [handleSend])

  const clearConversation = () => {
    setMessages([])
    setIsLoading(false)
    setCurrentProvider('')
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      {messages.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-4 py-2 border-b border-zyntra-border/50"
        >
          <span className="text-xs text-zyntra-muted font-mono">
            {messages.length} message{messages.length !== 1 ? 's' : ''}
          </span>
          <button
            onClick={clearConversation}
            className="flex items-center gap-1.5 text-xs text-zyntra-muted hover:text-rose-400 transition-colors px-2 py-1 rounded hover:bg-rose-900/20"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </motion.div>
      )}

      {/* Messages area */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto py-4 space-y-4 relative"
      >
        {messages.length === 0 ? (
          <WelcomeScreen onPrompt={handleWelcomePrompt} />
        ) : (
          <>
            <AnimatePresence mode="sync">
              {messages.map((msg, i) => (
                <MessageBubble key={msg.id} message={msg} index={i} />
              ))}
            </AnimatePresence>

            {/* Show typing indicator only when loading and last message isn't streaming */}
            {isLoading && messages[messages.length - 1]?.content === '' && (
              <TypingIndicator provider={currentProvider} />
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Scroll to bottom button */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => scrollToBottom()}
            className="absolute bottom-24 right-6 w-8 h-8 glass rounded-full flex items-center justify-center border border-zyntra-border hover:border-violet-600/50 transition-all glow-sm z-10"
          >
            <ChevronDown className="w-4 h-4 text-zyntra-muted" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        mode={mode}
        onModeChange={setMode}
        isLoading={isLoading}
      />
    </div>
  )
}
