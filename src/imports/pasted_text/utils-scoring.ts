```index.tsx
import "./index.css";
import React from "react";
import { render } from "react-dom";
import { App } from "./App";

render(<App />, document.getElementById("root"));

```
```App.tsx
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { AssessmentProvider } from './contexts/AssessmentContext'
import { LandingPage } from './pages/LandingPage'
import { DashboardPage } from './pages/DashboardPage'
import { ChatbotPage } from './pages/ChatbotPage'
import { ResultsPage } from './pages/ResultsPage'
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />
}
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chatbot"
        element={
          <ProtectedRoute>
            <ChatbotPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/results/:timestamp"
        element={
          <ProtectedRoute>
            <ResultsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AssessmentProvider>
          <AppRoutes />
        </AssessmentProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

```
```index.css
/* @import url() FONT IMPORTS MUST ALWAYS BE AT THE VERY TOP OF THIS FILE, ABOVE THE TAILWIND IMPORTS — DO NOT DELETE THIS COMMENT */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

/* CRITICAL: THE FOLLOWING TAILWIND IMPORTS MUST NEVER BE DELETED OR REORDERED — DO NOT DELETE THIS COMMENT */
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';

/* END TAILWIND IMPORTS — ALL OTHER CSS MUST GO BELOW THIS LINE */

:root {
  --primary-blue: #1565C0;
  --secondary-green: #2E7D32;
  --risk-low: #2E7D32;
  --risk-moderate: #ED6C02;
  --risk-high: #D32F2F;
  --background: #F5F7FA;
}
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: var(--background);
  font-size: 16px;
  line-height: 1.6;
  color: #1a1a1a;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
#root {
  min-height: 100vh;
  width: 100%;
}
/* Smooth scrolling */
html {
  scroll-behavior: smooth;
}
/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: #f1f1f1;
}
::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #555;
}

```
```tailwind.config.js
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1565C0',
          dark: '#0D47A1',
          light: '#1976D2',
        },
        secondary: {
          DEFAULT: '#2E7D32',
          dark: '#1B5E20',
          light: '#388E3C',
        },
        risk: {
          low: '#2E7D32',
          moderate: '#ED6C02',
          high: '#D32F2F',
        },
        background: '#F5F7FA',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

```
```utils/scoring.ts
export interface ScoredVariables {
  age: number
  sex: 'male' | 'female'
  anemia: boolean
  hypertension: boolean
  diabetes: boolean
  cardiovascularDisease: boolean
  congestiveHeartFailure: boolean
  peripheralVascularDisease: boolean
  proteinuria: boolean
}

export interface ScoredResult {
  totalScore: number
  riskTier: 'negative' | 'positive'
  riskLabel: string
  variables: ScoredVariables
  timestamp: string
}

// SCORED model point assignments
export function calculateScoredPoints(variables: ScoredVariables): number {
  let points = 0

  // Age scoring
  if (variables.age >= 50 && variables.age <= 59) points += 2
  else if (variables.age >= 60 && variables.age <= 69) points += 3
  else if (variables.age >= 70) points += 4

  // Sex (Female = 1 point)
  if (variables.sex === 'female') points += 1

  // Anemia (1 point)
  if (variables.anemia) points += 1

  // Hypertension (1 point)
  if (variables.hypertension) points += 1

  // Diabetes (1 point)
  if (variables.diabetes) points += 1

  // Cardiovascular disease (1 point)
  if (variables.cardiovascularDisease) points += 1

  // Congestive heart failure (1 point)
  if (variables.congestiveHeartFailure) points += 1

  // Peripheral vascular disease (1 point)
  if (variables.peripheralVascularDisease) points += 1

  // Proteinuria (1 point)
  if (variables.proteinuria) points += 1

  return points
}

export function getRiskTier(score: number): 'negative' | 'positive' {
  return score <= 3 ? 'negative' : 'positive'
}

export function getRiskLabel(score: number): string {
  return score <= 3
    ? `Screen Negative (Score ${score})`
    : `Screen Positive (Score ${score})`
}

export function createScoredResult(variables: ScoredVariables): ScoredResult {
  const totalScore = calculateScoredPoints(variables)
  const riskTier = getRiskTier(totalScore)
  const riskLabel = getRiskLabel(totalScore)

  return {
    totalScore,
    riskTier,
    riskLabel,
    variables,
    timestamp: new Date().toISOString(),
  }
}

```
```contexts/AuthContext.tsx
import React, { useEffect, useState, createContext, useContext, ReactNode } from 'react'
interface User {
  id: string
  name: string
  email: string
}
interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
}
const AuthContext = createContext<AuthContextType | undefined>(undefined)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem('bato_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])
  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication - check if user exists in localStorage
    const usersData = localStorage.getItem('bato_users')
    const users = usersData ? JSON.parse(usersData) : []
    const foundUser = users.find(
      (u: any) => u.email === email && u.password === password,
    )
    if (foundUser) {
      const userData = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
      }
      setUser(userData)
      localStorage.setItem('bato_user', JSON.stringify(userData))
      return true
    }
    return false
  }
  const register = async (
    name: string,
    email: string,
    password: string,
  ): Promise<boolean> => {
    // Mock registration - store in localStorage
    const usersData = localStorage.getItem('bato_users')
    const users = usersData ? JSON.parse(usersData) : []
    // Check if email already exists
    if (users.some((u: any) => u.email === email)) {
      return false
    }
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // In production, this would be hashed
    }
    users.push(newUser)
    localStorage.setItem('bato_users', JSON.stringify(users))
    const userData = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    }
    setUser(userData)
    localStorage.setItem('bato_user', JSON.stringify(userData))
    return true
  }
  const logout = () => {
    setUser(null)
    localStorage.removeItem('bato_user')
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

```
```contexts/AssessmentContext.tsx
import React, { useEffect, useState, createContext, useContext, ReactNode } from 'react'
import { ScoredResult } from '../utils/scoring'
import { useAuth } from './AuthContext'
interface AssessmentContextType {
  assessments: ScoredResult[]
  addAssessment: (result: ScoredResult) => void
  getAssessmentById: (timestamp: string) => ScoredResult | undefined
}
const AssessmentContext = createContext<AssessmentContextType | undefined>(
  undefined,
)
export function AssessmentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [assessments, setAssessments] = useState<ScoredResult[]>([])
  useEffect(() => {
    if (user) {
      // Load user's assessment history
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

```
```components/MedicalDisclaimer.tsx
import React from 'react'
import { Alert } from '@mui/material'
import { AlertCircle } from 'lucide-react'
export function MedicalDisclaimer() {
  return (
    <Alert
      severity="warning"
      icon={<AlertCircle className="w-5 h-5" />}
      className="mt-6"
      sx={{
        fontSize: '0.95rem',
        backgroundColor: '#FFF4E5',
        border: '1px solid #FFB74D',
      }}
    >
      <strong>Medical Disclaimer:</strong> BATO is a risk screening tool, not a
      clinical diagnostic instrument. It does not replace professional medical
      advice, diagnosis, or treatment. Always consult with a qualified
      healthcare provider regarding any medical concerns or conditions.
    </Alert>
  )
}

```
```components/ChatBubble.tsx
import React, { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Paper, Avatar } from '@mui/material'
import { Bot, User } from 'lucide-react'
interface ChatBubbleProps {
  message: string | ReactNode
  isBot: boolean
  delay?: number
}
export function ChatBubble({ message, isBot, delay = 0 }: ChatBubbleProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
        delay,
      }}
      className={`flex gap-3 mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      {isBot && (
        <Avatar
          sx={{
            bgcolor: '#1565C0',
            width: 36,
            height: 36,
          }}
        >
          <Bot className="w-5 h-5" />
        </Avatar>
      )}

      <Paper
        elevation={1}
        sx={{
          padding: '12px 16px',
          maxWidth: '75%',
          backgroundColor: isBot ? '#F0F4F8' : '#1565C0',
          color: isBot ? '#1a1a1a' : '#ffffff',
          borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        }}
      >
        <div className="text-base leading-relaxed">{message}</div>
      </Paper>

      {!isBot && (
        <Avatar
          sx={{
            bgcolor: '#2E7D32',
            width: 36,
            height: 36,
          }}
        >
          <User className="w-5 h-5" />
        </Avatar>
      )}
    </motion.div>
  )
}

```
```components/RiskIndicator.tsx
import React from 'react'
import { motion } from 'framer-motion'
import { Paper, Chip } from '@mui/material'
import { CheckCircle, AlertTriangle } from 'lucide-react'
interface RiskIndicatorProps {
  riskTier: 'negative' | 'positive'
  score: number
}
export function RiskIndicator({ riskTier, score }: RiskIndicatorProps) {
  const config = {
    negative: {
      color: '#2E7D32',
      bgColor: '#E8F5E9',
      label: 'Screen Negative',
      icon: CheckCircle,
      description: 'Your CKD risk screening result is negative (Score 0–3).',
      scoreRange: 'Score 0–3',
    },
    positive: {
      color: '#D32F2F',
      bgColor: '#FFEBEE',
      label: 'Screen Positive',
      icon: AlertTriangle,
      description: 'Your CKD risk screening result is positive (Score ≥ 4).',
      scoreRange: 'Score ≥ 4',
    },
  }
  const {
    color,
    bgColor,
    label,
    icon: Icon,
    description,
    scoreRange,
  } = config[riskTier]
  return (
    <motion.div
      initial={{
        scale: 0.8,
        opacity: 0,
      }}
      animate={{
        scale: 1,
        opacity: 1,
      }}
      transition={{
        duration: 0.5,
        type: 'spring',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          padding: '32px',
          textAlign: 'center',
          backgroundColor: bgColor,
          border: `2px solid ${color}`,
        }}
      >
        <motion.div
          initial={{
            scale: 0,
          }}
          animate={{
            scale: 1,
          }}
          transition={{
            delay: 0.2,
            type: 'spring',
            stiffness: 200,
          }}
          className="flex justify-center mb-4"
        >
          <div
            className="w-32 h-32 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: color,
            }}
          >
            <Icon className="w-16 h-16 text-white" />
          </div>
        </motion.div>

        <Chip
          label={label}
          sx={{
            fontSize: '1.25rem',
            fontWeight: 600,
            padding: '24px 16px',
            backgroundColor: color,
            color: 'white',
            marginBottom: '16px',
          }}
        />

        <div
          className="text-2xl font-bold mb-2"
          style={{
            color,
          }}
        >
          Your Score: {score} / 12
        </div>

        <div className="text-lg mb-3 text-gray-600">{scoreRange}</div>

        <p className="text-base text-gray-700">{description}</p>
      </Paper>
    </motion.div>
  )
}

```
```components/EducationalContent.tsx
import React from 'react'
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from '@mui/material'
import { ChevronDown, Info, Heart, Activity, Shield } from 'lucide-react'
const educationalSections = [
  {
    id: 'what-is-ckd',
    title: 'What is Chronic Kidney Disease (CKD)?',
    icon: Info,
    content: `Chronic Kidney Disease is a condition where your kidneys gradually lose their ability to filter waste and excess fluids from your blood. This can lead to dangerous levels of waste buildup in your body. CKD often develops slowly over many years and may not cause symptoms until it's advanced.`,
  },
  {
    id: 'causes',
    title: 'Common Causes of CKD',
    icon: Activity,
    content: `The most common causes of CKD include:
    
• Diabetes (Type 1 and Type 2) - High blood sugar can damage kidney blood vessels
• High Blood Pressure (Hypertension) - Can damage blood vessels in the kidneys
• Heart Disease - Cardiovascular problems affect kidney function
• Family History - Genetic factors can increase risk
• Age - Risk increases as you get older
• Obesity - Excess weight puts strain on kidneys`,
  },
  {
    id: 'symptoms',
    title: 'Warning Signs & Symptoms',
    icon: Heart,
    content: `Early CKD often has no symptoms. As it progresses, you may notice:

• Fatigue and weakness
• Swelling in feet, ankles, or hands
• Shortness of breath
• Frequent urination, especially at night
• Foamy or bloody urine
• Persistent itching
• Loss of appetite
• Nausea and vomiting
• Difficulty concentrating

If you experience these symptoms, consult a healthcare provider immediately.`,
  },
  {
    id: 'prevention',
    title: 'Prevention & Healthy Habits',
    icon: Shield,
    content: `You can reduce your CKD risk by:

• Controlling blood sugar if you have diabetes
• Managing blood pressure (keep it below 140/90 mmHg)
• Maintaining a healthy weight
• Eating a balanced diet low in salt and processed foods
• Staying physically active (at least 30 minutes daily)
• Avoiding smoking and excessive alcohol
• Drinking adequate water
• Getting regular health check-ups
• Taking medications as prescribed
• Limiting use of over-the-counter painkillers (NSAIDs)`,
  },
]
export function EducationalContent() {
  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        Learn More About CKD
      </h2>

      {educationalSections.map((section) => {
        const IconComponent = section.icon
        return (
          <Accordion
            key={section.id}
            sx={{
              marginBottom: '8px',
            }}
          >
            <AccordionSummary
              expandIcon={<ChevronDown />}
              sx={{
                minHeight: '64px',
                '&:hover': {
                  backgroundColor: '#F5F7FA',
                },
              }}
            >
              <div className="flex items-center gap-3">
                <IconComponent className="w-6 h-6 text-primary" />
                <Typography variant="h6" className="font-semibold">
                  {section.title}
                </Typography>
              </div>
            </AccordionSummary>
            <AccordionDetails>
              <Typography
                component="div"
                sx={{
                  whiteSpace: 'pre-line',
                  lineHeight: 1.7,
                  fontSize: '1rem',
                }}
              >
                {section.content}
              </Typography>
            </AccordionDetails>
          </Accordion>
        )
      })}
    </div>
  )
}

```
```pages/LandingPage.tsx
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Paper, TextField, Button, Tabs, Tab, Alert } from '@mui/material'
import { Activity, CheckCircle, FileText, TrendingUp } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { MedicalDisclaimer } from '../components/MedicalDisclaimer'
export function LandingPage() {
  const navigate = useNavigate()
  const { login, register, isAuthenticated } = useAuth()
  const [activeTab, setActiveTab] = useState(0)
  const [error, setError] = useState('')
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
    if (!loginEmail || !loginPassword) {
      setError('Please fill in all fields')
      return
    }
    const success = await login(loginEmail, loginPassword)
    if (success) {
      navigate('/dashboard')
    } else {
      setError('Invalid email or password')
    }
  }
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (
      !registerName ||
      !registerEmail ||
      !registerPassword ||
      !confirmPassword
    ) {
      setError('Please fill in all fields')
      return
    }
    if (registerPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (registerPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    const success = await register(
      registerName,
      registerEmail,
      registerPassword,
    )
    if (success) {
      navigate('/dashboard')
    } else {
      setError('Email already registered')
    }
  }
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <motion.div
          initial={{
            opacity: 0,
            y: -20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className="w-12 h-12 text-primary" />
            <h1 className="text-5xl font-bold text-gray-800">BATO</h1>
          </div>
          <p className="text-2xl text-gray-600 mb-2">
            Bridging Awareness Through Online Risk Assessment
          </p>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            A fast, free way to check your kidney health — no hospital visit
            needed
          </p>
        </motion.div>

        {/* How It Works */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 0.3,
            duration: 0.6,
          }}
          className="grid md:grid-cols-3 gap-6 mb-12"
        >
          <Paper elevation={2} className="p-6 text-center">
            <FileText className="w-12 h-12 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">1. Answer Questions</h3>
            <p className="text-gray-600">
              Simple 9-question assessment about your health
            </p>
          </Paper>

          <Paper elevation={2} className="p-6 text-center">
            <TrendingUp className="w-12 h-12 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">2. Get Your Score</h3>
            <p className="text-gray-600">
              Instant calculation using the SCORED model
            </p>
          </Paper>

          <Paper elevation={2} className="p-6 text-center">
            <CheckCircle className="w-12 h-12 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">3. Learn Your Risk</h3>
            <p className="text-gray-600">
              Personalized recommendations and next steps
            </p>
          </Paper>
        </motion.div>

        {/* Auth Forms */}
        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.5,
            duration: 0.6,
          }}
          className="max-w-md mx-auto"
        >
          <Paper elevation={3} className="p-6">
            <Tabs
              value={activeTab}
              onChange={(_, newValue) => {
                setActiveTab(newValue)
                setError('')
              }}
              variant="fullWidth"
              sx={{
                marginBottom: 3,
              }}
            >
              <Tab label="Login" />
              <Tab label="Register" />
            </Tabs>

            {error && (
              <Alert severity="error" className="mb-4">
                {error}
              </Alert>
            )}

            {activeTab === 0 ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  variant="outlined"
                  required
                />
                <TextField
                  fullWidth
                  label="Password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  variant="outlined"
                  required
                />
                <Button
                  fullWidth
                  variant="contained"
                  type="submit"
                  size="large"
                  sx={{
                    minHeight: '48px',
                    backgroundColor: '#1565C0',
                    '&:hover': {
                      backgroundColor: '#0D47A1',
                    },
                  }}
                >
                  Login
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <TextField
                  fullWidth
                  label="Full Name"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  variant="outlined"
                  required
                />
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  variant="outlined"
                  required
                />
                <TextField
                  fullWidth
                  label="Password"
                  type="password"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  variant="outlined"
                  required
                />
                <TextField
                  fullWidth
                  label="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  variant="outlined"
                  required
                />
                <Button
                  fullWidth
                  variant="contained"
                  type="submit"
                  size="large"
                  sx={{
                    minHeight: '48px',
                    backgroundColor: '#2E7D32',
                    '&:hover': {
                      backgroundColor: '#1B5E20',
                    },
                  }}
                >
                  Register
                </Button>
              </form>
            )}
          </Paper>

          <MedicalDisclaimer />
        </motion.div>
      </div>
    </div>
  )
}

```
```pages/DashboardPage.tsx
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Paper, Button, Card, CardContent, Chip, Avatar } from '@mui/material'
import { LogOut, Plus, Calendar, FileText } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useAssessments } from '../contexts/AssessmentContext'
import { RiskTrendChart } from '../components/RiskTrendChart'
export function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { assessments } = useAssessments()
  const handleLogout = () => {
    logout()
    navigate('/')
  }
  const getRiskColor = (tier: string) => {
    return tier === 'negative' ? '#2E7D32' : '#D32F2F'
  }
  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  return (
    <div className="min-h-screen w-full bg-background py-6 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{
            opacity: 0,
            y: -20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Hello, {user?.name}! 👋
            </h1>
            <p className="text-gray-600 mt-1">
              Welcome to your health dashboard
            </p>
          </div>
          <Button
            variant="outlined"
            startIcon={<LogOut className="w-4 h-4" />}
            onClick={handleLogout}
            sx={{
              minHeight: '48px',
            }}
          >
            Logout
          </Button>
        </motion.div>

        {/* Two Column Layout: Start Screening + Trend Chart */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Start New Screening Card */}
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              delay: 0.1,
            }}
          >
            <Paper
              elevation={4}
              sx={{
                padding: '32px',
                height: '100%',
                background: 'linear-gradient(135deg, #1565C0 0%, #2E7D32 100%)',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              <Plus className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-3">
                Ready to Check Your Kidney Health?
              </h2>
              <p className="text-base mb-6 opacity-90">
                Take a quick 2-3 minute assessment to understand your CKD risk
              </p>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/chatbot')}
                sx={{
                  minHeight: '56px',
                  fontSize: '1.1rem',
                  backgroundColor: 'white',
                  color: '#1565C0',
                  '&:hover': {
                    backgroundColor: '#f5f5f5',
                  },
                }}
              >
                Start New Screening
              </Button>
            </Paper>
          </motion.div>

          {/* Risk Trend Chart */}
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              delay: 0.2,
            }}
          >
            <RiskTrendChart assessments={assessments} />
          </motion.div>
        </div>

        {/* Assessment History */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 0.3,
          }}
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="w-6 h-6" />
            Assessment History
          </h2>

          {assessments.length === 0 ? (
            <Paper elevation={2} className="p-8 text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                No assessments yet
              </h3>
              <p className="text-gray-500 mb-4">
                Start your first screening to track your kidney health over time
              </p>
              <Button
                variant="contained"
                onClick={() => navigate('/chatbot')}
                sx={{
                  minHeight: '48px',
                }}
              >
                Take First Assessment
              </Button>
            </Paper>
          ) : (
            <div className="space-y-3">
              {assessments.map((assessment, index) => (
                <motion.div
                  key={assessment.timestamp}
                  initial={{
                    opacity: 0,
                    x: -20,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay: index * 0.1,
                  }}
                >
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 4,
                      },
                    }}
                    onClick={() => navigate(`/results/${assessment.timestamp}`)}
                  >
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-4">
                        <Avatar
                          sx={{
                            width: 56,
                            height: 56,
                            backgroundColor: getRiskColor(assessment.riskTier),
                          }}
                        >
                          <span className="text-2xl font-bold">
                            {assessment.totalScore}
                          </span>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Chip
                              label={
                                assessment.riskTier === 'negative'
                                  ? 'SCREEN NEGATIVE'
                                  : 'SCREEN POSITIVE'
                              }
                              size="small"
                              sx={{
                                backgroundColor: getRiskColor(
                                  assessment.riskTier,
                                ),
                                color: 'white',
                                fontWeight: 600,
                              }}
                            />
                          </div>
                          <p className="text-sm text-gray-600">
                            {formatDate(assessment.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-700">
                          Score: {assessment.totalScore} / 12
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

```
```pages/ChatbotPage.tsx
import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Paper, Button, Chip } from '@mui/material'
import { ArrowLeft, Info } from 'lucide-react'
import { ChatBubble } from '../components/ChatBubble'
import { ScoredVariables, createScoredResult } from '../utils/scoring'
import { useAssessments } from '../contexts/AssessmentContext'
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
interface Question {
  id: QuestionId
  message: string | React.ReactNode
  options?: Array<{
    label: string
    value: any
  }>
  tooltip?: string
}
export function ChatbotPage() {
  const navigate = useNavigate()
  const { addAssessment } = useAssessments()
  const [messages, setMessages] = useState<Message[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<QuestionId>('welcome')
  const [answers, setAnswers] = useState<Partial<ScoredVariables>>({})
  const [showOptions, setShowOptions] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const questions: Question[] = [
    {
      id: 'welcome',
      message:
        'Welcome to BATO! I will ask you 9 simple questions to help assess your kidney health risk. This takes about 2-3 minutes.',
    },
    {
      id: 'instructions',
      message:
        'If you are unsure about any condition or it does not apply to you, simply select "No" or record it as zero. Ready to begin?',
      options: [
        {
          label: "Let's Start",
          value: 'start',
        },
      ],
    },
    {
      id: 'age',
      message: 'What is your age group?',
      options: [
        {
          label: '20-49 years',
          value: 45,
        },
        {
          label: '50-59 years',
          value: 55,
        },
        {
          label: '60-69 years',
          value: 65,
        },
        {
          label: '70+ years',
          value: 75,
        },
      ],
    },
    {
      id: 'sex',
      message: 'What is your biological sex?',
      options: [
        {
          label: 'Male',
          value: 'male',
        },
        {
          label: 'Female',
          value: 'female',
        },
      ],
    },
    {
      id: 'anemia',
      message:
        'Have you been diagnosed with anemia (low red blood cell count)?',
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
    },
    {
      id: 'hypertension',
      message: 'Do you have high blood pressure (hypertension)?',
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
    },
    {
      id: 'diabetes',
      message: 'Have you been diagnosed with diabetes?',
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
    },
    {
      id: 'cardiovascular',
      message: 'Do you have cardiovascular disease (heart disease)?',
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
    },
    {
      id: 'chf',
      message: 'Have you been diagnosed with congestive heart failure (CHF)?',
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
    },
    {
      id: 'pvd',
      message: (
        <div>
          <p className="mb-2">Do you have peripheral vascular disease (PVD)?</p>
          <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mt-2 rounded">
            <p className="text-sm">
              <strong>What is PVD?</strong> A circulation disorder where blood
              vessels outside your heart and brain narrow, block, or spasm.
              Common signs include leg pain when walking, cold feet, or
              slow-healing wounds on legs/feet.
            </p>
          </div>
        </div>
      ),
      tooltip: 'Peripheral vascular disease affects blood flow to limbs',
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
    },
    {
      id: 'proteinuria',
      message: (
        <div>
          <p className="mb-2">
            Have you been told you have proteinuria (protein in urine)?
          </p>
          <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mt-2 rounded">
            <p className="text-sm">
              <strong>What is Proteinuria?</strong> A condition where excess
              protein is found in your urine, often detected through a urine
              test. It can be a sign that your kidneys are not filtering
              properly. Foamy urine can sometimes be a visible sign.
            </p>
          </div>
        </div>
      ),
      tooltip: 'Proteinuria means protein in your urine',
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
    },
  ]
  useEffect(() => {
    // Start with welcome message
    addBotMessage(questions[0].message)
    setTimeout(() => {
      setCurrentQuestion('instructions')
    }, 1000)
  }, [])
  useEffect(() => {
    if (currentQuestion === 'instructions') {
      setTimeout(() => {
        addBotMessage(questions[1].message)
        setShowOptions(true)
      }, 500)
    }
  }, [currentQuestion])
  useEffect(() => {
    scrollToBottom()
  }, [messages])
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }
  const addBotMessage = (content: string | React.ReactNode) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        content,
        isBot: true,
      },
    ])
  }
  const addUserMessage = (content: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        content,
        isBot: false,
      },
    ])
  }
  const handleAnswer = (value: any, label: string) => {
    setShowOptions(false)
    addUserMessage(label)
    // Map question to answer field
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
    const field = fieldMap[currentQuestion]
    if (field) {
      setAnswers((prev) => ({
        ...prev,
        [field]: value,
      }))
    }
    // Move to next question
    setTimeout(() => {
      const currentIndex = questions.findIndex((q) => q.id === currentQuestion)
      if (currentIndex < questions.length - 1) {
        const nextQuestion = questions[currentIndex + 1]
        setCurrentQuestion(nextQuestion.id)
        addBotMessage(nextQuestion.message)
        setTimeout(() => {
          setShowOptions(true)
        }, 500)
      } else {
        // All questions answered
        completeAssessment()
      }
    }, 800)
  }
  const completeAssessment = () => {
    setTimeout(() => {
      addBotMessage(
        'Thank you for completing the assessment! Let me calculate your results...',
      )
      setTimeout(() => {
        const result = createScoredResult(answers as ScoredVariables)
        addAssessment(result)
        navigate(`/results/${result.timestamp}`)
      }, 2000)
    }, 500)
  }
  const currentQuestionData = questions.find((q) => q.id === currentQuestion)
  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      {/* Header */}
      <Paper elevation={2} className="p-4 flex items-center gap-3">
        <Button
          startIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/dashboard')}
          sx={{
            minHeight: '48px',
          }}
        >
          Back to Dashboard
        </Button>
        <div className="flex-1 text-center">
          <h1 className="text-xl font-bold text-gray-800">
            CKD Risk Screening
          </h1>
        </div>
      </Paper>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="max-w-3xl mx-auto">
          {messages.map((message, index) => (
            <ChatBubble
              key={message.id}
              message={message.content}
              isBot={message.isBot}
              delay={0}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Options Panel */}
      {showOptions && currentQuestionData?.options && (
        <motion.div
          initial={{
            opacity: 0,
            y: 50,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 p-4 shadow-lg"
        >
          <div className="max-w-3xl mx-auto">
            {currentQuestionData.tooltip && (
              <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
                <Info className="w-4 h-4" />
                <span>{currentQuestionData.tooltip}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-3 justify-center">
              {currentQuestionData.options.map((option, index) => (
                <motion.div
                  key={index}
                  initial={{
                    opacity: 0,
                    scale: 0.9,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  transition={{
                    delay: index * 0.1,
                  }}
                >
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => handleAnswer(option.value, option.label)}
                    sx={{
                      minHeight: '56px',
                      minWidth: '140px',
                      fontSize: '1rem',
                      backgroundColor: '#1565C0',
                      '&:hover': {
                        backgroundColor: '#0D47A1',
                      },
                    }}
                  >
                    {option.label}
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

```
```pages/ResultsPage.tsx
import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Paper, Button, Divider } from '@mui/material'
import {
  ArrowLeft,
  Home,
  Calendar,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react'
import { useAssessments } from '../contexts/AssessmentContext'
import { RiskIndicator } from '../components/RiskIndicator'
import { EducationalContent } from '../components/EducationalContent'
import { MedicalDisclaimer } from '../components/MedicalDisclaimer'
interface Recommendation {
  text: string
  sources: string[]
}
export function ResultsPage() {
  const { timestamp } = useParams<{
    timestamp: string
  }>()
  const navigate = useNavigate()
  const { getAssessmentById } = useAssessments()
  const [assessment, setAssessment] = useState(
    getAssessmentById(timestamp || ''),
  )
  useEffect(() => {
    if (!assessment) {
      navigate('/dashboard')
    }
  }, [assessment, navigate])
  if (!assessment) {
    return null
  }
  const recommendations = {
    negative: {
      title: 'Maintain Your Healthy Habits',
      icon: CheckCircle,
      color: '#2E7D32',
      emoji: '🟢',
      items: [
        {
          text: 'Repeat this CKD screening at least once a year, especially if your health condition changes.',
          sources: ['SCORED — Bang et al., 2007'],
        },
        {
          text: 'Have your blood pressure checked regularly and keep it within normal range (below 130/80 mmHg).',
          sources: ['PSN', 'WHO'],
        },
        {
          text: 'Control your blood sugar if you are diabetic or pre-diabetic — diabetes is a leading cause of CKD.',
          sources: ['DOH Philippines', 'WHO'],
        },
        {
          text: 'Stay hydrated by drinking adequate water daily to support kidney filtration.',
          sources: ['WHO', 'PSN'],
        },
        {
          text: 'Follow a kidney-friendly diet: reduce salt, processed food, and excessive protein intake.',
          sources: ['DOH Philippines', 'PSN'],
        },
        {
          text: 'Exercise regularly — at least 150 minutes of moderate activity per week.',
          sources: ['WHO Global Action Plan 2013–2030'],
        },
        {
          text: 'Avoid or limit NSAIDs (e.g., mefenamic acid, ibuprofen) as they can damage kidneys over time.',
          sources: ['PSN', 'DOH Philippines'],
        },
        {
          text: 'Do not smoke — smoking reduces blood flow to the kidneys and worsens kidney function.',
          sources: ['WHO', 'DOH Philippines'],
        },
        {
          text: 'Maintain a healthy weight to reduce your risk of hypertension and diabetes, both of which are major CKD risk factors.',
          sources: ['WHO', 'DOH Philippines'],
        },
        {
          text: 'If you develop any new symptoms such as swelling, fatigue, foamy urine, or back pain, see a doctor promptly.',
          sources: ['PSN Clinical Practice Guidelines'],
        },
      ],
    },
    positive: {
      title: 'Take Action — Seek Medical Attention',
      icon: AlertTriangle,
      color: '#D32F2F',
      emoji: '🔴',
      items: [
        {
          text: 'Visit your doctor as soon as possible — do not wait for symptoms. CKD is often silent in its early stages.',
          sources: ['SCORED — Bang et al., 2007', 'PSN'],
        },
        {
          text: 'Request a serum creatinine / eGFR blood test to measure your kidney filtration rate.',
          sources: ['PSN Clinical Practice Guidelines', 'KDIGO 2024'],
        },
        {
          text: 'Request a urine albumin-to-creatinine ratio (uACR) test to check for protein in your urine.',
          sources: ['KDIGO 2024', 'PSN'],
        },
        {
          text: 'If diagnosed with CKD, ask for a referral to a nephrologist (kidney specialist).',
          sources: ['PSN', 'DOH Philippines'],
        },
        {
          text: 'Strictly control your blood pressure — target below 130/80 mmHg for CKD patients.',
          sources: ['KDIGO 2024', 'PSN', 'WHO'],
        },
        {
          text: 'Manage your blood sugar aggressively if you are diabetic — target HbA1c as advised by your physician.',
          sources: ['DOH Philippines', 'KDIGO 2024'],
        },
        {
          text: 'Follow a low-sodium, low-protein diet as prescribed by your doctor or licensed dietitian.',
          sources: ['PSN', 'DOH Philippines'],
        },
        {
          text: 'Absolutely avoid NSAIDs and nephrotoxic drugs unless prescribed and closely monitored by your doctor.',
          sources: ['PSN Clinical Practice Guidelines'],
        },
        {
          text: 'Do not self-medicate with herbal or traditional remedies not approved by a licensed physician.',
          sources: ['DOH Philippines', 'PSN'],
        },
        {
          text: 'Enroll in the Philippine Health Insurance (PhilHealth) CKD benefit package for financial assistance and support.',
          sources: ['PhilHealth Circular', 'DOH Philippines'],
        },
        {
          text: 'Attend regular follow-up consultations — early CKD management can significantly slow disease progression.',
          sources: ['KDIGO 2024', 'PSN', 'WHO'],
        },
      ],
    },
  }
  const rec = recommendations[assessment.riskTier]
  const RecIcon = rec.icon
  return (
    <div className="min-h-screen w-full bg-background py-6 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{
            opacity: 0,
            y: -20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="flex items-center gap-3 mb-6"
        >
          <Button
            startIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => navigate('/dashboard')}
            sx={{
              minHeight: '48px',
            }}
          >
            Back to Dashboard
          </Button>
          <div className="flex-1 text-center">
            <h1 className="text-3xl font-bold text-gray-800">
              Your CKD Risk Assessment Results
            </h1>
          </div>
        </motion.div>

        {/* Date */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 0.1,
          }}
          className="flex items-center justify-center gap-2 mb-6 text-gray-600"
        >
          <Calendar className="w-4 h-4" />
          <span>
            {new Date(assessment.timestamp).toLocaleDateString('en-US', {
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
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 0.2,
          }}
          className="mb-8"
        >
          <RiskIndicator
            riskTier={assessment.riskTier}
            score={assessment.totalScore}
          />
        </motion.div>

        {/* Recommendations */}
        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.4,
          }}
        >
          <Paper elevation={3} className="p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{rec.emoji}</span>
              <RecIcon
                className="w-8 h-8"
                style={{
                  color: rec.color,
                }}
              />
              <h2
                className="text-2xl font-bold"
                style={{
                  color: rec.color,
                }}
              >
                {rec.title}
              </h2>
            </div>
            <Divider className="mb-4" />
            <div className="space-y-4">
              {rec.items.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{
                    opacity: 0,
                    x: -20,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay: 0.5 + index * 0.05,
                  }}
                  className="border-l-4 pl-4 py-2"
                  style={{
                    borderColor: rec.color,
                  }}
                >
                  <p className="text-base leading-relaxed mb-2">{item.text}</p>
                  <div className="flex flex-wrap gap-2">
                    {item.sources.map((source, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 font-medium"
                      >
                        {source}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </Paper>
        </motion.div>

        {/* Educational Content */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 0.6,
          }}
        >
          <EducationalContent />
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 0.7,
          }}
          className="flex gap-4 mt-8 justify-center"
        >
          <Button
            variant="contained"
            size="large"
            startIcon={<Home className="w-5 h-5" />}
            onClick={() => navigate('/dashboard')}
            sx={{
              minHeight: '56px',
            }}
          >
            Back to Dashboard
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/chatbot')}
            sx={{
              minHeight: '56px',
            }}
          >
            Take Another Assessment
          </Button>
        </motion.div>

        {/* Disclaimer */}
        <MedicalDisclaimer />
      </div>
    </div>
  )
}

```
```components/RiskTrendChart.tsx
import React from 'react'
import { Paper } from '@mui/material'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { ScoredResult } from '../utils/scoring'
interface RiskTrendChartProps {
  assessments: ScoredResult[]
}
export function RiskTrendChart({ assessments }: RiskTrendChartProps) {
  // Sort by timestamp (oldest to newest)
  const sortedAssessments = [...assessments].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  )
  // Get last 7 assessments for the chart
  const recentAssessments = sortedAssessments.slice(-7)
  if (recentAssessments.length === 0) {
    return (
      <Paper
        elevation={2}
        className="p-6 h-full flex items-center justify-center"
      >
        <div className="text-center text-gray-500">
          <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No assessment data yet</p>
          <p className="text-xs mt-1">
            Complete your first screening to see trends
          </p>
        </div>
      </Paper>
    )
  }
  const maxScore = 11
  const chartHeight = 200
  // Calculate trend
  let trendIcon = Minus
  let trendColor = '#757575'
  let trendText = 'No change'
  if (recentAssessments.length >= 2) {
    const firstScore = recentAssessments[0].totalScore
    const lastScore = recentAssessments[recentAssessments.length - 1].totalScore
    if (lastScore < firstScore) {
      trendIcon = TrendingDown
      trendColor = '#2E7D32'
      trendText = 'Improving'
    } else if (lastScore > firstScore) {
      trendIcon = TrendingUp
      trendColor = '#D32F2F'
      trendText = 'Increasing'
    }
  }
  const TrendIcon = trendIcon
  return (
    <Paper elevation={2} className="p-6 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Risk Score Trend
        </h3>
        <div
          className="flex items-center gap-2"
          style={{
            color: trendColor,
          }}
        >
          <TrendIcon className="w-5 h-5" />
          <span className="text-sm font-medium">{trendText}</span>
        </div>
      </div>

      {/* Chart */}
      <div
        className="relative"
        style={{
          height: chartHeight,
        }}
      >
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-500 pr-2">
          <span>11</span>
          <span>8</span>
          <span>5</span>
          <span>3</span>
          <span>0</span>
        </div>

        {/* Chart area */}
        <div className="ml-6 h-full relative border-l-2 border-b-2 border-gray-300">
          {/* Screen Positive zone (background) */}
          <div
            className="absolute top-0 left-0 right-0 bg-red-50"
            style={{
              height: `${((maxScore - 4) / maxScore) * 100}%`,
            }}
          />

          {/* Screen Negative zone (background) */}
          <div
            className="absolute bottom-0 left-0 right-0 bg-green-50"
            style={{
              height: `${(4 / maxScore) * 100}%`,
            }}
          />

          {/* Threshold line at score 4 */}
          <div
            className="absolute left-0 right-0 border-t-2 border-dashed border-gray-400"
            style={{
              bottom: `${(4 / maxScore) * 100}%`,
            }}
          >
            <span className="absolute -top-3 right-2 text-xs text-gray-600 bg-white px-1">
              Threshold
            </span>
          </div>

          {/* Line graph */}
          <svg className="absolute inset-0 w-full h-full">
            {recentAssessments.map((assessment, index) => {
              if (index === 0) return null
              const prevAssessment = recentAssessments[index - 1]
              const x1 = ((index - 1) / (recentAssessments.length - 1)) * 100
              const x2 = (index / (recentAssessments.length - 1)) * 100
              const y1 = 100 - (prevAssessment.totalScore / maxScore) * 100
              const y2 = 100 - (assessment.totalScore / maxScore) * 100
              return (
                <line
                  key={assessment.timestamp}
                  x1={`${x1}%`}
                  y1={`${y1}%`}
                  x2={`${x2}%`}
                  y2={`${y2}%`}
                  stroke="#1565C0"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )
            })}

            {/* Data points */}
            {recentAssessments.map((assessment, index) => {
              const x = (index / (recentAssessments.length - 1)) * 100
              const y = 100 - (assessment.totalScore / maxScore) * 100
              const color =
                assessment.riskTier === 'negative' ? '#2E7D32' : '#D32F2F'
              return (
                <g key={assessment.timestamp}>
                  <circle
                    cx={`${x}%`}
                    cy={`${y}%`}
                    r="6"
                    fill={color}
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    x={`${x}%`}
                    y={`${y}%`}
                    dy="-12"
                    textAnchor="middle"
                    className="text-xs font-semibold"
                    fill={color}
                  >
                    {assessment.totalScore}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-600" />
          <span>Screen Negative (0-3)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-600" />
          <span>Screen Positive (≥4)</span>
        </div>
      </div>
    </Paper>
  )
}

```