// "Aa" drawn like Arco's outline icons (48 grid, 4 wide strokes, square ends).
export default function TextSize({ className, style, ...props }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height="1em"
      stroke="currentColor"
      strokeWidth="4"
      style={style}
      viewBox="0 0 48 48"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M3 39 14.5 9h1L27 39M7.5 29h15" />
      <circle cx="36" cy="31" r="7" />
      <path d="M43 22v17" />
    </svg>
  )
}
