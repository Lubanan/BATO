import React from 'react'
import { cn } from './ui/utils'

interface BatoKidneyLogoProps {
  className?: string
  size?: number
  showWordmark?: boolean
}

export function BatoKidneyLogo({
  className,
  size = 36,
  showWordmark = false,
}: BatoKidneyLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <svg
        aria-label="BATO kidney logo"
        role="img"
        viewBox="0 0 64 64"
        width={size}
        height={size}
      >
        <defs>
          <linearGradient id="batoKidneyGradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#1A56DB" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="white" />
        <path
          d="M26 11c-8 0-14 6-14 15 0 12 7 22 15 28 2.5 1.7 6.2 0 6.2-3.2V31c0-5.4 3.7-9 9.1-9h1.2c2.2 0 3.9-1.7 3.9-3.8C47.5 14.3 37.2 11 29 11h-3z"
          fill="#1A56DB"
        />
        <path
          d="M38 11c8 0 14 6 14 15 0 12-7 22-15 28-2.5 1.7-6.2 0-6.2-3.2V31c0-5.4-3.7-9-9.1-9h-1.2c-2.2 0-3.9-1.7-3.9-3.8C16.5 14.3 26.8 11 35 11h3z"
          fill="#059669"
        />
        <path
          d="M32 24v27"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="32" cy="21" r="3.2" fill="#DC2626" />
        <circle
          cx="32"
          cy="32"
          r="30"
          fill="none"
          stroke="url(#batoKidneyGradient)"
          strokeWidth="2"
        />
      </svg>
      {showWordmark && (
        <span className="text-xl font-extrabold tracking-[0.2em] text-slate-900">
          BATO
        </span>
      )}
    </div>
  )
}
