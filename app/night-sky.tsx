import type { CSSProperties } from "react";

const brightStars = [
  [6, 54], [11.3, 24], [17, 74], [24.7, 17], [29.6, 51], [35.2, 33],
  [42.3, 12], [47.5, 69], [53, 52], [58, 21], [64.8, 40], [69.2, 62],
  [74.9, 13], [84, 74], [88.1, 48], [94.2, 25],
];

export function NightSky({ still }: { still: boolean }) {
  return (
    <div className="night-sky" data-still={still} aria-hidden="true">
      <div className="photo-plane night-star-plane" />
      <div className="night-stars">
        {brightStars.map(([x, y], index) => (
          <span className="night-star" key={x} style={{
            left: `${x}%`,
            top: `${y}%`,
            "--star-size": index % 5 === 0 ? "2.8px" : "1.8px",
            "--star-delay": `${-(index % 8) * 0.81}s`,
          } as CSSProperties} />
        ))}
      </div>
      <span className="sky-moon" />
    </div>
  );
}
