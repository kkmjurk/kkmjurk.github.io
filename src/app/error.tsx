'use client'

import { Alert, Button } from 'antd'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  console.error(error)

  return (
    <div
      style={{
        padding: '40px 20px',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: '500px' }}>
        <Alert
          type="error"
          showIcon
          message="Something went wrong"
          description="Unable to load movies. Please check your internet connection and try again."
          action={
            <Button size="small" danger onClick={reset}>
              Try again
            </Button>
          }
        />
      </div>
    </div>
  )
}
