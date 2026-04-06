import React from 'react'
import { motion } from 'motion/react'
import { CheckCircle, AlertTriangle } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'

interface RiskIndicatorProps {
  riskTier: 'negative' | 'positive'
  score: number
}

export function RiskIndicator({ riskTier, score }: RiskIndicatorProps) {
  const { language } = useLanguage()
  const copy = getTranslation(language)

  const config = {
    negative: {
      color: '#059669',
      bgColor: '#ECFDF5',
      label: copy.riskIndicator.negative.label,
      icon: CheckCircle,
      description: copy.riskIndicator.negative.description,
      scoreRange: copy.riskIndicator.negative.scoreRange,
    },
    positive: {
      color: '#DC2626',
      bgColor: '#FEF2F2',
      label: copy.riskIndicator.positive.label,
      icon: AlertTriangle,
      description: copy.riskIndicator.positive.description,
      scoreRange: copy.riskIndicator.positive.scoreRange,
    },
  }

  const { color, bgColor, label, icon: Icon, description, scoreRange } = config[riskTier]

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
    >
      <div
        className="bato-card p-8 text-center border"
        style={{
          backgroundColor: bgColor,
          border: `2px solid ${color}`,
        }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="flex justify-center mb-4"
        >
          <div
            className="w-32 h-32 rounded-full flex items-center justify-center"
            style={{ backgroundColor: color }}
          >
            <Icon className="w-16 h-16 text-white" />
          </div>
        </motion.div>

        <div
          className="inline-block px-6 py-2 rounded-full mb-4"
          style={{ backgroundColor: color }}
        >
          <span className="text-white" style={{ fontSize: '1.25rem', fontWeight: 600 }}>
            {label}
          </span>
        </div>

        <div className="text-2xl font-bold mb-2" style={{ color }}>
          {copy.riskIndicator.yourScore.replace('{{score}}', String(score))}
        </div>

        <div className="text-lg mb-3 text-gray-600">{scoreRange}</div>

        <p className="text-base text-gray-700">{description}</p>
      </div>
    </motion.div>
  )
}
