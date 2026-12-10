
import { NextRequest, NextResponse } from 'next/server'
import { getMovies } from '@/services/movieService'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams

        const query = searchParams.get('query')?.trim() || ''
        const page = Number(searchParams.get('page') || '1')

        if (!query) {
            return NextResponse.json({
                page: 1,
                results: [],
                total_pages: 0,
                total_results: 0,
            })
        }

        if (!Number.isInteger(page) || page < 1) {
            return NextResponse.json(
                { message: 'Invalid page number' },
                { status: 400 },
            )
        }

        const data = await getMovies(query, page)

        return NextResponse.json(data)
    } catch (error) {
        console.error('Movies API error:', error)

        return NextResponse.json(
            { message: 'Failed to fetch movies' },
            { status: 500 },
        )
    }
}
