import React, { useEffect, useState, createContext, useContext, ReactNode } from 'react'
import { ScoredResult } from '../utils/scoring'
import { useAuth } from './AuthContext'

interface AssessmentContextType {
  assessments: ScoredResult[]
  addAssessment: (result: ScoredResult) => void
  getAssessmentById: (timestamp: string) => ScoredResult | undefined
}

const AssessmentContext = createContext<AssessmentContextType | undefined>(undefined)

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [assessments, setAssessments] = useState<ScoredResult[]>([])

  useEffect(() => {
    if (user) {
      const key = `bato_assessments_${user.id}`
      const stored = localStorage.getItem(key)
      if (stored) {
        setAssessments(JSON.parse(stored))
      } else {
        setAssessments([])
      }
    } else {
      setAssessments([])
    }
  }, [user])

  const addAssessment = (result: ScoredResult) => {
    if (!user) return
    const updated = [result, ...assessments]
    setAssessments(updated)
    const key = `bato_assessments_${user.id}`
    localStorage.setItem(key, JSON.stringify(updated))
  }

  const getAssessmentById = (timestamp: string): ScoredResult | undefined => {
    return assessments.find((a) => a.timestamp === timestamp)
  }

  return (
    <AssessmentContext.Provider
      value={{
        assessments,
        addAssessment,
        getAssessmentById,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  )
}

export function useAssessments() {
  const context = useContext(AssessmentContext)
  if (context === undefined) {
    throw new Error('useAssessments must be used within an AssessmentProvider')
  }
  return context
}
