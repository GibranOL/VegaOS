<div align="center">

# ✦ VEGA OS

**Personal AI Command Center — Desktop App**

*An offline-first productivity OS built with Tauri 2, React, and Rust.*  
*Powered by an integrated AI assistant (Vega) backed by Google Gemini with a local Ollama fallback.*

[![Tauri](https://img.shields.io/badge/Tauri_2-24C8D8?style=for-the-badge&logo=tauri&logoColor=white)](https://tauri.app)
[![React](https://img.shields.io/badge/React_18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Rust](https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white)](https://rust-lang.org)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org)

</div>

---

## What is VegaOS?

VegaOS is a **local-first desktop application** that consolidates your daily schedule, projects, health tracking, diet, and gym planning into a single interface — with an embedded AI assistant (Vega) that has full context about your day.

Everything runs **on your machine**. Your data never leaves your computer. The only external call is to the Gemini API for AI chat, and that is optional — Vega falls back to a local Ollama model if no API key is provided.

---

## Features

### ✦ Smart Dashboard Calendar
Three-mode calendar (Day / Week / Month) that renders all events for the entire visible period — gym sessions, meals, projects, meditation, sleep goals, and medications — driven by a structured daily plan and your real project data.

### ✦ Vega — AI Assistant
A sidebar AI chat powered by Google Gemini (`gemini-2.0-flash`) with automatic fallback to a local Ollama model. Vega receives a rich context payload on every message: today's date, pending events, active projects, mood logs, gym state, and a persistent memory snapshot. She remembers across sessions via an Obsidian-compatible Markdown vault.

### ✦ Project Management
Create and track projects with features, progress, tech stacks, priorities, and deadlines. Log dev sessions directly from a calendar event click. The Rust backend surfaces recent `git log` output per project.

### ✦ Inline Event Editing
Click any calendar event to open a type-aware modal. Project events reveal a full edit panel: status dropdown, feature list with one-click status cycling (pending → in progress → done), inline feature creation, and session notes.

### ✦ Health Tracking
Log daily mood and energy levels, set medication reminders backed by native desktop notifications, and track compliance over time.

### ✦ Diet Management
Upload diet plan PDFs (processed locally via PDF.js — no server involved). Toggle between meal plan templates. All diet events are appended to a persistent vault file.

### ✦ Gym Planner
A 5-day periodized training plan (Upper A / Lower A / Push / Lower B / Pull split) with per-exercise sets and reps. Log sessions to SQLite and the vault.

### ✦ Obsidian Vault Integration
After every AI exchange Vega auto-writes a memory snapshot to `~/Documents/VegaOS-Vault/`. Gym sessions, mood logs, and diet events are appended to dated files — readable and searchable in Obsidian.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | [Tauri 2](https://tauri.app) |
| Frontend | React 18 + TypeScript + Vite 5 |
| State management | [Zustand](https://zustand-demo.pmnd.rs) |
| Backend | Rust (Tokio async runtime) |
| Database | SQLite via `tauri-plugin-sql` (versioned migrations) |
| AI (primary) | Google Gemini API (`gemini-2.0-flash`) |
| AI (fallback) | Ollama — local, fully offline |
| PDF parsing | PDF.js (runs locally in the renderer) |
| Persistent memory | Obsidian-compatible Markdown vault |

---

## Architecture

```
VegaOS/
├── src/                          # React frontend
│   ├── views/
│   │   ├── Dashboard/            # CalendarDay / CalendarWeek / CalendarMonth
│   │   ├── Projects/             # Project list, detail, new project modal
│   │   ├── Diet/                 # Meal plan toggles + PDF upload
│   │   └── Health/               # Mood log + medication tracker
│   ├── components/
│   │   ├── calendar/             # EventModal with per-type edit panels
│   │   ├── cortana/              # Vega chat panel + floating action button
│   │   ├── dashboard/            # DailyBriefing header
│   │   └── layout/               # TopNav + sidebar navigation
│   ├── store/                    # Zustand stores (calendar, projects, health, diet, gym, cortana)
│   └── lib/                      # Types, date utilities, mock data generator
│
└── src-tauri/                    # Rust backend
    ├── src/
    │   ├── commands/             # Tauri invoke handlers
    │   │   ├── cortana.rs        # AI chat + Gemini/Ollama routing
    │   │   ├── diet.rs           # PDF parsing
    │   │   ├── gym.rs            # Session logging
    │   │   ├── health.rs         # Medication notifications
    │   │   ├── memory.rs         # Vault read/write
    │   │   └── projects.rs       # git log integration
    │   ├── db/                   # SQLite schema + init
    │   └── utils/vault.rs        # Obsidian vault writer
    └── tauri.conf.json
```

The frontend communicates with the Rust backend exclusively through **Tauri's typed invoke API** — no HTTP server, no exposed ports, no extra network surface area.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18+
- [Rust](https://rustup.rs) (stable toolchain)
- [Tauri CLI prerequisites](https://tauri.app/start/prerequisites/) for your OS
- *(Optional)* [Ollama](https://ollama.com) for fully offline AI

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/GibranOL/VegaOS.git
cd VegaOS

# 2. Install frontend dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local — add your GEMINI_API_KEY (optional, falls back to Ollama)

# 4. Export env vars and start Tauri
export $(cat .env.local | xargs)
npm run tauri dev
```

> **First launch:** VegaOS auto-creates the SQLite database and runs all schema migrations automatically. No manual setup required.

### Production Build

```bash
npm run tauri build
```

Produces a native installer (`.dmg` on macOS, `.msi` on Windows, `.deb`/`.AppImage` on Linux) in `src-tauri/target/release/bundle/`.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | No | Google Gemini API key. Get one free at [aistudio.google.com](https://aistudio.google.com/apikey). Falls back to Ollama when unset. |
| `OLLAMA_HOST` | No | Ollama base URL. Defaults to `http://localhost:11434`. |

See [`.env.example`](.env.example) for the full template.

---

## Database Schema

VegaOS uses a local SQLite database with **versioned migrations** (auto-applied on first launch).

**Tables:** `meal_templates`, `meals`, `dishes`, `dish_ingredients`, `rotation_config`, `projects`, `project_features`, `project_sessions`, `health_logs`, `medications`, `mood_logs`, `calendar_events`, `event_overrides`, `reminders`

**DB location:**
| OS | Path |
|----|------|
| macOS | `~/Library/Application Support/com.vegaos.app/cortana.db` |
| Linux | `~/.local/share/com.vegaos.app/cortana.db` |
| Windows | `%APPDATA%\com.vegaos.app\cortana.db` |

---

## Privacy & Security

- All data stored locally in SQLite — nothing synced to a cloud by default
- The only external call is the Gemini API for AI chat, and it's optional
- No telemetry, no analytics, no tracking
- No hardcoded secrets — API keys are injected via environment variables at runtime

---

## Project Status

Active personal project — v1.0 shipped.

| Feature | Status |
|---------|--------|
| Dashboard calendar (Day / Week / Month) | ✅ |
| Inline event editing per event type | ✅ |
| Vega AI assistant (Gemini + Ollama fallback) | ✅ |
| Persistent Obsidian vault memory | ✅ |
| Project management with feature tracking | ✅ |
| Health & medication tracking | ✅ |
| Diet PDF ingestion | ✅ |
| Gym session planner & logger | ✅ |
| Real-time Gemini streaming | 🔄 planned |
| Google Calendar sync | 🔄 planned |
| Mobile companion view | 🔄 planned |

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">
  <sub>Built with Tauri + Rust + React · Local-first · Offline-capable</sub>
</div>
