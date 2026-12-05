# AquaPulse — Real-Time IoT Water Quality Monitoring Platform

A production-oriented platform for real-time monitoring, analysis, and reporting of water quality across distributed IoT sensor networks.

## Project Structure

```
aquapulse/
├── frontend/          # React + Vite + Tailwind UI
├── backend/           # Express.js / Node.js API (Phase 2+)
├── firebase/          # Firebase Cloud Functions & Config (Phase 2+)
├── firmware/          # IoT device firmware (Phase 2+)
└── README.md
```

## Phase 1: Frontend Foundation

**Current Implementation:**
- ✅ React + Vite (JavaScript)
- ✅ Tailwind CSS Design System (Deep Navy + Cyan/Teal)
- ✅ Public Pages (Landing, Login, Register, Reset Password)
- ✅ Role-Based Dashboard Shells (Admin, Authority, Consumer)
- ✅ Interactive Leaflet WQI Map with Demo Data
- ✅ Demo Mode Badges on all simulated data
- ✅ Component Library (Navbar, Sidebar, Status Badges, Charts)

**Future Phases:**
- Phase 2: Backend API & Authentication
- Phase 3: Real-Time Data Integration
- Phase 4: Advanced Analytics & Reporting
- Phase 5: Mobile App

## Getting Started

### Frontend (Phase 1)

```bash
cd frontend
npm install
npm run dev        # Development server
npm run build      # Production build
npm run preview    # Preview production build
```

## Design System

- **Primary:** Deep Navy (`#060D1A`)
- **Accents:** Cyan (`#06B6D4`), Teal (`#14B8A6`)
- **WQI Status:**
  - Excellent (80–100): Emerald
  - Good (60–79): Lime-Green
  - Fair (40–59): Amber
  - Poor (0–39): Crimson Red
  - Offline: Slate

## Demo Mode

All simulated data displays a **DEMO MODE** badge. No production data is included in Phase 1.

---

**Version:** 1.0.0 (Phase 1)  
**Last Updated:** 2026-12-04
