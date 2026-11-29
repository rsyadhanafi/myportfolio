'use client'

import { useEffect } from 'react'
import { StatusPage } from '@/components/portfolio/StatusPage'

export default function FrontendError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return <StatusPage variant="500" onRetry={reset} />
}