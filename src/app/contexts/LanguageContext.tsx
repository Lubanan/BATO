import React, { ReactNode, createContext, useContext, useMemo, useState } from 'react'

export type Language = 'en' | 'tl'

interface LanguageContextType {
  language: Language
  setLanguage: (language: Language) => void
  hasSelectedLanguage: boolean
}

const STORAGE_KEY = 'bato_language'

function getStoredLanguage(): Language | null {
  const storedLanguage = localStorage.getItem(STORAGE_KEY)
  return storedLanguage === 'en' || storedLanguage === 'tl' ? storedLanguage : null
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => getStoredLanguage() ?? 'en')
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState<boolean>(() => Boolean(getStoredLanguage()))

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage)
    setHasSelectedLanguage(true)
    localStorage.setItem(STORAGE_KEY, nextLanguage)
  }

  const value = useMemo(
    () => ({ language, setLanguage, hasSelectedLanguage }),
    [language, hasSelectedLanguage],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
