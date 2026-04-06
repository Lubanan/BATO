import React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { BatoKidneyLogo } from './BatoKidneyLogo'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'

export function LanguageSelectionModal() {
  const { language, setLanguage, hasSelectedLanguage } = useLanguage()
  const copy = getTranslation(language)

  return (
    <AnimatePresence>
      {!hasSelectedLanguage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            className="bato-card w-full max-w-md border border-slate-200 bg-white p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <BatoKidneyLogo size={42} showWordmark={false} />
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-500">BATO</p>
                <h2 className="text-xl font-bold text-slate-900">{copy.language.chooseTitle}</h2>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-5">{copy.language.chooseDescription}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className="rounded-xl border border-slate-200 px-4 py-4 text-left transition-colors hover:border-blue-300 hover:bg-blue-50"
              >
                <p className="text-sm text-slate-500">English</p>
                <p className="text-lg font-semibold text-slate-900">{copy.language.english}</p>
              </button>

              <button
                type="button"
                onClick={() => setLanguage('tl')}
                className="rounded-xl border border-slate-200 px-4 py-4 text-left transition-colors hover:border-blue-300 hover:bg-blue-50"
              >
                <p className="text-sm text-slate-500">Tagalog</p>
                <p className="text-lg font-semibold text-slate-900">{copy.language.tagalog}</p>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
