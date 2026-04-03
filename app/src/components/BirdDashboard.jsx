import { useState, useEffect } from "react";
import BehaviorMap from "./BehaviorMap";
import {
  BehaviorPieChart,
  FeatureBarChart,
  FeatureRadarChart,
  ImportanceChart,
  ConfusionMatrix,
  BirdComparisonChart,
} from "./Charts";

// ── Earthy Theme Colors ───────────────────────────────────────────────────────
// Primary:   #4a7c59 (forest green), #6b8f3c (moss green)
// Accent:    #d4a843 (golden yellow), #c4813d (warm amber)
// Neutral:   #8b7355 (warm brown), #a69279 (tan)
// Background: #1a1c16 (dark earth), #2a2d22 (dark olive)

const cardBase = {
  background: "rgba(42, 45, 34, 0.8)",
  borderRadius: "12px",
  padding: "20px",
  border: "1px solid #3d4032",
  backdropFilter: "blur(10px)",
};

const THEME = {
  bg: "#1a1c16",
  bgGrad: "linear-gradient(135deg, #1a1c16 0%, #222518 50%, #1a1c16 100%)",
  cardBg: "rgba(42, 45, 34, 0.8)",
  border: "#3d4032",
  borderLight: "#4a4d3e",
  text: "#d4cfc0",
  textBright: "#f0ead6",
  textMuted: "#8b8470",
  green: "#6b8f3c",
  greenBright: "#8fb85a",
  gold: "#d4a843",
  amber: "#c4813d",
  brown: "#8b7355",
  tan: "#a69279",
  olive: "#5a6b3c",
};

// Behavior-specific colors (earthy)
const BEH_COLORS = {
  Flying: "#d4a843",   // golden
  Foraging: "#6b8f3c", // moss green
  Resting: "#a69279",  // tan/brown
};

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  page: {
    minHeight: "100vh",
    background: THEME.bgGrad,
    color: THEME.text,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    padding: "0",
  },
  header: {
    textAlign: "center",
    padding: "40px 20px 30px",
    borderBottom: `1px solid ${THEME.border}`,
  },
  title: {
    fontSize: "32px",
    fontWeight: 800,
    background: `linear-gradient(135deg, ${THEME.greenBright}, ${THEME.gold}, ${THEME.amber})`,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
  },
  subtitle: {
    fontSize: "14px",
    color: THEME.textMuted,
    marginTop: "8px",
  },
  tabs: {
    display: "flex",
    justifyContent: "center",
    gap: "4px",
    padding: "16px 20px",
    borderBottom: `1px solid ${THEME.border}`,
    flexWrap: "wrap",
  },
  tab: (active) => ({
    padding: "8px 20px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: active ? 600 : 400,
    background: active ? THEME.cardBg : "transparent",
    color: active ? THEME.gold : THEME.textMuted,
    transition: "all 0.2s",
  }),
  content: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "24px 20px",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: { ...cardBase },
  statValue: {
    fontSize: "28px",
    fontWeight: 800,
    color: THEME.textBright,
    marginBottom: "4px",
  },
  statLabel: {
    fontSize: "12px",
    color: THEME.textMuted,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: 700,
    color: THEME.textBright,
    marginBottom: "16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  tooltip: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    background: THEME.border,
    color: THEME.textMuted,
    fontSize: "11px",
    cursor: "help",
    marginLeft: "6px",
    flexShrink: 0,
  },
  insightTitle: {
    fontSize: "15px",
    fontWeight: 700,
    marginBottom: "8px",
    color: THEME.textBright,
  },
  insightText: {
    fontSize: "13px",
    color: THEME.tan,
    lineHeight: 1.6,
  },
  metricRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "6px 0",
    borderBottom: `1px solid ${THEME.border}`,
    fontSize: "13px",
  },
  loading: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    background: THEME.bg,
    color: THEME.textMuted,
    fontSize: "18px",
  },
};

// Helper style functions (can't use ...s.card inside object literal)
function statCardStyle(color) {
  return { ...cardBase, borderLeft: `4px solid ${color}`, textAlign: "center" };
}
function insightCardStyle(color) {
  return { ...cardBase, borderTop: `3px solid ${color}` };
}
function modelCardStyle() {
  return { ...cardBase, padding: "24px" };
}
function badgeStyle(color) {
  return {
    display: "inline-block",
    padding: "2px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: 600,
    background: `${color}22`,
    color: color,
  };
}

// ── Info Tooltip ───────────────────────────────────────────────────────────────
function InfoTip({ text }) {
  const [show, setShow] = useState(false);
  return (
    <span
      style={s.tooltip}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      ?
      {show && (
        <div
          style={{
            position: "absolute",
            bottom: "calc(100% + 8px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#2a2d22",
            border: `1px solid ${THEME.borderLight}`,
            borderRadius: "8px",
            padding: "10px 14px",
            width: "260px",
            fontSize: "12px",
            color: THEME.text,
            lineHeight: 1.5,
            zIndex: 1000,
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            pointerEvents: "none",
          }}
        >
          {text}
        </div>
      )}
    </span>
  );
}

// ── Tab: Overview ─────────────────────────────────────────────────────────────
function OverviewTab({ data }) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "24px" }}>
        <div style={statCardStyle(THEME.green)}>
          <div style={s.statValue}>{data.total_fixes.toLocaleString()}</div>
          <div style={s.statLabel}>GPS Fixes</div>
        </div>
        <div style={statCardStyle(THEME.gold)}>
          <div style={s.statValue}>{data.num_birds}</div>
          <div style={s.statLabel}>
            Tracked Birds
            <InfoTip text="Three Lesser Black-backed Gulls (Eric, Nico, Sanne) tracked by the LifeWatch INBO project using solar-powered GPS tags." />
          </div>
        </div>
        <div style={statCardStyle(THEME.amber)}>
          <div style={s.statValue}>{(data.rf_accuracy * 100).toFixed(1)}%</div>
          <div style={s.statLabel}>
            RF Accuracy
            <InfoTip text="Random Forest: an ensemble of 200 decision trees that each vote on the predicted behavior. The majority vote wins." />
          </div>
        </div>
        <div style={statCardStyle(THEME.brown)}>
          <div style={s.statValue}>{(data.gb_accuracy * 100).toFixed(1)}%</div>
          <div style={s.statLabel}>
            GB Accuracy
            <InfoTip text="Gradient Boosting: trees are built sequentially, each one correcting the mistakes of the previous tree." />
          </div>
        </div>
        <div style={statCardStyle(THEME.olive)}>
          <div style={s.statValue}>{(data.mlp_accuracy * 100).toFixed(1)}%</div>
          <div style={s.statLabel}>
            MLP Accuracy
            <InfoTip text="Neural Network (Multi-Layer Perceptron): 3 hidden layers (128-64-32 neurons) with ReLU activation. A fundamentally different approach from tree-based models." />
          </div>
        </div>
      </div>

      <div style={s.grid2}>
        <div style={s.card}>
          <div style={s.sectionTitle}>
            Behavior Distribution
            <InfoTip text="How GPS fixes are split across the three predicted behaviors for all birds combined." />
          </div>
          <BehaviorPieChart behaviorStats={data.behavior_stats} />
        </div>
        <div style={s.card}>
          <div style={s.sectionTitle}>
            Per-Bird Breakdown
            <InfoTip text="Stacked bar chart showing how many GPS fixes each bird contributed per behavior class." />
          </div>
          <BirdComparisonChart birdStats={data.bird_stats} behaviorLabels={data.behavior_labels} />
        </div>
      </div>

      <div style={s.grid3}>
        <div style={insightCardStyle(THEME.green)}>
          <div style={s.insightTitle}>Real GPS Data</div>
          <div style={s.insightText}>
            Unlike synthetic datasets, this uses real GPS tracking data from the LifeWatch INBO project
            covering Aug 2013 - Apr 2014. The birds migrated from Belgium through France and Spain to
            West Africa and back.
          </div>
        </div>
        <div style={insightCardStyle(THEME.gold)}>
          <div style={s.insightTitle}>10 Engineered Features</div>
          <div style={s.insightText}>
            Raw latitude and longitude are transformed into movement metrics: speed, step length,
            turning angle, altitude change, and temporal patterns (time-of-day encoding, night indicator).
          </div>
        </div>
        <div style={insightCardStyle(THEME.amber)}>
          <div style={s.insightTitle}>3 Behavioral States</div>
          <div style={s.insightText}>
            <span style={badgeStyle(BEH_COLORS.Flying)}>Flying</span>{" "}
            <span style={badgeStyle(BEH_COLORS.Foraging)}>Foraging</span>{" "}
            <span style={badgeStyle(BEH_COLORS.Resting)}>Resting</span>
            <br />
            Classified using speed, altitude, and turning angle thresholds derived from ornithological
            literature on gull movement ecology.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Tab: Map ──────────────────────────────────────────────────────────────────
function MapTab({ data }) {
  return (
    <div>
      <div style={s.sectionTitle}>
        Interactive Behavior Prediction Map
        <InfoTip text="Each dot is a GPS fix, colored by the Random Forest's predicted behavior. Filter by bird or behavior. Click a dot for details. Toggle track lines to see migration paths." />
      </div>
      <BehaviorMap mapPoints={data.map_points} />

      <div style={{ ...s.grid3, marginTop: "24px" }}>
        {Object.entries(data.behavior_stats).map(([beh, stats]) => (
          <div key={beh} style={statCardStyle(BEH_COLORS[beh])}>
            <div style={{ ...badgeStyle(BEH_COLORS[beh]), marginBottom: "12px" }}>{beh}</div>
            <div style={{ fontSize: "13px", color: THEME.tan, lineHeight: 2 }}>
              <div>Speed: <strong style={{ color: THEME.textBright }}>{stats.avg_speed} m/s</strong></div>
              <div>Step Length: <strong style={{ color: THEME.textBright }}>{stats.avg_step_length} km</strong></div>
              <div>Turn Angle: <strong style={{ color: THEME.textBright }}>{stats.avg_turning_angle}&deg;</strong></div>
              <div>Altitude: <strong style={{ color: THEME.textBright }}>{stats.avg_altitude} m</strong></div>
              <div>Night: <strong style={{ color: THEME.textBright }}>{stats.night_pct}%</strong></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab: Features ─────────────────────────────────────────────────────────────
function FeaturesTab({ data }) {
  return (
    <div>
      <div style={s.grid2}>
        <div style={s.card}>
          <div style={s.sectionTitle}>
            Feature Comparison by Behavior
            <InfoTip text="Average values of key movement metrics for each behavior class. Notice how flying has dramatically higher speed and altitude." />
          </div>
          <FeatureBarChart behaviorStats={data.behavior_stats} />
        </div>
        <div style={s.card}>
          <div style={s.sectionTitle}>
            Behavioral Profiles (Radar)
            <InfoTip text="Normalized comparison of 5 dimensions for each behavior. Values are scaled relative to the maximum across behaviors." />
          </div>
          <FeatureRadarChart behaviorStats={data.behavior_stats} />
        </div>
      </div>

      <div style={s.grid3}>
        <div style={insightCardStyle(THEME.amber)}>
          <div style={s.insightTitle}>Speed Dominates (77%)</div>
          <div style={s.insightText}>
            Speed and log-speed together account for ~77% of the Random Forest's predictive power.
            Flying gulls move at 10.7 m/s on average vs. 2.1 m/s for foraging and 0.84 m/s for resting.
          </div>
        </div>
        <div style={insightCardStyle(THEME.brown)}>
          <div style={s.insightTitle}>Altitude Matters for Flying</div>
          <div style={s.insightText}>
            Flying birds average 171m altitude vs. ~38m for foraging and resting. This makes altitude
            a strong secondary signal (4.3% importance) that helps distinguish flight from ground activity.
          </div>
        </div>
        <div style={insightCardStyle(THEME.green)}>
          <div style={s.insightTitle}>Turning Angle Separates Foraging</div>
          <div style={s.insightText}>
            Foraging gulls show the highest turning angles (87.3&deg;) due to area-restricted search patterns.
            Flying birds move more directionally (71.3&deg;). This feature contributes 9.2% of importance.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Tab: Models ───────────────────────────────────────────────────────────────
function ModelsTab({ data }) {
  const models = [
    { name: "Random Forest", desc: "200 decision trees, majority vote", acc: data.rf_accuracy, cv: data.rf_cv_mean, cvStd: data.rf_cv_std, report: data.rf_report },
    { name: "Gradient Boosting", desc: "200 sequential trees, error correction", acc: data.gb_accuracy, cv: data.gb_cv_mean, cvStd: data.gb_cv_std, report: data.gb_report },
    { name: "Neural Network (MLP)", desc: "3 hidden layers (128-64-32), ReLU", acc: data.mlp_accuracy, cv: data.mlp_cv_mean, cvStd: data.mlp_cv_std, report: data.mlp_report },
  ];

  return (
    <div>
      <div style={s.grid3}>
        {models.map((m) => (
          <div key={m.name} style={modelCardStyle()}>
            <div style={s.sectionTitle}>{m.name}</div>
            <div style={{ fontSize: "12px", color: THEME.textMuted, marginBottom: "12px" }}>{m.desc}</div>
            <div style={s.metricRow}>
              <span style={{ color: THEME.tan }}>Test Accuracy</span>
              <span style={{ fontWeight: 700, color: THEME.greenBright }}>{(m.acc * 100).toFixed(2)}%</span>
            </div>
            <div style={s.metricRow}>
              <span style={{ color: THEME.tan }}>CV Accuracy (5-fold)</span>
              <span style={{ fontWeight: 700, color: THEME.greenBright }}>
                {(m.cv * 100).toFixed(2)}% &plusmn; {(m.cvStd * 100).toFixed(2)}%
              </span>
            </div>
            <div style={{ marginTop: "16px" }}>
              {data.behavior_labels.map((beh) => {
                const r = m.report[beh];
                if (!r) return null;
                return (
                  <div key={beh} style={{ marginBottom: "12px" }}>
                    <div style={{ ...badgeStyle(BEH_COLORS[beh]), marginBottom: "6px" }}>{beh}</div>
                    <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: THEME.tan }}>
                      <span>P: <strong style={{ color: THEME.textBright }}>{r.precision.toFixed(3)}</strong></span>
                      <span>R: <strong style={{ color: THEME.textBright }}>{r.recall.toFixed(3)}</strong></span>
                      <span>F1: <strong style={{ color: THEME.textBright }}>{r["f1-score"].toFixed(3)}</strong></span>
                      <span>n={r.support.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={s.grid3}>
        <div style={s.card}>
          <div style={s.sectionTitle}>
            CM: Random Forest
            <InfoTip text="Rows = actual behavior, columns = predicted. Green diagonal = correct predictions." />
          </div>
          <ConfusionMatrix cmData={data.confusion_matrix} />
        </div>
        <div style={s.card}>
          <div style={s.sectionTitle}>
            CM: Neural Network
            <InfoTip text="MLP confusion matrix. Compare with Random Forest to see where the neural network differs." />
          </div>
          <ConfusionMatrix cmData={data.mlp_confusion_matrix} />
        </div>
        <div style={s.card}>
          <div style={s.sectionTitle}>
            Feature Importance (RF)
            <InfoTip text="How much each feature contributes to the Random Forest's decisions. Neural networks don't provide direct feature importance." />
          </div>
          <ImportanceChart importance={data.rf_feature_importance} />
        </div>
      </div>
    </div>
  );
}

// ── Tab: Findings ─────────────────────────────────────────────────────────────
function FindingsTab({ data }) {
  const findings = [
    {
      color: THEME.greenBright,
      title: "Near-Perfect Behavior Classification",
      text: `Both Random Forest (${(data.rf_accuracy * 100).toFixed(1)}%) and Gradient Boosting (${(data.gb_accuracy * 100).toFixed(1)}%) achieve near-perfect accuracy on 61,469 GPS fixes from real gull tracking data. This validates that movement metrics alone are sufficient to classify bird behavior without additional sensor data.`,
    },
    {
      color: THEME.gold,
      title: "Speed Is the Dominant Predictor",
      text: "Speed and log-speed together account for ~77% of feature importance. Flying gulls average 10.7 m/s, foraging 2.1 m/s, and resting 0.84 m/s. The 12x speed difference between flying and foraging makes this the single most discriminative feature.",
    },
    {
      color: THEME.amber,
      title: "Altitude Distinguishes Aerial from Ground Behavior",
      text: "Flying birds average 171m altitude vs. ~38m for other behaviors. Combined with speed, altitude provides a strong two-dimensional separation between aerial transit and ground-based activities like foraging and resting.",
    },
    {
      color: THEME.brown,
      title: "Turning Angle Captures Search Patterns",
      text: "Foraging gulls show the highest average turning angle (87.3 degrees) reflecting area-restricted search behavior, while flying birds maintain more directed paths (71.3 degrees). This 9.2% importance feature helps distinguish foraging from mere slow movement.",
    },
    {
      color: THEME.olive,
      title: "Migration Spans Europe to West Africa",
      text: "The GPS tracks reveal dramatic migration patterns: all three gulls traveled from breeding grounds in Belgium through France and Spain to wintering areas in West Africa (Nico reached as far south as latitude 12 degrees N). The interactive map reveals these migration corridors in detail.",
    },
    {
      color: THEME.tan,
      title: "Next Steps for Future Research",
      text: "Potential improvements include: (1) Hidden Markov Models to capture behavioral state transitions over time, (2) accelerometer data for finer-grained activity classification, (3) environmental covariates like wind speed and tide levels, (4) transfer learning to other gull populations and seabird species.",
    },
  ];

  return (
    <div>
      <div style={s.grid2}>
        {findings.map((f, i) => (
          <div key={i} style={insightCardStyle(f.color)}>
            <div style={s.insightTitle}>{f.title}</div>
            <div style={s.insightText}>{f.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
const TABS = ["Overview", "Map", "Features", "Models", "Findings"];

export default function BirdDashboard() {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("Overview");

  useEffect(() => {
    fetch(import.meta.env.BASE_URL + "dashboard_data.json")
      .then((r) => r.json())
      .then(setData)
      .catch((e) => console.error("Failed to load data:", e));
  }, []);

  if (!data) {
    return (
      <div style={s.loading}>
        Loading bird behavior data...
      </div>
    );
  }

  return (
    <div style={s.page}>
      <header style={s.header}>
        <h1 style={s.title}>Gull Behavior Prediction Dashboard</h1>
        <p style={s.subtitle}>
          ML-powered behavior classification of {data.num_birds} Lesser Black-backed Gulls |{" "}
          {data.total_fixes.toLocaleString()} GPS fixes | LifeWatch INBO
        </p>
      </header>

      <nav style={s.tabs}>
        {TABS.map((tab) => (
          <button key={tab} style={s.tab(activeTab === tab)} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </nav>

      <main style={s.content}>
        {activeTab === "Overview" && <OverviewTab data={data} />}
        {activeTab === "Map" && <MapTab data={data} />}
        {activeTab === "Features" && <FeaturesTab data={data} />}
        {activeTab === "Models" && <ModelsTab data={data} />}
        {activeTab === "Findings" && <FindingsTab data={data} />}
      </main>

      <footer style={{ textAlign: "center", padding: "24px", color: THEME.textMuted, fontSize: "12px" }}>
        Data: LifeWatch INBO / Movebank | Built with React + Leaflet + Recharts
      </footer>
    </div>
  );
}
