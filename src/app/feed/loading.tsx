export default function FeedLoading() {
  return (
    <main className="min-h-screen bg-background py-6 px-4">
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="h-20 bg-white rounded-2xl border border-black/5" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-black/5 p-5 space-y-4">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-black/5 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-4 w-1/3 bg-black/8 rounded" />
                <div className="h-3 w-1/2 bg-black/5 rounded" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-3 bg-black/5 rounded w-full" />
              <div className="h-3 bg-black/5 rounded w-4/5" />
              <div className="h-3 bg-black/5 rounded w-3/5" />
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
