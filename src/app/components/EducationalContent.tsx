import React, { useState } from 'react'
import { LucideIcon } from 'lucide-react'
import { ChevronDown, Info, Heart, Activity, Shield } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'

const sectionIcons: Record<string, LucideIcon> = {
  'what-is-ckd': Info,
  causes: Activity,
  symptoms: Heart,
  prevention: Shield,
}

export function EducationalContent() {
  const [expanded, setExpanded] = useState<string | null>(null)
  const { language } = useLanguage()
  const copy = getTranslation(language)
  const educationalSections = copy.educational.sections

  return (
    <div className="mt-2">
      <h2 className="text-2xl font-bold mb-4 text-slate-900">
        {copy.educational.heading}
      </h2>

      {educationalSections.map((section) => {
        const IconComponent = sectionIcons[section.id] ?? Info
        const isOpen = expanded === section.id
        return (
          <div
            key={section.id}
            className="bato-card mb-2 overflow-hidden border border-slate-200 bg-white"
          >
            <button
              className="w-full flex items-center justify-between gap-3 px-4 py-4 text-left hover:bg-slate-50 transition-colors"
              style={{ minHeight: '64px' }}
              onClick={() => setExpanded(isOpen ? null : section.id)}
            >
              <div className="flex items-center gap-3">
                <IconComponent className="w-6 h-6 shrink-0" style={{ color: '#1A56DB' }} />
                <span className="text-lg font-semibold text-slate-900">{section.title}</span>
              </div>
              <ChevronDown
                className="w-5 h-5 text-slate-500 shrink-0 transition-transform"
                style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-4 pt-1 border-t border-slate-100 bg-slate-50/55">
                <p
                  className="text-base text-slate-700"
                  style={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}
                >
                  {section.content}
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
