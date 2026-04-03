# Gull Behavior Prediction Dashboard

An interactive web dashboard that classifies the behavior of Lesser Black-backed Gulls using machine learning on real GPS tracking data from the [LifeWatch INBO](https://lifewatch.be/) project.

## What It Does

Uses **61,469 GPS fixes** from 3 tracked gulls (Eric, Nico, Sanne) to predict three behavioral states:
- **Flying** - High-speed aerial transit and migration
- **Foraging** - Area-restricted food searching
- **Resting** - Stationary or minimal movement

## Key Results

| Model | Test Accuracy | CV Accuracy |
|-------|:---:|:---:|
| Random Forest (200 trees) | 99.93% | 99.98% |
| Gradient Boosting (200 estimators) | 99.94% | 99.99% |

## Features

- **Interactive Leaflet map** - 10K+ GPS points color-coded by predicted behavior, filterable by bird and behavior
- **Feature engineering** - 10 features derived from raw GPS: speed, step length, turning angle, altitude, temporal encoding
- **Model comparison** - Side-by-side RF vs GB metrics with confusion matrix and feature importance
- **Behavioral profiles** - Radar charts, bar charts, and pie charts showing movement ecology patterns
- **Real data** - Not synthetic; actual GPS tracks spanning Belgium to West Africa

## Tech Stack

- **Data Processing**: Python (pandas, scikit-learn)
- **Frontend**: React + Vite
- **Charts**: Recharts
- **Map**: Leaflet + react-leaflet
- **Deployment**: GitHub Pages via GitHub Actions

## Development

```bash
cd app
npm install
npm run dev     # http://localhost:5173/behavior-analysis/
npm run build   # Production build to dist/
```

## Data Source

GPS tracking data from the LifeWatch INBO project, available via [Movebank](https://www.movebank.org/). Three Lesser Black-backed Gulls tracked from August 2013 to April 2014 with solar-powered GPS tags.
