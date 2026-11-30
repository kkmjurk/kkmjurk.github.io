import Image from 'next/image'
import { Card, Tag } from 'antd'
import type { Movie } from '@/types/movie'
import { formatDate } from '@/utils/formatDate'
import { truncateText } from '@/utils/truncateText'
import styles from './MovieCard.module.css'

interface MovieCardProps {
  movie: Movie
}

export default function MovieCard({ movie }: MovieCardProps) {
  return (
    <Card className={styles.card} styles={{ body: { padding: 0 } }}>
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
          <h3 className={styles.title}>{movie.title}</h3>

          <span className={styles.date}>{formatDate(movie.release_date)}</span>

          <div className={styles.genres}>
            <Tag>Action</Tag>
            <Tag>Drama</Tag>
          </div>

          <p className={styles.overview}>
            {truncateText(movie.overview || 'No description available.', 120)}
          </p>
        </div>
      </div>
    </Card>
  )
}
