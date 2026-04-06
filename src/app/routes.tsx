import React from 'react'
import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { AssessmentProvider } from './contexts/AssessmentContext'
import { LanguageProvider } from './contexts/LanguageContext'
import { LandingPage } from './pages/LandingPage'
import { DashboardPage } from './pages/DashboardPage'
import { ChatbotPage } from './pages/ChatbotPage'
import { ResultsPage } from './pages/ResultsPage'
import { LanguageSelectionModal } from './components/LanguageSelectionModal'

function Root() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AssessmentProvider>
          <LanguageSelectionModal />
          <Outlet />
        </AssessmentProvider>
      </AuthProvider>
    </LanguageProvider>
  )
}

function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: LandingPage },
      {
        Component: ProtectedRoute,
        children: [
          { path: 'dashboard', Component: DashboardPage },
          { path: 'chatbot', Component: ChatbotPage },
          { path: 'results/:timestamp', Component: ResultsPage },
        ],
      },
      { path: '*', Component: () => <Navigate to="/" replace /> },
    ],
  },
])
