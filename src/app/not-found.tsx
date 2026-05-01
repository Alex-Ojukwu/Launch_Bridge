import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <p className="font-[family-name:var(--font-playfair)] text-7xl font-bold text-primary/20 mb-2">404</p>
        <h1 className="font-[family-name:var(--font-playfair)] text-2xl font-bold mb-3">Page not found</h1>
        <p className="text-foreground/60 text-sm mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/dashboard"
          className="inline-block px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  )
}
