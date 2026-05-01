export default function DashboardLoading() {
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="flex items-center justify-between mb-10">
          <div className="space-y-2">
            <div className="h-8 w-36 bg-black/8 rounded-lg" />
            <div className="h-4 w-48 bg-black/5 rounded-lg" />
          </div>
          <div className="h-6 w-16 bg-black/5 rounded-full" />
        </div>
        <div className="h-32 bg-white rounded-2xl border border-black/5" />
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="h-20 bg-white rounded-2xl border border-black/5" />
          <div className="h-20 bg-white rounded-2xl border border-black/5" />
        </div>
      </div>
    </main>
  )
}
