/** The AG diamond, drawn so it can take any colour. */
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 1158 1191" fill="currentColor" aria-hidden="true">
      <path d="M579 0 1158 582H869L579 296 289 582H0z" />
      <path d="M0 612h297l288 287 142-143h-58L540 608h612L589 1191z" />
    </svg>
  );
}
