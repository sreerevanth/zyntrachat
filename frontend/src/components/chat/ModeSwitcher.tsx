'use client'

import { motion } from 'framer-motion'
import { MessageSquare, Image, Video } from 'lucide-react'
import { Mode } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ModeSwitcherProps {
  mode: Mode
  onChange: (mode: Mode) => void
  disabled?: boolean
}

const modes = [
  { id: 'text' as Mode, label: 'Text', icon: MessageSquare, desc: 'Chat with AI' },
  { id: 'image' as Mode, label: 'Image', icon: Image, desc: 'Generate images' },
  { id: 'video' as Mode, label: 'Video', icon: Video, desc: 'Generate video' },
]

export function ModeSwitcher({ mode, onChange, disabled }: ModeSwitcherProps) {
  return (
    <div className="flex items-center gap-1.5 p-1 rounded-xl glass border border-zyntra-border">
      {modes.map(({ id, label, icon: Icon, desc }) => (
        <motion.button
          key={id}
          onClick={() => !disabled && onChange(id)}
          whileTap={{ scale: 0.96 }}
          disabled={disabled}
          className={cn(
            'relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group',
            mode === id
              ? 'mode-btn-active text-violet-300'
              : 'text-zyntra-muted hover:text-zyntra-text hover:bg-white/5'
          )}
          title={desc}
        >
          {mode === id && (
            <motion.div
              layoutId="mode-indicator"
              className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-900/50 to-violet-800/30 border border-violet-600/40"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
            />
          )}
          <Icon className="w-3.5 h-3.5 relative z-10 flex-shrink-0" />
          <span className="relative z-10 hidden sm:block">{label}</span>
        </motion.button>
      ))}
    </div>
  )
}
