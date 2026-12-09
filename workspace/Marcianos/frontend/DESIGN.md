---
name: Marcianos Reservas
description: Table booking for Marcianos, Porto Alegre (the public booking page and the owner's panel), where every choice is a slate control moulded from the page itself.
colors:
  ardosia-ground: "#ccd0cf"
  ardosia-ink: "#06141b"
  ardosia-key-dark: "#11212d"
  ardosia-pressed: "#253745"
  ardosia-shadow: "#4a5c6a"
  ardosia-unlit: "#9ba8ab"
  highlight-white: "#ffffff"
  tone-verde: "#2f5a4a"
  tone-amarelo: "#c9a54a"
  tone-amarelo-ink: "#6b5212"
  tone-vermelho: "#7e3434"
typography:
  display:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "52px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\""
  headline:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "38px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline-confirmation:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline-panel:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline-compact:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  dial-numeral:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "\"tnum\""
  key-numeral-large:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "\"tnum\""
  key-numeral:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "\"tnum\""
  title:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.375
  caption:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
  micro:
    fontFamily: "Nunito Variable, Nunito, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.33
rounded:
  key-small: "14px"
  field: "16px"
  key: "18px"
  well: "22px"
  card: "26px"
  full: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  section: "40px"
components:
  key:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-pressed}"
    rounded: "{rounded.key}"
  key-hover:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-ink}"
  key-selected:
    backgroundColor: "{colors.ardosia-pressed}"
    textColor: "{colors.ardosia-ground}"
  key-people:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-pressed}"
    typography: "{typography.key-numeral-large}"
    rounded: "{rounded.full}"
    size: "64px"
  key-day:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-pressed}"
    rounded: "{rounded.key}"
    height: "84px"
  key-time:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-pressed}"
    typography: "{typography.key-numeral}"
    rounded: "{rounded.key}"
    padding: "12px 8px"
    height: "92px"
  button-primary:
    backgroundColor: "{colors.ardosia-key-dark}"
    textColor: "{colors.ardosia-ground}"
    typography: "{typography.body}"
    rounded: "{rounded.key}"
    padding: "0 32px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.ardosia-pressed}"
    textColor: "{colors.ardosia-ground}"
  input-field:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "14px 16px"
  card:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  switch-off:
    backgroundColor: "{colors.ardosia-unlit}"
    rounded: "{rounded.full}"
    width: "56px"
    height: "32px"
  switch-on:
    backgroundColor: "{colors.ardosia-pressed}"
    rounded: "{rounded.full}"
    width: "56px"
    height: "32px"
  pass-time-band:
    backgroundColor: "{colors.ardosia-key-dark}"
    textColor: "{colors.ardosia-ground}"
    typography: "{typography.display}"
    padding: "24px 24px 20px"
  panel-key:
    backgroundColor: "{colors.ardosia-ground}"
    textColor: "{colors.ardosia-pressed}"
    typography: "{typography.label}"
    rounded: "{rounded.key-small}"
    padding: "0 16px"
    height: "40px"
  panel-key-primary:
    backgroundColor: "{colors.ardosia-key-dark}"
    textColor: "{colors.ardosia-ground}"
    rounded: "{rounded.key-small}"
    height: "40px"
  panel-plate:
    backgroundColor: "{colors.ardosia-key-dark}"
    textColor: "{colors.ardosia-ground}"
    rounded: "{rounded.well}"
  status-chip:
    backgroundColor: "{colors.ardosia-pressed}"
    textColor: "{colors.ardosia-ground}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
---

# Design System: Marcianos Reservas

## Overview

**Creative North Star: "The Slate Keyboard"**

The booking page is one sheet of soft slate (#CCD0CF), and every control on it is moulded out of that same sheet. Light falls from the top left as a white highlight; shadow drops to the bottom right in the slate's own darker tone. Keys stand proud of the surface at rest and sink into it when chosen, filling with the deep pressed slate, so a finished booking reads as a row of keys pressed into place. There is no second surface colour, no photograph, no ornament: the material is the decoration.

Density is relaxed and tactile. Controls are large enough to press with a thumb (48px minimum, 64px people circles on desktop), sections breathe at 40px, and the page holds one centred 1120px column at full browser width rather than a phone strip. Type is a single rounded family, Nunito, ranked by weight and size rather than by a second face. Motion is the physics of a key: short, decelerating, never bouncy.

The world refuses flat bordered boxes and generic pill-shaped action buttons. Edges come from light and shadow, dividers are grooves cut into the surface, and the primary action is a dark key from the same keyboard.

The owner's panel (`/login`, `/admin`) lives in the same world. It is the same slate sheet, keys, wells and Nunito, tuned for a tool: smaller 40px keys with 14px corners, tighter rows, tabular figures everywhere, and status told by slate tone plus the word, never by hue.

**Key Characteristics:**
- One ground (#CCD0CF); every control is extruded from it or sunk into it.
- Selection is always pressed-in plus the #253745 fill, never shadow alone.
- Only the six slate tones plus white highlights.
- Nunito throughout, hierarchy by weight (400/500/600/700) and size.
- Grooves and wells instead of lines and borders.

## Colors

Six cool slate tones from near-black ink to the pale ground, plus white used only as the light of the relief.

### Primary
- **Pressed Slate** (`ardosia-pressed`): the colour of a chosen thing. Fills selected keys, the ON switch track, the status chip, lit availability dots, and is the hover state of the confirm key. Also the secondary text colour (7.9:1 on the ground) and, at 0.85 opacity, the placeholder colour (about 5.5:1).
- **Night Key** (`ardosia-key-dark`): the confirm key and the time band of the confirmation card. The one raised dark surface on any screen.

### Neutral
- **Slate Ground** (`ardosia-ground`): the page and every control moulded from it; also the text colour on Pressed Slate (7.9:1) and Night Key (10.6:1).
- **Deep Ink** (`ardosia-ink`): headings, labels, field text, values, error text, the focus outline (12.0:1 on the ground).
- **Relief Shadow** (`ardosia-shadow`): the cast shadow of the relief, the switch thumb's centre dot, and unlit dots inside a selected key. At 4.45:1 it never carries small text.
- **Unlit Slate** (`ardosia-unlit`): unlit availability dots and the OFF switch track. Decorative only (1.57:1); never text.
- **Highlight White** (`highlight-white`): only inside relief shadows, at 0.4 to 0.75 alpha, as the top-left light. Never a fill.

### Panel Status Tones
Three muted hues pulled toward the slate's cool, grey temperature, used only by the owner's panel (night filters, week bookings, history icons): **Sage** (`tone-verde`, #2F5A4A; 4.9:1 as text on the ground, 4.9:1 under ground text), **Ochre** (`tone-amarelo`, #C9A54A, as a fill under Deep Ink at 7.9:1; as text it darkens to `tone-amarelo-ink` #6B5212, 4.7:1) and **Brick** (`tone-vermelho`, #7E3434; 5.5:1 either way).

### Named Rules
**The Six Tones Rule.** The slate ramp plus white highlights is the whole palette. No accent hue: errors are Deep Ink with an alert icon and weight. The one exception is the panel's three status tones: its night filters, week bookings and history icons.

**The Pressed Fill Rule.** Anything chosen is pressed in and filled with Pressed Slate. Shadow change alone never signals state.

## Typography

**Display Font:** Nunito Variable (self-hosted via @fontsource-variable/nunito), falling back to ui-rounded, ui-sans-serif, system-ui
**Body Font:** Nunito Variable, same stack

**Character:** One soft-terminal rounded sans that matches the moulded keys. Hierarchy comes from weight (400 body, 500 labels, 600 titles and keys, 700 the dial number and the "últimos lugares" warning) and from size, never from a second family. Every number a guest compares (people, dates, times, dial) uses tabular figures.

### Hierarchy
- **Display** (600, 52px, line-height 1, -0.02em, tabular): the booked time in the confirmation's dark band.
- **Headline** (600, 38px from the sm breakpoint, line-height 1.25, -0.02em): the page title. Drops to **Headline Compact** (30px) on narrow screens.
- **Headline Confirmation** (600, 36px from sm, 30px below): the confirmation greeting.
- **Headline Panel** (600, 24px, 30px from sm): the panel's view titles (the day, the week, Configurações, Histórico) and dialog titles.
- **Dial Numeral** (700, 32px, line-height 1, tabular): the group size on the 6+ knob.
- **Key Numeral Large** (600, 20px): people keys from sm, and the date on day cards.
- **Key Numeral** (600, 18px, tabular): time keys, and people keys on narrow screens.
- **Title** (600, 17px): section questions ("Quantas pessoas?") and values in the confirmation card.
- **Body** (400, 16px): the intro line, field text (16px also prevents iOS zoom), the summary line (600), and the confirm label from sm.
- **Body Small** (400, 15px, line-height 1.625): explanatory notes, the chosen-value echo beside each title, the footer, secondary keys and the confirm label on narrow screens (600).
- **Label** (500, 14px): field labels, errors (600), the dot legend, the summary's next-step line, the band's date line.
- **Caption** (500, 13px): day-card weekday, dial unit, definition terms in the confirmation, the status chip (600), the copyright line.
- **Micro** (500, 12px): the per-slot note inside a time key ("últimos lugares" at 700) and the notes character counter.

### Named Rules
**The One Family Rule.** Nunito carries every role. Rank by weight and size; no display face, no uppercase tracking labels.

## Layout

A single centred column, max 1120px, padded 20px on mobile and 32px from sm. Sections (people, day, time, details) stack with 40px between them; each section is a fieldset whose title sits left with the chosen value echoed right, 16px above its controls.

People keys sit in a wrapping row (12px gaps, 20px from sm). Day cards use an auto-fit grid with a 92px minimum, so the week is one row on desktop and wraps to three columns on mobile. Time keys are a four-column grid on mobile and one row of up to eight columns from lg. Name and WhatsApp fields sit side by side from sm. The summary plate is sticky to the bottom of the viewport at every width, inset 12px on mobile and respecting the safe area. On desktop the confirmation splits into the card and a 320px side column of actions; below lg the actions stack under the card.

Spacing follows a 4px base used at 8, 12, 16, 20, 24, 32 and 40px.

## Elevation & Depth

Depth is the whole language: neumorphic relief from one light source at the top left. Everything sits on the same ground and is either raised out of it (white highlight top-left, slate shadow bottom-right) or sunk into it (the inverse, inset). There are no floating layers, no drop shadows detached from the surface, and no tonal second surface. Dark elements (the confirm key, the pressed fill) take a deeper inset when pressed.

### Shadow Vocabulary
- **Raise** (`box-shadow: -6px -6px 14px rgb(255 255 255 / 0.6), 6px 6px 16px rgb(74 92 106 / 0.42)`): cards, the summary plate, the knob face, and keys on hover.
- **Raise Small** (`box-shadow: -3px -3px 8px rgb(255 255 255 / 0.55), 4px 4px 9px rgb(74 92 106 / 0.38)`): keys at rest, the switch thumb.
- **Sink** (`box-shadow: inset 3px 3px 7px rgb(74 92 106 / 0.42), inset -3px -3px 7px rgb(255 255 255 / 0.6)`): fields, the slot placeholder well, the switch track, disabled keys, and a key while held down.
- **Press** (`box-shadow: inset 3px 3px 8px rgb(6 20 27 / 0.55), inset -2px -2px 6px rgb(74 92 106 / 0.45)`): selected keys, the ON switch, the confirm key while held down.
- **Groove** (`box-shadow: inset 1px 1px 2px rgb(74 92 106 / 0.6), inset -1px -1px 1px rgb(255 255 255 / 0.75)`): the 4px divider channel.

### Named Rules
**The One Light Rule.** Light always comes from the top left. Highlights are white at top-left, shadows are slate at bottom-right, on every raised and sunken element.

**The Same Surface Rule.** Raised and sunk elements share the ground colour; only a chosen or primary element changes fill.

Known limitation, accepted by the user's pinned reference: shadow-only edges (unselected keys, the OFF switch track) separate from the ground at under 3:1. It is offset, not excused, by the Pressed Fill Rule and by the switch thumb's centre dot.

## Shapes

Soft, generous corners that read as moulded rather than cut: fields 16px, keys and the confirm key 18px, the slot placeholder well 22px, cards and the summary plate 26px. Full circles are reserved for things that are round by nature: people keys, the knob face, availability dots, the switch, and the status chip. Nothing in this world has a border; edges are made by light.

## Components

### Keys
Every choice is a key of one keyboard.
- **Shape:** gently rounded (18px), or a full circle for people.
- **Rest:** ground fill, Pressed Slate label, Raise Small.
- **Hover (fine pointers):** lifts to Raise and the label darkens to Deep Ink.
- **Active:** sinks (Sink) and scales to 0.98.
- **Selected:** Pressed Slate fill, ground-coloured label, Press shadow. Exposed as `role="radio"` with `aria-checked`.
- **Disabled:** transparent, sunk, label struck through (full or closed time slots), not-allowed cursor.
- **Variants:** people circles (48px, 64px from sm); day cards (84px tall, weekday caption over date numeral); time keys (92px minimum, time over a dot row); secondary actions in the confirmation (48px minimum, 15px semibold label with a 20px line icon).
- **Motion:** 180ms shadow, fill and colour, 160ms transform, on the strong ease-out curve.

### Primary Key (confirm)
The one dark key: Night Key fill, ground label, 18px corners, a raise slightly deeper than other keys (shadow alpha 0.55), 48px tall with 20px sides on mobile and 56px with 32px sides from sm. Hover fills Pressed Slate; active presses in and scales to 0.98; while sending it shows a spinner at 0.85 opacity with a wait cursor. Never a pill.

### Inputs / Fields
- **Limits:** the guest's name takes at most 20 characters and the note at most 100. Each field shows a live counter ("12/20"), and the limit is enforced again before saving.
- **Style:** sunk into the ground (Sink), no border, 16px corners, 14px 16px padding, 16px Deep Ink text, Pressed Slate caret, placeholder Pressed Slate at 0.85.
- **Focus:** the sink stays and a 2px Pressed Slate ring is added outside it.
- **Error:** a 2px Deep Ink ring, plus a 14px semibold Deep Ink message with an alert icon below.

### Switch
A sunk 56 by 32 track in Unlit Slate with a raised 24px ground-coloured thumb carrying a 3px Relief Shadow centre dot. ON fills the track Pressed Slate with the Press shadow and slides the thumb 24px (220ms). `role="switch"`.

### Cards / Containers
- **Corner Style:** 26px.
- **Background:** the ground, raised with Raise.
- **Border:** none.
- **Internal Padding:** 20px on mobile, 24px from sm; the summary plate uses 12px 16px, 16px 24px from sm.
- **Uses:** the 6+ group panel, the submit-error notice, the sticky summary plate, the confirmation card.

### Availability Dots
7px circles, one per table in a slot. Lit (free) is Pressed Slate; unlit (reserved) is Unlit Slate with a tiny inset so it reads as a pit in the surface. Inside a selected key, lit dots invert to the ground tone and unlit ones to Relief Shadow. A one-line legend above the grid says what a dot means. Rows only render for slots of eight tables or fewer; larger slots state "N mesas livres" in Micro type.

### Group Dial
For 6 or more guests: a 168px knob whose raised 112px face shows the count in Dial Numeral over a "pessoas" caption, ringed by availability-style dots across a 270-degree arc, one lit per person from 6 to the maximum. Circular minus and plus keys flank it. Exposed as `role="meter"`.

### Confirmation Card
A raised card that reveals once from top to bottom (620ms clip, 10px drop; a 300ms fade under reduced motion). Its top band is Night Key with the date line and the time in Display, and a status chip sunk into the band (Pressed Slate fill, inset shadow, 13px semibold). Below, a two-column definition list on the ground.

### Owner's Panel
The panel reuses every part above and adds only what a tool needs.
- **Tap relief** (booking page): every guest key and the confirm button sink to 94% on tap and spring back, by transition only (`.neu-pressing`, held about 170ms so a quick touch still shows). No keyframes, so a key's entrance never replays. Under reduced motion there is no scale.
- **Chosen depth:** a chosen guest key sits deep in the plate: Night Key fill, a wide dark inner shadow from the top left, a faint low glint bottom right and a hairline rim. Rest, hover, pressed and chosen shadows share one five-shadow shape (`--key-*`), so every change eases instead of jumping.
- **Tab thumb** (`.panel-tabs-thumb`): in the panel tabs the Pressed Slate fill is one sunk piece that slides to the chosen tab (360ms, iOS-like curve) while the labels swap colour; it jumps under reduced motion.
- **Decision keys:** Confirmar is filled Sage (`.panel-btn-confirm`) and Cancelar Brick (`.panel-btn-danger`), with Ground text. Every other row action stays slate.
- **Panel key** (`.panel-btn`): a 40px key with 14px corners, 14px semibold label. It works like a key: raised at rest, sinks when held, and is filled with Pressed Slate when chosen (`aria-pressed` or `aria-selected`). Filters, weekdays, view tabs and every row action are panel keys.
- **Panel key primary** (`.panel-btn-primary`): the Night Key fill for the one next step on a row (Confirmar, Chegou). Destructive actions are ordinary keys whose words carry the weight.
- **Night filters** (`.panel-filter`): the three filters that sort tonight's bookings carry the panel's status tones so they read apart at a glance: Ativas sage green, Pré-reservas ochre, Canceladas e não vieram brick. At rest the label and count take the tone on the ground; chosen, the whole key fills with it (sage and brick carry ground text, ochre carries Deep Ink). Todas stays slate. The count is a plain number, no badge.
- **Tabs** (`.panel-tabs`): a sunk track holding flat keys; the open view is the pressed fill.
- **Cards and rows:** each time slot, settings group and history day is one raised card (26px). Rows inside it are separated by a carved line (a slate shadow over a white highlight, `.panel-rows`), never a flat border.
- **Wells** (`.panel-well`): empty states, the dialog's detail list and the development note are sunk wells (22px).
- **Plate** (`.panel-plate`): toasts and the unsaved-changes bar are a Night Key plate with a soft drop. Its action is a ground key; a secondary action is a quiet outlined key.
- **Status:** the pill always carries the word. Confirmada is the pressed fill, Chegou is Deep Ink, Pré-reserva stands raised in bold ink (it still needs the owner), Não veio is sunk, Cancelada is sunk and struck through. In the week view each booking is a raised key filled with its status tone (Sage for Confirmada, Ochre for Pré-reserva, Brick for Não veio and Cancelada; Chegou stays on the ground), its pill drawn as an outline in the key's text colour, and the legend shows the same swatches. In Histórico each icon disc takes the same tones; new bookings, arrivals and settings changes stay slate.
- **Dialog:** a raised card on a Deep Ink backdrop at 0.4, with a soft drop and a thin top-left highlight (no white glow on the dark backdrop).
- **Switch:** settings toggles use the Switch above, with `role="switch"`.
- **Hours grid:** opening hours are chosen like the guest's time keys. A segmented control (15 min, 30 min, 1 hora) sets the grid. Keys are grouped by shift (Almoço from 11:00, Tarde from 15:00, Noite from 18:00) in an auto-fill grid of 76px minimum. A pressed key is an open hour. Each shift shows "N de M" and an "Abrir todos" or "Fechar todos" link. An hour off the grid still appears in its shift, and the "Outro horário" field adds one.
- **Amount picker:** seats per hour and booking range are a 104px raised disc with the value in Dial Numeral over its unit, flanked by round minus and plus keys, with preset keys below (pressed when the value matches).
- **Exception cell:** each hour of an exception day is a sunk well with the time, a "Padrão / Alterado / Fechado" caption, and a mini stepper between round keys. Returning to the default count clears the exception.
- **Today:** in the week view, today's column carries a 2px Pressed Slate ring with a 4px offset.

### Dashboard Glass
The Dashboard tab is the panel's one moment of glass. Everything else stays slate relief.
- **No backdrop:** the frosted panels sit straight on the slate ground. There are no dark shapes behind them.
- **Panel** (`.glass-panel`): 26px corners, ground at 0.52 alpha with a 24px backdrop blur, a white top-left inner edge, a faint slate bottom-right edge and a soft drop. Text stays Deep Ink and Pressed Slate.
- **Track** (`.glass-track`): the period picker. A frosted sunk track whose chosen key is Night Key with a soft drop.
- **Figures:** label (14px 500, Pressed Slate), value (40px 600, 34px on phones, tabular), and below it the change against the previous period. The arrow and percentage are Sage when better and Brick when worse (lower is better for no-shows). Não comparecimento sets its value in Brick and Pré-reservas esperando in Ochre ink.
- **Period keys:** inside the track the keys are compact (36px, 13px label) so the four presets fit on a phone; the track itself is the 44px target row.
- **Glass dialog** (`.glass-dialog`): the guest card. A panel dialog at 0.72 alpha with a 28px blur over a lightly blurred Deep Ink scrim.
- **Data marks:** the chart and heatmap use only slate tokens (Pressed Slate bars, Night Key for today, Deep Ink cells at rising alpha). Weight stays at 600 for numbers in the Dashboard; 700 remains the dial's.
- **Chart hover:** in Próximos 7 dias the day under the mouse, keyboard focus or tap lifts its bar 4px and shows a solid slate card (date, tables over capacity with %, people). The other days fade to 45%.
- **Fallback:** without backdrop-filter, or with reduced transparency asked for, panels become raised slate cards.

### Groove
The only divider: a 4px full-round channel cut into the surface with the Groove shadow. Used above the footer.

### Caret
The text caret shows only where typing is possible (fields, selects). Everywhere else in both surfaces it is transparent, so clicking a word never leaves a blinking bar, even with the browser's caret browsing on. Buttons, tabs and switches do not select their own text on click or tap.

### Focus
Every focusable element in this world gets a 2px Deep Ink outline at a 3px offset; fields use their ring instead.

## Do's and Don'ts

### Do:
- **Do** mould every control from the ground (#CCD0CF) with Raise Small at rest and Sink or Press when held or chosen.
- **Do** fill every chosen control with Pressed Slate (#253745) and ground-coloured text; shadow alone is not a state.
- **Do** keep the light source at the top left on every shadow.
- **Do** use 18px corners for keys and the confirm key, 16px for fields, 26px for cards, and full circles only for people keys, the knob, dots, the switch and the status chip.
- **Do** divide with a groove, never a line.
- **Do** keep text to Deep Ink and Pressed Slate on the ground, and ground-coloured text on the two dark fills.
- **Do** use tabular figures for people, dates, times and counts.
- **Do** keep motion on the strong ease-out curve, 160 to 220ms for controls, and drop scale and slide under reduced motion.

### Don't:
- **Don't** draw flat 1px borders or bordered boxes; edges come from relief.
- **Don't** make action buttons pill-shaped; the confirm key is a dark 18px key of the same keyboard.
- **Don't** add a hue outside the six slate tones, or use white as a fill.
- **Don't** set text in Relief Shadow (#4A5C6A) at small sizes or in Unlit Slate (#9BA8AB) at all.
- **Don't** introduce a second typeface or uppercase tracked labels.
- **Don't** bring back a second world for the owner's panel: no paper surface, no mint, no Exo 2, and no hue beyond the three panel status tones.
