import React from 'react'
import { AlertCircle } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'

export function MedicalDisclaimer() {
  const { language } = useLanguage()
  const copy = getTranslation(language)

  return (
    <div
      className="mt-6 flex gap-3 rounded p-4"
      style={{
        backgroundColor: '#FFF4E5',
        border: '1px solid #FFB74D',
        fontSize: '0.95rem',
      }}
    >
      <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#ED6C02' }} />
      <p>
        <strong>{copy.disclaimer.title}</strong> {copy.disclaimer.body}
      </p>
    </div>
  )
}
