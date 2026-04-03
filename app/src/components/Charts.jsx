import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";

// Earthy behavior colors
const BEHAVIOR_COLORS = {
  Flying: "#d4a843",   // golden
  Foraging: "#6b8f3c", // moss green
  Resting: "#a69279",  // tan
};

const COLORS_ARR = ["#d4a843", "#6b8f3c", "#a69279"];

const TOOLTIP_STYLE = {
  contentStyle: { background: "#2a2d22", border: "1px solid #4a4d3e", borderRadius: "8px" },
  itemStyle: { color: "#d4cfc0" },
};

export function BehaviorPieChart({ behaviorStats }) {
  const data = Object.entries(behaviorStats).map(([name, stats]) => ({
    name,
    value: stats.count,
    pct: stats.pct,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={100}
          innerRadius={50}
          paddingAngle={3}
          dataKey="value"
          label={({ name, pct }) => `${name} ${pct}%`}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={BEHAVIOR_COLORS[entry.name]} />
          ))}
        </Pie>
        <Tooltip
          {...TOOLTIP_STYLE}
          formatter={(value) => value.toLocaleString() + " fixes"}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function FeatureBarChart({ behaviorStats }) {
  const data = [
    {
      feature: "Avg Speed (m/s)",
      Flying: behaviorStats.Flying.avg_speed,
      Foraging: behaviorStats.Foraging.avg_speed,
      Resting: behaviorStats.Resting.avg_speed,
    },
    {
      feature: "Avg Step (km)",
      Flying: behaviorStats.Flying.avg_step_length,
      Foraging: behaviorStats.Foraging.avg_step_length,
      Resting: behaviorStats.Resting.avg_step_length,
    },
    {
      feature: "Avg Turn Angle",
      Flying: behaviorStats.Flying.avg_turning_angle,
      Foraging: behaviorStats.Foraging.avg_turning_angle,
      Resting: behaviorStats.Resting.avg_turning_angle,
    },
    {
      feature: "Avg Altitude (m)",
      Flying: behaviorStats.Flying.avg_altitude,
      Foraging: behaviorStats.Foraging.avg_altitude,
      Resting: behaviorStats.Resting.avg_altitude,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke="#3d4032" />
        <XAxis dataKey="feature" stroke="#8b8470" fontSize={12} />
        <YAxis stroke="#8b8470" fontSize={12} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Legend />
        <Bar dataKey="Flying" fill="#d4a843" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Foraging" fill="#6b8f3c" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Resting" fill="#a69279" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function FeatureRadarChart({ behaviorStats }) {
  const maxSpeed = Math.max(...Object.values(behaviorStats).map((s) => s.avg_speed));
  const maxStep = Math.max(...Object.values(behaviorStats).map((s) => s.avg_step_length));
  const maxAlt = Math.max(...Object.values(behaviorStats).map((s) => s.avg_altitude));

  const data = [
    {
      metric: "Speed",
      Flying: (behaviorStats.Flying.avg_speed / maxSpeed) * 100,
      Foraging: (behaviorStats.Foraging.avg_speed / maxSpeed) * 100,
      Resting: (behaviorStats.Resting.avg_speed / maxSpeed) * 100,
    },
    {
      metric: "Step Length",
      Flying: (behaviorStats.Flying.avg_step_length / maxStep) * 100,
      Foraging: (behaviorStats.Foraging.avg_step_length / maxStep) * 100,
      Resting: (behaviorStats.Resting.avg_step_length / maxStep) * 100,
    },
    {
      metric: "Turning",
      Flying: (behaviorStats.Flying.avg_turning_angle / 180) * 100,
      Foraging: (behaviorStats.Foraging.avg_turning_angle / 180) * 100,
      Resting: (behaviorStats.Resting.avg_turning_angle / 180) * 100,
    },
    {
      metric: "Altitude",
      Flying: (behaviorStats.Flying.avg_altitude / maxAlt) * 100,
      Foraging: (behaviorStats.Foraging.avg_altitude / maxAlt) * 100,
      Resting: (behaviorStats.Resting.avg_altitude / maxAlt) * 100,
    },
    {
      metric: "Night Activity",
      Flying: behaviorStats.Flying.night_pct,
      Foraging: behaviorStats.Foraging.night_pct,
      Resting: behaviorStats.Resting.night_pct,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data}>
        <PolarGrid stroke="#3d4032" />
        <PolarAngleAxis dataKey="metric" stroke="#8b8470" fontSize={12} />
        <PolarRadiusAxis stroke="#4a4d3e" fontSize={10} />
        <Radar name="Flying" dataKey="Flying" stroke="#d4a843" fill="#d4a843" fillOpacity={0.15} />
        <Radar name="Foraging" dataKey="Foraging" stroke="#6b8f3c" fill="#6b8f3c" fillOpacity={0.15} />
        <Radar name="Resting" dataKey="Resting" stroke="#a69279" fill="#a69279" fillOpacity={0.15} />
        <Legend />
        <Tooltip {...TOOLTIP_STYLE} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function ImportanceChart({ importance }) {
  const data = importance.map((item) => ({
    name: item.name.replace(/_/g, " "),
    value: Math.round(item.value * 1000) / 10,
  }));

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} layout="vertical" margin={{ left: 100 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#3d4032" />
        <XAxis type="number" stroke="#8b8470" fontSize={12} unit="%" />
        <YAxis type="category" dataKey="name" stroke="#8b8470" fontSize={12} width={100} />
        <Tooltip
          {...TOOLTIP_STYLE}
          formatter={(v) => `${v}%`}
        />
        <Bar dataKey="value" fill="#c4813d" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ConfusionMatrix({ cmData }) {
  const { labels, matrix } = cmData;
  const maxVal = Math.max(...matrix.flat());

  return (
    <div>
      <div style={{ display: "flex", gap: "4px", flexDirection: "column", maxWidth: "360px" }}>
        <div style={{ display: "flex", gap: "4px" }}>
          <div style={{ width: "80px" }} />
          {labels.map((l) => (
            <div
              key={l}
              style={{
                flex: 1,
                textAlign: "center",
                fontSize: "11px",
                color: "#8b8470",
                padding: "4px",
              }}
            >
              {l}
            </div>
          ))}
        </div>
        {matrix.map((row, ri) => (
          <div key={ri} style={{ display: "flex", gap: "4px" }}>
            <div
              style={{
                width: "80px",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingRight: "8px",
                fontSize: "11px",
                color: "#8b8470",
              }}
            >
              {labels[ri]}
            </div>
            {row.map((val, ci) => {
              const isCorrect = ri === ci;
              const intensity = val / maxVal;
              const bg = isCorrect
                ? `rgba(107, 143, 60, ${0.15 + intensity * 0.6})`
                : val > 0
                ? `rgba(196, 129, 61, ${0.15 + intensity * 0.6})`
                : "rgba(42, 45, 34, 0.5)";
              return (
                <div
                  key={ci}
                  style={{
                    flex: 1,
                    aspectRatio: "1",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    background: bg,
                    borderRadius: "8px",
                    minHeight: "60px",
                  }}
                >
                  <span style={{ fontSize: "18px", fontWeight: 700, color: "#f0ead6" }}>
                    {val.toLocaleString()}
                  </span>
                  <span style={{ fontSize: "10px", color: "#8b8470" }}>
                    {maxVal > 0 ? Math.round((val / row.reduce((a, b) => a + b, 0)) * 100) : 0}%
                  </span>
                </div>
              );
            })}
          </div>
        ))}
        <div style={{ textAlign: "center", fontSize: "11px", color: "#6b6450", marginTop: "4px" }}>
          Predicted &rarr;
        </div>
      </div>
    </div>
  );
}

export function BirdComparisonChart({ birdStats, behaviorLabels }) {
  const data = Object.entries(birdStats).map(([name, stats]) => ({
    name,
    ...stats.behaviors,
    total: stats.total_fixes,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#3d4032" />
        <XAxis dataKey="name" stroke="#8b8470" fontSize={13} />
        <YAxis stroke="#8b8470" fontSize={12} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Legend />
        {behaviorLabels.map((beh, i) => (
          <Bar key={beh} dataKey={beh} stackId="a" fill={COLORS_ARR[i]} radius={i === behaviorLabels.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
