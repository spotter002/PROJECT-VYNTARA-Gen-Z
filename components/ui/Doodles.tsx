export function StarDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <path d="M20 3v10M20 27v10M3 20h10M27 20h10M8 8l7 7M25 25l7 7M32 8l-7 7M15 25l-7 7" />
    </svg>
  );
}

export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <path d="M2 12c8-12 16 12 24 0s16 12 24 0 16 12 24 0 16 12 24 0 12 6 20 0" />
    </svg>
  );
}

export function ArrowDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 90 70"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 8c26 2 56 14 62 46" />
      <path d="M56 44l12 12 8-16" />
    </svg>
  );
}

export function RotatingBadge({
  text = "CUSTOM • MADE • LOUD •",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div className={`relative grid place-items-center ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="h-full w-full animate-[spin_18s_linear_infinite]">
        <defs>
          <path id="badge-circle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <circle cx="100" cy="100" r="92" fill="#0B0B0F" stroke="#C6FF3D" strokeWidth="2" />
        <text className="fill-lime font-mono" fontSize="13" letterSpacing="4">
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <span className="absolute font-display text-2xl font-extrabold text-lime">✦</span>
    </div>
  );
}
