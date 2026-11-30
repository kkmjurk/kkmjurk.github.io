export interface Movie {
  id: number
  title: string
  release_date: string
  overview: string
  poster_path: string | null
  vote_average: number
  genre_ids: number[]
}

export interface MovieResponse {
  page: number
  results: Movie[]
  total_pages: number
  total_results: number
}
