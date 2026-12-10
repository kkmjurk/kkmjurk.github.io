import { NextRequest, NextResponse } from 'next/server'
import { getRatedMovies } from '@/services/tmdbService'

export async function GET(request: NextRequest) {
  try {
    const guestSessionId = request.cookies.get('guest_session_id')?.value

    if (!guestSessionId) {
      return NextResponse.json(
        { error: 'Guest session not found' },
        { status: 401 },
      )
    }

    const page = Number(request.nextUrl.searchParams.get('page') || '1')

    if (!Number.isInteger(page) || page < 1) {
      return NextResponse.json(
        { error: 'Invalid page number' },
        { status: 400 },
      )
    }

    const result = await getRatedMovies(guestSessionId, page)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Rated movies error:', error)

    return NextResponse.json(
      { error: 'Failed to fetch rated movies' },
      { status: 500 },
    )
  }
}
