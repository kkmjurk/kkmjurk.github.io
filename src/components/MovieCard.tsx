'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Card, Tag, Rate, message } from 'antd'
import type { Movie } from '@/types/movie'
import { useGenres } from '@/context/GenreContext'
import { formatDate } from '@/utils/formatDate'
import { truncateText } from '@/utils/truncateText'
import styles from './MovieCard.module.css'

interface MovieCardProps {
  movie: Movie
  userRating?: number
  showRating?: boolean
  onRated?: () => void
}

function getRatingColor(rating: number) {
  if (rating < 3) return '#E90000'
  if (rating < 5) return '#E97E00'
  if (rating <= 7) return '#E9D100'
  return '#66E900'
}

export default function MovieCard({
  movie,
  userRating = 0,
  showRating = true,
  onRated,
}: MovieCardProps) {
  const { genres } = useGenres()
  const [saving, setSaving] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()

  const [localRating, setLocalRating] = useState<number | null>(null)
  const rating = localRating ?? userRating

  const movieGenres = movie.genre_ids
    .map((id) => genres.find((genre) => genre.id === id))
    .filter((genre) => genre !== undefined)

  const handleRating = async (value: number) => {
    try {
      setSaving(true)

      const response = await fetch('/api/movies/rating', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          movieId: movie.id,
          rating: value,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save rating')
      }

      setLocalRating(value)
      messageApi.success('Rating saved!')
      onRated?.()
    } catch {
      messageApi.error('Could not save rating')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className={styles.card} styles={{ body: { padding: 0 } }}>
      {contextHolder}

      <div className={styles.content}>
        <div className={styles.poster}>
          {movie.poster_path ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={`${movie.title} poster`}
              width={130}
              height={187}
              unoptimized
            />
          ) : (
            <div className={styles.noPoster}>No poster</div>
          )}
        </div>

        <div className={styles.details}>
          <div
            className={styles.ratingCircle}
            style={{ backgroundColor: getRatingColor(movie.vote_average) }}
          >
            {movie.vote_average.toFixed(1)}
          </div>

          <h3 className={styles.title}>{movie.title}</h3>

          <span className={styles.date}>{formatDate(movie.release_date)}</span>

          <div className={styles.genres}>
            {movieGenres.map((genre) => (
              <Tag key={genre.id}>{genre.name}</Tag>
            ))}
          </div>

          <p className={styles.overview}>
            {truncateText(movie.overview || 'No description available.', 120)}
          </p>

          {showRating && (
            <div className={styles.userRating}>
              <Rate
                allowHalf
                count={10}
                value={rating}
                disabled={saving}
                onChange={handleRating}
              />
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
