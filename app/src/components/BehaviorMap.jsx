import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const BEHAVIOR_COLORS = {
  Flying: "#d4a843",
  Foraging: "#6b8f3c",
  Resting: "#a69279",
};

const BIRD_DASH = {
  Eric: "4",
  Nico: "8 4",
  Sanne: "2 4",
};

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      const lats = points.map((p) => p.lat);
      const lngs = points.map((p) => p.lng);
      map.fitBounds([
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)],
      ]);
    }
  }, [points, map]);
  return null;
}

export default function BehaviorMap({ mapPoints }) {
  const [filterBird, setFilterBird] = useState("All");
  const [filterBehavior, setFilterBehavior] = useState("All");
  const [showTracks, setShowTracks] = useState(true);

  const birds = [...new Set(mapPoints.map((p) => p.bird))];
  const behaviors = [...new Set(mapPoints.map((p) => p.behavior))];

  const filtered = mapPoints.filter(
    (p) =>
      (filterBird === "All" || p.bird === filterBird) &&
      (filterBehavior === "All" || p.behavior === filterBehavior)
  );

  const trackLines = {};
  if (showTracks) {
    for (const bird of birds) {
      if (filterBird !== "All" && filterBird !== bird) continue;
      const birdPoints = mapPoints
        .filter((p) => p.bird === bird)
        .filter((p) => filterBehavior === "All" || p.behavior === filterBehavior);
      trackLines[bird] = birdPoints.map((p) => [p.lat, p.lng]);
    }
  }

  const sel = {
    background: "#2a2d22",
    color: "#d4cfc0",
    border: "1px solid #4a4d3e",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "14px",
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "12px", marginBottom: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ color: "#8b8470", fontSize: "13px", marginRight: "4px" }}>Bird:</span>
        <select style={sel} value={filterBird} onChange={(e) => setFilterBird(e.target.value)}>
          <option value="All">All Birds</option>
          {birds.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <span style={{ color: "#8b8470", fontSize: "13px", marginRight: "4px" }}>Behavior:</span>
        <select style={sel} value={filterBehavior} onChange={(e) => setFilterBehavior(e.target.value)}>
          <option value="All">All Behaviors</option>
          {behaviors.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <label style={{ color: "#8b8470", fontSize: "13px", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={showTracks}
            onChange={(e) => setShowTracks(e.target.checked)}
            style={{ marginRight: "4px" }}
          />
          Show Tracks
        </label>
        <span style={{ color: "#8b8470", fontSize: "13px", marginLeft: "auto" }}>
          {filtered.length.toLocaleString()} points
        </span>
      </div>

      <div style={{ height: "520px", borderRadius: "12px", overflow: "hidden", border: "1px solid #4a4d3e" }}>
        <MapContainer
          center={[45, 0]}
          zoom={4}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <FitBounds points={filtered} />

          {showTracks &&
            Object.entries(trackLines).map(([bird, positions]) => (
              <Polyline
                key={bird}
                positions={positions}
                pathOptions={{
                  color: "#5a5940",
                  weight: 1.5,
                  opacity: 0.4,
                  dashArray: BIRD_DASH[bird],
                }}
              />
            ))}

          {filtered.map((p, i) => (
            <CircleMarker
              key={i}
              center={[p.lat, p.lng]}
              radius={3}
              pathOptions={{
                fillColor: BEHAVIOR_COLORS[p.behavior],
                color: BEHAVIOR_COLORS[p.behavior],
                fillOpacity: 0.7,
                weight: 0,
              }}
            >
              <Popup>
                <div style={{ fontSize: "13px", lineHeight: 1.5 }}>
                  <strong>{p.bird}</strong> - {p.behavior}
                  <br />
                  Speed: {p.speed} m/s | Alt: {p.altitude}m
                  <br />
                  Step: {p.step_length} km | Turn: {p.turning_angle}&deg;
                  <br />
                  <span style={{ color: "#666" }}>{p.date_time}</span>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <div style={{ display: "flex", gap: "16px", marginTop: "12px", flexWrap: "wrap" }}>
        {Object.entries(BEHAVIOR_COLORS).map(([beh, color]) => (
          <div key={beh} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#a69279" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: color, display: "inline-block" }} />
            {beh}
          </div>
        ))}
        {birds.map((bird) => (
          <div key={bird} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#a69279" }}>
            <svg width="20" height="10">
              <line x1="0" y1="5" x2="20" y2="5" stroke="#a69279" strokeWidth="2" strokeDasharray={BIRD_DASH[bird]} />
            </svg>
            {bird}
          </div>
        ))}
      </div>
    </div>
  );
}
