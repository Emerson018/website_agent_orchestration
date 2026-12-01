---
version: 1
slug: "src-pages-bookingpage-jsx"
primary_target: "src/pages/BookingPage.jsx"
related_targets: ["src/components/reserva/ReservaWidget.jsx","src/components/reserva/BoardingPass.jsx"]
---

# Marcianos booking page

Mode: Operate (a guest reserves a table in under a minute). Public page, embeddable later in the restaurant's landing page: no photos, prices or sales copy. Reservations confirm instantly; groups of 6+ become a pre-reservation the owner confirms. Capacity per slot counts reservations (tables), not people. The logo will change, so nothing in the look depends on it. Full browser width, not a phone column. The user pinned a six-tone slate palette (#06141B, #11212D, #253745, #4A5C6A, #9BA8AB, #CCD0CF) and a neumorphic control reference (soft extruded keys, pressed-in selections, knob with a dot ring, inset search field, toggle, raised card); the earlier dusk direction is replaced.

## Direction contract
THESIS: every choice is a physical control moulded from the page itself: keys stand out of the same slate surface and sink in when chosen, so the booking feels pressed into place; refuses flat bordered boxes and generic pill buttons.
OWN-WORLD: one slate ground #CCD0CF that every control is moulded from (white highlight top-left, #4A5C6A shadow bottom-right); chosen = pressed in and filled #253745 with #CCD0CF text; primary action raised #11212D; ink #06141B, secondary text #253745, #4A5C6A only for icons and details, #9BA8AB for unlit dots and grooves. Rounded 18px keys (the confirm key too: a dark key of the same keyboard, never a pill), circles for people, inset fields, a knob with a dot ring for groups of 6+, grooves instead of flat rules. Nunito (self-hosted, soft terminals, even-width figures), rank by weight. Only the palette's six tones plus white highlights.
STORY: the guest sets people on round keys, presses a day card, reads each time's free tables as a row of lit dots (a short legend says what a dot means), presses a time, types into sunken fields, flips the notes toggle if needed, and presses the raised confirm; the confirmation is one raised card.
FIRST VIEWPORT: full-width 1120px column on the slate ground; title and one line; six round people keys; the week as raised day cards; time keys in a grid, each with a dot row of free tables (the knob's dot ring); name and WhatsApp as sunken fields side by side; a raised summary bar with the dark confirm key, sticky at every width.
FORM: user-pinned palette and control reference beat the roll (assigned index 5, not built); seed:a5c2dd951da91b62
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
