function Bar({ className }: { className: string }) {
  return (
    <div
      className={`rounded-full bg-field forced-colors:border ${className}`}
    />
  );
}

export default function EntrySkeleton() {
  return (
    <div className="mt-6 hidden transition-opacity delay-300 duration-0 in-data-opening:block motion-safe:duration-200 sm:mt-11.25 starting:opacity-0">
      <p className="sr-only">Looking up the word…</p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="flex items-start justify-between">
          <div>
            <Bar className="mt-1 h-7 w-36 sm:mt-3 sm:h-12 sm:w-72" />
            <Bar className="mt-5 h-3.5 w-18 sm:mt-8 sm:h-5 sm:w-24" />
          </div>
          <Bar className="mt-2.5 size-12 sm:mt-5 sm:size-18.75" />
        </div>
        <Bar className="mt-9 h-4 w-12 sm:mt-12 sm:h-5 sm:w-16" />
        <div className="mt-10 space-y-4 sm:mt-14 sm:pl-11.75">
          <Bar className="h-3 sm:h-4" />
          <Bar className="h-3 w-5/6 sm:h-4" />
          <Bar className="h-3 w-2/3 sm:h-4" />
        </div>
      </div>
    </div>
  );
}
