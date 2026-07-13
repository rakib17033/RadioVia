# 404: Project Not Found — Frontend

Next.js + TypeScript frontend for the 2-in-1 Task Management + Image Annotation app.

---

## Villains Faced (and Defeated)

### 1. The Next.js 16 Surprise Attack
`create-next-app` installed Next.js 16.2.10 with React 19 — a version beyond training data. The weapon of choice: reading the bundled docs at `node_modules/next/dist/docs/` before writing a single line. No fighting the unknown blind.

### 2. The Tailwind v4 Paradigm Shift
Tailwind v4 eliminates `tailwind.config.js` entirely. Configuration lives in CSS via `@theme` and `@import "tailwindcss"`. The react-datepicker dark theme required extensive CSS overrides injected through `globals.css` since the component's default styles clashed with the dark palette.

### 3. The Canvas Sizing Puzzle
The annotation canvas needs to precisely overlay the image. HTML canvas has two separate dimensions: CSS size (how it looks) and attribute size (how it draws). Setting `canvas.width = canvas.getBoundingClientRect().width` after `<img onLoad>` fires resolved the mismatch — the canvas draws in the exact pixel space it occupies on screen.

### 4. The DnD + React 19 Compatibility Check
`@hello-pangea/dnd` v18 resolved cleanly against React 19, but the `DragDropContext` still must live in a Client Component (`'use client'`). Keeping `Board`, `Column`, and `TaskCard` all as client components ensured the drag-and-drop context propagated correctly.

### 5. The Auth State Timing Dragon
On first paint, `localStorage` is only accessible client-side. Zustand's `init()` function reads the token in a `useEffect`, preventing SSR hydration mismatches. The root `page.tsx` does the token check and redirect client-side after mount.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16.2.10 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State | Zustand v5 |
| HTTP | Axios |
| Drag & Drop | @hello-pangea/dnd v18 |
| Date Picker | react-datepicker v9 |
| Date Utilities | date-fns v4 |

---

## Prerequisites

- **Node.js**: 22.19.0 (LTS)
- **npm**: 10.9.3

---

## Setup & Run

```bash
# 1. Clone and navigate
cd frontend

# 2. Install dependencies
npm install

# 3. Configure environment (already present as .env.local)
# NEXT_PUBLIC_API_URL=http://localhost:8000

# 4. Start development server
npm run dev
```

The app is now live at `http://localhost:3000`.

Make sure the Django backend is running at `http://localhost:8000` before starting.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          Root layout with Tailwind + Google Fonts
│   ├── page.tsx            Root redirect (login or tasks)
│   ├── login/page.tsx      Login page
│   ├── tasks/page.tsx      Kanban board page
│   └── annotate/page.tsx   Image annotation page
├── components/
│   ├── Navbar.tsx          Top navigation bar
│   ├── DateSelector.tsx    Shared date picker (useDateStore)
│   ├── kanban/
│   │   ├── Board.tsx       DragDropContext + data fetching
│   │   ├── Column.tsx      Droppable column
│   │   ├── TaskCard.tsx    Draggable task card
│   │   └── TaskModal.tsx   Add/edit task modal
│   └── annotation/
│       ├── AnnotationCanvas.tsx  HTML5 Canvas polygon drawing
│       └── ImageSlider.tsx       Image thumbnail sidebar
├── lib/
│   ├── api.ts              Axios instance + JWT interceptors
│   └── store/
│       ├── authStore.ts    Auth state (Zustand)
│       └── dateStore.ts    Selected date state (Zustand)
└── types/
    └── index.ts            Shared TypeScript interfaces
```

---

## Demo Credentials
- **Email**: `demo@example.com`
- **Password**: `demo1234`
