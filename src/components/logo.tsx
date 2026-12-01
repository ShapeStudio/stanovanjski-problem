import { cn } from "@/lib/utils";

/**
 * The mark: a house with a check mark inside — the housing problem, solved.
 * Paths are shared with src/app/icon.svg; keep the two in sync.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} role="img" aria-label="Stanovanjski problem">
      <rect width="32" height="32" rx="9" fill="#141b1d" />
      <path
        d="M7.5 15.2 16 8l8.5 7.2V23a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 23z"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="m12.4 18.3 2.6 2.6 4.8-5.4"
        fill="none"
        stroke="#4fd1bd"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Mark plus wordmark, for the header and footer. */
export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5 text-[17px] font-semibold leading-none tracking-tight", className)}>
      <LogoMark />
      <span>
        stanovanjski
        <span className={inverted ? "text-[#4fd1bd]" : "text-primary"}>problem</span>
      </span>
    </span>
  );
}
