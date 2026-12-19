# Global Palace PMS — IDS FortuneNext Reference Specification

## Product direction
Build a browser-delivered application that behaves and visually reads like a traditional desktop hotel ERP. FortuneNext is the primary reference family. Do not substitute a generic modern SaaS dashboard.

## Research basis
- FortuneNext 7.0 Professional brochure: documented orange application toolbar, property/user/date context, left module navigation, central Front Office function list, right Last Used panel, and bottom action strip.
- FortuneNext 9.0 official Front Office page: room definitions/types, packages/plans/rate codes, company/agent contract rates and allocations, and Room Rack Console for block/release, stay amendments, room transfers/swaps, and room views by type/block/floor.
- FX Front Desk is a distinct cloud-native/tablet product and is not the target visual shell.

## Initial desktop shell
1. Orange application title/toolbar with property, business date, logged-in user, and module shortcuts.
2. Pale beige left module navigation.
3. White central work area.
4. Pale neutral Last Used panel on the right.
5. Bottom application action/status strip (Connect, Sys Update, HotKey, Other, Events, Last Updated, To-Do, Load Form).
6. Desktop-first dimensions with a responsive adaptation for browser review on smaller screens.

## Front Office navigation reference
- Registrations
- Reservations
- Cashiering
- Day End process
- Guest History
- House Keeping
- Reports
- Lookups
- SMS Setup
- Setup

## Front Office landing functions (7.0 brochure reference)
- Express Check-in
- Reservation Check-in
- Walk-ins
- Special Rooms Checkin
- Room Floor Plan Display
- Guest Management
- Guest Services
- Guest Photo (In-House)
- Guest Photo Reg. Card
- Guest Reg Card (Crystal)
- Invoice by Arrival
- Mask Guests
- Turn Away / Walkout Guest
- Room Instructions
- Change Rate

## Implementation honesty
- A visible menu item is not necessarily a working workflow.
- Only mark a workflow working after implementing and testing it.
- Printing templates and exact print outputs will be based on the owner's supplied examples.
- Credentials must be provisioned securely; do not commit real or reusable passwords to a public repository.
- Do not delete existing data/auth code until its dependencies and purpose have been checked.

## First milestone acceptance checks
- Login gate is preserved.
- Successful login opens the desktop-style application shell.
- Shell shows the expected titlebar, module bar, left navigation, central work area, Last Used panel, and bottom strip.
- Front Office home shows the documented operational choices.
- All menu entries that are not yet implemented are visibly treated as staged/not connected.
- No seeded guest, reservation, folio or payment data is introduced.
