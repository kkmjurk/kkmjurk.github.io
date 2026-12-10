import MovieList from '@/components/MovieList'
import styles from './page.module.css'

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <MovieList />
      </div>
    </main>
  )
}
