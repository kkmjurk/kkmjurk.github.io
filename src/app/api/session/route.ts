
import { NextRequest, NextResponse } from 'next/server'
import { createGuestSession } from '@/services/tmdbService'

export async function GET(request: NextRequest) {
    try {
        const existingSession = request.cookies.get('guest_session_id')?.value

        if (existingSession) {
            return NextResponse.json({
                guest_session_id: existingSession,
            })
        }

        const session = await createGuestSession()

        if (!session.success) {
            return NextResponse.json(
                { message: 'Could not create guest session' },
                { status: 500 },
            )
        }

        const response = NextResponse.json({
            guest_session_id: session.guest_session_id,
        })

        response.cookies.set('guest_session_id', session.guest_session_id, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires: new Date(session.expires_at),
            path: '/',
        })

        return response
    } catch (error) {
        console.error('Guest session error:', error)

        return NextResponse.json(
            { message: 'Failed to initialize guest session' },
            { status: 500 },
        )
    }
}
