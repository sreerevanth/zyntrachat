'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Copy, Check, User, Image as ImageIcon, Video, Loader2 } from 'lucide-react'
import { Message } from '@/lib/types'
import { cn } from '@/lib/utils'

interface MessageBubbleProps {
  message: Message
  index: number
}

export function MessageBubble({ message, index }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0 }}
      className={cn(
        'flex gap-3 px-4 group',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold',
        isUser
          ? 'bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white'
          : 'bg-gradient-to-br from-violet-700 to-purple-900 border border-violet-600/40 text-violet-200 glow-sm'
      )}>
        {isUser ? <User className="w-3.5 h-3.5" /> : 'Z'}
      </div>

      {/* Content */}
      <div className={cn(
        'flex flex-col gap-1.5 max-w-[80%]',
        isUser ? 'items-end' : 'items-start'
      )}>
        {/* Provider badge */}
        {!isUser && message.provider && (
          <span className="text-[10px] font-mono text-zyntra-muted/60 px-2 leading-none">
            {message.provider}
          </span>
        )}

        {/* Bubble */}
        <div className={cn(
          'relative px-4 py-3',
          isUser ? 'message-user' : 'message-ai'
        )}>
          {/* Text mode */}
          {message.mode === 'text' && (
            <div className="prose-zyntra">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '')
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={oneDark as any}
                        language={match[1]}
                        PreTag="div"
                        customStyle={{
                          background: 'rgba(7,7,15,0.9)',
                          border: '1px solid rgba(109,40,217,0.2)',
                          borderRadius: '8px',
                          fontSize: '0.82em',
                          margin: '0.5em 0',
                        }}
                        {...props}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    )
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>

              {/* Cursor while streaming */}
              {message.isStreaming && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
                  className="inline-block w-0.5 h-4 bg-violet-400 ml-0.5 align-middle"
                />
              )}
            </div>
          )}

          {/* Image mode */}
          {message.mode === 'image' && (
            <div>
              {message.isStreaming ? (
                <div className="flex items-center gap-3 py-2">
                  <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
                  <div>
                    <p className="text-sm text-zyntra-text">Generating image...</p>
                    <p className="text-xs text-zyntra-muted font-mono">{message.content}</p>
                  </div>
                </div>
              ) : message.mediaUrl ? (
                <div className="space-y-2">
                  <div className="relative rounded-xl overflow-hidden border border-violet-700/30 glow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={message.mediaUrl}
                      alt={message.content}
                      className="max-w-sm w-full rounded-xl"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/512x512/0a0a0f/7c3aed?text=Image+Generated`
                      }}
                    />
                    <div className="absolute inset-0 scan-overlay opacity-30" />
                  </div>
                  <p className="text-xs text-zyntra-muted italic px-1">{message.content}</p>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-zyntra-muted">
                  <ImageIcon className="w-4 h-4" />
                  <span className="text-sm">{message.content}</span>
                </div>
              )}
            </div>
          )}

          {/* Video mode */}
          {message.mode === 'video' && (
            <div>
              {message.isStreaming ? (
                <div className="flex items-center gap-3 py-2">
                  <Loader2 className="w-5 h-5 animate-spin text-pink-400" />
                  <div>
                    <p className="text-sm text-zyntra-text">Generating video...</p>
                    <p className="text-xs text-zyntra-muted font-mono">This may take 1–3 minutes</p>
                  </div>
                </div>
              ) : message.mediaUrl ? (
                <div className="space-y-2">
                  <div className="relative rounded-xl overflow-hidden border border-pink-700/30">
                    <video
                      src={message.mediaUrl}
                      controls
                      autoPlay
                      loop
                      muted
                      className="max-w-sm w-full rounded-xl"
                    />
                  </div>
                  <p className="text-xs text-zyntra-muted italic px-1">{message.content}</p>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-zyntra-muted">
                  <Video className="w-4 h-4" />
                  <span className="text-sm">{message.content}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        {!isUser && !message.isStreaming && message.mode === 'text' && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 text-[11px] text-zyntra-muted hover:text-zyntra-text transition-colors px-2 py-0.5 rounded hover:bg-white/5 opacity-0 group-hover:opacity-100"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </motion.button>
        )}

        {/* Timestamp */}
        <span className="text-[10px] text-zyntra-muted/40 px-2 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </motion.div>
  )
}
