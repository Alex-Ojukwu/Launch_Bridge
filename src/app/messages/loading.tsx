export default function MessagesLoading() {
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="mb-8 space-y-2">
          <div className="h-4 w-24 bg-black/5 rounded" />
          <div className="h-8 w-32 bg-black/8 rounded-lg" />
          <div className="h-4 w-36 bg-black/5 rounded" />
        </div>
        <div className="bg-white rounded-2xl border border-black/5 divide-y divide-black/5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              <div className="w-10 h-10 rounded-full bg-black/5 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-4 w-1/3 bg-black/8 rounded" />
                <div className="h-3 w-2/3 bg-black/5 rounded" />
              </div>
              <div className="h-3 w-10 bg-black/5 rounded" />
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
