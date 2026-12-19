# Global Palace Hotels & Banquets — Hotel Management System

## Product direction
This project is a browser-delivered implementation of a desktop-style hotel ERP, using IDS Next FortuneNext as the primary product reference. The goal is to reproduce the practical application structure, compact operational density, navigation conventions, and module workflows as closely as the available public references and owner-provided screenshots allow, while using original project code and assets.

Do not replace this direction with a generic modern SaaS dashboard. FortuneNext desktop is the visual and interaction reference. Research FortuneNext 9.0 workflows first; where reliable newer-version screen details are unavailable, use documented FortuneNext 7.0 patterns and clearly mark inferred behavior.

## Reference implementation notes
- Orange application title bar with property, business date, time, and signed-in user.
- Pale beige left navigation with expandable operational sections.
- Central Front Office function launcher.
- Right-side Last Used list.
- Bottom application action/status strip.
- Room Status is a separate operational window and is not the first screen after login.
- FX Front Desk is a distinct cloud/mobile product and must not be mistaken for the FortuneNext desktop UI.

## Current implementation status
- Secure Supabase email/password authentication integration is retained.
- Authenticated routes are protected.
- IDS-inspired desktop application shell and expandable Front Office navigation are being implemented.
- Front Office function launcher is present.
- Menu entries not yet connected are explicitly staged; they are not working workflows.
- Clean demo baseline: 40 synthetic physical rooms, no guests, reservations, housekeeping tasks, charges, or occupancy.
- Demo business date uses Asia/Karachi.
- Room numbering and room-type mapping remain placeholders pending owner confirmation.

## Login and credentials
Authentication uses Supabase Auth; no password or reusable default credential is committed to this repository. The initial staff login must be provisioned in the connected Supabase project by the owner/administrator. A dedicated User ID alias can be added once secure account mapping is configured. Do not expose credentials through client-side environment variables or source code.

## Known hotel rules
- Exactly 40 physical rooms.
- Known room type codes: STT = Triple, DLX = Deluxe King, DTQ = Twin Queen, STW = Twin.
- Suite is a sellable configuration, not an additional physical room.
- Complete room-number/type mapping, suite pairings, capacities, rates, taxes, and policies require owner confirmation.
- Banquet venues: Mansion, Grand Mark, Castle.
- Billing labels: Self Payment, RO BTC, BTC All, RM BTC. Their exact posting/routing rules remain to be confirmed.

## Development and validation
- Package manager: Bun (lockfile is committed).
- Run checks: `bun install --frozen-lockfile`, `bun run test`, `bun run build`.
- Development server: `bun run dev`.
- CI workflow: `.github/workflows/phase1-check.yml`.

## Next milestones
1. Complete and review the IDS-style login and main application shell.
2. Implement the Registration workflow after researching its actual FortuneNext sequence and controls.
3. Continue with the next Front Office modules in the sequence established by reference research.
4. Implement the Room Status window using the owner's supplied screenshot as its visual reference.
5. Add printing templates only after the owner supplies the real print examples.

This remains a review prototype, not a production-ready PMS. Do not use it for live guest or payment data.
