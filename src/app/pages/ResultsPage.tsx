import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { ArrowLeft, Home, Calendar, CheckCircle, AlertTriangle } from 'lucide-react'
import { useAssessments } from '../contexts/AssessmentContext'
import { useLanguage } from '../contexts/LanguageContext'
import { RiskIndicator } from '../components/RiskIndicator'
import { EducationalContent } from '../components/EducationalContent'
import { MedicalDisclaimer } from '../components/MedicalDisclaimer'
import { getTranslation } from '../i18n/translations'
import { LanguageSwitcher } from '../components/LanguageSwitcher'

const referenceLinks: Record<string, string> = {
  'PSN': 'https://www.psn.org.ph/clinical-practice-guidelines/',
  'PSN Clinical Practice Guidelines': 'https://www.psn.org.ph/clinical-practice-guidelines/',
  'DOH Philippines': 'https://doh.gov.ph/',
  'WHO': 'https://www.who.int/health-topics/chronic-kidney-disease',
  'WHO Global Action Plan 2013-2030': 'https://www.who.int/publications/i/item/9789241506236',
  'WHO Global Action Plan 2013–2030': 'https://www.who.int/publications/i/item/9789241506236',
  'KDIGO 2024': 'https://kdigo.org/guidelines/ckd-evaluation-and-management/',
  'SCORED - Bang et al., 2007': 'https://pubmed.ncbi.nlm.nih.gov/17325296/',
  'SCORED — Bang et al., 2007': 'https://pubmed.ncbi.nlm.nih.gov/17325296/',
  'PhilHealth Circular': 'https://www.philhealth.gov.ph/circulars/',
}

const getReferenceUrl = (source: string) => {
  return referenceLinks[source] ?? `https://www.google.com/search?q=${encodeURIComponent(`${source} CKD`)}`
}

export function ResultsPage() {
  const { timestamp } = useParams<{ timestamp: string }>()
  const navigate = useNavigate()
  const { getAssessmentById } = useAssessments()
  const { language } = useLanguage()
  const copy = getTranslation(language)
  const [assessment] = useState(getAssessmentById(timestamp || ''))

  useEffect(() => {
    if (!assessment) {
      navigate('/dashboard')
    }
  }, [assessment, navigate])

  if (!assessment) return null

  const recommendations = {
    negative: {
      title: copy.results.maintainTitle,
      icon: CheckCircle,
      color: '#059669',
      emoji: '🟢',
      items: copy.results.recommendations.negative,
    },
    positive: {
      title: copy.results.actionTitle,
      icon: AlertTriangle,
      color: '#DC2626',
      emoji: '🔴',
      items: copy.results.recommendations.positive,
    },
  }

  const rec = recommendations[assessment.riskTier]
  const RecIcon = rec.icon

  return (
    <div className="min-h-screen w-full py-6 px-4" style={{ backgroundColor: '#F8FAFC' }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-6"
        >
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            style={{ minHeight: '48px' }}
          >
            <ArrowLeft className="w-4 h-4" />
            {copy.results.backToDashboard}
          </button>
          <div className="flex-1 text-center">
            <h1 className="text-3xl font-bold text-gray-800">
              {copy.results.title}
            </h1>
          </div>
          <LanguageSwitcher compact />
        </motion.div>

        {/* Date */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-center gap-2 mb-6 text-gray-600"
        >
          <Calendar className="w-4 h-4" />
          <span>
            {new Date(assessment.timestamp).toLocaleDateString(language === 'tl' ? 'tl-PH' : 'en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </motion.div>

        {/* Risk Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <RiskIndicator riskTier={assessment.riskTier} score={assessment.totalScore} />
        </motion.div>

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="bato-card bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{rec.emoji}</span>
              <RecIcon className="w-8 h-8" style={{ color: rec.color }} />
              <h2 className="text-2xl font-bold" style={{ color: rec.color }}>
                {rec.title}
              </h2>
            </div>
            <hr className="mb-4 border-gray-200" />
            <div className="space-y-4">
              {rec.items.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.05 }}
                  className="border-l-4 pl-4 py-2"
                  style={{ borderColor: rec.color }}
                >
                  <p className="text-base leading-relaxed mb-2">{item.text}</p>
                  <div className="flex flex-wrap gap-2">
                    {item.sources.map((source, idx) => (
                      <a
                        key={idx}
                        href={getReferenceUrl(source)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Open reference: ${source}`}
                        className="text-xs px-2 py-1 rounded border border-gray-200 bg-gray-100 text-gray-700 font-medium transition-colors hover:bg-blue-50 hover:text-blue-700"
                      >
                        {source}
                      </a>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Educational Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <EducationalContent />
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex gap-4 mt-8 justify-center"
        >
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 px-6 py-4 text-white rounded-lg font-medium transition-colors"
            style={{ minHeight: '56px', backgroundColor: '#1A56DB' }}
            onMouseOver={e => (e.currentTarget.style.backgroundColor = '#1E40AF')}
            onMouseOut={e => (e.currentTarget.style.backgroundColor = '#1A56DB')}
          >
            <Home className="w-5 h-5" />
            {copy.results.backToDashboard}
          </button>
          <button
            onClick={() => navigate('/chatbot')}
            className="flex items-center gap-2 px-6 py-4 rounded-lg font-medium border-2 transition-colors text-gray-700 hover:bg-gray-50"
            style={{ minHeight: '56px', borderColor: '#1A56DB', color: '#1A56DB' }}
          >
            {copy.results.takeAnotherAssessment}
          </button>
        </motion.div>

        {/* Disclaimer */}
        <MedicalDisclaimer />
      </div>
    </div>
  )
}
