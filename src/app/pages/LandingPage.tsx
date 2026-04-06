import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Activity, CheckCircle, FileText, TrendingUp } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { getTranslation } from '../i18n/translations'
import { MedicalDisclaimer } from '../components/MedicalDisclaimer'
import { LanguageSwitcher } from '../components/LanguageSwitcher'

export function LandingPage() {
  const navigate = useNavigate()
  const { login, register, isAuthenticated } = useAuth()
  const { language } = useLanguage()
  const copy = getTranslation(language)
  const [activeTab, setActiveTab] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Login form
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Register form
  const [registerName, setRegisterName] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!loginEmail || !loginPassword) {
      setError(copy.landing.errors.fillAllFields)
      return
    }
    const success = await login(loginEmail, loginPassword)
    if (success) {
      navigate('/dashboard')
    } else {
      setError(copy.landing.errors.invalidEmailOrPassword)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!registerName || !registerEmail || !registerPassword || !confirmPassword) {
      setError(copy.landing.errors.fillAllFields)
      return
    }
    if (registerPassword !== confirmPassword) {
      setError(copy.landing.errors.passwordsMismatch)
      return
    }
    if (registerPassword.length < 6) {
      setError(copy.landing.errors.passwordMinLength)
      return
    }
    const success = await register(registerName, registerEmail, registerPassword)
    if (success) {
      setSuccess(copy.landing.success.registration)
      setActiveTab(0)
      setLoginEmail(registerEmail)
      setLoginPassword('')
      setRegisterName('')
      setRegisterEmail('')
      setRegisterPassword('')
      setConfirmPassword('')
    } else {
      setError(copy.landing.errors.emailAlreadyRegistered)
    }
  }

  const inputClass =
    'w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base'

  return (
    <div className="min-h-screen w-full py-8 px-4" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #F8FAFC 60%, #ECFDF5 100%)' }}>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-end mb-6">
          <LanguageSwitcher />
        </div>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className="w-12 h-12" style={{ color: '#1A56DB' }} />
            <h1 className="text-5xl font-bold text-gray-800">BATO</h1>
          </div>
          <p className="text-2xl text-gray-600 mb-2">
            {copy.landing.heroTagline}
          </p>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            {copy.landing.heroDescription}
          </p>
        </motion.div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="grid md:grid-cols-3 gap-6 mb-12"
        >
          <div className="bato-card bg-white rounded-lg shadow-sm border border-gray-100 p-6 text-center">
            <FileText className="w-12 h-12 mx-auto mb-3" style={{ color: '#1A56DB' }} />
            <h3 className="text-lg font-semibold mb-2">{copy.landing.steps[0].title}</h3>
            <p className="text-gray-600">{copy.landing.steps[0].description}</p>
          </div>

          <div className="bato-card bg-white rounded-lg shadow-sm border border-gray-100 p-6 text-center">
            <TrendingUp className="w-12 h-12 mx-auto mb-3" style={{ color: '#1A56DB' }} />
            <h3 className="text-lg font-semibold mb-2">{copy.landing.steps[1].title}</h3>
            <p className="text-gray-600">{copy.landing.steps[1].description}</p>
          </div>

          <div className="bato-card bg-white rounded-lg shadow-sm border border-gray-100 p-6 text-center">
            <CheckCircle className="w-12 h-12 mx-auto mb-3" style={{ color: '#1A56DB' }} />
            <h3 className="text-lg font-semibold mb-2">{copy.landing.steps[2].title}</h3>
            <p className="text-gray-600">{copy.landing.steps[2].description}</p>
          </div>
        </motion.div>

        {/* Auth Forms */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="max-w-md mx-auto"
        >
          <div className="bato-card bg-white rounded-lg shadow-md p-6">
            {/* Tabs */}
            <div className="flex mb-6 border-b border-gray-200">
              <button
                className={`flex-1 py-3 text-base font-medium transition-colors ${
                  activeTab === 0
                    ? 'text-blue-700 border-b-2 border-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => { setActiveTab(0); setError(''); setSuccess('') }}
              >
                {copy.landing.auth.loginTab}
              </button>
              <button
                className={`flex-1 py-3 text-base font-medium transition-colors ${
                  activeTab === 1
                    ? 'text-blue-700 border-b-2 border-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => { setActiveTab(1); setError(''); setSuccess('') }}
              >
                {copy.landing.auth.registerTab}
              </button>
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-300 text-red-700 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-green-50 border border-green-300 text-green-700 text-sm">
                {success}
              </div>
            )}

            {activeTab === 0 ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{copy.landing.auth.email}</label>
                  <input
                    type="email"
                    className={inputClass}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    placeholder={copy.landing.auth.emailPlaceholder}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{copy.landing.auth.password}</label>
                  <input
                    type="password"
                    className={inputClass}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    placeholder={copy.landing.auth.passwordPlaceholder}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 text-white rounded-lg font-medium text-base transition-colors"
                  style={{ backgroundColor: '#1A56DB', minHeight: '48px' }}
                  onMouseOver={e => (e.currentTarget.style.backgroundColor = '#1E40AF')}
                  onMouseOut={e => (e.currentTarget.style.backgroundColor = '#1A56DB')}
                >
                  {copy.landing.auth.loginButton}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{copy.landing.auth.fullName}</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    required
                    placeholder={copy.landing.auth.namePlaceholder}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{copy.landing.auth.email}</label>
                  <input
                    type="email"
                    className={inputClass}
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    required
                    placeholder={copy.landing.auth.emailPlaceholder}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{copy.landing.auth.password}</label>
                  <input
                    type="password"
                    className={inputClass}
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    required
                    placeholder={copy.landing.auth.passwordPlaceholder}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{copy.landing.auth.confirmPassword}</label>
                  <input
                    type="password"
                    className={inputClass}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder={copy.landing.auth.confirmPasswordPlaceholder}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 text-white rounded-lg font-medium text-base transition-colors"
                  style={{ backgroundColor: '#059669', minHeight: '48px' }}
                  onMouseOver={e => (e.currentTarget.style.backgroundColor = '#047857')}
                  onMouseOut={e => (e.currentTarget.style.backgroundColor = '#059669')}
                >
                  {copy.landing.auth.registerButton}
                </button>
              </form>
            )}
          </div>

          <MedicalDisclaimer />
        </motion.div>
      </div>
    </div>
  )
}
