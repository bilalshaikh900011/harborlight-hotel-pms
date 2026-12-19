# Harborlight Hotel PMS

Build a professional Hotel Property Management System (PMS) for a 40-room hotel, inspired by the operational depth and practical workflows of IDS Next, but do NOT copy IDS Next screens, branding, assets, or proprietary design. NextTech/NextERP was mentioned only as background knowledge and must NOT be used as a design or feature template. The product direction is: IDS-level operational completeness + a fresh, clean, contemporary, highly usable professional UI designed from first principles.

PRODUCT PRINCIPLES
- Desktop-first responsive web app, also usable on tablets.
- Premium enterprise hospitality software aesthetic: clean light neutral surfaces, restrained navy/charcoal/teal accent, excellent typography, compact but readable information density, clear hierarchy, consistent spacing, aligned tables, practical status colors, crisp icons, accessible contrast.
- No flashy gradients, oversized marketing cards, generic SaaS landing page look, MLM/crypto styling, excessive whitespace, or decorative clutter.
- Optimize for front-desk speed: quick actions, keyboard-friendly forms, searchable/filterable tables, persistent filters/sort/view state, clear validation, useful empty/loading/error states, toast feedback, confirmation for destructive actions.
- Use reusable components, consistent design tokens, maintainable architecture and clean TypeScript. Do not use fake functionality that appears operational; clearly mark demo data and incomplete integrations.
- All labels and architecture should support multilingual localization, with English as initial UI language and a future Urdu language option. Avoid hardcoding text throughout components; centralize strings.
- Use the strongest available reasoning/coding model for the implementation; prioritize correctness, accessibility, maintainability and functional workflows over speed or visual gimmicks.

INITIAL MILESTONE (BUILD THIS NOW)
1) Secure login screen with username/email + password, show/hide password, validation, remember-me only if safely supported, forgot-password flow placeholder, and protected app routes. Use the platform's secure authentication integration if available. Do not hardcode credentials or store passwords in source code. Do not create a publicly accessible default admin password. Provide a safe admin account provisioning/reset path and explain how the owner can set the first credential. No real guest data.
2) Authenticated application shell with a left navigation rail/sidebar, top bar, hotel/date context, user menu, notifications placeholder, global search placeholder, and responsive collapse.
3) Dashboard with realistic clearly-labelled DEMO data for a 40-room hotel: occupancy percentage and occupied/vacant counts, arrivals today, departures today, in-house guests, due-in, due-out, reservations, pending tasks, today's room revenue. Include compact pie/donut chart(s) and small trend/chart visuals. KPI numbers and charts must agree with each other and be calculated from one consistent demo dataset, not unrelated hardcoded values. Include quick links/actions for Create Reservation, Room Chart, In-house, Due In, Due Out and Reports.
4) Front Office navigation structure and functional starter pages/placeholders for Dashboard, In-house, Due In, Due Out, Reservations, Create Reservation, Room Chart, Guest Profiles, Folios/Cashiering, Reports. The initial milestone may implement dashboard and navigation fully while clearly identifying remaining screens as staged modules, but no dead-looking links.
5) Room Chart first-pass layout for a 40-room property, using explicitly DEMO room records only and clearly editable seed data. Support filters/search by floor, room type, room number and status; show room number, room category, status and guest/reservation context. Keep room state/filter/sort stable when navigating back and forth.
6) Reports landing page grouped by Front Office, including In-house List, Expected Arrivals, Expected Departures, Actual Check-in, Early Bird/Manager Report, Actual Checkout History, Forecast, Tariff for the Day and FO Cashier Report. Reports should have sensible filters and export/print affordances; if a report is not implemented yet, mark it as planned rather than generating false data.

HOTEL DOMAIN RULES ALREADY KNOWN
- Exactly 40 physical rooms (do not infer 50 from an old screenshot).
- Known room type codes: STT = Triple, three separate single beds; DLX = Deluxe King / one king bed; DTQ = Twin Queen, two queen beds; STW = Twin, two separate single beds.
- Suite is NOT a separate physical room type. It is a configurable sellable suite arrangement linked to a DLX room. Known examples of potentially connected pairs are 105/106 and 205/206, but the user has not yet confirmed the complete mapping or whether every pair can be configured either way. Do not hardcode these assumptions as final inventory. Model suite connections flexibly and safely for later configuration; avoid double booking by design. For now label this configuration as pending confirmation and do not treat it as active sellable inventory.
- Do not invent the complete 40-room room-number/type inventory, exact floor layout, guest capacities, rates, tax rules, or hotel policies. Use clearly marked editable demo seed records for the visual prototype only.
- Dashboard and operational counts must come from coherent demo records. Never present demo numbers as actual hotel data.

ARCHITECTURE / SAFETY
- Use a relational data model suitable for reservations, physical rooms, room configurations, guests, folios, payments, housekeeping, audit events and reports. Keep business logic separate from UI.
- Prevent overlapping reservations and double allocation; model reservation lifecycle, room assignment, room moves, check-in/out and folio posting as transactional operations in later milestones.
- Include role/permission architecture even though initial deployment starts with one Admin user. Add audit trail concepts for sensitive changes.
- No real hotel credentials, guest names, CNIC/passport, phone numbers, payment details, or confidential hotel records. Use synthetic demo data only.
- Do not claim this is production-ready for live hotel operations yet. Clearly scope it as the first working prototype milestone.
- Add a concise project README / implementation notes describing current pages, demo data assumptions, security/auth setup, what is functional vs staged, and next development milestones.
- Before finishing, inspect and fix build/runtime errors. Make the UI polished and coherent across login, dashboard, room chart and reports.

Build the first milestone now. The user will test it in the browser and provide feedback/screenshots for iterative refinement.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3d4f9df2-f751-426b-93a3-0d5907475f8a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
