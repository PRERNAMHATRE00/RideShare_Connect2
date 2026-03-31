export default function SkeletonCard() {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full skeleton" />
          <div className="space-y-2">
            <div className="w-24 h-3 skeleton" />
            <div className="w-16 h-2 skeleton" />
          </div>
        </div>
        <div className="w-16 h-8 skeleton rounded" />
      </div>
      <div className="space-y-2 mb-3">
        <div className="w-full h-3 skeleton" />
        <div className="w-3/4 h-3 skeleton" />
      </div>
      <div className="flex gap-4 pt-3" style={{ borderTop: '1px solid #e8eaf6' }}>
        <div className="w-20 h-3 skeleton" />
        <div className="w-16 h-3 skeleton" />
      </div>
    </div>
  );
}
