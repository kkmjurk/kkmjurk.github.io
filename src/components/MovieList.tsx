
'use client'

import { useEffect, useMemo, useState } from 'react'
import { debounce } from 'lodash'
import { Input, Pagination, Spin, Empty, Alert } from 'antd'
import type { MovieResponse } from '@/types/movie'
import MovieCard from './MovieCard'
import styles from './MovieList.module.css'

export default function MovieList() {
  const [query, setQuery] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<MovieResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearchQuery(value)
        setPage(1)
      }, 500),
    [],
  )

  useEffect(() => {
    return () => {
      debouncedSearch.cancel()
    }
  }, [debouncedSearch])

  useEffect(() => {
    if (!searchQuery.trim()) {
      return
    }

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
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchMovies()

    return () => {
      controller.abort()
    }
  }, [searchQuery, page])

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

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
  }

  return (
    <section>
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
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          <div className={styles.pagination}>
            <Pagination
              current={page}
              total={data.total_results}
              pageSize={20}
              onChange={handlePageChange}
              showSizeChanger={false}
            />
          </div>
        </>
      )}

      {!query.trim() && !loading && (
        <Empty description="Enter a movie title to start searching" />
      )}
    </section>
  )
}
