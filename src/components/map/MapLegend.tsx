"use client";

interface LegendProps {
  categories: Record<number, { name: string; color: string }>;
  values: Array<number>;
}

export default function Legend({ 
  categories,
  values 
}: LegendProps) {
  return (
    <div className="map-legend">
      <h4 className="map-legend-title">Road Categories</h4>

      <ul className="map-legend-list">
        {values.map((v, key) => (
          <li key={key} className="map-legend-item">
            <span
              className="map-legend-color"
              style={{ background: categories[v].color }}
            />
            <span className="map-legend-label">{categories[v].name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
