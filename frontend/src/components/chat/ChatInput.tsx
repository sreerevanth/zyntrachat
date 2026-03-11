'use client'

import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, Image, Video, MessageSquare } from 'lucide-react'
import { Mode } from '@/lib/types'
import { ModeSwitcher } from './ModeSwitcher'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  onSend: (message: string) => void
  mode: Mode
  onModeChange: (mode: Mode) => void
  isLoading: boolean
}

const placeholders: Record<Mode, string[]> = {
  text: [
    'Ask me anything...',
    'What would you like to explore?',
    'Explain quantum computing...',
    'Write a Python function that...',
    'Help me understand...',
  ],
  image: [
    'A cyberpunk city at night with neon lights...',
    'Abstract digital art with violet and cyan...',
    'A futuristic AI lab interior...',
    'Portrait of a robot in a dark forest...',
    'Geometric patterns in deep space...',
  ],
  video: [
    'Ocean waves crashing at sunset...',
    'A particle explosion in slow motion...',
    'Neon lights flickering in rain...',
    'Abstract fluid simulation...',
    'A drone fly-through of a canyon...',
  ],
}

export function ChatInput({ onSend, mode, onModeChange, isLoading }: ChatInputProps) {
  const [value, setValue] = useState('')
  const [placeholderIdx] = useState(() => Math.floor(Math.random() * 5))
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const placeholder = placeholders[mode][placeholderIdx]

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || isLoading) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }, [value, isLoading, onSend])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value)
    // Auto-resize
    const ta = e.target
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`
  }

  const modeIcons = { text: MessageSquare, image: Image, video: Video }
  const ModeIcon = modeIcons[mode]

  return (
    <div className="px-4 py-4 glass border-t border-zyntra-border">
      {/* Mode info bar */}
      <div className="flex items-center justify-between mb-3">
        <ModeSwitcher mode={mode} onChange={onModeChange} disabled={isLoading} />

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-zyntra-muted/60">
          <Sparkles className="w-3 h-3" />
          <span>Auto-routing enabled</span>
        </div>
      </div>

      {/* Input area */}
      <div className={cn(
        'relative rounded-2xl border transition-all duration-300 zyntra-input',
        'bg-zyntra-surface border-zyntra-border',
      )}>
        {/* Mode indicator strip */}
        <div className={cn(
          'absolute left-0 top-0 bottom-0 w-0.5 rounded-l-2xl transition-colors duration-300',
          mode === 'text' && 'bg-gradient-to-b from-violet-500 to-purple-700',
          mode === 'image' && 'bg-gradient-to-b from-cyan-500 to-blue-700',
          mode === 'video' && 'bg-gradient-to-b from-pink-500 to-rose-700',
        )} />

        <div className="flex items-end gap-3 p-4 pl-5">
          {/* Mode icon */}
          <ModeIcon className={cn(
            'w-4 h-4 flex-shrink-0 mb-1 transition-colors',
            mode === 'text' && 'text-violet-400',
            mode === 'image' && 'text-cyan-400',
            mode === 'video' && 'text-pink-400',
          )} />

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading}
            rows={1}
            className={cn(
              'flex-1 bg-transparent resize-none outline-none text-sm text-zyntra-text',
              'placeholder:text-zyntra-muted/40 leading-relaxed max-h-[200px]',
              'disabled:opacity-50 disabled:cursor-not-allowed font-body'
            )}
          />

          {/* Send button */}
          <AnimatePresence mode="wait">
            <motion.button
              key={isLoading ? 'loading' : 'send'}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={handleSubmit}
              disabled={!value.trim() || isLoading}
              className={cn(
                'flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center',
                'transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed',
                value.trim() && !isLoading
                  ? 'bg-gradient-to-br from-violet-600 to-purple-700 text-white glow-sm hover:glow-md hover:scale-105 active:scale-95'
                  : 'bg-zyntra-border text-zyntra-muted'
              )}
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full"
                />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </motion.button>
          </AnimatePresence>
        </div>
      </div>

      {/* Hint */}
      <p className="text-center text-[10px] text-zyntra-muted/30 font-mono mt-2">
        Enter to send · Shift+Enter for new line · Auto-fallback across {mode === 'text' ? '4' : '3'} providers
      </p>
    </div>
  )
}
