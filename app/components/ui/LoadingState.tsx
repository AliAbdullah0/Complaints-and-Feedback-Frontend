export function LoadingState() {
  return (
    <div className="flex items-center justify-center py-8 text-[#9497A0] text-sm">
      Loading...
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-10 bg-[#1D1F23] rounded-[6px] animate-pulse" />
      <div className="h-10 bg-[#1D1F23] rounded-[6px] animate-pulse" />
      <div className="h-10 bg-[#1D1F23] rounded-[6px] animate-pulse" />
    </div>
  );
}
