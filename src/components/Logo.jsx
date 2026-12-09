export default function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0C1611" />
      <path d="M32 8l8 16-8 8-8-8 8-16z" fill="#3DDC84" />
      <path d="M56 32l-16 8-8-8 8-8 16 8z" fill="#7CF0B0" />
      <path d="M32 56l-8-16 8-8 8 8-8 16z" fill="#1FAE5A" />
      <path d="M8 32l16-8 8 8-8 8-16-8z" fill="#B6F5D0" />
    </svg>
  );
}
