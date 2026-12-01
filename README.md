<div align="center">

<img src="docs/logo.png" alt="DataDock" width="120" />

# DataDock

### The database client that finally organizes itself the way *you* think.

**Workspaces → Projects → Environments → Connections.** One clean desktop app for PostgreSQL, MySQL, SQLite, SQL Server, Oracle, MongoDB, Redis, InfluxDB — plus DuckDB, ClickHouse, Snowflake and BigQuery — with browsing, editing, structure changes, import/export, SSH tunneling, ER diagrams, a realtime Redis queue viewer, a live replication-topology monitor and a command palette built in.

<br/>

![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-1fb6a6?style=flat-square)
![Built with Electron](https://img.shields.io/badge/Electron-Vue%203%20%2B%20TypeScript-5b8def?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-3fcf8e?style=flat-square)
![Price](https://img.shields.io/badge/price-free-e0a14a?style=flat-square)

<sub>A free product by <a href="https://devium.be/"><b>Devium</b></a> — made with care, given away for nothing.</sub>

</div>

<br/>

<p align="center">
  <img src="docs/screenshots/09-dashboard.png" alt="DataDock — analytics dashboard with KPI cards, charts, filters and realtime refresh" width="860" />
</p>

---

## Why DataDock?

Most database clients dump every connection into one flat, unsearchable list. If you juggle a handful of projects — each with **local**, **staging** and **production** databases — that list becomes a guessing game.

DataDock fixes the part that actually slows you down: **organization.**

```
🏢 Acme Corp                      ← switch workspaces from the sidebar
 └─ 📁 Acme Shop
     ├─ 🗂  Local
     │   └─ ● Sample Shop        (SQLite)
     ├─ 🗂  Staging
     │   └─ ● shop-staging       (PostgreSQL)
     └─ 🗂  Production
         ├─ ● shop-primary       (PostgreSQL over SSH)
         ├─ ● metrics            (InfluxDB)
         └─ ● jobs & cache       (Redis)
```

Click your way down — **project → environment → connection** — and you're in. No more `prod_db_2_FINAL_v3` in a sea of saved connections.

Work for several clients? Give each one a workspace: every workspace has its own project list, and the sidebar only ever shows the workspace you switched to — so two clients' "Shop" projects never sit side by side. With a single workspace the switcher stays out of the way.

---

## ✨ Features

Everything here ships **today**. Scan the table for the lay of the land, then expand the section below for the full detail.

| | Area | What you get |
|:--:|---|---|
| 🗄️ | **Organized connections** | Workspaces → projects → environment folders → connections — one workspace in view at a time, color-coded, encrypted at rest, shareable, importable from DataGrip, with a read-only safe mode |
| 🔌 | **Fifteen engines** | PostgreSQL · MySQL / MariaDB · SQLite · SQL Server · Oracle · CockroachDB · TimescaleDB · Amazon Redshift · MongoDB · Redis · InfluxDB · **DuckDB · ClickHouse · Snowflake · Google BigQuery** |
| 🌐 | **Replication topology** | Group connections into a replication set and watch it **live** — primary/replica roles, per-link lag (green/amber/red), node health badges and click-through to any node's workspace |
| 📨 | **Redis & live queues** | Browse keys by prefix, inspect any value type, run commands — plus a realtime, framework-agnostic queue dashboard (Laravel/Horizon · BullMQ · Sidekiq · RQ · Celery) |
| 🔐 | **SSH tunneling** | Reach databases behind a bastion via private key, password or agent |
| 🔒 | **Vault & Touch ID** | Keep connections, SSH profiles and AI keys in one AES-256-GCM encrypted `.ddvault` file you can sync (Proton Drive, iCloud, …) and open on another Mac with the passphrase — unlock with Touch ID, auto-lock on idle or sleep |
| 📊 | **Spreadsheet-style editing** | Paginate, sort, filter, inline- and bulk-edit — every change committed in a transaction |
| 🔗 | **Visual exploration** | Click-through foreign keys, a record Explorer, a related-records overview, an interactive ER diagram and a dependency map |
| 🧱 | **Structure editor** | Create / drop tables and edit columns, types, foreign keys & indexes — no hand-written DDL |
| ⌨️ | **Query, your way** | Multi-tab editor, schema-aware autocomplete, history, snippets, variables, formatter & EXPLAIN |
| ✨ | **Built-in AI** | NL → SQL, explain, fix-with-AI and chat-with-your-data — Claude, Gemini, Mistral, Grok or Ollama |
| 🔌 | **MCP server** | Let Claude Code (or any MCP agent) discover & query your databases — local-only, token-auth, read-only by default, with a one-switch kill-switch and per-connection opt-out |
| 📈 | **Analytics** | A dedicated analytics area — datasets, a no-SQL chart builder, KPI cards, reusable saved metrics, drag-and-drop resizable dashboards with **filters · drill-through · realtime refresh · PDF/Excel export**, and an AI that builds *and edits* them from a plain-English prompt |
| 📈 | **Performance & insights** | Slow-query dashboard, index hints, pool diagnostics, table sizes & column search |
| 📦 | **Import & export** | CSV · Excel · JSON · SQL · zipped whole-DB dumps · result → new table |
| 🎭 | **Data masking** | Anonymize chosen columns with realistic fake data on export — safely copy production into a local database |
| 🛠️ | **Server tools** | Databases, users & roles and a process list (with kill) |
| 🎨 | **Comfortable to live in** | Themes (12 colour presets or your own colours, 8 interface fonts, 6 code fonts, 5 icon sets), a ⌘K command palette and collapsible panels |

<details>
<summary><b>📖 Expand for the full feature tour</b></summary>
<br>

#### 🗄️ Organized connections
- **Workspaces → Projects → Environment folders → Connections** — a real hierarchy, not a flat list.
- **One workspace at a time** — switch from the sidebar (or ⌘K → *Switch to …*); projects of other workspaces are never shown alongside. Right-click a project to move it to another workspace.
- **Environment template** — a new project can start with Local · Development · Staging · Production folders in one click.
- Color-coded connections with live status dots (connecting / connected / error).
- **Duplicate a connection** in one click — useful for cloning a staging config to try against prod.
- Credentials **encrypted at rest** with the OS keychain (Electron `safeStorage`) — never stored in plain text.
- **Read-only "safe mode"** per connection — guard production by blocking edits, inserts/deletes, DDL, imports and mutating SQL, with a clear 🔒 badge.
- **Share connections** — export your project/environment/connection tree to JSON (secrets stripped) and import it on another machine.
- **Import from DataGrip** — point DataDock at a DataGrip project folder and its data sources become projects, environments and connections (`prod@shop` → *Shop / Production*), SSH tunnels become reusable SSH profiles, and a preview with per-connection checkboxes shows exactly what will be added before anything is written. Passwords stay in DataGrip's keychain, so you enter them on first connect.

#### 🔌 Multi-engine
- **PostgreSQL · MySQL / MariaDB · SQLite · Microsoft SQL Server · Oracle Database · MongoDB · Redis · InfluxDB · DuckDB · ClickHouse · Snowflake · Google BigQuery** — all from one app, plus the Postgres-wire engines **CockroachDB · TimescaleDB · Amazon Redshift**.
- **Cloud & analytical engines** — **Snowflake** (account / warehouse / role auth), **Google BigQuery** (service-account key + dataset), **ClickHouse** (HTTP, with column-aware browsing) and **DuckDB** (a local `.duckdb` file, zero setup) all browse, query and — where the engine supports it — edit with the same grid and tools as everything else. BigQuery is read/browse/query (it has no primary keys, so inline editing is intentionally off).
- **MongoDB** — browse collections like tables, run shell-style queries (`db.users.find({ active: true }).sort({ name: 1 }).limit(50)`, `.aggregate([…])`, `.countDocuments(…)`), edit documents inline, and get collection/field autocomplete. Documents are flattened to columns with nested values shown as JSON.
- **Redis** — keys are grouped **by prefix into pseudo-tables** (`user:1`, `user:2` → *user*), shown with type / TTL / size / value. **View any value type** (string · hash · list · set · zset · stream), **run raw commands** in the editor (`HGETALL user:1`, `LRANGE queues:default 0 10`), edit string values & TTLs, delete keys, and inspect connected clients via the Process List. Plus a **realtime queue viewer** (see below).

#### 🔐 SSH tunneling
- Reach databases that only live behind a bastion: **connect via SSH (private key, password, or agent), then to the DB** — exactly how you'd hit a prod/staging box.

#### 🔒 Vault & Touch ID
- **One encrypted file instead of plain JSON** — Settings → Vault → *Create vault…* seals your whole catalog (workspaces, projects, environments, connections) plus every secret-bearing setting (SSH profiles, AI provider keys, MCP token) into a single `.ddvault` file, then deletes the plaintext `datadock.json`. Hosts, usernames and passwords are all inside the ciphertext.
- **Portable by design** — AES-256-GCM with a key derived from your passphrase (scrypt). Drop the file in a synced folder such as Proton Drive and use *Open existing vault…* on a second Mac: nothing is bound to one machine's keychain. There is no recovery — a forgotten passphrase means a lost vault.
- **Change the passphrase** — Settings → Vault → *Change passphrase…* re-encrypts the file under a freshly derived key and refreshes this Mac's Touch ID key. Other Macs lock and ask for the new passphrase. Older copies of the file (cloud version history) still open with the old one.
- **Touch ID unlock** — opt in per Mac and the vault key is kept in that Mac's keychain (Electron `safeStorage`), released after a fingerprint. The passphrase prompt is always there as a fallback, and is what another Mac uses the first time.
- **Lock screen & auto-lock** — DataDock starts locked when a vault is configured. It locks again after a configurable idle period, when the Mac sleeps or its screen locks, or on demand (`⌘⇧L`); locking closes every database connection and drops the key from memory.
- **Multi-device safe** — the file carries a revision counter in its header. When another machine writes a newer revision, DataDock reloads it and tells you; it never silently overwrites a newer revision with an older one.
- Without a vault nothing changes: secrets stay encrypted at rest with the OS keychain as before.

#### 📊 Browse & edit data like a spreadsheet
- Fast result grid with **pagination, sorting and column filters**.
- **Double-click any cell to edit**, or pop open the **row detail panel** on the side.
- Stack up changes across many rows and **commit them all at once with ⌘S** — every batch runs in a transaction.
- **Bulk edit** — tick rows with the checkbox column (or select-all), then set a column to one value (or NULL) across the whole selection in a single staged, undoable change.
- **Generate SQL from a selection** — turn the ticked rows into `INSERT` or `UPDATE` statements (PK-keyed) dropped straight into a new query tab.

#### 🧱 Visual structure editor
- **Create new tables** (define columns inline) and **drop tables** — multi-select in the list, with *Ignore foreign-key checks* and *Cascade* options.
- Add / rename / drop **columns**, change types and nullability, manage **foreign keys** and **indexes** — no hand-written DDL.

#### 🔗 ER Diagram & schema visualization
- Open the **ER Diagram tab** from the menu (or `⌘K` → *ER Diagram*) to get an interactive visual map of every table, column, primary key and foreign-key relationship in your schema.
- **Dependency explorer** — right-click any table → *Dependencies…* to see exactly what it **references** and what **references it** (the foreign keys that block a drop), and click through to any related table.
- **Hierarchical layout** — parent tables (referenced by FK) appear above their dependent children, organized into clean labelled rows. **Re-layout** button resets everything back to the hierarchy at any time.
- **Drag** any table card to rearrange freely after the initial layout.
- **⊞ Fit** scales and scrolls the view so the whole diagram is visible at once.
- **Zoom in / out** with `⌘ +` / `⌘ −`, `⌘`-scroll the mouse wheel, trackpad pinch, or the toolbar `−` / `＋` buttons. Range: 15 % – 300 %. The zoom percentage is always shown and clicking it resets to 100 %.
- PK and FK column badges; smooth Bézier edges connect related tables with smart top/bottom routing for vertically stacked cards.

#### ⚙️ Settings (⌘,)
- **AI Providers** — add keys for Anthropic, Google, Mistral or xAI (Grok), or point at a local **Ollama** server (no key needed); pick the active provider and model, and **Test** the connection.
- **Appearance** — dark / light / follow-system mode, a colour preset per mode (or a custom theme built from seven base colours), interface and code fonts, icon set and weight, interface scale (zoom), comfortable/compact row density, and the default page size.
- **Vault** — create or open an encrypted `.ddvault` file, change its passphrase, toggle Touch ID unlock for this Mac, set the idle auto-lock, or lock right away.
- **About** — a little love from [Devium](https://devium.be/): built with a smile for everybody. 🙂

#### 🎨 Comfortable to live in
- **Themes** — seven dark and five light colour presets, or a custom palette; bundled fonts (Inter, Geist, IBM Plex, Source Sans, Manrope, DM Sans, Space Grotesk; JetBrains Mono, Geist Mono, Fira Code, Source Code Pro, IBM Plex Mono) and five icon sets (Lucide, Tabler, Phosphor, Heroicons, Material), all remembered between sessions.
- **Automatic updates** — DataDock checks GitHub Releases on launch; when a newer version is out you get a *"New version — Update now"* prompt that downloads and installs it in place (or *Check for Updates…* from the app menu anytime).
- Collapsible sidebar and table list to maximize screen for data.
- **Command palette (⌘K)** — fuzzy-search connections, tables and actions from anywhere in the app. Jump to any table, open a query tab, switch themes, open the ER diagram — all without touching the mouse. Navigate with ↑↓, confirm with ↵, dismiss with Esc.

#### 🧰 Query, your way
- Multi-**tab** workspace — open a tab per table, plus scratch SQL/Flux tabs. Your open tabs are **remembered per connection** and reopen automatically the next time you connect.
- Real SQL editor (CodeMirror) with syntax highlighting and **⌘↵ to run**.
- **Schema-aware autocomplete** — table and column names from the connected database, right as you type.
- **Undo / redo** of pending row edits (⌘Z / ⌘⇧Z) and **query history** to re-run past statements.
- **Saved queries / snippets** — star a query to keep it in a reusable library.
- **AI SQL assistant (✨)** — describe what you want in plain English and get a ready-to-run query for your dialect (schema-aware), **explain** an existing query in plain English, or **fix it with AI** when it errors.
- **Chat with your data (✨ Chat)** — ask questions in plain English; the assistant runs **read-only** queries against the live database and answers from the real results, showing exactly which queries it ran. Available per connection (`⌘⇧A` or ⌘K → *Chat with Data*).
- **Bring your own AI** — choose between **Anthropic (Claude), Google (Gemini), Mistral, xAI (Grok)** or a local **Ollama** server, each with your own model. Keys are encrypted with your OS keychain and never leave the main process.
- **Visual EXPLAIN (◧)** — turn a query plan into an interactive, collapsible tree with estimated row counts and cost per node (PostgreSQL & SQLite).

#### 📦 Import & export
- Export a result, a table, or a **whole database** to **CSV, Excel, JSON, SQL or zipped SQL**.
- **Result → new table (⤒)** — persist any query or table result as a brand-new table in one click; column types are inferred from the data and names sanitized to safe identifiers.
- Full-database dumps let you choose **per table**: structure, data, both, or skip.
- Import **`.sql` scripts** and **CSV → table**.

#### ⇄ Environment diff
- Compare two connections (e.g. **Production vs Staging**) side by side and see exactly what drifted: **missing tables**, **different columns**, **different indexes**, and **different data** (row counts).
- Each check is **optional** — tick Columns / Indexes / Data independently. Because production data normally differs everywhere, **data comparison is off by default and opt-in per table**, so you only flag the reference/config tables you actually care about.
- Per-table drill-down with column- and index-level detail, an "only differences" filter, and a jump to the full row-level **Data Diff**.

#### 🎭 Data masking / anonymization
- The whole-database export is a **two-step wizard**: pick what to dump, then **anonymize** any column of any table.
- Choose a **faker-backed generator per column** — fake email, full/first/last name, phone, address, city, country, company, IBAN, credit-card, UUID, and more — with **smart guesses pre-filled** from column names (`email → fake email`, `firstname → fake name`, …).
- Masking is **deterministic**: the same source value always maps to the same fake value, so duplicated values stay consistent and IDs/keys are left untouched by default — letting you **safely copy production data into a local database** for development.

#### 🔍 Visual data explorer
- **Click-through foreign keys** — FK cells in the grid render as links; click the `→` to jump straight to the related row (filtered), then keep chaining through relationships.
- **Record Explorer** — right-click any row → *Explore record* for a focused, one-record-at-a-time view that walks both directions (parent records and "referenced by" children) with a **breadcrumb trail**.
- **Related records** — right-click any row → *Related records* for a single aggregated overview of **everything connected to one record** across every related table (the parents it references and the children referencing it), each grouped with a live count. Expand any related row **in place** to drill deeper through the relationship graph — no more hunting table by table to assemble the full picture of a user, project or order.

#### 📈 Performance dashboard
- Open **Database → Performance** (`⌘⇧P`) for a themed dashboard built from your query history: **query-volume chart**, **slow-query monitor** (grouped by query shape, with a configurable threshold), **heuristic index recommendations**, **connection-pool diagnostics** and a **storage-by-table** breakdown.

#### 📈 Analytics module
- A **dedicated Analytics area** (open from the connection header, **Database → Analytics** `⌘⇧A`, or `⌘K` → *Analytics*) — separate from the table/query/schema views, focused entirely on visualizing your data.
- **Datasets** — reusable sources built from a **table, view or saved SQL query**. Define once, reuse across charts.
- **Visual chart builder (no SQL required)** — pick a dataset, a measure (`count` / `sum` / `avg` / `min` / `max`), a group-by dimension with optional **time bucketing** (day · week · month · quarter · year) and an optional **split series**; DataDock generates the right aggregation SQL per engine and shows a **live preview**. Render as **bar, horizontal bar, line, area, pie, donut, KPI card or table** (powered by Apache ECharts).
- **Drag-and-drop dashboards** — assemble charts onto a **resizable 12-column grid** (à la Power BI / Grafana): drag a chart's title bar to move it, drag the corner to resize, and the layout saves automatically.
- **KPI cards** — single headline numbers (*"Sales this month → €55,320"*) from any aggregate (`sum` / `avg` / `count` / …), each with an optional **icon** — perfect for an at-a-glance metrics row.
- **Saved metrics** — define a measure **once** (e.g. *"Total revenue"* = `SUM(amount)`, with currency/percent formatting and an icon) and **bind KPI cards and charts to it**. Edit the metric and every chart using it updates. Metrics show their live value in the hub and the AI can create/bind them.
- **Dashboard filters** — add interactive **text, equals or date-range** filters above a dashboard; they apply to **every widget whose dataset has that column** (column-aware, so mixed-dataset boards just work) and re-query instantly.
- **Drill-through** — **click any bar / point / slice** to open the **underlying rows** behind that data point (bucket- and series-aware), so you can go from a number straight to the records.
- **Pivot tables** — a **rows × columns cross-tab** widget: pick a row dimension and a column dimension and DataDock builds the matrix with **row, column and grand totals** — click any cell to drill into its rows.
- **Realtime dashboards** — set an **auto-refresh interval** (5s · 15s · 30s · 1m · 5m) per dashboard for live, always-current boards.
- **Reports & export** — export any chart's data to **Excel / CSV / JSON**, or export a whole **dashboard to PDF** (a clean, paginated report with the current filter values in the header).
- **Scheduled reports** — schedule a dashboard to **auto-export to Excel** (one worksheet per chart) into a folder on a cadence (hourly · daily · weekly · custom), with a desktop notification on each run. Runs in the background while DataDock is open and the connection is active.
- **Instant Visualization** — any query result has a **Table / Chart toggle**; one click auto-detects the axes and draws a chart (switch bar/line/area/pie on the fly).
- **Build & edit with AI** — describe what you want in plain English (*"a sales overview dashboard"*) and the assistant designs the datasets, **metrics**, charts and a laid-out dashboard for you (right per-engine SQL: joins, top-N, time bucketing). It's **stateful** — ask it to *"fix the revenue chart"* or *"add a KPI for total orders"* and it **edits the existing chart/dashboard in place** instead of creating duplicates. Powered by your configured provider (Claude · Gemini · Mistral · Grok · Ollama).
- Datasets, metrics, charts, dashboards and schedules are **saved per connection**, and open tabs reopen with your workspace.

#### 📨 Redis & realtime queue viewer
- Open **Tools → Redis Queues** (or `⌘K` → *Redis Queues*) for a **live, Horizon-style dashboard** of every queue on the connection — refreshing every couple of seconds.
- **Framework-agnostic auto-detection** — recognizes **Laravel / Horizon, BullMQ / Bull, Sidekiq, Python RQ and Celery**, and falls back to a **generic** detector for any list/sorted-set that looks like a queue. No matter the language, you get the insight.
- **Live server header** (memory · clients · ops/sec · cache hit-rate · keys · uptime) and **realtime sparklines** for throughput and total pending jobs.
- **Per-queue cards** show **pending · active · delayed · failed · completed** counts with a framework badge; click any count to **drill into the jobs** — parsed name, attempts, exception and full payload — and **Remove** a stuck job or **Purge** a whole state.
- The data side works like any other engine: keys grouped by prefix, a value viewer for every type, raw-command editor, and **read-only safe mode** that blocks mutating commands.

#### 🌐 Replication topology monitor
- **Group connections into a named replication set** and assign each a role (**primary · replica · arbiter**) — then watch the whole set live from one screen.
- **Visual topology** — primary on top, replicas below, connected by **animated links colour-coded by lag** (green / amber / red against thresholds you set), with a **health dot** on every node.
- **Lag-trend sparklines** — each replica card draws a rolling history of its lag, so you can see whether it's holding steady or **drifting**, not just the instant value.
- **Threshold alerts** — opt-in desktop notifications fire the moment a node goes **unreachable** or its lag turns **critical**, even when the panel isn't in focus.
- **Per-engine status, normalized** — DataDock reads each node's own replication view: **PostgreSQL** (`pg_stat_replication` / `pg_last_wal_replay_lsn`), **MySQL** (`SHOW REPLICA STATUS` + connected replicas), **MongoDB** (`replSetGetStatus` optime lag) and **Redis** (`INFO replication`). Replica-side lag, byte/optime distance and the engine-detected role are surfaced per node.
- **Managed-cluster detection** — nodes on **Amazon RDS / Aurora**, **MongoDB Atlas**, **repmgr** or MySQL Group Replication are detected and badged (the groundwork for safely refusing future topology actions on orchestrated clusters).
- **Honest about reality** — nodes you lack privilege on (e.g. missing `pg_monitor` / `REPLICATION CLIENT`) show a clear *"no status"* state rather than a fake green, MySQL's notoriously unreliable seconds-behind is flagged, and a node whose **engine-reported role differs from the one you assigned** gets a ⚠ warning.
- **Auto-refreshing** (2 s – 30 s, pausable) like the Redis queue dashboard, with **Connect all** to bring the set online and **click any node to jump straight into its full DataDock workspace**.
- **✦ AI advisor** — one click hands the live snapshot to your configured AI provider (Claude · Gemini · Mistral · Grok · Ollama), which **explains what's wrong, the likely cause and the exact *advisory* commands** to investigate. It diagnoses; you decide and run — and it won't recommend a manual failover on a managed cluster.
- Read-only **monitoring & advice** by design — DataDock executes nothing and has no promotion/failover buttons (issuing those directly would fight orchestrators like Patroni/RDS); the focus is seeing and understanding your topology clearly and safely.

#### 🛠️ Server tools
- Built-in **Databases** (create/drop), **Users & Roles**, and **Process List** (with kill).
- **Table sizes** (`⌘K` → *Table Sizes*) — row counts and on-disk size per table, largest-first with inline size bars; click any table to open it.

</details>

---

## 📸 Screenshots

| | |
|---|---|
| **Connections** — projects, environments & connections | **Data grid** — pagination, filters & inline editing |
| ![Connections](docs/screenshots/01-connections.png) | ![Data](docs/screenshots/02-data.png) |
| **Structure editor** — columns & foreign keys | **SQL editor** — multi-tab, highlighted, ⌘↵ to run |
| ![Structure](docs/screenshots/03-structure.png) | ![Query](docs/screenshots/04-query.png) |
| **Export** — whole DB, per-table structure/data | **SSH tunnel** — key / password / agent auth |
| ![Export](docs/screenshots/05-export.png) | ![SSH](docs/screenshots/06-ssh.png) |
| **Autocomplete** — schema-aware table & column names | **Analytics** — no-SQL builder, saved metrics & scheduled reports |
| ![Autocomplete](docs/screenshots/07-autocomplete.png) | ![Analytics](docs/screenshots/08-analytics.png) |
| **Dashboards** — drag-and-drop KPIs & charts, filters, drill-through, realtime | **Replication topology** — live primary/replica lag & node health |
| ![Dashboard](docs/screenshots/09-dashboard.png) | ![Topology](docs/screenshots/10-topology.png) |

---

## 📥 Installing

> ### ⚠️ Heads up: you may see a security warning on first launch
>
> DataDock isn't **code-signed / notarized yet**, so macOS (Gatekeeper) and Windows (SmartScreen) may warn that the developer is unidentified when you install it. **It's safe** — this only means the installer doesn't carry a paid signing certificate yet.
>
> - **macOS:** if you see **_"DataDock.app is damaged and can't be opened"_**, that's macOS quarantining an unsigned download — not real damage. Drag DataDock into **Applications**, then run this once in **Terminal**:
>   ```bash
>   xattr -cr /Applications/DataDock.app
>   ```
>   Now open it normally. _(On some Macs the simpler right-click → **Open** → confirm also works, but the command above is the reliable fix for the "damaged" message.)_
> - **Windows:** click **More info → Run anyway** on the SmartScreen prompt.
>
> **Code signing and notarization are actively in the works** and coming in an upcoming release — at which point installs (and automatic macOS updates) will be warning-free. Sorry for the extra click in the meantime — thanks for bearing with us! 🙏

---

## 🚀 Getting started

> Requires **Node.js 24+**.

```bash
# 1. Install dependencies
npm install

# 2. Run in development (hot reload)
npm run dev

# 3. Build the production bundle
npm run build
```

> **macOS note:** SQLite uses a native module (`better-sqlite3`) compiled for Electron. If you hit a build error about missing C++ headers, reinstall the Command Line Tools: `xcode-select --install`.

> **`Error: Electron uninstall` on `npm run dev`?** The `electron` package downloads its ~100 MB binary in a `postinstall` step that can be skipped (e.g. if `npm install` ran with `--ignore-scripts`, or the download failed). Fetch it manually, then carry on:
> ```bash
> node node_modules/electron/install.js   # download the Electron binary
> npm run rebuild                          # recompile better-sqlite3 if SQLite errors
> ```

---

## ⌨️ Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open command palette |
| `⌘,` / `Ctrl+,` | Open settings |
| `⌘⇧L` / `Ctrl+⇧L` | Lock the vault |
| `⌘⇧A` / `Ctrl+⇧A` | Chat with your data |
| `⌘T` / `Ctrl+T` | New query tab |
| `⌘↵` / `Ctrl+↵` | Run query |
| `⌘S` / `Ctrl+S` | Commit pending row edits |
| `⌘B` / `Ctrl+B` | Toggle sidebar |
| `⌘W` / `Ctrl+W` | Close tab |
| `⌘Z` / `Ctrl+Z` | Undo pending row edit |
| `⌘⇧Z` / `Ctrl+⇧Z` | Redo pending row edit |
| `⌘+` / `⌘−` *(ER Diagram)* | Zoom in / out |
| `⌘0` *(ER Diagram)* | Reset zoom to 100 % |
| `⌘`+scroll *(ER Diagram)* | Zoom around cursor |

---

## 🧩 Tech stack

**Electron** · **Vue 3** · **TypeScript** · **Pinia** · **CodeMirror 6** · **electron-vite**  
Drivers: `pg`, `mysql2`, `better-sqlite3`, `mssql`, `oracledb` (thin mode), `mongodb`, `ioredis`, `@influxdata/influxdb-client`, `@duckdb/node-api`, `@clickhouse/client`, `snowflake-sdk`, `@google-cloud/bigquery` · Tunneling: `ssh2`  
AI: `@anthropic-ai/sdk` + `openai` (OpenAI-compatible endpoints for Gemini, Mistral, Grok & Ollama)

---

## 🗺️ Roadmap

### ✅ Shipped

| Area | Highlights |
|---|---|
| 🗄️ **Connections** | Workspaces → projects → environments hierarchy · workspace switcher · duplicate · **one-click engine presets** (Postgres · MySQL/MariaDB · SQL Server · Mongo · Redis · SQLite) · read-only safe mode (with timed 15-min write-unlock) · production banners · export / import (secrets stripped) |
| 🔒 **Vault** | Encrypted portable `.ddvault` (AES-256-GCM · scrypt passphrase) holding the catalog, SSH profiles, AI keys and MCP token · create / open on another Mac · change passphrase · **Touch ID unlock** (per-Mac keychain key, passphrase fallback) · lock screen on launch · auto-lock on idle, sleep and screen lock · revision-aware reload when another device writes the file |
| 📊 **Data editing** | Spreadsheet grid (paginate · sort · filter) · inline + row-detail editing · transactional commit · bulk edit · duplicate row · generate INSERT/UPDATE · undo / redo · **soft-delete recovery** (find & restore rows hidden by `deleted_at` / `archived_at` / `removed_at`) · **time-travel row history** (right-click a row → Row history: a timeline of every edit you've made to it, with before→after diffs and one-click restore of earlier values) |
| 🔗 **Explore** | Click-through FK navigation · record Explorer · related-records overview (everything linked to one record, drill-down) · ER diagram (drag · zoom · fit · export SVG/PNG) · dependency explorer · universal search (find any value across every table, with per-connection table exclusions) |
| 🧱 **Schema** | Create / drop tables · column · type · nullable · FK & index editing · **environment diff** (tables · columns · indexes · data, with optional checks) · schema diff · data diff · data generator · migration-script generator (diff → `ALTER`) |
| ⌨️ **Query** | Multi-tab SQL/Flux editor · schema-aware autocomplete · **snippet autocomplete** (type a saved query's name to expand it) · inline SQL lint hints · query variables · history · saved snippets · formatter · EXPLAIN + Visual EXPLAIN · **query-plan regression alerts** (captures a cost baseline the first time you view a query's plan, then flags it when the optimizer's estimate worsens) · transaction mode · **multiple result tabs per run** (a script with several statements shows one result set per statement) · **visual execution-time history** (per-query duration bars, fast→slow colour-coding, avg/slowest summary) · **per-connection query bookmarks** (save schema-specific queries to a connection, from the editor toolbar) |
| ✨ **AI** | Multi-provider (Claude · Gemini · Mistral · Grok · Ollama) · NL→SQL · explain · fix-with-AI · chat-with-your-data dock · AI-built analytics dashboards · **AI test-data generation** (realistic, coherent rows from a prompt — right-click a table → Generate data) · **AI schema docs** (one-click plain-English purpose for every table in the Documentation generator) · **streaming chat responses** (the assistant's answer renders token-by-token on Claude; other providers reply at once) |
| 📈 **Insights** | Performance dashboard (slow queries · index hints · index-health scan · pool stats · storage growth over time) · table-size analyzer · column-usage search |
| 📊 **Analytics** | Dedicated analytics area · reusable datasets (table / view / saved SQL) · no-SQL visual chart builder (aggregations · time bucketing · series) · bar / line / area / pie / donut / table / **pivot** + **KPI cards with icons** via ECharts · **reusable saved metrics** (bind cards/charts to one definition) · **drag-and-drop resizable dashboards** · **dashboard filters** (text / equals / date-range, column-aware) · **drill-through to underlying rows** · **realtime auto-refresh** · **chart data → Excel/CSV/JSON**, **dashboard → PDF** and **scheduled Excel reports** · instant one-click charts from any query result · **AI that builds *and edits* dashboards/charts/metrics in place** from plain English |
| 📨 **Redis & queues** | Prefix-grouped key browsing · value viewer (string · hash · list · set · zset · stream) · raw-command editor · realtime queue dashboard with framework auto-detect (Laravel/Horizon · BullMQ · Sidekiq · RQ · Celery) |
| 🌐 **Replication topology** | Group connections into a replication set with primary/replica/arbiter roles · **live topology view** with lag-coloured links & node-health badges · **lag-trend sparklines** · **threshold desktop alerts** (node down / critical lag) · **managed-cluster detection** (RDS · Aurora · Atlas · repmgr · Group Replication) · **✦ AI advisor** (diagnoses lag/health + advisory commands, refuses manual failover on managed clusters) · normalized per-engine status (Postgres · MySQL · MongoDB · Redis) · privilege-aware "no status" + role-mismatch warnings · auto-refresh · click-through to any node — read-only monitoring & advice (no failover) |
| 📄 **Docs** | One-click Markdown documentation generator — every table, column, key & index (Database → Documentation, `⌘⇧D`) · **per-table notes / comments** (right-click a table → Add note; shown in the list & above the data) — stored locally |
| 📦 **Import / export** | CSV · Excel · JSON · SQL · whole-DB dump (per-table) · streaming exports · result → new table · import SQL / CSV · **clone schema → local SQLite** (copy any database's structure, optionally with data, into a portable `.sqlite` file) |
| 🛟 **Safety** | **Database snapshots** — one-click labeled restore points (full structure + data dump per connection) · restore replays the snapshot with a type-the-connection-name confirmation · blocked on read-only connections · **dangerous-query confirmation** (UPDATE/DELETE without WHERE · TRUNCATE · DROP prompts before running) |
| 🎭 **Data masking** | Anonymize columns with faker on export (deterministic) — safely copy production into local databases |
| 🔐 **Platform** | SSH tunneling · OS-keychain secrets · dark / light themes · command palette · packaged installers (dmg · exe · AppImage) · in-app auto-update from GitHub Releases |

### 🚧 On the roadmap

| Area | Planned |
|---|---|
| 🔏 **Signed installers** | Code-signing & notarization for macOS and Windows so installers run **without security warnings** (and macOS auto-updates install in place) — **in progress** |

### 🗄️ Database engines

Already covers **≈80–90%** of typical use; more on the way.

| Engine | Status |
|---|:--:|
| PostgreSQL · MySQL / MariaDB · SQLite · SQL Server · **Oracle Database** · MongoDB · **Redis** · InfluxDB | ✅ Supported |
| **CockroachDB · TimescaleDB · Amazon Redshift** — ride on PostgreSQL support | ✅ Supported |
| **DuckDB · ClickHouse · Snowflake · Google BigQuery** | ✅ Supported |
| Apache Cassandra · ScyllaDB · DynamoDB · SurrealDB · Trino · Firebird · libSQL · TiDB | 💡 Exploring |

---

## 📄 License

**MIT** — free to use, fork and adapt. The only condition is that the copyright
notice crediting **Devium** stays in copies and derivative works, so we get
credit wherever DataDock is used. See [`LICENSE`](LICENSE).

---

<div align="center">

<br/>

<a href="https://devium.be/">
  <img src="docs/devium-logo.png" alt="Devium" height="56" />
</a>

### Made by **[Devium](https://devium.be/)**

DataDock is built by **Devium** and offered **completely free of charge**.  
We build software we'd want to use — and share it.

[**devium.be**](https://devium.be/)

</div>
