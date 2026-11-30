import { Suspense } from 'react'
import MovieList from '@/components/MovieList'
import styles from './page.module.css'

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <Suspense fallback={<p>Loading movies...</p>}>
          <MovieList />
        </Suspense>
      </div>
    </main>
  )
}
