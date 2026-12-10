'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Genre } from '@/types/genre'

interface GenreContextType {
  genres: Genre[]
  isReady: boolean
  error: string
}

const GenreContext = createContext<GenreContextType | undefined>(undefined)

interface GenreProviderProps {
  children: ReactNode
}

export function GenreProvider({ children }: GenreProviderProps) {
  const [genres, setGenres] = useState<Genre[]>([])
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function initializeApp() {
      try {
        const [sessionResponse, genresResponse] = await Promise.all([
          fetch('/api/session'),
          fetch('/api/genres'),
        ])

        if (!sessionResponse.ok) {
          throw new Error('Failed to initialize guest session')
        }

        if (!genresResponse.ok) {
          throw new Error('Failed to load genres')
        }

        const genresData = await genresResponse.json()

        setGenres(genresData.genres)
        setIsReady(true)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong',
        )
      }
    }

    initializeApp()
  }, [])

  return (
    <GenreContext.Provider value={{ genres, isReady, error }}>
      {children}
    </GenreContext.Provider>
  )
}

export function useGenres() {
  const context = useContext(GenreContext)

  if (!context) {
    throw new Error('useGenres must be used inside GenreProvider')
  }

  return context
}
