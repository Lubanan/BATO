import React from 'react'
import { Globe2 } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'

interface LanguageSwitcherProps {
  compact?: boolean
  className?: string
}

export function LanguageSwitcher({ compact = false, className = '' }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage()
  const copy = getTranslation(language)

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-2 py-1 ${className}`}
    >
      <Globe2 className="w-4 h-4 text-slate-500" />
      {!compact && <span className="text-xs font-semibold text-slate-600">{copy.language.switchLabel}</span>}
      <div className="inline-flex rounded-full border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setLanguage('en')}
          className="px-3 py-1 text-xs font-semibold transition-colors"
          style={{
            minHeight: '32px',
            backgroundColor: language === 'en' ? '#1A56DB' : '#FFFFFF',
            color: language === 'en' ? '#FFFFFF' : '#475569',
          }}
          aria-pressed={language === 'en'}
          aria-label={copy.language.english}
        >
          {copy.language.englishShort}
        </button>
        <button
          type="button"
          onClick={() => setLanguage('tl')}
          className="px-3 py-1 text-xs font-semibold transition-colors"
          style={{
            minHeight: '32px',
            backgroundColor: language === 'tl' ? '#1A56DB' : '#FFFFFF',
            color: language === 'tl' ? '#FFFFFF' : '#475569',
          }}
          aria-pressed={language === 'tl'}
          aria-label={copy.language.tagalog}
        >
          {copy.language.tagalogShort}
        </button>
      </div>
    </div>
  )
}
