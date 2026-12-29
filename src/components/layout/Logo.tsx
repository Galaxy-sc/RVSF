/** Five-sided mark: one vertex per assessment dimension. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2 29.3 11.7 24.2 27.3H7.8L2.7 11.7Z" fill="none" stroke="var(--color-accent)" strokeWidth="2" />
      <path d="M16 8 25 13 19.5 21.5 11 24 9 13.5Z" fill="var(--color-accent)" fillOpacity="0.85" />
    </svg>
  );
}
