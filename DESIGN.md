---
name: Aether
description: Custom sites for local businesses, presented as a bone-white point mesh lit on a near-black field.
colors:
  void: "#050507"
  void-raised: "#0b0a10"
  bone: "#ecebe6"
  bone-muted: "#a3a1a8"
  bone-faint: "#8a8891"
  tertiary: "#c6f432"
  signal: "#c6f432"
  signal-hover: "#d4f76a"
  lavender: "#b9a7ff"
  lime-mist: "#e6fca6"
  line: "rgb(236 235 230 / 0.12)"
  line-strong: "rgb(236 235 230 / 0.24)"
typography:
  display:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "clamp(2.6rem, 5vw, 4.5rem)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "clamp(2.25rem, 4.4vw, 3.75rem)"
    fontWeight: 500
    lineHeight: 1.02
  title:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.25
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  body-small:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: "0.025em"
  wordmark:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.02em"
rounded:
  none: "0px"
  full: "9999px"
spacing:
  gutter-mobile: "20px"
  gutter-tablet: "32px"
  gutter-desktop: "48px"
  section-mobile: "96px"
  section-desktop: "128px"
  container: "1400px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.void}"
    typography: "{typography.body-small}"
    rounded: "{rounded.full}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.signal-hover}"
  button-outline-pill:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  link-quiet:
    textColor: "{colors.bone-muted}"
    typography: "{typography.body-small}"
  link-quiet-hover:
    textColor: "{colors.bone}"
  input-underline:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
    padding: "8px 0"
  form-slab:
    backgroundColor: "rgb(5 5 7 / 0.85)"
    rounded: "{rounded.none}"
    padding: "24px 28px"
  work-frame:
    backgroundColor: "{colors.void-raised}"
    rounded: "{rounded.none}"
---

# Design System: Aether

## Overview

**Creative North Star: "The Lit Mesh"**

Aether is a dark, open field where light marks what matters. The ground is near-black, the ink is a warm bone white, and the only saturated color is a lime tertiary (#C6F432) that appears where the visitor can act and where the sculpture lights up. Everything else is quiet: a bone serif for statements, a clean sans for explanation, and 1px hairlines doing the work that cards and shadows do elsewhere.

The world comes from the "Ecos de Luz" hero, a point-graph sculpture of a hand touching a face that brightens under the pointer. The page borrows its materials directly: bone points and filaments become hairlines and text, the lime awakened points become the action color, and a faint lime glow becomes a radial depth field behind a few sections. Sections are open fields separated by a hairline, never boxed. Density is low; whitespace and large serif headlines carry the pace.

Motion is quiet and lights things up as you arrive. The first-viewport copy rises once out of the dark; the sculpture responds to the pointer; each section below reveals once as it scrolls into view, in a short cascade, like points of the mesh awakening. Everything else is a color transition on hover, plus press and form feedback.

**Key Characteristics:**
- Near-black ground (primary), bone ink (secondary), one lime tertiary for action, focus and light.
- Cormorant Garamond display over Plus Jakarta Sans text.
- Hairline rules for open sections; glass cards only where the visitor compares or acts (prices, Site ou Agenda, Como você paga, the form); pill-shaped actions.
- Lime as a surface only in a faint radial field (7-9% alpha), never as a large solid fill.
- One reveal per section, once per visit, softened to a plain fade under reduced motion.

## Colors

A near-monochrome dark palette of void (primary) and bone (secondary), with one electric lime tertiary borrowed from the sculpture's light. Lime is the only saturated color on the page.

### Tertiary
- **Signal Lime** (tertiary, aliased as signal): #C6F432, the action and light color. Primary button fills, the header CTA's hover border and text, the footer WhatsApp link hover, the focus-visible outline, the input caret and focused underline, text selection, error messages, the success check ring, and the single "awakened" point on the step rail. Hover lifts to **Lit Signal** (signal-hover, #d4f76a), a paler lime. It is also one of the two glow colors of the Ecos de Luz sculpture, alongside a deep violet (#1b004b) that appears only there.

- **Lime field**: the same lime inside radial gradients (at 0.07 and 0.09 alpha, fading to transparent by 70-72%) behind Site ou Agenda and the closing form section. It is depth, not a color you read.

### Headline accents
- **Lavender** (lavender, #b9a7ff): the hero sculpture's violet lifted to a readable tint. Only for the rotating word "agenda" in the hero title.
- **Lime Mist** (lime-mist, #e6fca6): the lime at its palest, almost pure light. Kept as a token; unused since the App mobile type is off. "site" uses Signal Lime.

### Neutral
- **Void** (void): page, body and theme-color background; the text color on lime buttons; the base of every darkening gradient over the hero.
- **Raised Void** (void-raised): the backing plate behind work screenshots, visible only while images load or letterbox.
- **Bone** (bone): headlines, primary text, the wordmark, active labels, nav hover.
- **Muted Bone** (bone-muted): subcopy, body paragraphs, field labels at rest, quiet links at rest.
- **Faint Bone** (bone-faint): placeholders, "(opcional)" hints, the copyright line, minor annotations.
- **Hairline** (line): section dividers, the form slab frame, list dividers, screenshot frames.
- **Strong Hairline** (line-strong): input underlines at rest, the outline pill border, the step-rail connector, underline decoration on text buttons, the left rule of the Quote Summary.

### Named Rules
**The One Lime Rule.** Signal lime marks only what you can do or where you are: actions, focus, caret, selection, errors, and the awakened point. It never colors decoration. The one exception is the rotating word in the hero title (see The Rotating Word Rule).

**The Field Not Fill Rule.** As a surface, lime is applied only as a faint radial gradient (under 10% alpha) fading into void behind an open section. Never a large solid background.

## Typography

**Display Font:** Cormorant Garamond (with Georgia, serif), loaded at 500, 600 and 500 italic
**Body Font:** Plus Jakarta Sans (with system-ui, -apple-system, sans-serif), loaded at 400-700

**Character:** A high-contrast, literary serif set large and tight against a modern geometric sans. The serif speaks; the sans explains.

### Hierarchy
- **Display** (500, clamp(2.6rem, 5vw, 4.5rem), 0.95, -0.015em): the single h1 in the first viewport, max ~34rem wide, balanced wrapping.
- **Headline** (500, clamp(2.25rem, 4.4vw, 3.75rem), 1.02): section h2s, constrained to 14-18ch so they break into stacked lines.
- **Title** (500, 1.5-1.75rem, 1.0-1.25): step titles (1.65rem), definition terms and work names (1.5rem), the form heading (1.5rem, 1.75rem from sm).
- **Body** (400, 15px, 1.625): section paragraphs, max 34ch in step columns. The first-viewport subcopy steps up to 16px / 17px from sm.
- **Body small** (400-600, 14px): links, buttons, captions, footer text.
- **Label** (500, 12px, 0.025em tracking, sentence case): form field labels and the inline note beside the form heading.

### Named Rules
**The Bone Italic Rule.** Emphasis inside a serif headline is Cormorant italic at the same weight. In section headlines it stays bone. Never a different weight jump.

**The Rotating Word Rule.** The hero title reads "Conecte seu site / sua agenda ao crescimento do seu negócio." The possessive changes with the noun so the sentence always agrees; the possessive stays plain bone and the noun is Cormorant italic in its own accent (site in Signal Lime, agenda in Lavender), swapping every 1.8s. Never gradient text. Screen readers get one static sentence through aria-label: "Conecte seu site e sua agenda ao crescimento do seu negócio."

**The Serif Speaks Rule.** h1-h3, definition terms, work names and the wordmark are Cormorant at 500 with balanced wrapping; all explanation, labels and actions are Plus Jakarta Sans.

## Layout

A single 1400px centered container with gutters of 20px, 32px from sm (640px) and 48px from lg (1024px). Sections are full-bleed bands separated by a 1px top hairline, with vertical padding of 96px, 128px from sm.

The page runs in this order: first viewport (what it is, for whom, the next step), Trabalhos, Site ou Agenda, Como funciona, Preços, Perguntas frequentes, and the proposal form last. The first viewport is a full-height (100svh) band with no form in it: the headline, one line saying what Aether makes and for whom, the primary pill to the form with WhatsApp as the quiet secondary, and a faint "Sem compromisso" note. On desktop the hero canvas fills it and the copy sits in a left column (max 34rem), vertically centered; a left-to-right void gradient (void at 0%, 0.9 alpha at 34%, clear by 70%) keeps the text side readable while leaving the sculpture on the right interactive. On phones the canvas occupies the top 50svh, centered, fading to void downward, and the copy starts at 46svh, anchored to the bottom. A top fade (112px) keeps the header clear of the art.

Content patterns in use: a two-column screenshot grid from md (32px column gap, 48px row gap); Site ou Agenda as two open columns split by a vertical hairline from lg, each a Cormorant title, a one-line summary in bone, and three label/text pairs (O problema, O que muda, Ideal para); a four-step rail from lg (stacked with a vertical rail below lg); the price columns; a 5fr/7fr split from lg for Perguntas frequentes, a hairline-divided list of native disclosure rows; and the proposal form slab in the closing section. Breakpoints are Tailwind defaults: sm 640px, md 768px, lg 1024px.

### Named Rules
**The Clear Art Rule.** Art never sits behind text. In the closing form section the sculpture image is a band above the copy on phones (256px, 320px from sm, masked to fade downward) and an absolutely positioned 48% panel on the right on desktop, masked to fade leftward, beside the headline and the form slab. The hero uses directional void gradients to the same end.

## Elevation & Depth

Flat. There are no drop shadows. Depth comes from three things only: void gradients over the hero canvas, faint radial lime fields behind open sections, and the luminous sculpture itself (screen-blended at 0.7 opacity when shown as a still beside the proposal form). The form slab separates from the art by a translucent void fill (0.85 alpha) and a hairline frame, not by elevation.

### Shadow Vocabulary
- **Signal halo** (`box-shadow: 0 0 0 4px rgb(198 244 50 / 0.18)`): the awakened (third) point on the step rail. A glow ring, not a lift.
- **Underline thickener** (`box-shadow: 0 1px 0 0 var(--color-signal)`): doubles a focused input's underline to 2px.

### Named Rules
**The Hairline Not Shadow Rule.** Separation between open sections is a 1px bone line at 12% or 24% alpha. The glass cards are the one exception: they float on a soft shadow with a light spot on top.

## Shapes

Two shapes only. Frames are square (0px): the form slab, inputs, screenshot frames, section bands. Actions and points are fully round (9999px): primary buttons, the outline pill CTA, the success check ring, the step-rail dots (11px). Borders are always 1px hairlines.

## Components

### Buttons
Confident and soft-edged, the only round things besides the light points.
- **Shape:** full pill (9999px).
- **Primary:** signal fill, void text, 14px semibold, 12px 24px padding, 8px gap to a 16px trailing arrow icon. Used for "Solicitar serviço" in the first viewport (a link to the form) and as the form's submit.
- **Hover / Focus:** fill shifts to signal-hover via a color transition; the in-form arrow nudges 2px right. Focus-visible draws the global 2px signal outline at 3px offset. Disabled while submitting: 0.7 opacity, wait cursor, spinning loader icon.
- **Outline pill:** the header's "Pedir proposta": transparent, strong-hairline border, bone 14px medium text, 8px 16px padding; on hover the border and text turn signal.
- **Quiet link:** the WhatsApp secondary action: muted-bone 14px text with a 16px chat icon, brightening to bone on hover. Always sits beside a primary, never alone as the main action.

### Cards / Containers
**Glass card** (`.glass-card` in `index.css`): 22px radius, a 1px white border at 7% alpha, a translucent grey fill (34/34/38 at 62% at the top, settling to 22/22/25 at 92%) with a 22px backdrop blur, and a soft white light spot at the top center, like a lamp above the card. It carries an inset top highlight and a deep, soft drop shadow. Used for the price cards, the two Site ou Agenda cards, the four Como você paga cards and the proposal form. Screenshot frames stay square, hairline-bordered, on raised void, 16:10, cropped from the top; the Agenda demo inside its card gets a 14px radius.

### Inputs / Fields
- **Style:** underline only. No box, no radius, no horizontal padding; a strong-hairline bottom border, transparent background, 15px bone text, faint-bone placeholder, signal caret.
- **Focus:** the underline turns signal and thickens to 2px (border plus 1px shadow); the label above brightens from muted bone to bone. The default outline is suppressed on inputs only because this underline replaces it.
- **Error:** a single message below the fields in 14px signal text (role alert); when the send itself fails it adds an underlined bone "Abrir o WhatsApp" link.
- **Labels:** 12px medium, 0.025em tracking, muted bone, 6px above the field; optional hints in faint bone.

### Price Cards
The Preços section shows a giant "Valores" in Plus Jakarta Sans 800 (clamp(4rem, 16.5vw, 15rem), line-height 0.8, -0.055em), centered, with the three glass cards rising just over the bottom edge of the letters (about 1.4vw, so the word stays readable) (they show through blurred). "Valores" was chosen over "Preços" because it has no descenders, so the card never hides a cedilla; the heading's aria-label reads "Valores: quanto custa o seu projeto". The cards are a subgrid from lg, so the divider lines align. Each card: the type name in 15px semibold (Combinação adds the "Recomendada" point marker on the right); "A partir de" (or "Os dois juntos") in 12px faint bone; the Implantação in 800 sans, 2.4-3rem, -0.03em, as text that fades from bone to 45% bone toward the right (`.glass-price`); the 10x line, the Mensalidade line with "1º mês incluso", and for the Combinação "Você economiza R$ X" in semibold bone. A 1px divider, then the description, the included list with 22px round grey check badges, and a full-width pill: dark (`.glass-button`, lime ring and text on hover) for single types, the lime primary for the Combinação. Below, "Como você paga" is four small glass cards, each term in Cormorant (The Serif Speaks Rule). Every number comes from the price table; the action ticks those types in the form, scrolls to it and focuses the name field.

### Price Grid
Above the giant "Valores" sits a Cards / Grade switch: a glass pill with two buttons (aria-pressed), the active one filled bone with void text. Grade swaps the three cards for one glass card holding a comparison table (`PriceGrid.jsx`), in the same spot over the word. Columns are Site, Agenda and Site + Agenda (with the Recomendada point); rows come in groups headed in Cormorant: Valores (Implantação in the fading heavy sans, 10x, Pix, Mensalidade with every Agenda tier, Economia), Site, Agenda, Juntos, and Prazo e condições. Included is a round grey check badge, not included a faint dash, both with screen-reader text. The footer row has one pill per column: dark, and lime for the Combinação, ticking those types in the form. On phones the label column goes away and each label becomes a full-width line above its three values, so all three types stay visible side by side. Every number comes from the price table.

### Swipe Rows
On phones the work screenshots (below md) and the price cards (below lg) become one horizontal row that you swipe sideways: native scroll with mandatory snap to each card's start, the next card peeking at the edge (84% width for works, 86% up to 24rem for prices), no visible scrollbar, and the row bleeding to the screen edges while snapping at the gutter. Below each row, round position dots: the current one a 20px bone pill, the others 6px bone at 30%, each inside a 36px tap target that scrolls to its card. From md (works) and lg (prices) they go back to the grid and the dots disappear.

### Quote Summary
The live total under the Tipo de Projeto chips in the form slab, read from the price table (ADR 0013). Hidden until a type is ticked. A 1px strong-hairline rule on the left with 14px indent, three lines: "A partir de" plus the Implantação in 14px bone (the value semibold), then the 10x and Pix prices in muted bone; the Mensalidade and prazo in 13px muted bone; the Combinação saving in muted bone and "O valor final vem na sua proposta." in faint bone. No lime: it is information, not an action. It sits in a polite live region that is always rendered (never display:none) so screen readers hear each change, including the first; it does not animate.

### Navigation
A fixed header that follows the scroll. Over the hero it is transparent and 80px tall; once the page scrolls past 24px it becomes a dark glass band (void at 70% with a backdrop blur and a 1px white bottom line at 7%) and shrinks to 64px, over 300ms. Sections keep a 64px scroll margin so anchors land below it. Inside: the Cormorant wordmark on the left; on the right, 14px muted-bone anchor links in page order (Trabalhos, Como funciona, Preços from md; Dúvidas from lg) that brighten to bone on hover, then the outline pill CTA. The footer mirrors it below a hairline: wordmark at 1.875rem with a one-line muted description, and the WhatsApp number in bone turning signal on hover.

### Step Rail
Four steps on a 1px strong-hairline connector (horizontal from lg, vertical below), each marked by an 11px round point: bone for the first three, signal with the halo for the last ("Seu projeto no ar"). It repeats the sculpture's grammar of points joined by filaments, with the final point awakened.

### Perguntas Frequentes
Native `<details>` rows, each under a hairline: the question in Cormorant 1.45rem bone and a 20px plus icon in muted bone that turns 45 degrees (to an x) and brightens when open; the answer in 15px muted bone, max 60ch. No accordion library, no animation of the height; keyboard and screen readers get the native disclosure.

### Ecos de Luz Canvas
The signature surface: an interactive GSAP point-graph canvas drawn on void, bone/blue-white filaments and points, with signal lime and deep violet (#1b004b) as its two glow colors, alternating on each click. Violet lives only inside the hero sculpture. The pointer attracts and lights the mesh gently: hovering lights only the points within about 8px of the cursor, easing in over roughly a second, and a press or touch-and-hold grows a slow wave (45px/s on desktop, 28px/s on phones) that stops at a 110px radius (70px on phones) instead of taking over the whole sculpture. Points that wake fade their color in over 1.4s (1.8s on phones) with no elastic pop. Anchored at 82% across on desktop and centered on phones. Under prefers-reduced-motion it is replaced by the still image at the same anchor.

### Motion
- **Hero word swap:** every word sits in the same grid cell, so the title never changes height; a new word arrives every 1.8s. The leaving word rises 0.32em and blurs out in 320ms; the next one rises in from 0.32em below over 700ms (opacity and blur 600ms) after a 90ms overlap, all on cubic-bezier(0.23, 1, 0.32, 1). The word's slot width eases between word widths over 650ms with cubic-bezier(0.77, 0, 0.175, 1), so nothing jumps. "Conecte" and the word stay on one line; the rest of the sentence wraps below. Reduced motion keeps only a 400ms crossfade.
- **First viewport:** the copy uses aether-rise (1.1s, cubic-bezier(0.16, 1, 0.3, 1), from 14px down, transparent and 6px blurred).
- **Section reveals:** each section below the hero (Trabalhos, Site ou Agenda, Como funciona, Preços, Perguntas frequentes and the form section) is a reveal group, revealed once by an IntersectionObserver when it is 15% into the viewport, never replayed. Items cascade 70ms apart (`--i`). Headings, steps, list rows and work cards rise 16px from transparent over 700ms with the strong ease-out cubic-bezier(0.23, 1, 0.32, 1). The step-rail filament draws itself over 1000ms with cubic-bezier(0.77, 0, 0.175, 1) (scaleX from lg, scaleY below), and the last point awakens from scale 0.6 when the filament reaches it (1000ms delay). Work screenshots open with a clip-path curtain from the bottom (900ms) while the image settles from scale 1.06 (1200ms). The closing section's art fades in over 1200ms. Content is only hidden once JS marks the page `reveal-ready`, so nothing stays invisible without JS.
- **Como você paga:** its own reveal group, so it plays when the four cards reach the screen, not with the prices above. Each card carries a round icon (QR code, card, calendar, open lock). The cards rise 24px from scale 0.97 and transparent (600ms opacity, 800ms transform, strong ease-out), 120ms apart. Then one light runs along the row: a wide white glow at each card's top slides left to right (700ms, strong ease-in-out), card after card, 260ms apart, starting at 610ms. As it passes, the icon wakes from 0.3 opacity and scale 0.85 and the title goes from faint bone to bone. Reduced motion keeps only the fade.
- **Feedback:** pressable pills scale to 0.97 on press (160ms ease-out). The form's success message enters in 250ms (8px rise plus 2px blur), its check ring grows from scale 0.9 60ms later, and errors drop in 4px over 200ms.
- **Reduced motion:** a global block collapses durations to 0.01ms; reveals and form messages keep only a short opacity fade (200-300ms) with no movement, clipping or scaling, and scrolling jumps instead of gliding.

## Do's and Don'ts

### Do:
- **Do** keep signal lime for actions, focus, caret, selection, errors, the awakened point and the sculpture's light (The One Lime Rule).
- **Do** separate sections with a 1px hairline (line) and leave them as open fields inside the 1400px container.
- **Do** set emphasis in a serif headline as bone italic (The Bone Italic Rule).
- **Do** build form fields as underline-only, with a signal underline and a brightened label on focus.
- **Do** place lime as a surface only as a faint radial field fading to transparent behind a section.
- **Do** keep art clear of text: above it on phones, beside it on desktop, or behind a void gradient (The Clear Art Rule).
- **Do** pair every primary pill with at most one quiet link as the secondary action.

### Don't:
- **Don't** box open sections (Trabalhos, Como funciona, Perguntas frequentes); glass cards are only for prices, Site ou Agenda, Como você paga and the form.
- **Don't** color headline words, decoration or large surfaces signal lime.
- **Don't** reintroduce red, or use violet outside the hero sculpture's light.
- **Don't** round frames, inputs or images; roundness belongs to actions and points.
- **Don't** replay reveals on every scroll, stagger more than 80ms between items, or ship motion without the reduced-motion fallback.
- **Don't** draw boxed inputs or remove the global signal focus outline from anything but underline fields.
