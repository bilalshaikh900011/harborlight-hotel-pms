# Global Palace Hotels & Banquets — PMS

Phase 1 foundation is being developed on the `phase-1-foundation` branch. The existing `main` branch and Lovable project are not modified by this milestone.

## Phase 1 scope
- Branded application shell and protected routes.
- Supabase Auth sign-in flow (requires the project's configured Supabase environment and owner-provisioned staff account).
- Front-office navigation and responsive shell.
- Pakistan business-date display using `Asia/Karachi`.
- A clean synthetic 40-room starting inventory.
- Dashboard KPIs calculated from the same demo selectors.
- Demo data is intentionally empty: zero reservations, guests, check-ins, check-outs, folio charges, payments and housekeeping tasks.

## Important demo boundaries
- Room numbers 101–410 and room-type distribution are synthetic layout placeholders only; they are not confirmed hotel inventory.
- The room type codes are DLX, STW, DTQ and STT. Suite configuration is not enabled.
- No real guest or payment data is present.
- No reservation, cashiering or night-audit transaction is claimed to be complete in Phase 1.
- The login screen does not contain a default password. The owner must provision the first staff account securely in the connected Supabase Auth environment and assign the admin role through the supported role-management process.
- This branch is a review build. Demo reset and production-data separation will be implemented before transactional workflows are introduced.

## Next milestones
1. Finish and validate the app shell, authentication and system foundation.
2. Reservation-first Front Office workflow with unassigned-room booking and overbooking forecast.
3. Room assignment, room moves, check-in/out and housekeeping.
4. Folios, cashiering, company accounts and settlement routing.
5. Night audit, reports, banquets/POS integration and operational controls.

## Run locally
Install Node.js (LTS), then:
```sh
npm install
npm run dev
```
A configured Supabase URL and publishable key are required by the current authentication integration. Do not put service-role keys or passwords in client-side source.
