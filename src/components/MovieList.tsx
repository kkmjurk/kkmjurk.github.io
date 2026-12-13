'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { debounce } from 'lodash'
import { Input, Pagination, Spin, Empty, Alert, Tabs } from 'antd'
import type { MovieResponse, Movie } from '@/types/movie'
import { useGenres } from '@/context/GenreContext'
import MovieCard from './MovieCard'
import styles from './MovieList.module.css'

interface RatedMovie extends Movie {
  rating: number
}

interface RatedMovieResponse extends Omit<MovieResponse, 'results'> {
  results: RatedMovie[]
}

export default function MovieList() {
  const { isReady, error: initializationError } = useGenres()
  const [activeTab, setActiveTab] = useState('search')

  const [query, setQuery] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<MovieResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [ratedPage, setRatedPage] = useState(1)
  const [ratedData, setRatedData] = useState<RatedMovieResponse | null>(null)
  const [ratedLoading, setRatedLoading] = useState(false)
  const [ratedError, setRatedError] = useState('')
  const [userRatings, setUserRatings] = useState<Record<number, number>>({})

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearchQuery(value)
        setPage(1)
      }, 500),
    [],
  )

  useEffect(() => {
    return () => debouncedSearch.cancel()
  }, [debouncedSearch])

  const fetchRatedMovies = useCallback(async (currentPage: number) => {
    try {
      setRatedLoading(true)
      setRatedError('')

      const response = await fetch(`/api/rated?page=${currentPage}`)

      if (!response.ok) {
        throw new Error('Failed to fetch rated movies')
      }

      const result: RatedMovieResponse = await response.json()
      setRatedData(result)

      setUserRatings((previous) => {
        const updated = { ...previous }

        result.results.forEach((movie) => {
          updated[movie.id] = movie.rating
        })

        return updated
      })
    } catch (err) {
      setRatedError(
        err instanceof Error ? err.message : 'Something went wrong',
      )
    } finally {
      setRatedLoading(false)
    }
  }, [])


  useEffect(() => {
    if (!searchQuery.trim() || !isReady) return

    const controller = new AbortController()

    async function fetchMovies() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `/api/movies?query=${encodeURIComponent(searchQuery)}&page=${page}`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          throw new Error('Failed to fetch movies')
        }

        const result: MovieResponse = await response.json()
        setData(result)
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError(
            !navigator.onLine
              ? 'No internet connection. Please check your connection and try again.'
              : 'Something went wrong. Please try again.',
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchMovies()

    return () => controller.abort()
  }, [searchQuery, page, isReady])

  const handleSearch = (value: string) => {
    setQuery(value)

    if (!value.trim()) {
      debouncedSearch.cancel()
      setSearchQuery('')
      setPage(1)
      setData(null)
      setLoading(false)
      setError('')
      return
    }

    debouncedSearch(value)
  }

  const handleTabChange = (key: string) => {
    setActiveTab(key)

    if (key === 'rated' && !ratedData && !ratedLoading) {
      fetchRatedMovies(ratedPage)
    }
  }

  const handleRated = () => {
    fetchRatedMovies(ratedPage)
  }

  const handleRatedPageChange = (nextPage: number) => {
    setRatedPage(nextPage)
    fetchRatedMovies(nextPage)
  }

  if (initializationError) {
    return <Alert type="error" message={initializationError} />
  }

  if (!isReady) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <section>
      <Tabs
        activeKey={activeTab}
        onChange={handleTabChange}
        items={[
          {
            key: 'search',
            label: 'Search',
            children: (
              <>
                <Input
                  placeholder="Search movies..."
                  value={query}
                  onChange={(event) => handleSearch(event.target.value)}
                  size="large"
                  allowClear
                />

                {loading && (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
                    <Spin size="large" />
                  </div>
                )}

                {error && <Alert type="error" message={error} />}

                {!loading && !error && data && data.results.length === 0 && (
                  <Empty description="No movies found" />
                )}

                {!loading && data && data.results.length > 0 && (
                  <>
                    <div className={styles.grid}>
                      {data.results.map((movie) => (
                        <MovieCard
                          key={movie.id}
                          movie={movie}
                          userRating={userRatings[movie.id] ?? 0}
                          onRated={handleRated}
                        />
                      ))}
                    </div>

                    <div className={styles.pagination}>
                      <Pagination
                        current={page}
                        total={data.total_results}
                        pageSize={20}
                        onChange={setPage}
                        showSizeChanger={false}
                      />
                    </div>
                  </>
                )}

                {!query.trim() && !loading && (
                  <Empty description="Enter a movie title to start searching" />
                )}
              </>
            ),
          },
          {
            key: 'rated',
            label: 'Rated',
            children: (
              <>
                {ratedLoading && (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
                    <Spin size="large" />
                  </div>
                )}

                {ratedError && <Alert type="error" message={ratedError} />}

                {!ratedLoading && !ratedError && ratedData?.results.length === 0 && (
                  <Empty description="You haven't rated any movies yet" />
                )}

                {!ratedLoading && ratedData && ratedData.results.length > 0 && (
                  <>
                    <div className={styles.grid}>
                      {ratedData.results.map((movie) => (
                        <MovieCard
                          key={movie.id}
                          movie={movie}
                          userRating={movie.rating}
                          onRated={handleRated}
                        />
                      ))}
                    </div>

                    <div className={styles.pagination}>
                      <Pagination
                        current={ratedPage}
                        total={ratedData.total_results}
                        pageSize={20}
                        onChange={handleRatedPageChange}
                        showSizeChanger={false}
                      />
                    </div>
                  </>
                )}
              </>
            ),
          },
        ]}
      />
    </section>
  )
}
