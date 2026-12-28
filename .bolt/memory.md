# Project memory

## Product intent & audience

- CivicLens AI: civic issue reporting & infrastructure management platform connecting citizens with municipal authorities; real-time tracking, mapping, analytics.
- Two primary audiences: citizens (report issues, track status) and administrators (manage reports, users, analytics). Framework: Vite + React.

## Brand personality & voice

- Premium, professional civic-tech tone: trustworthy, transparent, modern — not bureaucratic.
- Demo/simulated features must be clearly labelled as demonstration (demo map, simulated AI, generated analytics).

## Visual design & UX direction

- Tailwind CSS + lucide-react icons; avoid installing extra UI/icon packages unless necessary (per `.bolt/prompt`).
- Admin console uses a dark navy sidebar with a professional analytics layout; public site has a polished landing hero with animated smart-city visual.
- Reusable UI patterns: IssueCard, StatCard, StatusBadge/PriorityBadge, ReportTimeline, FilterPanel, ChartCard, NotificationPanel, ImageUploader, LocationPicker.
- Responsive throughout: desktop-first premium experience, proper tablet layouts, mobile-friendly nav, responsive tables/charts, loading skeletons, empty/error states, success notifications, form validation, accessible controls, confirmation dialogs. No dead buttons.
- Issue cards and responsive layout were explicit early requirements.

## Decisions, constraints & rationale

- Mapbox GL JS integration prepared but optional: reusable `CivicMap`, `MapMarker`, `IssuePopup`, `MapFilters`; token read from `VITE_MAPBOX_ACCESS_TOKEN` env var — never hardcoded or invented. Missing token → attractive labelled demo/placeholder map state, never blank. Map logic isolated in `mapService`. Fictional sample coordinates.
- Centralized demo data architecture (no per-page hardcoded data): `mockData.ts`, services (`authService`, `reportService`, `notificationService`, `aiService`, `mapService`); typed entities: Report, User, Notification. Shared store persisted via localStorage; services abstract storage for later Supabase swap.
- Connected demo behavior is critical: citizen submission propagates to My Reports, admin table, map, dashboard stats, and generates a notification; admin updates propagate to citizen view, status history, and notifications. Status history entry on every update.
- Report statuses: Pending, Under Review, In Progress, Resolved, Rejected. Priorities: Low, Medium, High, Critical.
- All charts use Recharts with shared demo data; analytics labelled as demonstration data until real reports connected.
- No real production credentials (Gemini, Supabase service-role, Cloudinary, private APIs); external integrations (Supabase auth/DB, Gemini via secure backend, Cloudinary uploads, n8n webhooks) kept as prepared service interfaces with real calls disabled until configured. Demo auth only — clearly labelled, no password needed; future integration replaces service implementations, not the frontend.
- Project structure: `src/{components/{common,ui,reports,maps,dashboard},layouts,pages/{public,auth,citizen,admin},services,data,hooks,types,utils}`; `@/` path alias. Avoid monolithic components.
- Privileged role management kept separate from ordinary user profile editing.
- Priority order: structure → premium design → pages → navigation → connected demo → responsiveness → maintainability.

## Open questions & assumptions

- Real Mapbox token, Supabase backend, Gemini AI, and Cloudinary uploads are not yet configured; all currently simulated/labelled as demo.
- Geographic clustering and heatmap are architecture-ready but not yet implemented with a real map provider.
- Average resolution time metric only computed where sample data supports it.
- Assumption: demo data volume is sufficient to exercise all pages, filters, charts, and pagination; settings page includes a "reset demo data" action for clearing persisted state.