# Dopa Menu — Database Handoff & Website Implementation Guide

**Purpose:** This document is the implementation handoff for the Dopa Menu website. It records the current Notion database state after cleanup, summarizes the database changes made, and translates the supplied `APP_SPEC.md` into practical implementation guidance.

**Audience:** VS Code coding agent / developer implementing the website.

**Status:** Database audit completed. Website implementation has not started.

---

## 1. Product overview

Dopa Menu is a private, password-protected web app that provides a fast, interactive interface for a Notion database called **Dopa Menu Items**.

The product is intended to help the user choose enjoyable, restorative, interesting, social, creative, or exploratory activities based on their current energy, time, location, and needs. It is a flexible menu of possibilities, not a rigid productivity planner or schedule.

The app should support:

- Browsing activities in categorized or grid views.
- Searching the activity collection.
- Filtering by location, menu, energy, and duration.
- Picking a random suggestion from the currently filtered results.
- Adding new ideas.
- Editing existing ideas.
- Archiving ideas without permanently deleting them.
- Keeping Notion as the single source of truth.

### Stack and integration described by the supplied app specification

- Next.js 16, App Router
- React 19
- Tailwind CSS v4
- Notion API version `2025-09-03`
- Direct Notion data-source integration; no separate application database is required by the spec.

The repository should be inspected before implementation. Do not assume its current structure or overwrite existing work without understanding it.

---

## 2. Notion database reference

### Main Notion page

**The King's Dopa Menu — A Life Worth Exploring**

URL: https://app.notion.com/p/427ed1985a2a8167a5a9fba8744d9906

### Database

**Dopa Menu Items**

URL: https://app.notion.com/p/439ed1985a2a8187b24fefb040ded6da

### Data source

`collection://439ed198-5a2a-81ea-8c50-000bd23d8dbf`

### Saved database view

`view://439ed198-5a2a-81e4-a201-000c7ee3a9f1`

### Source-of-truth rule

The structured **Dopa Menu Items** data source is the source of truth for website activity data. The original main Notion page is an editorial/reference page and should not be modified as part of website development unless the user explicitly asks.

Do not scrape or parse the static activity lists on the main page to populate the app. Read from the data source.

---

## 3. Current database state — latest audit

The latest full audit queried all records, including inactive rows.

| Metric | Current state |
|---|---:|
| Total records | 145 |
| Active records (`Active = true`) | 143 |
| Inactive records (`Active = false`) | 2 |
| Active duplicate titles | 0 |
| Menu categories | 11 |
| Active records with required classification fields populated | 143 |
| Records with empty `Requirements` | 20 |
| Records with empty `Description` | 145 |

### Inactive duplicate records

Two duplicate rows were retained but marked inactive rather than deleted:

| Inactive duplicate | Canonical active category |
|---|---|
| `Learn a musical instrument` — The Unknown | Future wishlist |
| `Take an international trip` — Specials | Future wishlist |

Important:
- Do not delete these two records.
- Do not display them in the app.
- Do not confuse the Notion `Active` checkbox with Notion's archived state.
- The canonical Future wishlist entries remain active.

### Classification completeness

All 143 active records have values for:

- `Menu`
- `Location`
- `Energy`
- `Time`
- `Need`
- `Cost`

The `Requirements` property is intentionally empty for 20 activities where no special prerequisite is needed. An empty Requirements value is valid and should not be treated as a data error.

All 145 records currently have an empty `Description` property. This is optional. Do not block website development on writing descriptions. The UI should gracefully omit the description area when it is empty.

### Cleanup status

- No active duplicate titles remain.
- Obsolete `Free time` values/options were removed from Requirements.
- Obsolete `Suitable weather` values were removed from records and the unused schema option was removed.
- The original Notion landing page was left unchanged.
- Two duplicate records were deactivated, not deleted.
- The current database has been audited and is ready for website development.

---

## 4. Exact current database schema

Keep these property names exact. Notion property names are part of the integration contract.

| Property | Notion type | Required in database | Meaning |
|---|---|---:|---|
| `Activity` | title | Yes | Activity name and primary card title |
| `Active` | checkbox | Yes | Controls whether the activity appears in the website |
| `Added` | created time | System-managed | Creation timestamp |
| `Description` | rich_text | No | Optional context, note, link, or reminder |
| `Energy` | multi_select | No | Energy levels suitable for the activity |
| `Last edited` | last edited time | System-managed | Last modification timestamp |
| `Location` | multi_select | No | Places where the activity can be done |
| `Menu` | select | Yes | Activity's menu classification |
| `Need` | multi_select | No | Emotional or practical need served by the activity |
| `Time` | select | No | Approximate duration |
| `Requirements` | multi_select | No | Special resources, conditions, or prerequisites |
| `Cost` | select | No | Approximate cost level |

### Important distinction: Active vs archived

These are different concepts:

- `Active = false`: the row remains in the Notion database but is hidden from the website.
- Notion `archived = true`: the Notion page itself is archived.

Website archive action should use Notion's archive operation, as described in the original app spec. The ordinary Active checkbox can be used to temporarily hide an item without archiving it.

### Exact select and multi-select options

#### Menu — select (11 values)

1. `Appetizers`
2. `Entrees`
3. `Side dishes`
4. `Desserts`
5. `Bad-day rescue`
6. `Good day`
7. `Solo dates`
8. `Specials`
9. `The Unknown`
10. `Books & reading`
11. `Future wishlist`

#### Location — multi-select

- `Home`
- `Office`
- `Outside`

#### Energy — multi-select

- `Very Low`
- `Low`
- `Medium`
- `High`

**Important spec mismatch:** The supplied original `APP_SPEC.md` listed only Low, Medium, and High in the modal/filter. The live database includes `Very Low`. Update the website's constants, filter dropdown, add/edit modal, labels, and counts to support all four values. Do not discard or silently map `Very Low`.

#### Time — select

- `5–15 min`
- `15–40 min`
- `1–3 hours`
- `Half day+`

The time ranges use an **en dash (`–`, U+2013)**, not a hyphen (`-`). Match the exact Notion strings.

The website may represent an empty Time value as `Not set` in the edit form and `Any duration` in the filter. Do not create a Notion select option called `Not set` unless explicitly intended; an empty value should clear the property.

#### Need — multi-select (9 values)

- `Comfort`
- `Reset`
- `Connection`
- `Curiosity`
- `Accomplishment`
- `Novelty`
- `Rest`
- `Movement`
- `Creativity`

#### Cost — select

- `Free`
- `Low`
- `Moderate`
- `High`

#### Requirements — multi-select (current values)

- `Money / Budget`
- `Free day`
- `Internet access`
- `PC / Laptop`
- `Phone`
- `Headphones`
- `Quiet environment`
- `Privacy`
- `Someone available`
- `Transportation`
- `Booking / Reservation`
- `Specific equipment`
- `Ingredients / Food access`
- `Screen`
- `Music / Manga access`
- `Book / Reading access`

Removed / obsolete options:
- `Free time`
- `Suitable weather`

Do not reintroduce these options unless the database is intentionally revised.

---

## 5. Menu categories and website grouping

The original app spec groups the 11 Menu values into four higher-level website categories. These groupings are computed in the app; they are **not** separate Notion properties.

| UI category | Description | Menu values | Suggested accent |
|---|---|---|---|
| Courses & Effort | Structured by time and focus | Appetizers, Entrees, Side dishes, Desserts | Terracotta / Coral |
| Mood & Care | Activities matched to emotional battery | Bad-day rescue, Good day, Solo dates | Berry / Plum |
| Explore & Wonder | Curiosity, novelty, and deep dives | Specials, The Unknown, Books & reading | Amber / Saffron |
| Someday & Horizon | Bigger ideas and future adventures | Future wishlist | Indigo / Violet |
| Uncategorized | Fallback for blank or unknown Menu values | Any unmatched value | Stone Gray |

Use a single centralized mapping constant. Do not duplicate the grouping logic in multiple components.

Suggested conceptual shape:

```js
const CATEGORY_GROUPS = [
  {
    id: "courses-effort",
    label: "Courses & Effort",
    menus: ["Appetizers", "Entrees", "Side dishes", "Desserts"],
  },
  {
    id: "mood-care",
    label: "Mood & Care",
    menus: ["Bad-day rescue", "Good day", "Solo dates"],
  },
  {
    id: "explore-wonder",
    label: "Explore & Wonder",
    menus: ["Specials", "The Unknown", "Books & reading"],
  },
  {
    id: "someday-horizon",
    label: "Someday & Horizon",
    menus: ["Future wishlist"],
  },
];
```

This is an implementation suggestion, not a required literal data structure. Preserve the exact menu strings.

### Menu helper hints from the original spec

| Menu | Helper hint |
|---|---|
| Appetizers | Quick 5–15 min hits |
| Entrees | Immersive, fulfilling activities |
| Side dishes | Pair nicely with chores or work |
| Desserts | Pure treats & rewards |
| Bad-day rescue | Low-friction comfort when drained |
| Good day | Amplify a bright mood |
| Solo dates | Intentional time with yourself |
| Specials | Seasonal or rare treats |
| The Unknown | Spontaneous & surprising |
| Books & reading | Stories, essays & quiet pages |
| Future wishlist | Ideas to plan for later |

---

## 6. Website features from the supplied APP_SPEC.md

The following is the intended product behavior in the original app specification. Preserve it unless there is a deliberate, documented product decision to change it.

### 6.1 Authentication

Private, password-locked app.

Environment variables described by the spec:

- `PORT` — defaults to `3000`
- `DOPA_PASSWORD`
- `NOTION_TOKEN`
- `NOTION_DATA_SOURCE_ID`
- `COOKIE_SECURE` — false for local HTTP, true for HTTPS deployment

Expected behavior:
- Unauthenticated users see an unlock screen.
- Password input has show/hide toggle.
- Successful login sets an HttpOnly, SameSite=Strict cookie named `dopa_session`.
- Cookie lifetime: 7 days (`604800` seconds).
- Lock action clears the cookie and returns to the unlock screen.
- Missing Notion configuration should show a setup warning after login.

Security note from original spec: its current design checks for the presence of `dopa_session` rather than validating a server-side session token store. Treat this as a known limitation. Keep the password strong and set `COOKIE_SECURE=true` in HTTPS production. Do not expose `NOTION_TOKEN` or `DOPA_PASSWORD` to client-side code.

### 6.2 Main browsing views

Provide a header toggle:

- **Categorized** — default view, groups matching activities into the four high-level categories, plus Uncategorized only when necessary.
- **Grid** — flat responsive grid, one column on mobile, two on tablet, three on desktop.

Category sections should include:
- Category name
- Short category description
- Icon or visual marker
- Visible matching item count

### 6.3 Filters

All filters combine with **AND** logic. An item must satisfy every active filter.

Only records where `Active = true` should be returned/displayed.

#### Category tabs

- `All Categories` shows all active matching records.
- Selecting a category limits results to records whose Menu belongs to that category.
- Selecting the already active category again resets to All Categories.

#### Location filter — `Where are you?`

Options:
- `Anywhere` (default)
- `Home`
- `Office`
- `Outside`

Matching:
- Anywhere matches all.
- A selected location matches records whose Location contains that value.
- **Records with empty Location should remain visible under every location choice**, as specified in the original app spec.

#### Menu filter — `Explore a menu`

- `All menus` default.
- All 11 Menu values, grouped under the four UI categories.
- Show live counts and helper hints.
- Exact match against the Notion Menu value.

#### Energy filter

Options:
- `Any energy`
- `Very Low`
- `Low`
- `Medium`
- `High`

The four actual Notion values must be supported. The original spec omitted Very Low; this handoff explicitly corrects that mismatch.

Matching is exact inclusion in the item's Energy array.

#### Time filter

Options:
- `Any duration`
- `5–15 min`
- `15–40 min`
- `1–3 hours`
- `Half day+`

Matching is exact against the Notion Time value.

### 6.4 Search

Live filtering while typing; no Enter key required.

- Trim leading/trailing whitespace.
- Case-insensitive substring match.
- Search fields:
  1. Activity
  2. Description
  3. Menu
  4. All Need values
- Do not include Location, Energy, or Time in free-text search; use their dedicated filters.

Suggested placeholder from the original spec:

`Try walk, book, coffee, call…`

### 6.5 Live counts and reset

Display live counts for category tabs and filter options based on active records.

- Location counts should include records with empty Location because those records match all location choices.
- Menu, Energy, Time, and category counts should reflect active records with the corresponding value.
- When any filter or search is active, the `Pick one` action changes to `Reset`.
- Reset clears search, category, location, menu, energy, and time in one action.

### 6.6 Today's Spotlight / Surprise me

- `Surprise me` / `Pick one` chooses a random item from the **currently filtered list**.
- The random selection must respect all current filters and search.
- `Roll again` chooses another eligible item.
- Avoid choosing the exact same item twice consecutively when at least two eligible items exist.
- Spotlight actions:
  - Roll again
  - Edit idea
  - Clear

Handle empty result sets gracefully: show a helpful empty state rather than trying to select from an empty array.

### 6.7 Activity cards

Each card should show:

- Menu pill, color-coded by high-level category.
- Activity title.
- Optional Description, truncated to three lines.
- Time chip when present.
- All Energy tags.
- All Location tags.
- Up to the first three Need tags.
- Edit action.
- Archive action.

The original spec does not require showing Cost or Requirements on the card. They are useful data and should be supported in the edit modal; consider showing them in a details/expanded view rather than overcrowding every card.

### 6.8 Add/edit modal

Support create and edit in a native dialog or equivalent accessible modal.

Fields should include:
- Activity (required)
- Description (optional)
- Menu (required; default Appetizers for a new record)
- Location (multi-select: Home, Office, Outside)
- Energy (multi-select: Very Low, Low, Medium, High)
- Time (single-select; allow Not set / empty)
- Need (multi-select, all nine values)
- Cost (Free, Low, Moderate, High)
- Requirements (multi-select, all current 16 values)

**Spec expansion recommended:** The original app spec only listed the core properties and did not include Cost or Requirements. Because the current database has these classifications, add them to the modal so new and edited records can be maintained consistently. They can be placed in a collapsible “More details” section to keep the form approachable.

Validation:
- Activity must not be blank.
- Menu should have a valid value.
- Optional multi-select fields may be empty.
- Empty Time and Description must be handled safely.
- Saving a new item should set `Active = true`.

### 6.9 Archive behavior

- Archive action calls Notion page update with `{ archived: true }`.
- Archived item disappears from the active UI.
- It is not permanently deleted and can be restored in Notion.
- Show confirmation toast: `Archived. You can restore it in Notion.`

Do not use the `Active` checkbox as a substitute for the archive operation.

### 6.10 Toasts, errors, and footer

- Save success toast: `Saved to Notion`
- Archive success toast: `Archived. You can restore it in Notion.`
- API/Notion errors: dismissible error banner with a useful message.
- Footer includes a direct link to https://www.notion.so.

### 6.11 Accessible dropdown behavior

The original spec describes a shared custom dropdown component with:
- ArrowDown / ArrowUp keyboard navigation
- Enter to select
- Escape to close
- Click outside to dismiss
- Group headings for Menu options
- Helper subtitles
- Live counts in filter dropdowns
- Active checkmark and category color dot
- Hidden input support for form compatibility

Prefer native accessible controls where they meet the design requirements. If implementing a custom dropdown, preserve keyboard and screen-reader behavior.

---

## 7. Notion API and application routes

The original spec describes these internal routes:

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/session` | No | Returns authenticated/configured state |
| POST | `/api/login` | No | Validates password and sets session cookie |
| POST | `/api/logout` | No | Clears session cookie |
| GET | `/api/items` | Yes | Queries Notion and returns normalized items |
| POST | `/api/items` | Yes | Creates a Notion page |
| PATCH | `/api/items/[id]` | Yes | Updates Notion page properties |
| DELETE | `/api/items/[id]` | Yes | Archives Notion page |

Notion API:
- Version: `2025-09-03`
- Query endpoint: `/v1/data_sources/{NOTION_DATA_SOURCE_ID}/query`

### Critical pagination correction

The original `APP_SPEC.md` identifies a known limitation: its `GET /api/items` route requests `page_size: 100` without pagination.

The current database has **145 total records**, so a single 100-row query is insufficient to retrieve all records. Even though only 143 are active, the API must paginate through the full data source before filtering or returning active records.

Implementation requirements:
1. Query the data source with a supported page size.
2. Read `has_more` and `next_cursor`.
3. Continue querying until all pages have been retrieved.
4. Normalize all records.
5. Filter to `Active = true` for the normal app response.
6. Avoid duplicate records across pages.
7. Handle Notion API errors and rate limits gracefully.

Do not silently stop at the first 100 rows.

### Notion normalization

Create one consistent normalization layer in the server integration. Convert Notion property objects into a predictable app shape, for example:

```ts
type DopaMenuItem = {
  id: string;
  activity: string;
  active: boolean;
  description: string;
  menu: string;
  location: string[];
  energy: string[];
  time: string;
  need: string[];
  cost: string;
  requirements: string[];
  createdAt?: string;
  lastEditedAt?: string;
};
```

This is a suggested application type. Keep Notion property names exact in the API mapping:
- `Activity`
- `Active`
- `Description`
- `Menu`
- `Location`
- `Energy`
- `Time`
- `Need`
- `Cost`
- `Requirements`
- `Added`
- `Last edited`

For select and multi-select values, read the option names, not opaque option IDs. For rich text, safely concatenate text segments. Handle empty properties without throwing.

### Create/update payload mapping

When creating or updating:
- Map app field values back to exact Notion property names.
- Use exact select option strings.
- Preserve en-dash characters in Time values.
- Use empty arrays for cleared multi-select fields.
- Clear optional select/rich-text fields according to Notion API semantics.
- New records must set `Active = true`.
- Do not send system-managed `Added` or `Last edited` values.

---

## 8. Database fields not covered by the original app spec

The original spec's main schema table only documented Activity, Description, Menu, Location, Energy, Time, Need, and Active. The live database also has Cost and Requirements.

Recommended treatment:

| Field | First-release recommendation |
|---|---|
| Cost | Include in Add/Edit modal; optionally show in expanded details |
| Requirements | Include in Add/Edit modal under a collapsible “More details” area; optionally show in expanded details |
| Added | Keep system-managed; no edit control |
| Last edited | Keep system-managed; no edit control |
| Active | New items default true; consider a separate visibility control only if needed |

Do not add a separate application database just to store these values. The existing Notion data source remains the source of truth.

---

## 9. Recommended user experience principles

These are product recommendations based on the purpose of Dopa Menu, not additional requirements from the original technical spec.

1. **Low friction:** The user should be able to find an idea quickly. Avoid making the home screen feel like an admin dashboard.
2. **Playful, calm, and inviting:** The product is about exploration and enjoyment, not performance pressure.
3. **No productivity guilt:** Do not frame activities as tasks that must be completed.
4. **Progressive disclosure:** Keep primary filters and cards simple. Put less frequently used metadata such as Requirements and Cost in expanded details or the edit modal.
5. **Useful empty states:** Explain when filters return no results and offer a clear reset.
6. **Mobile-friendly:** Filters, cards, modal, and Spotlight should work on narrow screens.
7. **Fast interactions:** Search and filtering should feel immediate once data is loaded.
8. **Data fidelity:** Never drop valid Notion values just because the first version of the UI did not include them.

### Optional enhancements — not required for first release

Do not let these delay the core implementation:
- Favorite/pinned activities.
- Recently selected activities.
- Last-done tracking.
- Personal notes or ratings.
- Activity history.
- A dedicated Requirements filter.
- A dedicated Cost filter.
- Rich descriptions for every activity.

These would require product decisions and possibly schema changes. Do not create new Notion columns without approval.

---

## 10. Recommended implementation sequence

### Phase 1 — Repository inspection and integration foundation

- Inspect the existing repository and current app structure.
- Read package versions and existing components before changing anything.
- Verify environment variable names and server/client boundaries.
- Verify Notion integration access to the Dopa Menu Items data source.
- Implement or verify Notion query pagination.
- Implement robust Notion-to-app normalization.
- Confirm all 143 active records load.

### Phase 2 — Authentication and shell

- Implement unlock screen and session behavior from the app spec.
- Add lock action.
- Add configuration warning for missing Notion credentials.
- Build responsive header and main page shell.

### Phase 3 — Browse, categories, and filters

- Add categorized/grid toggle.
- Add four category groups and Uncategorized fallback.
- Add category tabs.
- Add Location, Menu, Energy, and Time filters.
- Support Very Low energy.
- Add live counts.
- Implement AND-combined filtering.
- Implement reset behavior.

### Phase 4 — Search and Spotlight

- Add live text search with exact fields/rules from the spec.
- Add random selection from filtered results.
- Prevent immediate repeat when two or more choices exist.
- Add Roll again, Edit idea, and Clear actions.
- Add useful no-results state.

### Phase 5 — CRUD and full metadata

- Add activity cards.
- Add create/edit modal.
- Include Cost and Requirements in the modal.
- Map all properties to Notion.
- Add archive action.
- Add success toasts and error handling.

### Phase 6 — Quality assurance

- Test all filters individually and in combinations.
- Test records with empty Location.
- Test records with empty Requirements and Description.
- Test Very Low energy.
- Test all exact Time values.
- Test create, edit, and archive against Notion.
- Confirm inactive records do not appear.
- Confirm pagination retrieves beyond the first 100.
- Test keyboard accessibility and mobile layouts.
- Run production build and fix errors.

---

## 11. Acceptance checklist

### Data and integration

- [ ] App reads from the correct Notion data source.
- [ ] All data pages are fetched using pagination.
- [ ] All 143 currently active records are available.
- [ ] The two inactive duplicate rows are hidden.
- [ ] Notion remains the single source of truth.
- [ ] All exact property names are mapped correctly.
- [ ] Empty optional values do not crash the app.
- [ ] Cost and Requirements are preserved on create/edit.
- [ ] Very Low energy is supported end to end.
- [ ] Time values preserve the exact en dash.

### Browsing

- [ ] Categorized view works.
- [ ] Grid view works responsively.
- [ ] All four category groups are correct.
- [ ] Unknown Menu values fall back to Uncategorized.
- [ ] Menu pills use the correct category theme.

### Filtering and search

- [ ] Location filter supports Anywhere, Home, Office, Outside.
- [ ] Empty Location records remain visible for every location selection.
- [ ] Menu filter supports all 11 exact values.
- [ ] Energy filter supports Very Low, Low, Medium, High.
- [ ] Time filter supports all four exact values.
- [ ] Filters combine with AND logic.
- [ ] Search matches Activity, Description, Menu, and Need.
- [ ] Search is case-insensitive and live.
- [ ] Counts reflect active records.
- [ ] Reset clears all filters and search.

### Spotlight

- [ ] Random choice comes from current filtered results.
- [ ] Roll again works.
- [ ] Immediate repeat is avoided when 2+ choices exist.
- [ ] Empty result set is handled.
- [ ] Edit and Clear actions work.

### Editing and security

- [ ] Add idea creates a Notion page and sets Active true.
- [ ] Edit idea updates the correct Notion page.
- [ ] Archive archives the Notion page rather than permanently deleting it.
- [ ] Save/archive feedback is visible.
- [ ] API errors are communicated clearly.
- [ ] Notion token and password remain server-only.
- [ ] Authentication and secure cookie settings are implemented as intended.
- [ ] Production build succeeds.

---

## 12. Important instructions for the coding agent

1. **Inspect before editing.** Read the existing repository and understand the current implementation before making changes.
2. Treat this handoff and the supplied `APP_SPEC.md` as the product requirements. If they conflict, use this handoff for the current live database state and use the original spec for features that this document has not changed.
3. Do not redesign or rename the Notion schema.
4. Do not delete or reactivate the two inactive duplicate rows.
5. Do not modify the original Notion landing page.
6. Do not introduce a second database or local persistence layer for activity data.
7. Do not truncate the data at 100 records.
8. Do not omit Very Low energy, Cost, or Requirements.
9. Keep optional empty fields valid.
10. Avoid unrelated refactors. Implement in small, verifiable steps and report changed files and tests.

### Suggested first prompt for the VS Code coding agent

> Read `APP_SPEC.md` and `DOPA_MENU_DB_HANDOFF.md` completely. Then inspect the existing repository and report its current architecture, implementation status, and any mismatches against these documents. Do not modify files yet. Pay particular attention to Notion pagination, the current database schema, Very Low energy, Cost, Requirements, and the distinction between Active=false and Notion archived pages. After the inspection, propose a phased implementation plan and identify any questions that genuinely need my decision.

---

## 13. Final status

**Database readiness: Ready for website development.**

The latest audit found:
- 145 total records.
- 143 active records.
- 2 inactive duplicates preserved.
- 11 Menu values.
- No active duplicate titles.
- All active records classified across Menu, Location, Energy, Time, Need, and Cost.
- 20 intentionally empty Requirements values.
- Description remains optional and is currently empty on all records.
- Obsolete Free time and Suitable weather options removed.

The database does not need another cleanup pass before implementation. Build the website around the current database rather than changing the database to fit an incomplete version of the old UI specification.
