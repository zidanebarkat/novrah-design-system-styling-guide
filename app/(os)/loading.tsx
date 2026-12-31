export default function OsLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading platform area">
      <div className="shimmer h-48 w-full rounded-sheet" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="shimmer h-64 rounded-surface" />
        <div className="shimmer h-64 rounded-surface" />
        <div className="shimmer h-64 rounded-surface" />
      </div>
    </div>
  )
}
