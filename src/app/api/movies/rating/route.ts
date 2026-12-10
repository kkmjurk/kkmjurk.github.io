import { NextRequest, NextResponse } from 'next/server'
import { rateMovie } from '@/services/tmdbService'

export async function POST(request: NextRequest) {
  try {
    const guestSessionId = request.cookies.get('guest_session_id')?.value

    if (!guestSessionId) {
      return NextResponse.json(
        { error: 'Guest session not found' },
        { status: 401 },
      )
    }

    const { movieId, rating } = await request.json()

    if (
      !Number.isInteger(movieId) ||
      movieId <= 0 ||
      typeof rating !== 'number' ||
      rating < 0.5 ||
      rating > 10 ||
      rating * 2 !== Math.round(rating * 2)
    ) {
      return NextResponse.json(
        { error: 'Invalid movie ID or rating' },
        { status: 400 },
      )
    }

    const result = await rateMovie(movieId, rating, guestSessionId)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Rating error:', error)

    return NextResponse.json(
      { error: 'Failed to rate movie' },
      { status: 500 },
    )
  }
}
