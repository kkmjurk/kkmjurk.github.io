import type { MovieResponse } from '@/types/movie'

export async function getMovies(): Promise<MovieResponse> {
  const apiKey = process.env.TMDB_API_KEY

  if (!apiKey) {
    throw new Error('TMDB_API_KEY is not defined')
  }

  const url = new URL('https://api.themoviedb.org/3/search/movie')

  url.searchParams.set('query', 'return')
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('language', 'en-US')
  url.searchParams.set('page', '1')

  const response = await fetch(url.toString(), {
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`)
  }

  return response.json()
}
