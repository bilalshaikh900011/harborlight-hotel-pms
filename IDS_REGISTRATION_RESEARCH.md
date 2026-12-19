# FortuneNext Registration Module — Research Notes

## Confirmed from official IDS material
- FortuneNext Front Office covers room booking, guest registrations, guest transactions, guest services, guest history and room management.
- The FortuneNext 7.0 Front Office home screen lists these registration/arrival functions:
  - Express Check-in
  - Reservation Check-in
  - Walk-ins
  - Special Rooms Checkin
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
- FortuneNext 7.0 describes room-type and rack-based reservations, drag-and-drop check-in, multiple-room checkout, group handling, and a single Room Status window.
- FortuneNext 9.0 official Front Office material confirms guest registrations and the wider guest journey, as well as room definitions, room types, rate codes, packages/plans, company/agent contract rates and room allocations.

## Public tutorial references discovered
- IDS Training | Front Office | Express Check-in | Walk-in Check-in | Guest Management | IDS 7.0 (ImTech, 2022): https://www.youtube.com/watch?v=nqeR1MJOCbE
- How to do Group Booking & Express Check In in IDS 6.5 & 7.0 (Learn Hotel Software, 2022): https://www.youtube.com/watch?v=ZUg6jzkwhrs

The public search index exposes titles and descriptions, but the video frames and full click-by-click interaction sequence were not available through the current research interface. Do not claim that animation timing, exact popup sequence, field order, or save behavior has been verified from these videos.

## Unverified field candidates
A third-party hotel SOP mentions arrival/departure, room type, plan, billing instruction, payment mode, meal plan, market segment, business source, company/guest details, and room details. This is not an official IDS manual and may reflect one property's local setup. Treat these as candidates only; do not hardcode them as FortuneNext's exact standard form.

## Registration implementation sequence
1. Keep the main Front Office launcher and the expandable Registrations menu as the entry point.
2. Build the Registration work window in IDS-style compact desktop layout.
3. Separate the four documented entry modes: Express Check-in, Reservation Check-in, Walk-ins, Special Rooms Checkin.
4. Research and implement one mode at a time. Do not merge reservation lookup, walk-in capture, room assignment, guest profile maintenance, and check-in posting into one invented form.
5. Keep the first review build empty: no synthetic guest or reservation is preloaded.
6. Add persistence, audit trail and transactional room/reservation validation only after the screen sequence and business rules are verified.

## Reference and confidence labels
- Confirmed: directly stated in IDS official product material.
- Legacy reference: described in the FortuneNext 7.0 brochure or public 7.0 tutorials.
- Candidate only: found in third-party SOPs, not verified as standard IDS behavior.
- Pending owner evidence: exact screen images, popup sequence, printouts, field order and local billing policy.
