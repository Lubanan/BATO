import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { ArrowLeft, Info } from 'lucide-react'
import { ChatBubble } from '../components/ChatBubble'
import { BatoKidneyLogo } from '../components/BatoKidneyLogo'
import { ScoredVariables, createScoredResult } from '../utils/scoring'
import { useAssessments } from '../contexts/AssessmentContext'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'
import { LanguageSwitcher } from '../components/LanguageSwitcher'

type QuestionId =
  | 'welcome'
  | 'instructions'
  | 'age'
  | 'sex'
  | 'anemia'
  | 'hypertension'
  | 'diabetes'
  | 'cardiovascular'
  | 'chf'
  | 'pvd'
  | 'proteinuria'
  | 'complete'

interface Message {
  id: string
  content: string | React.ReactNode
  isBot: boolean
}

type OptionVariant = 'default' | 'yes' | 'no' | 'unknown'

interface Question {
  id: QuestionId
  message: string | React.ReactNode
  options?: Array<{ label: string; value: any; variant?: OptionVariant }>
  tooltip?: string
}

export function ChatbotPage() {
  const navigate = useNavigate()
  const { addAssessment } = useAssessments()
  const { language } = useLanguage()
  const copy = getTranslation(language)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<QuestionId>('welcome')
  const [answers, setAnswers] = useState<Partial<ScoredVariables>>({})
  const [showOptions, setShowOptions] = useState(false)
  const [isBotTyping, setIsBotTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messageCounterRef = useRef(0)
  const timeoutIdsRef = useRef<number[]>([])

  const yesNoUnknownOptions = [
    { label: copy.common.yes, value: true, variant: 'yes' as const },
    { label: copy.common.no, value: false, variant: 'no' as const },
    { label: copy.common.iDontKnow, value: false, variant: 'unknown' as const },
  ]

  const questions: Question[] = [
    {
      id: 'welcome',
      message: copy.chatbot.welcome,
    },
    {
      id: 'instructions',
      message: copy.chatbot.instructions,
      options: [{ label: copy.chatbot.letsStart, value: 'start', variant: 'default' }],
    },
    {
      id: 'age',
      message: copy.chatbot.age,
      options: [
        { label: copy.chatbot.age20to49, value: 45, variant: 'default' },
        { label: copy.chatbot.age50to59, value: 55, variant: 'default' },
        { label: copy.chatbot.age60to69, value: 65, variant: 'default' },
        { label: copy.chatbot.age70Plus, value: 75, variant: 'default' },
      ],
    },
    {
      id: 'sex',
      message: copy.chatbot.sex,
      options: [
        { label: copy.common.male, value: 'male', variant: 'default' },
        { label: copy.common.female, value: 'female', variant: 'default' },
      ],
    },
    {
      id: 'anemia',
      message: copy.chatbot.anemia,
      options: yesNoUnknownOptions,
    },
    {
      id: 'hypertension',
      message: copy.chatbot.hypertension,
      options: yesNoUnknownOptions,
    },
    {
      id: 'diabetes',
      message: copy.chatbot.diabetes,
      options: yesNoUnknownOptions,
    },
    {
      id: 'cardiovascular',
      message: copy.chatbot.cardiovascular,
      options: yesNoUnknownOptions,
    },
    {
      id: 'chf',
      message: copy.chatbot.chf,
      options: yesNoUnknownOptions,
    },
    {
      id: 'pvd',
      message: (
        <div>
          <p className="mb-2">{copy.chatbot.pvdQuestion}</p>
          <div className="bg-blue-50 border-l-4 p-3 mt-2 rounded" style={{ borderColor: '#1A56DB' }}>
            <p className="text-sm">
              <strong>{copy.chatbot.pvdInfoTitle}</strong> {copy.chatbot.pvdInfoBody}
            </p>
          </div>
        </div>
      ),
      tooltip: copy.chatbot.pvdTooltip,
      options: yesNoUnknownOptions,
    },
    {
      id: 'proteinuria',
      message: (
        <div>
          <p className="mb-2">{copy.chatbot.proteinuriaQuestion}</p>
          <div className="bg-blue-50 border-l-4 p-3 mt-2 rounded" style={{ borderColor: '#1A56DB' }}>
            <p className="text-sm">
              <strong>{copy.chatbot.proteinuriaInfoTitle}</strong> {copy.chatbot.proteinuriaInfoBody}
            </p>
          </div>
        </div>
      ),
      tooltip: copy.chatbot.proteinuriaTooltip,
      options: yesNoUnknownOptions,
    },
  ]

  useEffect(() => {
    addBotMessageWithTyping(questions[0].message, () => {
      setCurrentQuestion('instructions')
      addBotMessageWithTyping(questions[1].message, () => {
        setShowOptions(true)
      })
    }, 800)

    return () => {
      timeoutIdsRef.current.forEach((id) => window.clearTimeout(id))
      timeoutIdsRef.current = []
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, isBotTyping, showOptions])

  const scrollToBottom = () => {
    window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    })
  }

  const createMessageId = () => {
    messageCounterRef.current += 1
    return `${Date.now()}-${messageCounterRef.current}`
  }

  const queueTimeout = (callback: () => void, delay: number) => {
    const timeoutId = window.setTimeout(callback, delay)
    timeoutIdsRef.current.push(timeoutId)
    return timeoutId
  }

  const addBotMessageWithTyping = (
    content: string | React.ReactNode,
    onComplete?: () => void,
    typingDelay = 680,
  ) => {
    setIsBotTyping(true)
    queueTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: createMessageId(), content, isBot: true },
      ])
      setIsBotTyping(false)
      onComplete?.()
    }, typingDelay)
  }

  const addUserMessage = (content: string) => {
    setMessages((prev) => [
      ...prev,
      { id: createMessageId(), content, isBot: false },
    ])
  }

  const getOptionStyle = (variant: OptionVariant = 'default') => {
    if (variant === 'unknown') {
      return {
        backgroundColor: '#FFFFFF',
        color: '#1A56DB',
        border: '1px solid #93C5FD',
      }
    }

    if (variant === 'yes') {
      return {
        backgroundColor: '#DC2626',
        color: '#FFFFFF',
        border: '1px solid #DC2626',
      }
    }

    if (variant === 'no') {
      return {
        backgroundColor: '#059669',
        color: '#FFFFFF',
        border: '1px solid #059669',
      }
    }

    return {
      backgroundColor: '#1A56DB',
      color: '#FFFFFF',
      border: '1px solid #1A56DB',
    }
  }

  const handleAnswer = (value: any, label: string) => {
    setShowOptions(false)
    addUserMessage(label)

    const fieldMap: { [key in QuestionId]?: keyof ScoredVariables } = {
      age: 'age',
      sex: 'sex',
      anemia: 'anemia',
      hypertension: 'hypertension',
      diabetes: 'diabetes',
      cardiovascular: 'cardiovascularDisease',
      chf: 'congestiveHeartFailure',
      pvd: 'peripheralVascularDisease',
      proteinuria: 'proteinuria',
    }

    let updatedAnswers = answers
    const field = fieldMap[currentQuestion]
    if (field) {
      updatedAnswers = { ...answers, [field]: value }
      setAnswers(updatedAnswers)
    }

    queueTimeout(() => {
      const currentIndex = questions.findIndex((q) => q.id === currentQuestion)
      if (currentIndex < questions.length - 1) {
        const nextQuestion = questions[currentIndex + 1]
        setCurrentQuestion(nextQuestion.id)
        addBotMessageWithTyping(nextQuestion.message, () => {
          setShowOptions(true)
        })
      } else {
        completeAssessment(updatedAnswers)
      }
    }, 360)
  }

  const completeAssessment = (finalAnswers: Partial<ScoredVariables>) => {
    addBotMessageWithTyping(copy.chatbot.completion, () => {
      queueTimeout(() => {
        const result = createScoredResult(finalAnswers as ScoredVariables)
        addAssessment(result)
        navigate(`/results/${result.timestamp}`)
      }, 1500)
    })
  }

  const scoredQuestionOrder: QuestionId[] = [
    'age',
    'sex',
    'anemia',
    'hypertension',
    'diabetes',
    'cardiovascular',
    'chf',
    'pvd',
    'proteinuria',
  ]

  const currentProgress = scoredQuestionOrder.includes(currentQuestion)
    ? scoredQuestionOrder.indexOf(currentQuestion) + 1
    : currentQuestion === 'welcome' || currentQuestion === 'instructions'
      ? 1
      : scoredQuestionOrder.length

  const progressPercent = (currentProgress / scoredQuestionOrder.length) * 100

  const currentQuestionData = questions.find((q) => q.id === currentQuestion)

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: '#F8FAFC' }}>
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 px-3 py-2 text-slate-700 rounded-full hover:bg-slate-50 transition-colors"
          style={{ minHeight: '48px' }}
        >
          <ArrowLeft className="w-4 h-4" />
          {copy.common.back}
        </button>
        <div className="flex-1 flex items-center justify-center gap-2">
          <BatoKidneyLogo size={30} />
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">{copy.chatbot.title}</h1>
        </div>
        <LanguageSwitcher compact />
      </div>

      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 py-3">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between text-sm">
            <p className="font-semibold text-slate-800">
              {copy.chatbot.progressLabel.replace('{{current}}', String(currentProgress))}
            </p>
            <p className="text-slate-500">{Math.round(progressPercent)}%</p>
          </div>
          <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full"
              style={{ backgroundColor: '#1A56DB' }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: 'spring', stiffness: 130, damping: 20 }}
            />
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 pb-44 sm:pb-36">
        <div className="max-w-3xl mx-auto">
          {messages.map((message) => (
            <ChatBubble
              key={message.id}
              message={message.content}
              isBot={message.isBot}
              delay={0}
            />
          ))}

          {isBotTyping && (
            <ChatBubble
              message=""
              isBot
              isTyping
            />
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Options Panel */}
      {showOptions && currentQuestionData?.options && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-0 left-0 right-0 z-20 px-3 pb-3 sm:px-6 sm:pb-4"
        >
          <div className="max-w-3xl mx-auto bato-card rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xl">
            <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-200 sm:hidden" />
            {currentQuestionData.tooltip && (
              <div className="flex items-center gap-2 mb-3 text-sm text-slate-600">
                <Info className="w-4 h-4" />
                <span>{currentQuestionData.tooltip}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:justify-center">
              {currentQuestionData.options.map((option, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="w-full sm:w-auto"
                >
                  <button
                    onClick={() => handleAnswer(option.value, option.label)}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl font-medium text-base transition-colors"
                    style={{
                      minHeight: '54px',
                      minWidth: '140px',
                      ...getOptionStyle(option.variant),
                    }}
                  >
                    {option.label}
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
