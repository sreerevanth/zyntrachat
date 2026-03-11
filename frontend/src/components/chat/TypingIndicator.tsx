'use client'

import { motion } from 'framer-motion'

interface TypingIndicatorProps {
  provider?: string
}

export function TypingIndicator({ provider }: TypingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-3 px-4"
    >
      {/* AI Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-700 to-purple-900 border border-violet-600/40 flex items-center justify-center text-xs font-display font-bold text-violet-200 glow-sm">
        Z
      </div>

      {/* Typing bubble */}
      <div className="message-ai px-4 py-3 flex items-center gap-2">
        <div className="flex gap-1.5 items-center">
          <div className="typing-dot w-2 h-2" />
          <div className="typing-dot w-2 h-2" />
          <div className="typing-dot w-2 h-2" />
        </div>
        {provider && provider !== 'fallback' && (
          <span className="text-[10px] font-mono text-zyntra-muted ml-1 opacity-60">
            via {provider}
          </span>
        )}
      </div>
    </motion.div>
  )
}
