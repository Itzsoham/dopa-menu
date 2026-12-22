# Dopa Menu

A private, Notion-synced dopamine menu built with Next.js, React, and Tailwind CSS. Instead of treating life like a rigid to-do list, **Dopa Menu** helps you pick enjoyable, restorative, creative, or exploratory activities based on your current energy, location, available time, cost, and needs.

Notion acts as the single source of truth — every create, edit, and archive action syncs directly with your Notion database.

## Features

- **Categorized & Grid Views:** Switch between a 4-category grouped view (**Courses & Effort**, **Mood & Care**, **Explore & Wonder**, **Someday & Horizon**) and a flat responsive card grid.
- **Today's Spotlight (`Surprise me`):** Picks a random idea from your currently filtered results (avoiding immediate repeats) with quick actions to roll again, edit, or clear.
- **Multi-Dimensional Filtering & Live Counts:**
  - Category tabs (`Courses & Effort`, `Mood & Care`, `Explore & Wonder`, `Someday & Horizon`)
  - **Where are you?** (`Anywhere`, `Home`, `Office`, `Outside` — untagged items remain visible everywhere)
  - **Explore a menu** (all 11 menu types grouped by category with helper hints)
  - **Energy** (`Very Low`, `Low`, `Medium`, `High`)
  - **Time** (`5–15 min`, `15–40 min`, `1–3 hours`, `Half day+`)
  - **Need** (`Comfort`, `Reset`, `Connection`, `Curiosity`, `Accomplishment`, `Novelty`, `Rest`, `Movement`, `Creativity`)
  - **Cost** (`Free`, `Low`, `Moderate`, `High`)
  - **Requirements** (16 prerequisite options plus `No special requirements`)
- **Full-Field Live Search:** Case-insensitive filtering across activity title, description, menu, time, cost, location, energy, needs, and requirements.
- **Create, Edit & Archive:** Accessible `<dialog>` modal with collapsible **Cost & Requirements** details; archiving marks the Notion page `archived: true` so it can be restored in Notion anytime.
- **Full Notion Pagination:** Queries beyond 100 rows using `start_cursor` / `has_more` and displays only rows with `Active = true`.
- **Password-Locked Access:** Server-side password check with `HttpOnly`, `SameSite=Strict` session cookie.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Styling:** Tailwind CSS v4 (`Plus Jakarta Sans` & `Instrument Serif`)
- **Icons:** `lucide-react` + custom SVG favicon & `next/og` Apple touch icon
- **Backend / Sync:** Next.js Route Handlers + Notion REST API (`Notion-Version: 2025-09-03`)

## Notion Database Schema

Create or connect a Notion database (**Dopa Menu Items**) shared with your Notion internal integration using these exact property names and types:

| Property | Notion Type | Options / Notes |
| :--- | :--- | :--- |
| `Activity` | `title` | Activity name (required) |
| `Active` | `checkbox` | Only `true` rows appear in the app |
| `Description` | `rich_text` | Optional note, context, or reminder |
| `Menu` | `select` | `Appetizers`, `Entrees`, `Side dishes`, `Desserts`, `Bad-day rescue`, `Good day`, `Solo dates`, `Specials`, `The Unknown`, `Books & reading`, `Future wishlist` |
| `Location` | `multi_select` | `Home`, `Office`, `Outside` |
| `Energy` | `multi_select` | `Very Low`, `Low`, `Medium`, `High` |
| `Time` | `select` | `5–15 min`, `15–40 min`, `1–3 hours`, `Half day+` *(uses en-dash `–`)* |
| `Need` | `multi_select` | `Comfort`, `Reset`, `Connection`, `Curiosity`, `Accomplishment`, `Novelty`, `Rest`, `Movement`, `Creativity` |
| `Cost` | `select` | `Free`, `Low`, `Moderate`, `High` |
| `Requirements` | `multi_select` | `Money / Budget`, `Free day`, `Internet access`, `PC / Laptop`, `Phone`, `Headphones`, `Quiet environment`, `Privacy`, `Someone available`, `Transportation`, `Booking / Reservation`, `Specific equipment`, `Ingredients / Food access`, `Screen`, `Music / Manga access`, `Book / Reading access` |
| `Added` | `created_time` | System-managed |
| `Last edited` | `last_edited_time` | System-managed |

## Getting Started

### Prerequisites

- Node.js `>= 20`
- A Notion internal integration token and data source ID

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   - `DOPA_PASSWORD`: Password required to unlock the app
   - `NOTION_TOKEN`: Your Notion internal integration secret
   - `NOTION_DATA_SOURCE_ID`: The Notion data source UUID for **Dopa Menu Items**
   - `COOKIE_SECURE`: `false` for local HTTP, `true` for HTTPS production
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

> **Windows note:** [next.config.mjs](next.config.mjs) includes an automatic `@next/swc-wasm-nodejs` fallback if native SWC binaries are blocked by Windows Application Control policies.

## Project Structure

```text
app/
├── api/
│   ├── items/
│   │   ├── [id]/route.js   # PATCH (update) & DELETE (archive) Notion page
│   │   └── route.js        # GET (paginated active items) & POST (create page)
│   ├── login/route.js      # Password verification & session cookie
│   ├── logout/route.js     # Clears session cookie
│   └── session/route.js    # Returns auth & Notion configuration state
├── apple-icon.js           # Generated 180x180 Apple touch icon
├── globals.css             # Theme tokens & dialog styles
├── icon.svg                # Vector app favicon
├── layout.jsx              # Root layout & Google Fonts
├── page.jsx                # Home entry page
└── ui.jsx                  # Client app (views, filters, search, spotlight, modal)
lib/
└── notion.js               # Notion API client, pagination & property mappers
```

## Deploy

Deploy to any Node 20+ host (Vercel, Render, Railway, Fly.io, etc.) and configure `DOPA_PASSWORD`, `NOTION_TOKEN`, `NOTION_DATA_SOURCE_ID`, and `COOKIE_SECURE=true` in your host's environment secrets. Never commit `.env`.
