# -*- coding: utf-8 -*-
"""
Process bird GPS tracking data from LifeWatch INBO project.
Engineer features, classify behaviors, train ML models, and export results as JSON for the dashboard.
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
import json
from math import radians, sin, cos, sqrt, atan2

# ── Load data ──────────────────────────────────────────────────────────────────
df = pd.read_csv("bird_tracking.csv")
df["date_time"] = pd.to_datetime(df["date_time"], utc=True)
df = df.sort_values(["bird_name", "date_time"]).reset_index(drop=True)

# Drop rows with missing critical values
df = df.dropna(subset=["latitude", "longitude", "speed_2d", "direction", "altitude"])
print(f"Total records after cleaning: {len(df)}")
print(f"Birds: {df['bird_name'].unique()}")
print(f"Date range: {df['date_time'].min()} to {df['date_time'].max()}")

# ── Haversine distance ─────────────────────────────────────────────────────────
def haversine(lat1, lon1, lat2, lon2):
    R = 6371.0
    lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    return R * 2 * atan2(sqrt(a), sqrt(1-a))

# ── Feature Engineering ────────────────────────────────────────────────────────
records = []
for bird in df["bird_name"].unique():
    bdf = df[df["bird_name"] == bird].reset_index(drop=True)
    for i in range(1, len(bdf) - 1):
        prev = bdf.iloc[i-1]
        curr = bdf.iloc[i]
        nxt = bdf.iloc[i+1]

        dt = (curr["date_time"] - prev["date_time"]).total_seconds() / 3600.0
        if dt <= 0 or dt > 6:  # skip gaps > 6 hours
            continue

        step_length = haversine(prev["latitude"], prev["longitude"],
                                curr["latitude"], curr["longitude"])

        # Turning angle
        dir_prev = prev["direction"]
        dir_curr = curr["direction"]
        turn_angle = dir_curr - dir_prev
        if turn_angle > 180: turn_angle -= 360
        if turn_angle < -180: turn_angle += 360
        turn_angle_rad = np.radians(abs(turn_angle))

        # Altitude change
        alt_change = abs(curr["altitude"] - prev["altitude"])

        # Time features
        hour = curr["date_time"].hour
        is_night = 1 if (hour >= 21 or hour < 5) else 0

        records.append({
            "bird_name": bird,
            "latitude": curr["latitude"],
            "longitude": curr["longitude"],
            "date_time": str(curr["date_time"]),
            "speed": curr["speed_2d"],
            "altitude": curr["altitude"],
            "step_length_km": step_length,
            "time_interval_h": dt,
            "turning_angle_rad": turn_angle_rad,
            "abs_turning_angle_deg": abs(turn_angle),
            "altitude_change": alt_change,
            "direction": curr["direction"],
            "hour": hour,
            "is_night": is_night,
            "sin_hour": np.sin(2 * np.pi * hour / 24),
            "cos_hour": np.cos(2 * np.pi * hour / 24),
            "log_speed": np.log1p(curr["speed_2d"]),
            "log_step_length": np.log1p(step_length),
        })

feat_df = pd.DataFrame(records)
print(f"\nEngineered features for {len(feat_df)} GPS fixes")

# ── Behavior Classification (rule-based labels) ───────────────────────────────
# Using speed, step length, turning angle, and altitude to assign behavioral states
def classify_behavior(row):
    speed = row["speed"]
    step = row["step_length_km"]
    turn = row["abs_turning_angle_deg"]
    alt = row["altitude"]

    # Flying/Migrating: high speed OR high altitude + moderate speed
    if speed > 8.0 or (speed > 4.0 and alt > 100):
        return "Flying"

    # Foraging: moderate speed with high turning angles (area-restricted search)
    if 0.5 < speed <= 8.0 and turn > 40:
        return "Foraging"

    # Foraging: moderate movement
    if 0.5 < speed <= 4.0 and step > 0.01:
        return "Foraging"

    # Resting: low speed and minimal movement
    return "Resting"

feat_df["behavior"] = feat_df.apply(classify_behavior, axis=1)

print("\nBehavior distribution:")
print(feat_df["behavior"].value_counts())
print(feat_df["behavior"].value_counts(normalize=True).round(3))

# ── ML Features ────────────────────────────────────────────────────────────────
feature_cols = [
    "speed", "log_speed", "step_length_km", "log_step_length",
    "turning_angle_rad", "altitude", "altitude_change",
    "sin_hour", "cos_hour", "is_night"
]

X = feat_df[feature_cols].values
y = feat_df["behavior"].values

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# ── Random Forest ──────────────────────────────────────────────────────────────
rf = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
rf.fit(X_train, y_train)
rf_pred = rf.predict(X_test)
rf_acc = rf.score(X_test, y_test)
rf_cv = cross_val_score(rf, X, y, cv=5, scoring="accuracy")

print(f"\n── Random Forest ──")
print(f"Test Accuracy: {rf_acc:.4f}")
print(f"CV Accuracy: {rf_cv.mean():.4f} (+/- {rf_cv.std():.4f})")
print(classification_report(y_test, rf_pred))

# ── Gradient Boosting ──────────────────────────────────────────────────────────
gb = GradientBoostingClassifier(n_estimators=200, random_state=42, max_depth=5)
gb.fit(X_train, y_train)
gb_pred = gb.predict(X_test)
gb_acc = gb.score(X_test, y_test)
gb_cv = cross_val_score(gb, X, y, cv=5, scoring="accuracy")

print(f"\n── Gradient Boosting ──")
print(f"Test Accuracy: {gb_acc:.4f}")
print(f"CV Accuracy: {gb_cv.mean():.4f} (+/- {gb_cv.std():.4f})")
print(classification_report(y_test, gb_pred))

# ── Neural Network (MLP) ──────────────────────────────────────────────────────
from sklearn.preprocessing import LabelEncoder

le = LabelEncoder()
y_train_enc = le.fit_transform(y_train)
y_test_enc = le.transform(y_test)
y_enc = le.transform(y)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
X_scaled = scaler.transform(X)

mlp = MLPClassifier(
    hidden_layer_sizes=(128, 64, 32),
    activation="relu",
    max_iter=500,
    random_state=42,
    early_stopping=True,
    validation_fraction=0.1,
    learning_rate="adaptive",
)
mlp.fit(X_train_scaled, y_train_enc)
mlp_pred_enc = mlp.predict(X_test_scaled)
mlp_pred = le.inverse_transform(mlp_pred_enc)
mlp_acc = np.mean(mlp_pred == y_test)
mlp_cv = cross_val_score(mlp, X_scaled, y_enc, cv=5, scoring="accuracy")

print(f"\n── Neural Network (MLP) ──")
print(f"Architecture: {mlp.hidden_layer_sizes}")
print(f"Test Accuracy: {mlp_acc:.4f}")
print(f"CV Accuracy: {mlp_cv.mean():.4f} (+/- {mlp_cv.std():.4f})")
print(classification_report(y_test, mlp_pred))

# ── Feature Importance ─────────────────────────────────────────────────────────
rf_importances = dict(zip(feature_cols, rf.feature_importances_))
gb_importances = dict(zip(feature_cols, gb.feature_importances_))

print("\nRF Feature Importance:")
for k, v in sorted(rf_importances.items(), key=lambda x: -x[1]):
    print(f"  {k}: {v:.4f}")

# ── Confusion Matrix ───────────────────────────────────────────────────────────
labels = sorted(list(set(y)))
cm = confusion_matrix(y_test, rf_pred, labels=labels)
print(f"\nConfusion Matrix (RF): {labels}")
print(cm)

# ── Predict on ALL data for map ────────────────────────────────────────────────
feat_df["predicted_behavior"] = rf.predict(feat_df[feature_cols].values)

# ── Export for Dashboard ───────────────────────────────────────────────────────

# Sample GPS points for the map (every 3rd point to keep it manageable)
map_data = []
for bird in feat_df["bird_name"].unique():
    bdf = feat_df[feat_df["bird_name"] == bird].iloc[::3]
    for _, row in bdf.iterrows():
        map_data.append({
            "lat": round(row["latitude"], 5),
            "lng": round(row["longitude"], 5),
            "bird": row["bird_name"],
            "behavior": row["predicted_behavior"],
            "speed": round(row["speed"], 2),
            "altitude": round(row["altitude"], 1),
            "step_length": round(row["step_length_km"], 4),
            "turning_angle": round(row["abs_turning_angle_deg"], 1),
            "date_time": row["date_time"],
        })

# Behavior stats per behavior
behavior_stats = {}
for beh in labels:
    bdf = feat_df[feat_df["behavior"] == beh]
    behavior_stats[beh] = {
        "count": int(len(bdf)),
        "pct": round(len(bdf) / len(feat_df) * 100, 1),
        "avg_speed": round(bdf["speed"].mean(), 2),
        "avg_step_length": round(bdf["step_length_km"].mean(), 4),
        "avg_turning_angle": round(bdf["abs_turning_angle_deg"].mean(), 1),
        "avg_altitude": round(bdf["altitude"].mean(), 1),
        "night_pct": round(bdf["is_night"].mean() * 100, 1),
    }

# Bird stats
bird_stats = {}
for bird in feat_df["bird_name"].unique():
    bdf = feat_df[feat_df["bird_name"] == bird]
    bird_stats[bird] = {
        "total_fixes": int(len(bdf)),
        "behaviors": {
            beh: int(len(bdf[bdf["behavior"] == beh]))
            for beh in labels
        },
        "avg_speed": round(bdf["speed"].mean(), 2),
        "lat_range": [round(bdf["latitude"].min(), 4), round(bdf["latitude"].max(), 4)],
        "lon_range": [round(bdf["longitude"].min(), 4), round(bdf["longitude"].max(), 4)],
    }

# Confusion matrix as nested lists
cm_data = {
    "labels": labels,
    "matrix": cm.tolist(),
}

# Classification reports
rf_report = classification_report(y_test, rf_pred, output_dict=True)
gb_report = classification_report(y_test, gb_pred, output_dict=True)
mlp_report = classification_report(y_test, mlp_pred, output_dict=True)

# MLP confusion matrix
mlp_cm = confusion_matrix(y_test, mlp_pred, labels=labels)
mlp_cm_data = {"labels": labels, "matrix": mlp_cm.tolist()}

# Feature importance sorted
rf_imp_sorted = sorted(rf_importances.items(), key=lambda x: -x[1])
gb_imp_sorted = sorted(gb_importances.items(), key=lambda x: -x[1])

dashboard_data = {
    "total_fixes": len(feat_df),
    "num_birds": len(feat_df["bird_name"].unique()),
    "bird_names": list(feat_df["bird_name"].unique()),
    "num_behaviors": len(labels),
    "behavior_labels": labels,
    "date_range": [str(feat_df["date_time"].min()), str(feat_df["date_time"].max())],
    "behavior_stats": behavior_stats,
    "bird_stats": bird_stats,
    "rf_accuracy": round(rf_acc, 4),
    "rf_cv_mean": round(rf_cv.mean(), 4),
    "rf_cv_std": round(rf_cv.std(), 4),
    "gb_accuracy": round(gb_acc, 4),
    "gb_cv_mean": round(gb_cv.mean(), 4),
    "gb_cv_std": round(gb_cv.std(), 4),
    "mlp_accuracy": round(mlp_acc, 4),
    "mlp_cv_mean": round(mlp_cv.mean(), 4),
    "mlp_cv_std": round(mlp_cv.std(), 4),
    "rf_report": {k: {kk: round(vv, 3) for kk, vv in v.items()} if isinstance(v, dict) else round(v, 3)
                  for k, v in rf_report.items()},
    "gb_report": {k: {kk: round(vv, 3) for kk, vv in v.items()} if isinstance(v, dict) else round(v, 3)
                  for k, v in gb_report.items()},
    "mlp_report": {k: {kk: round(vv, 3) for kk, vv in v.items()} if isinstance(v, dict) else round(v, 3)
                   for k, v in mlp_report.items()},
    "confusion_matrix": cm_data,
    "mlp_confusion_matrix": mlp_cm_data,
    "rf_feature_importance": [{"name": k, "value": round(v, 4)} for k, v in rf_imp_sorted],
    "gb_feature_importance": [{"name": k, "value": round(v, 4)} for k, v in gb_imp_sorted],
    "map_points": map_data,
    "feature_cols": feature_cols,
}

with open("dashboard_data.json", "w") as f:
    json.dump(dashboard_data, f, indent=2)

print(f"\nExported {len(map_data)} map points and dashboard data to dashboard_data.json")
print(f"File size: {round(len(json.dumps(dashboard_data)) / 1024 / 1024, 2)} MB")
