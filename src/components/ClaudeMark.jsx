// Claude's sparkle: six soft, rounded arms radiating from the centre.
// Drawn in currentColor so it picks up whatever text colour it sits in.
export default function ClaudeMark({ className = '', title }) {
  const arms = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      aria-label={title}
      fill="currentColor"
    >
      {arms.map((deg) => (
        <rect
          key={deg}
          x="21"
          y="2"
          width="6"
          height="44"
          rx="3"
          transform={`rotate(${deg} 24 24)`}
        />
      ))}
    </svg>
  );
}
