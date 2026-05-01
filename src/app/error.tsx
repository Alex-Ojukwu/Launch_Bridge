'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <p className="font-[family-name:var(--font-playfair)] text-5xl font-bold text-primary mb-4">Oops</p>
        <p className="text-foreground/60 text-sm mb-8">Something went wrong on our end. Try again or go back to the dashboard.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Try again
          </button>
          <Link
            href="/dashboard"
            className="px-6 py-2.5 rounded-xl border border-black/10 text-sm font-semibold hover:bg-black/5 transition-colors"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  )
}
