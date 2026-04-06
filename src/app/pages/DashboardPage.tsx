import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Calendar, ChevronDown, FileText, LogOut, Plus } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useAssessments } from '../contexts/AssessmentContext'
import { useLanguage } from '../contexts/LanguageContext'
import { EducationalContent } from '../components/EducationalContent'
import { RiskTrendChart } from '../components/RiskTrendChart'
import { BatoKidneyLogo } from '../components/BatoKidneyLogo'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { ScoredResult } from '../utils/scoring'
import { AppTranslation, getTranslation } from '../i18n/translations'

const formatDate = (timestamp: string, language: 'en' | 'tl', withTime = true) => {
  const date = new Date(timestamp)
  const locale = language === 'tl' ? 'tl-PH' : 'en-US'
  return date.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(withTime && {
      hour: '2-digit',
      minute: '2-digit',
    }),
  })
}

const getAgeGroupLabel = (age: number, copy: AppTranslation) => {
  if (age >= 70) return copy.dashboard.age70Plus
  if (age >= 60) return copy.dashboard.age60to69
  if (age >= 50) return copy.dashboard.age50to59
  return copy.dashboard.age20to49
}

const getYesNoLabel = (value: boolean, copy: AppTranslation) => (value ? copy.common.yes : copy.common.no)

const getAnswerRows = (assessment: ScoredResult, copy: AppTranslation) => [
  { label: copy.dashboard.ageGroup, value: getAgeGroupLabel(assessment.variables.age, copy) },
  { label: copy.dashboard.biologicalSex, value: assessment.variables.sex === 'female' ? copy.common.female : copy.common.male },
  { label: copy.dashboard.anemia, value: getYesNoLabel(assessment.variables.anemia, copy) },
  { label: copy.dashboard.hypertension, value: getYesNoLabel(assessment.variables.hypertension, copy) },
  { label: copy.dashboard.diabetes, value: getYesNoLabel(assessment.variables.diabetes, copy) },
  { label: copy.dashboard.cardiovascularDisease, value: getYesNoLabel(assessment.variables.cardiovascularDisease, copy) },
  { label: copy.dashboard.congestiveHeartFailure, value: getYesNoLabel(assessment.variables.congestiveHeartFailure, copy) },
  { label: copy.dashboard.peripheralVascularDisease, value: getYesNoLabel(assessment.variables.peripheralVascularDisease, copy) },
  { label: copy.dashboard.proteinuria, value: getYesNoLabel(assessment.variables.proteinuria, copy) },
]

export function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { assessments } = useAssessments()
  const { language } = useLanguage()
  const copy = getTranslation(language)
  const [expandedAssessmentId, setExpandedAssessmentId] = useState<string | null>(null)

  const riskConfig = {
    negative: {
      color: '#059669',
      badgeBackground: '#DCFCE7',
      label: copy.dashboard.riskNegative,
    },
    positive: {
      color: '#DC2626',
      badgeBackground: '#FEE2E2',
      label: copy.dashboard.riskPositive,
    },
  }

  const sortedAssessments = useMemo(() => {
    return [...assessments].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
  }, [assessments])

  const latestAssessment = sortedAssessments[0]

  const userInitials = useMemo(() => {
    if (!user?.name) {
      return 'U'
    }
    return user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('')
  }, [user?.name])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: '#F8FAFC' }}>
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bato-glass">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BatoKidneyLogo size={38} />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{copy.common.ckdScreening}</p>
              <p className="text-lg font-extrabold tracking-[0.2em] text-slate-900">BATO</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher compact />
            <div className="hidden sm:flex items-center gap-3 rounded-full border border-slate-200 bg-white px-2 py-1.5">
              <div className="h-9 w-9 rounded-full bg-[#1A56DB] text-white flex items-center justify-center text-sm font-semibold">
                {userInitials}
              </div>
              <div className="pr-2">
                <p className="text-sm font-semibold text-slate-900 leading-none">{user?.name}</p>
                <p className="text-xs text-slate-500">{copy.common.signedIn}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-white transition-colors"
              style={{ minHeight: '44px', backgroundColor: '#1A56DB' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#1E40AF')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#1A56DB')}
            >
              <LogOut className="w-4 h-4" />
              {copy.common.logout}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto py-6 px-4">
        <div className="grid xl:grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="bato-card bg-white border border-slate-200 p-6"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{copy.dashboard.latestSnapshot}</p>
            <h2 className="text-2xl font-bold text-slate-900 mt-2">{copy.dashboard.healthSummary}</h2>

            <div className="mt-4 grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-xs text-slate-500">{copy.dashboard.lastScreening}</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">
                  {latestAssessment ? formatDate(latestAssessment.timestamp, language, false) : copy.common.noDataYet}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-xs text-slate-500">{copy.dashboard.lastScore}</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">
                  {latestAssessment ? `${latestAssessment.totalScore} / 12` : '--'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-xs text-slate-500">{copy.dashboard.status}</p>
                {latestAssessment ? (
                  <span
                    className="inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide"
                    style={{
                      color: riskConfig[latestAssessment.riskTier].color,
                      backgroundColor: riskConfig[latestAssessment.riskTier].badgeBackground,
                    }}
                  >
                    {riskConfig[latestAssessment.riskTier].label}
                  </span>
                ) : (
                  <span className="inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-slate-200 text-slate-600">
                    {copy.common.pending}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-slate-500 mt-4">
              {copy.dashboard.trendNote}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="bato-card p-7 text-white"
            style={{
              minHeight: '220px',
              background: 'linear-gradient(135deg, #1A56DB 0%, #2563EB 58%, #059669 100%)',
            }}
          >
            <Plus className="w-10 h-10 mb-4" />
            <h3 className="text-2xl font-bold leading-tight">{copy.dashboard.screeningPromptTitle}</h3>
            <p className="mt-2 text-slate-100">
              {copy.dashboard.screeningPromptDescription}
            </p>
            <button
              onClick={() => navigate('/chatbot')}
              className="mt-6 px-6 py-3 rounded-full bg-white text-[#1A56DB] font-semibold transition-all hover:translate-y-[-1px]"
              style={{ minHeight: '48px' }}
            >
              {copy.dashboard.startNewScreening}
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14 }}
          className="mb-8"
        >
          <RiskTrendChart assessments={sortedAssessments} />
        </motion.div>

        <Tabs defaultValue="history" className="gap-4">
          <TabsList className="bato-card bg-white border border-slate-200 w-full sm:w-fit">
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-[#1A56DB] data-[state=active]:text-white"
            >
              {copy.dashboard.assessmentHistory}
            </TabsTrigger>
            <TabsTrigger
              value="learn"
              className="data-[state=active]:bg-[#1A56DB] data-[state=active]:text-white"
            >
              {copy.dashboard.learnMoreAboutCkd}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-[#1A56DB]" />
                {copy.dashboard.assessmentHistory}
              </h2>

              {sortedAssessments.length === 0 ? (
                <div className="bato-card bg-white border border-slate-200 p-8 text-center">
                  <FileText className="w-14 h-14 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">{copy.dashboard.noAssessmentsYet}</h3>
                  <p className="text-slate-500 mb-4">
                    {copy.dashboard.noAssessmentsDescription}
                  </p>
                  <button
                    onClick={() => navigate('/chatbot')}
                    className="px-6 py-3 rounded-full text-white font-medium transition-colors"
                    style={{ minHeight: '48px', backgroundColor: '#1A56DB' }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#1E40AF')}
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#1A56DB')}
                  >
                    {copy.dashboard.takeFirstAssessment}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedAssessments.map((assessment, index) => {
                    const isExpanded = expandedAssessmentId === assessment.timestamp
                    const risk = riskConfig[assessment.riskTier]
                    return (
                      <motion.div
                        key={assessment.timestamp}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bato-card overflow-hidden border border-slate-200 bg-white"
                      >
                        <button
                          onClick={() => {
                            setExpandedAssessmentId((current) => (
                              current === assessment.timestamp ? null : assessment.timestamp
                            ))
                          }}
                          className="w-full flex items-center justify-between gap-4 p-4 text-left"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div
                              className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white font-bold"
                              style={{ backgroundColor: risk.color }}
                            >
                              {assessment.totalScore}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {formatDate(assessment.timestamp, language)}
                              </p>
                              <span
                                className="inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide"
                                style={{ color: risk.color, backgroundColor: risk.badgeBackground }}
                              >
                                {risk.label}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <p className="text-sm font-semibold text-slate-700">
                              {copy.dashboard.scoreOutOfTwelve.replace('{{score}}', String(assessment.totalScore))}
                            </p>
                            <ChevronDown
                              className="w-5 h-5 text-slate-500 transition-transform"
                              style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                            />
                          </div>
                        </button>

                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="border-t border-slate-200 px-4 py-4"
                          >
                            <p className="text-sm font-semibold text-slate-900 mb-3">{copy.dashboard.perQuestionAnswers}</p>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {getAnswerRows(assessment, copy).map((answer) => (
                                <div
                                  key={`${assessment.timestamp}-${answer.label}`}
                                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                                >
                                  <p className="text-xs text-slate-500">{answer.label}</p>
                                  <p className="text-sm font-semibold text-slate-900 mt-1">{answer.value}</p>
                                </div>
                              ))}
                            </div>
                            <div className="mt-4">
                              <button
                                onClick={() => navigate(`/results/${assessment.timestamp}`)}
                                className="px-4 py-2 rounded-full border border-[#1A56DB] text-[#1A56DB] text-sm font-semibold hover:bg-blue-50 transition-colors"
                              >
                                {copy.dashboard.openFullResultDetails}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="learn">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <EducationalContent />
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
