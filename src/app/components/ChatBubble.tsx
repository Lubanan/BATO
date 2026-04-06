import React, { ReactNode } from 'react'
import { motion } from 'motion/react'
import { User } from 'lucide-react'
import { BatoKidneyLogo } from './BatoKidneyLogo'

interface ChatBubbleProps {
  message: string | ReactNode
  isBot: boolean
  delay?: number
  isTyping?: boolean
}

export function ChatBubble({
  message,
  isBot,
  delay = 0,
  isTyping = false,
}: ChatBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={`flex gap-3 mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      {isBot && (
        <div className="flex items-center justify-center rounded-full shrink-0 bg-white border border-slate-200 p-0.5 shadow-sm">
          <BatoKidneyLogo size={34} />
        </div>
      )}

      <div
        className="px-4 py-3"
        style={{
          maxWidth: '75%',
          backgroundColor: isBot ? '#F1F5F9' : '#1A56DB',
          color: isBot ? '#1a1a1a' : '#ffffff',
          borderRadius: isBot ? '10px 12px 12px 12px' : '12px 10px 12px 12px',
          border: isBot ? '1px solid rgba(148, 163, 184, 0.3)' : '1px solid #1A56DB',
          boxShadow: '0 10px 20px -18px rgba(15, 23, 42, 0.45)',
        }}
      >
        <div className="text-base leading-relaxed">
          {isTyping ? (
            <div className="flex items-center gap-1.5 py-1">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          ) : (
            message
          )}
        </div>
      </div>

      {!isBot && (
        <div
          className="flex items-center justify-center rounded-full shrink-0"
          style={{ width: 36, height: 36, backgroundColor: '#059669' }}
        >
          <User className="w-5 h-5 text-white" />
        </div>
      )}
    </motion.div>
  )
}
