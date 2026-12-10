
import { NextResponse } from 'next/server'
import { getGenres } from '@/services/tmdbService'

export async function GET() {
  try {
    const data = await getGenres()

    return NextResponse.json(data)
  } catch (error) {
    console.error('Genres API error:', error)

    return NextResponse.json(
      { message: 'Failed to fetch genres' },
      { status: 500 },
    )
  }
}
