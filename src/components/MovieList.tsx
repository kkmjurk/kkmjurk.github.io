import { getMovies } from '@/services/movieService'
import MovieCard from './MovieCard'
import styles from './MovieList.module.css'

export default async function MovieList() {
  const data = await getMovies()

  return (
    <section className={styles.grid}>
      {data.results.slice(0, 6).map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </section>
  )
}
