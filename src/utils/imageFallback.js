// A self-contained SVG shown if a remote jewelry photo fails to load (offline, 404, etc.).
const PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'>
    <rect width='600' height='600' fill='#6b0f1a'/>
    <circle cx='300' cy='280' r='150' fill='#d6294a' opacity='0.85'/>
    <path d='M300 170 L380 250 L300 430 L220 250 Z' fill='none' stroke='rgba(255,255,255,0.35)' stroke-width='2'/>
    <text x='300' y='520' fill='#f2d9a8' font-family='Georgia, serif' font-size='30' text-anchor='middle'>Ruby Jewels</text>
  </svg>`
)}`

// Use as: <img onError={onImageError} ... />
export function onImageError(e) {
  if (e.target.src !== PLACEHOLDER) {
    e.target.src = PLACEHOLDER
  }
}
