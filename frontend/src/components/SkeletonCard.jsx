export default function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] w-full rounded-2xl bg-neutral-200/70" />
      <div className="mt-3.5 flex items-center justify-between">
        <div className="h-3 w-16 rounded bg-neutral-200/70" />
        <div className="h-3 w-14 rounded bg-neutral-200/70" />
      </div>
      <div className="mt-2 h-4 w-3/4 rounded bg-neutral-200/80" />
      <div className="mt-2 h-4 w-1/4 rounded bg-neutral-200/70" />
    </div>
  );
}
