'use client'

import { motion } from 'framer-motion'
import { Zap, Github } from 'lucide-react'

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex items-center justify-between px-6 py-4 glass border-b border-zyntra-border relative z-10"
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="relative"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center glow-sm">
            <Zap className="w-4 h-4 text-white" fill="currentColor" />
          </div>
          <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-violet-600 to-purple-800 opacity-30 blur-md" />
        </motion.div>

        <div>
          <h1 className="font-display font-800 text-lg tracking-tight gradient-text-purple leading-none">
            ZyntraChat
          </h1>
          <p className="text-[10px] text-zyntra-muted font-mono tracking-widest uppercase leading-none mt-0.5">
            AI Command Center
          </p>
        </div>
      </div>

      {/* Status indicator */}
      <div className="hidden sm:flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs text-zyntra-muted">
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-emerald-400"
          />
          <span className="font-mono">All systems operational</span>
        </div>

        <div className="flex items-center gap-1 text-xs font-mono text-zyntra-muted">
          <span className="px-2 py-0.5 rounded bg-violet-900/30 border border-violet-700/30 text-violet-400">4</span>
          <span>text</span>
          <span className="px-2 py-0.5 rounded bg-cyan-900/30 border border-cyan-700/30 text-cyan-400 ml-2">3</span>
          <span>image</span>
          <span className="px-2 py-0.5 rounded bg-pink-900/30 border border-pink-700/30 text-pink-400 ml-2">3</span>
          <span>video</span>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg text-zyntra-muted hover:text-zyntra-text hover:bg-white/5 transition-all"
        >
          <Github className="w-4 h-4" />
        </a>
      </div>
    </motion.header>
  )
}
