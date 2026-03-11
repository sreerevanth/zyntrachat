'use client'

import { motion } from 'framer-motion'
import { Zap, MessageSquare, Image, Video, ArrowRight } from 'lucide-react'
import { Mode } from '@/lib/types'

interface WelcomeScreenProps {
  onPrompt: (prompt: string, mode: Mode) => void
}

const suggestions = [
  { mode: 'text' as Mode, icon: MessageSquare, color: 'violet', prompt: 'Explain how neural networks learn', label: 'Neural Networks' },
  { mode: 'text' as Mode, icon: MessageSquare, color: 'violet', prompt: 'Write a FastAPI endpoint for user auth', label: 'Code Generation' },
  { mode: 'image' as Mode, icon: Image, color: 'cyan', prompt: 'A cyberpunk city bathed in neon purple rain', label: 'Cyberpunk Art' },
  { mode: 'image' as Mode, icon: Image, color: 'cyan', prompt: 'Abstract geometric AI consciousness visualization', label: 'Abstract AI Art' },
  { mode: 'video' as Mode, icon: Video, color: 'pink', prompt: 'Ocean waves crashing on a stormy shore at dusk', label: 'Ocean Video' },
  { mode: 'video' as Mode, icon: Video, color: 'pink', prompt: 'Particle explosion in slow motion', label: 'Particle FX' },
]

const colorMap = {
  violet: {
    bg: 'bg-violet-900/20',
    border: 'border-violet-700/30',
    icon: 'text-violet-400',
    hover: 'hover:border-violet-600/50 hover:bg-violet-900/30',
    tag: 'bg-violet-900/40 text-violet-300 border-violet-700/30',
  },
  cyan: {
    bg: 'bg-cyan-900/20',
    border: 'border-cyan-700/30',
    icon: 'text-cyan-400',
    hover: 'hover:border-cyan-600/50 hover:bg-cyan-900/30',
    tag: 'bg-cyan-900/40 text-cyan-300 border-cyan-700/30',
  },
  pink: {
    bg: 'bg-pink-900/20',
    border: 'border-pink-700/30',
    icon: 'text-pink-400',
    hover: 'hover:border-pink-600/50 hover:bg-pink-900/30',
    tag: 'bg-pink-900/40 text-pink-300 border-pink-700/30',
  },
}

export function WelcomeScreen({ onPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-12 select-none">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        {/* Animated logo */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="relative inline-flex mb-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-900 flex items-center justify-center glow-md">
            <Zap className="w-8 h-8 text-white" fill="currentColor" />
          </div>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-900 opacity-30 blur-xl scale-110" />
        </motion.div>

        <h2 className="font-display text-4xl font-800 gradient-text mb-3 tracking-tight">
          ZyntraChat
        </h2>
        <p className="text-zyntra-muted text-base max-w-md mx-auto leading-relaxed">
          One interface. Every AI model. Automatic failover keeps you generating — always.
        </p>

        {/* Model stack badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
          {['DeepSeek-V3', 'Llama 3.3', 'Qwen 2.5', 'FLUX.1', 'SD 3.5', 'CogVideoX'].map((m, i) => (
            <motion.span
              key={m}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="px-2.5 py-1 text-[11px] font-mono rounded-full border border-zyntra-border text-zyntra-muted bg-zyntra-surface"
            >
              {m}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* Suggestions grid */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-2xl"
      >
        {suggestions.map(({ mode, icon: Icon, color, prompt, label }, i) => {
          const c = colorMap[color as keyof typeof colorMap]
          return (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.06 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onPrompt(prompt, mode)}
              className={`text-left p-4 rounded-xl border ${c.bg} ${c.border} ${c.hover} transition-all duration-200 group`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <Icon className={`w-4 h-4 ${c.icon} flex-shrink-0 mt-0.5`} />
                <ArrowRight className="w-3 h-3 text-zyntra-muted/30 group-hover:text-zyntra-muted/70 transition-colors" />
              </div>
              <p className="text-xs font-semibold text-zyntra-text/80 font-display mb-1.5">{label}</p>
              <p className="text-[11px] text-zyntra-muted/60 leading-relaxed line-clamp-2">{prompt}</p>
              <span className={`mt-2 inline-block text-[10px] px-2 py-0.5 rounded border font-mono ${c.tag}`}>
                {mode}
              </span>
            </motion.button>
          )
        })}
      </motion.div>
    </div>
  )
}
