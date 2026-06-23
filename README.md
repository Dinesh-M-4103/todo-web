# Momentum — Consistency Platform

> *"Build consistency, not just complete tasks."*

Momentum is a gamified task management and consistency tracking platform. It merges clean checklist productivity (inspired by Todoist) with gamified streaks (inspired by LeetCode), contribution heatmaps (inspired by GitHub), and motivational level promotions (inspired by Duolingo).

The application’s core philosophy is focused on **encouraging consistency** rather than punishing missed days.

---

## Key Features

### 1. Unified Task & Subtask Engine
- **Task Fields**: Title, detailed descriptions, category (`Coding`, `Reading`, `Fitness`, `Learning`, `Personal`, `Work`), urgency priority (`Low`, `Medium`, `High`), custom due dates, estimated effort minutes, and recurring schedules (`Daily`, `Weekly`, `Monthly`).
- **Subtasks**: Add, toggle, and delete unlimited nested subtasks with automated primary task progress bar calculation.
- **Task Controls**: Create, edit, delete, duplicate, search, filter, sort (by date, priority, or name), and custom manual reordering via drag-and-drop.

### 2. Gamified Streak & Automatic Freezes
- **Streaks**: Completing at least 1 task daily extends your streak. Multiple completions on the same day count once.
- **Streak Freezes**: Earn 1 Streak Freeze token for every 14 productive days (days with at least 1 completion). Freeze tokens are automatically consumed to guard your streak on days with no activity.

### 3. Unique Feature: Momentum Recovery
- If you miss a day and have no freeze tokens, your streak is **not** immediately reset to zero.
- Instead, the app enters **Recovery Mode** and issues a challenge: *"Complete 2 tasks today to recover your streak."*
- If you complete 2 tasks, your streak is restored and extended. If you fail, the streak is broken and reset.

### 4. Gamification, Leveling & Achievements
- **XP Gains**:
  - Task completed: `+10 XP`
  - Subtask completed: `+3 XP`
  - Daily challenge: `+20 XP`
  - Momentum Recovery completion: `+25 XP`
- **Level Promotions**: Uses a progressive leveling formula: `Required XP = Level * Level * 100`.
- **Achievements Vault**: Earn badges (e.g. *Early Bird*, *Weekend Warrior*, *Recovery Master*, *Momentum Legend*) that unlock dynamically.

### 5. GitHub-style Activity Heatmap
- An interactive, 365-day contribution calendar visualizing activity levels (0 completions, 1 completion, 2 completions, 3-4 completions, or 5+ completions).
- Click on any block to open the **Contribution Detail** panel showcasing completions, active categories, and total XP earned on that day.

### 6. Analytics & Insights
- Dashboards with responsive chart visualizations using Recharts:
  - Weekly output comparisons (Bar Chart).
  - Monthly completion trend lines (Area Chart).
  - Category task distribution (Donut Chart).
- Detailed Momentum Score metric (computed out of 100, weighting consistency, completion rates, streaks, and challenges) complete with custom trend directions and written tips.

### 7. Custom Data Portability
- Persists all state locally.
- Provides system tools in Profile Settings to **Export Backups** (downloads state as a JSON file) and **Import Backups** (restores JSON files) to easily carry progress across browsers or devices.

---

## Tech Stack
- **Frontend Core**: React JS, Vite, TypeScript
- **State Management**: Zustand
- **Date Utilities**: `date-fns`
- **Charts**: Recharts
- **Heatmap Grid**: `react-calendar-heatmap`
- **Drag & Drop**: `@dnd-kit/core` & `@dnd-kit/sortable`
- **Aesthetics & Icons**: Tailwind CSS, Lucide React

---

## Getting Started

Follow these instructions to run Momentum locally on your machine.

### 1. Install Dependencies
Run this command from the project root folder:
```bash
npm install
```

### 2. Run the Development Server
Launch the local Vite server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run Automated Tests
Execute the Vitest suite covering the task engine, streak math, freezes, leveling, and Recovery Mode:
```bash
npm run test
```
