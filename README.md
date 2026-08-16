# 🌍 SwachhLens
## AI-Powered Waste Response Decision Support System

> **Tagline:** *Every Waste Report Becomes an Intelligent Action*

SwachhLens is a citizen-to-municipality decision-support platform that transforms raw waste reports into **actionable operational intelligence**. Instead of reactive complaint handling, SwachhLens enables cities to automatically classify waste types, estimate volume, deduplicate vector clusters, prioritize incidents using explainable multi-factor scoring, and route optimal sanitation resource dispatches.

---

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   CITIZEN MOBILE APP                        │
│        Photo/Video Capture → GPS → Auto-Submit              │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│             EXPRESS REST API GATEWAY (Port 5000)            │
│              Authentication & Rate Limiting                 │
└─────────────────────────────────────────────────────────────┘
                              ↓
    ┌───────────────────┬──────────────────┬─────────────────┐
    ↓                   ↓                  ↓                 ↓
┌────────┐      ┌──────────────┐   ┌─────────────┐   ┌──────────┐
│ Image  │      │  AI/CV       │   │ Duplicate   │   │ Decision │
│ Store  │      │  Module      │   │ Detection   │   │ Engine   │
└────────┘      └──────────────┘   └─────────────┘   └──────────┘
    ↓                   ↓                  ↓                 ↓
    └───────────────────┬──────────────────┬─────────────────┘
                        ↓
            ┌──────────────────────────┐
            │   GEOSPATIAL INCIDENTS   │
            │   DATABASE & CLUSTERS    │
            └──────────────────────────┘
                        ↓
    ┌───────────────────┬──────────────────┬─────────────────┐
    ↓                   ↓                  ↓                 ↓
┌────────────────┐ ┌──────────────┐  ┌────────────────┐ ┌────────┐
│ MUNICIPAL      │ │ Interactive  │  │ Rule Engine    │ │ Analytics│
│ DASHBOARD      │ │ Leaflet Map  │  │ Configurator   │ │ Visuals│
└────────────────┘ └──────────────┘  └────────────────┘ └────────┘
```

---

## ✨ Key Features

### Layer 1: SEE 🔍
- **1-Tap Photo Capture & Preset Scenarios**: Upload custom photos or select preset scenarios (Hazardous Chemical Drums, Concrete Rubble near School, Stormwater Drain Blockage, Hospital Biohazard Bags, E-Waste Scrap).
- **Real-Time AI Vision Scanner**: Simulated AI computer vision rendering animated scanlines, object bounding box overlays, confidence % score, waste category, and volume estimate ($m^3$).
- **Location Sensitivity Zone Picker**: Auto-detects GPS pins & tags sensitive zones (Schools, Hospitals, Storm Drains, Markets) with spatial sensitivity weighting (up to 95/100).
- **Gamified Leaderboard & Lifecycle Tracker**: Citizen Eco-Points (1,250 XP), badges, active streaks, community rankings, and a 4-step report tracking timeline.

### Layer 2: UNDERSTAND 🧠
- **Vector & Spatial Deduplication Engine**: Detects duplicate reports within a 500m radius and 2-hour window, automatically merging them into unified **Incident Clusters** (e.g. `#SW-1041` with 4 merged complaints).
- **Explainable Multi-Factor Priority Scoring**:
  $$\text{Priority Score} = (0.35 \times \text{Volume}) + (0.25 \times \text{Location}) + (0.20 \times \text{Frequency}) + (0.20 \times \text{Age}) + \text{Rule Escalations}$$
- **Formula Breakdown Inspector**: Every incident card displays an exact math breakdown showing why it received its priority score (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).

### Layer 3: ACT ⚡
- **Interactive Leaflet Command Map**: Dark-mode Leaflet map rendering priority-coded markers (Red: Critical, Orange: High, Yellow: Medium, Green: Low), pulse animation rings, sensitive zone safety buffers (Schools/Hospitals/Canals), and active field crew markers.
- **Priority Incident Queue**: Multi-factor sorting and filtering by Tier, Category, Status, or Duplicates count.
- **Smart Resource Recommendation Engine**: Recommends team composition (e.g., Hazmat Squad, Heavy Earthmoving Crew), vehicles (JCB Excavators, Decontamination Vans, Jetting Tankers), special equipment, and department escalations (Pollution Control Board, CMO).
- **Field Crew Dispatch Controller & Live GPS Telemetry**: Dispatch crew with an animated GPS tracking modal showing vehicle speed, distance in meters, and arrival countdown.

### Layer 4: Verification & Rule Engine ⚙️
- **Closed-Loop Verification Inspector**: Side-by-side Before/After cleanup photo comparison with AI Cleanliness Verification score (e.g. 98.4% Cleaned). Triggers citizen reward points (+100 XP) and celebration confetti upon approval.
- **Dynamic Rule Engine Configurator**: Interactive sliders allowing municipal administrators to adjust base formula weights and escalation boosts (Hazardous +30, Bio-Waste +25) and see live priority recalculations across the city in real time!
- **Operational Analytics Dashboard**: Recharts visualization of category distribution, resolution times, ward hotspot density, and environmental CO2 offset metrics.

---

## 🔧 Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend UI** | React 19 + TypeScript + Vite + Tailwind CSS |
| **Icons & Maps** | Lucide React + Leaflet + React-Leaflet |
| **Charts & Effects** | Recharts + Canvas Confetti |
| **Backend API** | Node.js + Express + CORS + TSX |
| **Deployment** | Unified Express Single Server (Port 5000) |

---

## ⚡ Quick Start & Installation

### Prerequisites
- Node.js v18+ & npm

### Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ashwinm-08/SwachhLens-.git
   cd SwachhLens-
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build & run the unified server:**
   ```bash
   # Build static frontend bundle and start unified Express server (Port 5000)
   npm run build
   npm run server
   ```

4. **Access the Application:**
   Open browser at **`http://localhost:5000`**

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/health` | System status & active stats |
| `POST` | `/api/v1/reports` | Submit citizen report (AI classification + deduplication) |
| `GET` | `/api/v1/incidents` | List priority incidents queue |
| `GET` | `/api/v1/incidents/:id` | Fetch incident details & AI breakdown |
| `PATCH` | `/api/v1/incidents/:id/assign` | Dispatch field crew |
| `POST` | `/api/v1/incidents/:id/verify` | Upload cleanup verification photo |
| `POST` | `/api/v1/rules/recalculate` | Update priority formula weights |

---

## 👥 Authors & License

- Built for **TechNova Hackathon**
- License: MIT
