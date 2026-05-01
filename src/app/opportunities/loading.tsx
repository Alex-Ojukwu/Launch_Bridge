export default function OpportunitiesLoading() {
  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-5xl mx-auto animate-pulse">
        <div className="mb-6 space-y-2">
          <div className="h-8 w-48 bg-black/8 rounded-lg" />
          <div className="h-4 w-32 bg-black/5 rounded" />
        </div>
        <div className="flex flex-wrap gap-2 mb-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-7 w-24 bg-black/5 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-black/5 p-5 space-y-3">
              <div className="flex gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-black/5 shrink-0" />
                <div className="h-4 w-1/2 bg-black/8 rounded" />
              </div>
              <div className="h-5 w-24 bg-black/5 rounded-full" />
              <div className="space-y-1.5">
                <div className="h-4 w-3/4 bg-black/8 rounded" />
                <div className="h-3 w-full bg-black/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
