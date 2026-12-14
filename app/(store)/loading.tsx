export default function Loading() {
  return (
    <div className="container-x py-12">
      <div className="skeleton h-10 w-48 rounded-full" />
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index}>
            <div className="skeleton aspect-[4/5] rounded-chunk" />
            <div className="skeleton mt-3 h-4 w-3/4 rounded" />
            <div className="skeleton mt-2 h-3 w-1/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
