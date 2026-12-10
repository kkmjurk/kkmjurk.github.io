
import type { GenreResponse } from '@/types/genre'
import type { MovieResponse } from '@/types/movie'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

function getApiKey() {
  const apiKey = process.env.TMDB_API_KEY

  if (!apiKey) {
    throw new Error('TMDB_API_KEY is not defined')
  }

  return apiKey
}

// Create a guest session
export async function createGuestSession() {
  const url = new URL(`${TMDB_BASE_URL}/authentication/guest_session/new`)
  url.searchParams.set('api_key', getApiKey())

  const response = await fetch(url.toString(), {
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`TMDB guest session error: ${response.status}`)
  }

  return response.json() as Promise<{
    success: boolean
    guest_session_id: string
    expires_at: string
  }>
}

// Get movie genres
export async function getGenres(): Promise<GenreResponse> {
  const url = new URL(`${TMDB_BASE_URL}/genre/movie/list`)
  url.searchParams.set('api_key', getApiKey())
  url.searchParams.set('language', 'en-US')

  const response = await fetch(url.toString(), {
    next: { revalidate: 86400 },
  })

  if (!response.ok) {
    throw new Error(`TMDB genres error: ${response.status}`)
  }

  return response.json()
}

// Rate a movie
export async function rateMovie(
  movieId: number,
  rating: number,
  guestSessionId: string,
) {
  const url = new URL(`${TMDB_BASE_URL}/movie/${movieId}/rating`)
  url.searchParams.set('api_key', getApiKey())
  url.searchParams.set('guest_session_id', guestSessionId)

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ value: rating }),
  })

  if (!response.ok) {
    throw new Error(`TMDB rating error: ${response.status}`)
  }

  return response.json() as Promise<{
    success: boolean
    status_code: number
    status_message: string
  }>
}

// Get movies rated by the guest session
export async function getRatedMovies(
  guestSessionId: string,
  page: number,
): Promise<MovieResponse> {
  const url = new URL(
    `${TMDB_BASE_URL}/guest_session/${guestSessionId}/rated/movies`,
  )

  url.searchParams.set('api_key', getApiKey())
  url.searchParams.set('language', 'en-US')
  url.searchParams.set('page', String(page))
  url.searchParams.set('sort_by', 'created_at.asc')

  const response = await fetch(url.toString(), {
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`TMDB rated movies error: ${response.status}`)
  }

  return response.json()
}

export {}
