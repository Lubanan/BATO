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
    const usersData = localStorage.getItem('bato_users')
    const users = usersData ? JSON.parse(usersData) : []
    if (users.some((u: any) => u.email === email)) {
      return false
    }
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password,
    }
    users.push(newUser)
    localStorage.setItem('bato_users', JSON.stringify(users))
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
