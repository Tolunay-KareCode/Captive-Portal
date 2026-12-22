const PETAL = 'M47 47C47 31 45 17 38 10C31 4 17 3 10 10C3 17 4 31 10 38C17 45 31 47 47 47Z';
const SHADE = 'M47 47C47 31 45 17 38 10C31 4 17 3 10 10Z';

/** Karecode amblemi: açılışta yapraklar yerine uçar, sonra arada bir tam tur döner. Hareket studio.css içindedir. */
export function KarecodeLogo() {
  return (
    <span className="ks-logo" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        {[0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 50 50)`}>
            <g className="ks-petal" style={{ animationDelay: `${0.04 + (angle / 90) * 0.08}s` }}><path fill="#f78d3c" d={PETAL} /><path fill="#f15822" d={SHADE} /></g>
          </g>
        ))}
      </svg>
    </span>
  );
}
