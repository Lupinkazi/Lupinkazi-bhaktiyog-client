---
version: alpha
name: bhakti-yog-foundation-nepal
description: A Nepali-first, photography-led spiritual and social welfare website. Sacred saffron anchors actions;
  warm ivory and sand support long-form reading; temple gold, maroon and peepal green provide restrained cultural
  accents. Generous Devanagari typography, editorial imagery and quiet geometry unite all six pages.
colors:
  primary: "#C34B0A"
  on-primary: "#FFFFFF"
  primary-hover: "#A43A08"
  primary-active: "#873006"
  primary-soft: "#FFF4E4"
  accent-orange: "#E57724"
  gold: "#DDB052"
  gold-deep: "#886019"
  gold-soft: "#F8EDD0"
  maroon: "#783022"
  maroon-deep: "#542019"
  green: "#426443"
  green-soft: "#EAF1E5"
  canvas: "#FDF9F2"
  surface: "#FFFFFF"
  sand: "#F3E8D5"
  ink: "#3D271C"
  body: "#4B382E"
  muted: "#6C574A"
  on-dark: "#FFF9EF"
  on-dark-muted: "#EADAC7"
  hairline: "#D7C2A6"
  hairline-soft: "#EDE2D3"
  control-border: "#92785F"
  focus: "#783022"
  success: "#24633E"
  success-soft: "#E8F4EB"
  error: "#A62622"
  error-soft: "#FCEBE8"
  warning: "#805414"
  warning-soft: "#FFF0CF"
  info: "#285B78"
  info-soft: "#E9F2F7"
  disabled-bg: "#EFE6DA"
  disabled-text: "#6C574A"
  overlay: "#24160F"
typography:
  display-campaign:
    fontFamily: '"Noto Serif Devanagari", "Noto Sans Devanagari", "Mangal", serif'
    fontSize: 72px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: 0
  heading-xl:
    fontFamily: '"Noto Serif Devanagari", "Noto Sans Devanagari", "Mangal", serif'
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: 0
  heading-lg:
    fontFamily: '"Noto Serif Devanagari", "Noto Sans Devanagari", "Mangal", serif'
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0
  heading-md:
    fontFamily: '"Noto Serif Devanagari", "Noto Sans Devanagari", "Mangal", serif'
    fontSize: 26px
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: 0
  heading-sm:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 21px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
  body-lg:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: 0
  body-md:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: 0
  body-strong:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.7
    letterSpacing: 0
  button-lg:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
  button-md:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
  button-sm:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
  link-md:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.7
    letterSpacing: 0
    textDecoration: underline
  caption-md:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  caption-sm:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.6
    letterSpacing: 0
  utility-xs:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  quote:
    fontFamily: '"Noto Serif Devanagari", "Noto Sans Devanagari", "Mangal", serif'
    fontSize: 26px
    fontWeight: 500
    lineHeight: 1.7
    letterSpacing: 0
  eyebrow:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.6
    letterSpacing: 0
  nav:
    fontFamily: '"Noto Sans Devanagari", "Mangal", "Nirmala UI", system-ui, sans-serif'
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
rounded:
  none: 0px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 88px
  section-tablet: 64px
  section-mobile: 48px
  gutter-mobile: 20px
  gutter-tablet: 32px
  gutter-desktop: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: 12px 24px
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
  button-disabled:
    backgroundColor: "{colors.disabled-bg}"
    textColor: "{colors.disabled-text}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-hover}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: 12px 24px
    height: 48px
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary-hover}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: 12px 24px
    height: 48px
  button-outline-on-image:
    backgroundColor: "{colors.overlay}"
    textColor: "{colors.on-dark}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: 12px 24px
    height: 48px
  button-icon-circular:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.maroon}"
    typography: "{typography.button-md}"
    rounded: "{rounded.full}"
    size: 44px
  primary-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.nav}"
    rounded: "{rounded.none}"
    height: 80px
  nav-link-active:
    textColor: "{colors.primary}"
    typography: "{typography.nav}"
    rounded: "{rounded.none}"
  mobile-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.nav}"
    rounded: "{rounded.none}"
    padding: 24px
  hero-home:
    backgroundColor: "{colors.overlay}"
    textColor: "{colors.on-dark}"
    typography: "{typography.display-campaign}"
    rounded: "{rounded.none}"
  hero-inner:
    backgroundColor: "{colors.overlay}"
    textColor: "{colors.on-dark}"
    typography: "{typography.heading-xl}"
    rounded: "{rounded.none}"
  section-heading:
    textColor: "{colors.ink}"
    typography: "{typography.heading-xl}"
  section-eyebrow:
    textColor: "{colors.gold-deep}"
    typography: "{typography.eyebrow}"
  program-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-sm}"
    rounded: "{rounded.lg}"
    padding: 24px
  program-card-image:
    backgroundColor: "{colors.sand}"
    rounded: "{rounded.lg}"
  featured-campaign:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-lg}"
    rounded: "{rounded.xl}"
    padding: 32px
  objective-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-sm}"
    rounded: "{rounded.lg}"
    padding: 24px
  icon-tile:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.md}"
    size: 48px
  nature-icon-tile:
    backgroundColor: "{colors.green-soft}"
    textColor: "{colors.green}"
    rounded: "{rounded.md}"
    size: 48px
  founder-card:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-lg}"
    rounded: "{rounded.xl}"
    padding: 32px
  institution-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 24px
  quote-panel:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.maroon}"
    typography: "{typography.quote}"
    rounded: "{rounded.xl}"
    padding: 32px
  vision-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-sm}"
    rounded: "{rounded.lg}"
    padding: 24px
  filter-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.body}"
    typography: "{typography.button-sm}"
    rounded: "{rounded.full}"
    padding: 8px 16px
    height: 44px
  filter-chip-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-sm}"
    rounded: "{rounded.full}"
    padding: 8px 16px
    height: 44px
  badge-planned:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    typography: "{typography.caption-sm}"
    rounded: "{rounded.full}"
    padding: 4px 12px
  badge-active:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    typography: "{typography.caption-sm}"
    rounded: "{rounded.full}"
    padding: 4px 12px
  gallery-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.caption-md}"
    rounded: "{rounded.lg}"
  gallery-lightbox:
    backgroundColor: "{colors.overlay}"
    textColor: "{colors.on-dark}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
  office-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.heading-sm}"
    rounded: "{rounded.lg}"
    padding: 24px
  input-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 12px 16px
    height: 52px
  input-focused:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 12px 16px
    height: 52px
  input-disabled:
    backgroundColor: "{colors.disabled-bg}"
    textColor: "{colors.disabled-text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
  input-error:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
  textarea:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 12px 16px
  form-label:
    textColor: "{colors.ink}"
    typography: "{typography.body-strong}"
  feedback-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 16px
  feedback-error:
    backgroundColor: "{colors.error-soft}"
    textColor: "{colors.error}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 16px
  feedback-info:
    backgroundColor: "{colors.info-soft}"
    textColor: "{colors.info}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 16px
  feedback-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 16px
  empty-state:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.body}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 32px
  disclosure-row:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.none}"
    padding: 16px 0px
  breadcrumb:
    textColor: "{colors.muted}"
    typography: "{typography.caption-md}"
  contact-cta:
    backgroundColor: "{colors.maroon}"
    textColor: "{colors.on-dark}"
    typography: "{typography.heading-lg}"
    rounded: "{rounded.none}"
    padding: 48px 24px
  footer:
    backgroundColor: "{colors.maroon-deep}"
    textColor: "{colors.on-dark-muted}"
    typography: "{typography.caption-md}"
    rounded: "{rounded.none}"
  footer-heading:
    textColor: "{colors.on-dark}"
    typography: "{typography.heading-sm}"
  footer-link:
    textColor: "{colors.on-dark-muted}"
    typography: "{typography.caption-md}"
---

<!-- Format adapted from the user-provided Nike design.md example (MIT notice in source: https://opendesignmd.com/licenses/). This is an independently customized foundation design specification, not Nike brand guidance. -->

# Design system — Bhakti Yog Foundation Nepal

**भक्ति योग फाउण्डेशन नेपाल** · भक्तियोग फाउन्डेसन नेपाल

Status: proposed implementation standard · Light theme · Nepali-first · Responsive web

## Overview

The experience should convey spiritual awakening, Vedic learning, compassion, service and stewardship of nature. It is an editorial, photography-led institutional website, not a retail experience or a generic SaaS dashboard. The interface is quiet; its content and imagery carry the emotional weight.

The existing website screenshots establish the foundation's identity: a warm off-white header, circular Om mark, orange contact CTA, large Nepali headings, an existing founder portrait, a Himalayan spiritual landscape and a cream objectives page with gold mandala and peepal leaves. Preserve these recognizable elements while refining contrast, spacing, readability and consistency. Use this file as the visual source of truth; `docs/customer-content.ne.md` (when present) remains the content source of truth.

**Key characteristics**

- Sacred saffron actions, ivory canvas, earth-brown text, restrained maroon and gold accents.
- Large editorial Devanagari display typography balanced by legible Nepali sans-serif reading text.
- Full-width atmospheric photography, real HTML headlines, accessible overlays and intentional focal points.
- Softly rounded 12–16px interface components, rather than the sample's commerce-specific all-pill geometry.
- Spacious section rhythm, subtle borders, very limited shadows and restrained sacred ornaments.
- गौसेवा and गुरुकुल receive equal flagship prominence; other initiatives use the same modular card system.
- Six consistent routes: गृहपृष्ठ, हाम्रो परिचय, उद्देश्य, कार्यक्रम, ग्यालरी, सम्पर्क गर्नुहोस्.
- No false event imagery, institutional claims, donation functionality or completed-program status.

### Authority and implementation contract

1. Reuse the existing application, router, approved logo, image assets and component conventions. Do not migrate frameworks for styling alone.
2. YAML front matter defines canonical color, typography, spacing, radius and component defaults. Prose adds responsive, behavioral and layout specifications. Where an existing component conflicts, reconcile it to these rules without breaking its functionality.
3. Resolve token references before implementation. Map tokens to CSS custom properties or existing theme configuration; avoid page-local hex values and ad hoc styles.
4. Use the official spelling in the latest approved customer content consistently. The title variant in the current request is noted above; confirm the preferred public spelling before publishing if the source and existing branding differ.
5. Content, approved photographs, routes and form delivery are functional requirements, not optional decoration. Missing assets require honest fallback states.

## Colors

### Brand and supporting accents

| Token | Value | Role |
|---|---|---|
| `{colors.primary}` | #C34B0A | Primary CTA, active navigation on ivory, selected filters, important links |
| `{colors.on-primary}` | #FFFFFF | Text and icons on primary, hover and pressed orange |
| `{colors.primary-hover}` | #A43A08 | Hover state and high-contrast text on light tinted surfaces |
| `{colors.primary-active}` | #873006 | Pressed state |
| `{colors.primary-soft}` | #FFF4E4 | Campaign panels, selected secondary treatments |
| `{colors.accent-orange}` | #E57724 | Sunrise-like decorative accents, never normal-sized white text background |
| `{colors.gold}` | #DDB052 | Ornament, fine decorative strokes, icon backgrounds on dark surfaces |
| `{colors.gold-deep}` | #886019 | Readable gold eyebrow labels on ivory |
| `{colors.gold-soft}` | #F8EDD0 | Quote panels and icon tiles |
| `{colors.maroon}` | #783022 | Brand wordmark, quotations, focus indicator, closing CTA |
| `{colors.maroon-deep}` | #542019 | Footer and deep ceremonial surfaces |
| `{colors.green}` | #426443 | Nature, गौसेवा, environmental campaign accents |
| `{colors.green-soft}` | #EAF1E5 | Environmental icon backgrounds and restrained category panels |

### Surfaces and typography colors

| Token | Value | Role |
|---|---|---|
| `{colors.canvas}` | #FDF9F2 | Dominant ivory page background, header |
| `{colors.surface}` | #FFFFFF | Cards, inputs and reading surfaces |
| `{colors.sand}` | #F3E8D5 | Alternate sections, placeholders and media staging |
| `{colors.ink}` | #3D271C | Primary headings and high-emphasis text |
| `{colors.body}` | #4B382E | Long-form content |
| `{colors.muted}` | #6C574A | Secondary content, captions and helper text |
| `{colors.on-dark}` | #FFF9EF | Headlines and text on dark maroon or controlled photographic overlays |
| `{colors.on-dark-muted}` | #EADAC7 | Secondary text on dark surfaces |
| `{colors.hairline}` | #D7C2A6 | Decorative card borders and section separators |
| `{colors.hairline-soft}` | #EDE2D3 | Quiet divisions and navbar shadow line |
| `{colors.control-border}` | #92785F | Input outlines, unselected filter borders, functional boundaries |
| `{colors.focus}` | #783022 | Visible focus ring on light surfaces |
| `{colors.overlay}` | #24160F | Dark photo scrim source and gallery lightbox background |

### Semantic colors

| State | Foreground | Background | Use |
|---|---|---|---|
| Success | `{colors.success}` | `{colors.success-soft}` | Confirmed successful actions or verified active status |
| Error | `{colors.error}` | `{colors.error-soft}` | Validation and submission failures |
| Warning | `{colors.warning}` | `{colors.warning-soft}` | Planned initiatives and configuration notices |
| Information | `{colors.info}` | `{colors.info-soft}` | Neutral functional information |
| Disabled | `{colors.disabled-text}` | `{colors.disabled-bg}` | Unavailable form controls and disabled actions |

Never use status color as the only means of communicating status. Combine an appropriate icon or label with the color. Gold is decorative and is not the warning foreground. Nature green is a brand accent, not automatic proof of operational status.

### Palette usage and contrast

Aim for approximately 70% light neutral surfaces, 20% photography and warm tonal depth, and 10% accent treatments across typical content pages; this is a visual heuristic, not a rigid quota. Photography-led heroes may depart from it. Keep orange scarce enough that the important action stands out. Gold and green should support the identity without competing for CTA priority.

- Use primary orange with white labels only on the validated primary, hover and active backgrounds. Use orange text on ivory or white, not on gold or sand; use the darker hover orange for tinted backgrounds.
- Use dark earth text on light gold, green, sand and saffron surfaces. Avoid pale gold on white for functional text.
- Use the control-border token for inputs and unselected chips. Decorative hairlines are not sufficient as the sole visual identification of an interactive boundary.
- Use maroon focus on light backgrounds; use a light or double contrasting focus outline on dark and orange surfaces. Verify actual adjacent colors.
- Default to WCAG 2.2 AA: at least 4.5:1 for normal text, 3:1 for qualifying large text and relevant non-text UI contrast. Verify actual rendered pairs, including overlays, states and user-supplied photographs.
- No unapproved rainbow accents, neon, pink/purple commerce accents or decorative gradients across ordinary cards. Photo scrims are a functional exception.

## Typography

### Font family

- **Noto Serif Devanagari** — display headings, major section headings, quotations. A calm editorial voice with traditional character.
- **Noto Sans Devanagari** — body, navigation, controls, captions and form labels. Prioritize complete conjunct and vowel-mark rendering.
- Prefer existing licensed, approved Devanagari fonts if they meet the same readability and coverage requirements. Use the tokens' fallbacks when the primary font is unavailable.
- Use a single coordinated Latin sans/serif fallback for mixed-script text. Do not use Nike Futura, Bebas Neue or Latin-only display fonts for Nepali.
- Prefer self-hosted or framework-managed font assets already approved for the project. Limit weights to those actually used; use `font-display: swap` where appropriate and test fallback metrics.

### Hierarchy

| Token | Desktop | Tablet | Mobile | Weight / line height | Use |
|---|---:|---:|---:|---|---|
| `{typography.display-campaign}` | 72px | 52px | 34–40px | 700 / 1.30 | Home hero only |
| `{typography.heading-xl}` | 48px | 40px | 32px | 700 / 1.35 | Inner hero and major section title |
| `{typography.heading-lg}` | 36px | 32px | 26px | 600 / 1.40 | Campaign and feature headings |
| `{typography.heading-md}` | 26px | 24px | 22px | 600 / 1.45 | Subsection headings |
| `{typography.heading-sm}` | 21px | 20px | 19px | 600 / 1.50 | Card and office titles |
| `{typography.body-lg}` | 20px | 19px | 18px | 400 / 1.80 | Introductory lead |
| `{typography.body-md}` | 17px | 17px | 16px | 400 / 1.80 | Reading and forms |
| `{typography.body-strong}` | 17px | 17px | 16px | 600 / 1.70 | Labels and emphasis |
| `{typography.button-lg}` | 18px | 18px | 16px | 600 / 1.50 | Prominent CTA labels |
| `{typography.button-md}` | 16px | 16px | 16px | 600 / 1.50 | Buttons |
| `{typography.button-sm}` | 14px | 14px | 14px | 600 / 1.50 | Filters and compact actions |
| `{typography.link-md}` | 16px | 16px | 16px | 600 / 1.70 | Underlined text links |
| `{typography.caption-md}` | 14px | 14px | 14px | 400 / 1.60 | Captions and metadata |
| `{typography.caption-sm}` | 13px | 13px | 13px | 500 / 1.60 | Short status labels |
| `{typography.utility-xs}` | 12px | 12px | 12px | 400 / 1.60 | Nonessential footer details |
| `{typography.quote}` | 26px | 24px | 21px | 500 / 1.70 | Spiritual quotations |
| `{typography.eyebrow}` | 14px | 14px | 14px | 600 / 1.60 | Section labels |
| `{typography.nav}` | 17px | 17px | 16px | 600 / 1.50 | Navigation links |

### Nepali typesetting principles

- Set document language to `ne` for Nepali pages. Use `lang` on mixed-language passages where helpful.
- Keep letter spacing at normal/0 for Devanagari. No forced uppercase or tight negative tracking. Do not copy the source sample's 0.9 display line height; vowel signs and conjuncts must have room.
- Use real text, not flattened text in images. Do not split grapheme clusters for animation or artificial truncation.
- Keep paragraphs approximately 60–75 Latin-character-equivalent reading width; use a practical 680–800px max width and assess actual Nepali text visually. Left-align long passages; center short leads and quotes only.
- Allow natural wrapping, use `overflow-wrap: anywhere` only for exceptional long tokens and never clamp important content or labels. Preserve all supplied text and meaningful punctuation.
- Use Nepali numerals for institutional copy as supplied; keep telephone URLs in international ASCII digits.
- One semantic H1 per page; descend headings logically. Use font size tokens independently of semantic heading levels.

## Layout

### Spacing system

The base layout unit is 8px, with 2px and 4px micro-adjustments. Use the YAML spacing tokens: 8px, 16px, 24px, 32px, 48px and 88px for the primary scale. Major section padding is 88px desktop, 64px tablet and 48px mobile. Use 16px between card content blocks, 24–32px between desktop cards and 16–20px on mobile. Never use fixed-height content cards that clip Nepali copy.

### Grid and container

- Main content: max-width 1320px, centered, with horizontal padding 48px desktop, 32px tablet, 20px mobile (16px at 320–359px). Define width as `min(100%, 1320px + 2 * gutter)` using box sizing consistently.
- Long-form reading content: 680–800px max-width. Short centered intros: max 900px.
- Desktop 12-column conceptual grid; tablet 8-column; mobile 4-column. Use CSS Grid or existing equivalents, not nested grids for their own sake.
- Flagship sections: two-column 5/7 or 6/6 layout, image and text alternate where meaningful. On mobile, stack image above content; maintain DOM reading order.
- Programs and objectives: 3 columns desktop, 2 tablet, 1 mobile. Gallery: 4 columns wide desktop, 3 standard desktop, 2 tablet/mobile where readable, 1 narrow mobile. Office cards: 2 columns desktop/tablet, 1 mobile.
- Full-bleed hero and CTA backgrounds can exceed the main container; their text must remain aligned to the same content gutters.
- Use intrinsic sizing, `min-width: 0` on grid children, and appropriate `scroll-margin-top` for sticky navigation anchors.

### Whitespace and page rhythm

Alternate canvas and sand sections sparingly. Let major photographs, short ornamental separators and clear headings establish hierarchy. Avoid wrapping every paragraph in a card. Use visible section boundaries where the topic changes, not decorative dividers between every element. Ensure mobile sections do not become long empty screens.

## Elevation & depth

| Level | Treatment | Use |
|---|---|---|
| 0 | No shadow | Reading surfaces, heroes, section containers |
| 1 | 1px `{colors.hairline-soft}` or `{colors.hairline}` | Cards and decorative separators |
| 2 | `0 4px 16px rgba(61,39,28,0.06)` | Sticky navbar after scrolling, select elevated panels |
| 3 | `0 12px 32px rgba(61,39,28,0.12)` | Dialogs, drawers and gallery controls where necessary |

Cards remain quiet, with no excessive floating or dramatic hover lift. Use depth through image composition, tonal contrast and minimal layering. Sacred patterns are decorative: gold mandalas, lotus lines, Om or foliage at approximately 4–10% opacity, placed away from body text. Decorative elements have empty alt text or `aria-hidden="true"` and do not capture input.

## Shapes & photography

### Radius scale

| Token | Size | Use |
|---|---:|---|
| `{rounded.none}` | 0px | Full-bleed sections, navigation and footer |
| `{rounded.xs}` | 4px | Tiny details |
| `{rounded.sm}` | 8px | Fields, compact utility surfaces |
| `{rounded.md}` | 12px | Standard buttons, icon tiles |
| `{rounded.lg}` | 16px | Program, objective, gallery and office cards |
| `{rounded.xl}` | 24px | Featured campaigns, quotes, founder panels |
| `{rounded.full}` | 9999px | Circular icon controls, filter chips, status badges |

### Photography direction

- Use warm, natural, culturally appropriate imagery: spiritual landscapes, temples, nature, teaching, yoga and service. Avoid oversaturated stock imagery, staged stereotypes and artificial religious spectacle.
- Home hero: 16:9 or wider desktop, portrait-aware art direction on mobile. Founder portrait should be visible and respectful; no text over eyes or face. On desktop use a controlled text area left and portrait focal point right when the image permits. If the source image is centered, use a split composition or reposition within a safe crop rather than forcing the overlay.
- Inner heroes: 16:6–16:9 landscape with a centered heading and short lead. Use a tonal scrim strong enough for actual text contrast. Example starting scrim: `linear-gradient(90deg, rgba(36,22,15,.88), rgba(36,22,15,.55) 45%, rgba(36,22,15,.14))`; evaluate per photograph. For centered titles use a more uniform dark overlay.
- Featured campaigns: 4:3 or 3:2, program cards 16:10, gallery thumbnails 4:3 with full original aspect ratio in lightbox. Use `object-fit: cover` for thumbnails, `contain` for complete images in lightbox.
- Founder images must be approved and identity verified by the client; preserve facial details. Do not create synthetic portraits or use third-party photographs as proof of foundation activities.
- Documentary gallery uses actual approved photos and factual captions only. Illustrative campaign imagery must not imply real events, facilities or beneficiaries.
- Give images explicit dimensions or aspect-ratio to avoid layout shifts; provide meaningful alt text, responsive sources and lazy loading below the fold. Prioritize only the actual LCP image. Keep decorative art out of the accessibility tree.

## Components

The front matter specifies reusable defaults. The following rules define states and composition; component names correspond to the YAML `components` keys. Do not hardcode alternate styling on individual pages.

### Buttons & links

**`button-primary`** — saffron background, white label, 12px radius, min-height 48px, 12px × 24px padding. Use one dominant action per local action group. Hover uses `button-primary-hover`, pressed uses `button-primary-active`. Pressed state may translate down 1px; never collapse or significantly scale the target. Apply a clearly visible 2px focus outline with 3px offset, using contrasting outline for the background. Loading retains its width and label or meaningful progress text.

**`button-secondary`** — soft saffron and darker orange text. Use beside a primary CTA for a less important action. **`button-outline`** — white with 1px primary-hover border, hover to primary-soft. **`button-outline-on-image`** — dark overlay surface with ivory text and light 1px border, solid enough to maintain readability on photography. On a light photograph switch to an appropriate standard button rather than guessing contrast. All text may wrap when necessary.

**`button-icon-circular`** — 44px minimum circle, consistent 20–24px icon, accessible name for icon-only controls. Provide pressed, focus and disabled states. Navigation links are anchors; in-place actions are buttons. Inline links are underlined, with 3px underline offset; CTA text and headings are not underlined. Disabled controls use `button-disabled`, native disabled semantics where applicable, and a nearby explanation if the action is unavailable.

### Header and mobile navigation

**`primary-nav`** — sticky ivory header, nominal height 80px desktop, min-height 72px tablet and 64px mobile. Use auto-height if labels wrap. Center the content to the main grid. Logo and wordmark left, nav links and orange contact CTA right. The circular Om mark is approximately 52px desktop and 40px mobile. Wordmark in maroon, subtitle in muted earth. The active link uses primary text and a 2px saffron underline with `aria-current="page"`; do not depend solely on color. Keep a subtle bottom rule or scroll shadow.

Nav labels: गृहपृष्ठ · हाम्रो परिचय · उद्देश्य · कार्यक्रम · ग्यालरी · सम्पर्क गर्नुहोस्. Preserve actual route names; do not add fake links. Collapse into a mobile menu before the logo, links or CTA collide (default below 1200px; adjust against actual wordmark width). Mobile brand remains visible; a 44px menu button opens `mobile-nav`. Use an accessible drawer/dialog, close button, Escape, focus return, scroll lock and close-on-route-change. Desktop nav stays one line where space permits. Include a keyboard-accessible skip link.

### Heroes and headings

**`hero-home`** — full-bleed controlled photo, desktop min-height `clamp(520px, 72vh, 740px)`, but content determines final height. Left-aligned text area max 620px and approved founder image with safe focal point. Use one display heading, the customer-approved tagline, optional founder title and two CTA links. On mobile use a split portrait/content arrangement if overlaid text cannot stay legible without hiding the face. No carousel or autoplay video by default.

**`hero-inner`** — 280–420px desktop minimum visual area, 220–300px mobile as content permits. One H1 and optional concise lead. Objectives may instead use the ivory mandala variant with dark text and natural foliage, matching the supplied screenshot. Programs, Gallery and Contact should use the same hero family, not independent visual systems.

**`section-heading`** and **`section-eyebrow`** — restrained gold-deep eyebrow, main heading in ink, optional concise body lead. 8px–16px between these elements. Left aligned for reading sections; centered for introductions and card-grid headings. Small lotus or Om ornament is optional, not a mandatory separator.

### Programs, objectives and vision

**`program-card`** — white, 16px radius, 1px decorative hairline; top full-bleed 16:10 image clipped to top corners, content padding 24px desktop/20px mobile. Order: optional meaningful status, heading, short summary, detail link. Use flex column with action at bottom when practical; permit card height to grow. Hover may tint the border or subtly change link color, with no large zoom or lift. Do not nest interactive controls inside a whole-card link.

**`featured-campaign`** — soft saffron panel, 24px corners, 32px padding where not full-bleed; 4:3 photo and long-form description. Use for गौसेवा तथा गौसंरक्षण and वैदिक गुरुकुल स्थापना. Nature-themed variants may use green-soft for the background and green icon accents, while the primary CTA remains saffron. Preserve all goals, curriculum and quotes on the appropriate detail page.

**`objective-card`**, **`vision-card`** — white card, 24px padding, 16px radius, restrained border. Use `icon-tile` or `nature-icon-tile` (48px tile, 24px icon), title and concise supporting paragraph. No uniform icon color rainbow. Do not use meaningless numbered badges.

**`founder-card`** — sand panel, approved portrait and text, generous separation. **`institution-card`** — structured definition list of establishment, registration, affiliation and related details; wrap gracefully on mobile. Never invent a biography or founder message.

**`quote-panel`** — gold-soft, maroon serif text, modest decorative quote marks, 32px padding (24px mobile). Allow multiple lines and use semantic `blockquote` for actual supplied quotations; avoid attributing quotations to an unverified author. Reserve for key content such as वसुधैव कुटुम्बकम् or the foundation's संकल्प.

**`badge-planned`** — only when initiative is documented as planned. **`badge-active`** — only when operational status is verified. Status labels such as प्रस्तावित or सञ्चालनमा must accompany color. Omit badge when status is unknown rather than guessing.

### Gallery and filtering

**`filter-chip`** — white with control-border outline; pill shape, min-height 44px. **`filter-chip-active`** — primary with white text, selected semantics (`aria-pressed` for toggle/filter buttons). Use a wrap layout; if needed on small screens, allow horizontal scrolling within the filter region only. A clear selection label and result count/empty state should update when filtering.

**`gallery-card`** — rounded image, factual caption below, date only if supplied; image button opens accessible lightbox. Use fixed grid ratios, not a visually unstable masonry implementation by default. **`gallery-lightbox`** — nearly opaque dark backdrop, contained full-resolution image, close and previous/next controls, visible count, caption, Escape, arrow-key navigation, focus trap/return and scroll lock. Touch gestures optional, never the only interaction. Fullscreen view must not crop content.

**`empty-state`** — warm sand panel, simple decorative icon and helpful text such as “तस्बिरहरू छिट्टै उपलब्ध हुनेछन्।” Do not fill gallery with fake events or placeholder thumbnails that look like documentary evidence.

### Contact, fields and feedback

**`office-card`** — 16px radius, white, heading, location, address, verified phone, optional verified contact person and directions action. Use accessible click-to-call links; ensure displayed local and international numbers are correct. Do not invent coordinates, email, office hours or social links.

**`input-default`** / **`textarea`** — white, 1px control-border outline, 8px radius, 12px × 16px padding. Inputs min-height 52px; textarea min-height 144px and vertically resizable. Use labels above controls, 8px gap, helper/error text below and 16–24px between fields. Placeholders supplement rather than replace labels. Use muted text for placeholders. Form labels are dark and at least 16px on mobile.

**`input-focused`** — 2px focus outline, preserve field dimensions. **`input-error`** — error-colored border, message and `aria-invalid` / `aria-describedby`. **`input-disabled`** — disabled colors and native semantics. Select fields follow the same height and border, with clearly visible chevron and proper label. Required fields include textual instructions; group optional fields correctly. Use autocomplete and appropriate input modes for name, phone and email. Do not enforce Nepali-only phone formats for international visitors.

**`feedback-success`**, **`feedback-error`**, **`feedback-info`**, **`feedback-warning`** — tinted semantic panel plus icon and text. Use live regions for submission outcomes, focus management for invalid fields, and avoid auto-disappearing critical errors. Real success only after a successful configured request; never fake submission. If no contact service is configured, provide a clear unavailable message and working phone links, instead of silently collecting data.

### Disclosures, breadcrumbs and CTA

**`disclosure-row`** — semantic disclosure/accordion with visible heading label, 16px vertical padding, decorative divider and 44px minimum interactive row. Accessible expanded state; content remains readable and can be navigated by keyboard. Use only for useful FAQs or supporting detail, not to hide all essential institutional information.

**`breadcrumb`** — optional on inner/detail pages; use semantic nav and current-page indication. Do not force it on top-level pages with simple navigation.

**`contact-cta`** — full-width maroon panel with ivory heading, short supporting copy, and a high-contrast action. Prefer a white button with maroon text (`surface` / `maroon`) on this dark background; orange may be used only if its boundary remains clear. Use a subtle gold ornament at the far edge. No donation CTA unless approved and supported.

### Footer

**`footer`** — deep maroon, ivory headings, warm muted text and decorative gold accent. Desktop four groups: identity, quick links, major initiatives, contact information. Tablet two columns; mobile stacked. Show the verified registration/affiliation information, office numbers and genuine external links when available. Keep spiritual closing lines in a separate compact strip. Copyright line uses dynamic year. No invented social accounts, no inaccessible low-contrast fine print. Footer links must underline on hover/focus and stay visible on dark surfaces.

## Page composition

The following is a proposed page hierarchy, not replacement customer copy. Every substantive item in the approved content must remain accessible through a suitable page or detail route. Reuse existing paths instead of creating duplicates.

| Page | Recommended sequence |
|---|---|
| गृहपृष्ठ (`/`) | Header → founder-focused hero → foundation overview → two flagship campaigns → other initiatives → vision → approved gallery preview → contact CTA → footer |
| हाम्रो परिचय (`/about`) | Spiritual landscape hero → full introduction and history → founder profile → institutional details → values → universal welfare → संकल्प and quotation → footer |
| उद्देश्य (`/objectives`) | Ivory/mandala hero → mission and objectives → strategic objective cards → integrated Gurukul/Gaushala/nature concept → eight long-term vision areas → commitment → footer |
| कार्यक्रम (`/programs`) | Consistent inner hero → गौसेवा and गुरुकुल flagship sections → program grid → detailed descriptions or detail links → contact CTA → footer |
| Program detail (`/programs/[slug]`) | Breadcrumb → title and appropriate imagery → full supplied description → goals/curriculum/future vision as relevant → quotation → related initiatives → contact CTA |
| ग्यालरी (`/gallery`) | Inner hero → filters → approved media grid or honest empty state → accessible lightbox → footer |
| सम्पर्क गर्नुहोस् (`/contact`) | Inner hero → four office cards → verified directions → configured form or clear alternative → footer |

Use customer-provided Nepali names and exact institutional information. Keep the proposed programs distinct from real operational services. Do not insert a generic statistics banner, fake testimonials or fabricated upcoming events to fill empty space.

## Motion & interactions

- Default timing: 150ms micro-interaction, 200ms control transition, 300ms drawer/dialog. Easing: `cubic-bezier(.2,.7,.2,1)` for entrance, `ease-out` for small state changes.
- Animate opacity, color or transform only where useful. Avoid continuous background movement, parallax, bouncing sacred symbols, scroll-jacking or long staggered reveals. Content should be visible even if JS fails.
- Hover effects must not be required for access; use focus-visible and touch equivalents. Do not cause layout shift on hover.
- Respect `prefers-reduced-motion: reduce`: eliminate decorative motion and transform transitions, use instant or minimal transitions for controls; avoid smooth scrolling when reduced motion is requested.
- Never autoplay audio or video. Loading states should preserve layout and provide textual progress where meaningful.

## Responsive behavior

| Range | Container and major changes |
|---|---|
| 1920px+ | 1320px content max remains; full-bleed backgrounds only where intentional |
| 1200–1919px | 48px gutters, desktop nav if content fits, 3-column program grid, 2-column flagship sections |
| 1024–1199px | 32px gutters, mobile nav if needed, 3-column programs only if cards retain comfortable width; otherwise 2 |
| 768–1023px | 32px gutters, 2-column programs/objectives/gallery, split sections may stack, 64px section spacing |
| 600–767px | 20px gutters, 1-column programs, 2-column gallery if thumbnails/controls fit, stacked offices and campaigns |
| 360–599px | 20px gutters, 1-column reading layout, gallery 2 columns only with adequate targets and captions |
| 320–359px | 16px gutters, 1-column cards/gallery, compact brand, wrap CTA groups; no horizontal page overflow |

Use mobile-first CSS, fluid typography where compatible, and actual content-driven breakpoints rather than device-specific pixel assumptions. Test 320, 375, 425, 768, 1024, 1280, 1440 and 1920px widths. Header, portrait, Nepali titles, contact numbers and long captions must be checked at each range. Allow zoom to 200% without clipping or lost functionality; verify reflow at 320 CSS pixels. Ensure touch targets are preferably at least 44×44 CSS pixels (a design standard above the WCAG 2.2 AA 24px minimum target-size criterion with its exceptions). Do not shrink action labels below their normal font size to force a fit.

## Accessibility & performance

- Target WCAG 2.2 AA; actual compliance requires testing of the implemented site. Use semantic landmarks, skip link, logical headings, keyboard focus, correct accessible names and native form controls where possible.
- Validate text/non-text contrast in all states. Focus rings cannot be hidden by sticky headers or cropped by overflow. Ensure active navigation, selected chips, errors and program status are not color-only.
- Every modal/drawer must have an accessible name, appropriate dialog semantics, focus containment and restore focus to its trigger. Respect keyboard operation and screen reader reading order.
- Provide alt text for meaningful images; avoid repeated decorative image descriptions. Use captions for approved videos and no autoplay.
- Prefer static/server-rendered content and only hydrate interactive components. Use existing framework image/font optimization. Supply intrinsic image sizes, responsive formats, and lazy loading except for important above-the-fold imagery.
- Keep animations and dependencies lightweight. Target good Core Web Vitals (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at the 75th percentile); these are goals, not measured results. Test on mobile and slower networks.
- Do not block core content behind loading overlays, consent walls or needless client JS. Preserve readability with image/font failure.

## Implementation mapping

Map YAML names to existing CSS custom properties, Tailwind theme tokens or the current equivalent. Do not replace the project's tooling just to implement this mapping. Example CSS bridge (not a separate theme):

```css
:root {
  --color-primary: #C34B0A;
  --color-on-primary: #FFFFFF;
  --color-primary-hover: #A43A08;
  --color-canvas: #FDF9F2;
  --color-surface: #FFFFFF;
  --color-ink: #3D271C;
  --color-body: #4B382E;
  --color-focus: #783022;
  --radius-button: 12px;
  --radius-card: 16px;
  --space-section: 88px;
}
@media (max-width: 1023px) { :root { --space-section: 64px; } }
@media (max-width: 767px) { :root { --space-section: 48px; } }
```

Extend the bridge to cover all tokens actually used by the application. Keep one canonical mapping and verify it against this file after changes. Component state properties that the sample front matter does not represent (border, focus, transition, responsive rules) are intentionally defined in prose. Do not add unsupported schema fields merely to encode every CSS property.

## Do's and don'ts

### Do

- Keep the existing spiritual identity, logo and approved photographs. Use consistent warm ivory, earth text and saffron CTAs on all six pages.
- Follow the typography scale, generous Nepali line heights and responsive layout rules.
- Make primary actions visually clear and use secondary treatments for alternatives.
- Use gold patterns and foliage sparingly and outside reading areas.
- Preserve complete customer information in centralized content data and reusable components.
- Provide truthful empty, loading, error and success states. Verify all links and contact functionality.
- Use the same program, heading, quote, office and gallery components across pages.

### Don't

- Don't copy Nike commerce patterns such as cart, product pricing, sale badges or retail filters unrelated to the foundation.
- Don't use decorative orange or gold as normal-sized white text backgrounds. Don't use pale gold as functional text on ivory.
- Don't place long headings across the founder's face, burn text into photography, or clip Devanagari characters.
- Don't introduce generic SaaS styling, exaggerated shadows, neon, aggressive gradients, automatic carousels or arbitrary radii.
- Don't fabricate photographs, institutional claims, program status, testimonials, payment information or form success.
- Don't force a redesign of functioning routes or add unrequested admin features, databases or external libraries.

## Iteration guide

1. Inspect `design.md`, project theme, existing components and approved customer content before changing code.
2. Establish canonical theme variables and typography; check the header and one button in all states first.
3. Apply shared page heroes, sections, cards, quotes and footer. Complete Programs, Gallery and Contact before polishing existing pages.
4. Compare each component against its front-matter token references and prose rules. Reuse existing components instead of duplicating them.
5. Verify responsive layouts, language rendering, real assets, content coverage and interaction states with a browser. Check reduced-motion and keyboard behavior.
6. If the project uses a compatible Google design.md CLI, run its documented lint command against the actual case-sensitive filename (`design.md`); the sample suggests `npx @google/design.md lint design.md`. Check CLI availability and schema compatibility before installing/running. Independently parse YAML and resolve references.
7. Run the project's existing lint, type checks, tests and production build. Record actual results and unresolved client-dependent items. Do not publish or push changes without authorization.

## Release acceptance checklist

- [ ] All six navigation routes complete, with consistent header, hero family and footer.
- [ ] Primary orange and supporting palette resolve through canonical theme tokens.
- [ ] Contrast checked on rendered text, controls, focus states and real photo overlays.
- [ ] Nepali typography renders correctly with no clipped vowel marks, missing glyphs or horizontal overflow.
- [ ] Flagship programs, remaining initiatives, institutional details and long-term vision represented without omissions or invented status.
- [ ] Approved founder portrait and public spelling confirmed by client.
- [ ] Gallery filters, keyboard lightbox and honest empty state tested.
- [ ] Phone links and directions verified; contact submission is real or clearly unavailable.
- [ ] Layout tested at all specified widths and with keyboard/zoom/reduced motion.
- [ ] No broken assets, dead links, fake social accounts, unexpected layout shift or console errors.
- [ ] Production build and actual test outcomes documented.

## Known gaps and verification requirements

This is a proposed design system derived from the user-provided sample, screenshots and customer requirements, not an extraction of the live project's CSS. The source repository, original font files, actual mobile screenshots and production domain were not inspected. Confirm existing stack, route names, official logo, exact public spelling, founder photograph identity and gallery permissions before publishing. Form backend, verified map coordinates, email, social accounts and donation details were not established; implement only approved functionality. Photo-overlay contrast depends on actual assets and must be checked in the browser. Light theme is the default; a separate dark theme is not specified or required.

## Bilingual public website

Nepali remains the default at existing paths. Keep its Devanagari fonts, root scaling, imagery, animation, colors and hierarchy. English uses the same screens under /en. Use the registered name **Bhakti Yog Foundation Nepal** and the brand line **Devotion • Knowledge • Service • Values**.

English uses Latin variable Noto Serif (Georgia, serif) for the hero, principal headings and spiritual quotations. Use Latin variable Noto Sans (system-ui, Arial, sans-serif) for other text. Use Devanagari for Sanskrit and Nepali fallback text. The English root stays at 100% of the browser preference; do not multiply its rem tokens by the Nepali large-screen scale.

| Role | Weight / leading | 320–767 | 768–1100 | 1101–1599 | 1600–2399 | 2400+ |
| --- | --- | --- | --- | --- | --- | --- |
| Hero | 700 / 1.17 | 32–40 | 42–52 | 56–64 | 64–72 | 76–88 |
| Page title | 700 / 1.25 | 30–36 | 38–44 | 44–48 | 48–56 | 60–68 |
| Section | 650 / 1.25 | 26–30 | 32–36 | 36–40 | 40–48 | 48–56 |
| Card | 600 / 1.3 | 19–21 | 21–23 | 22–24 | 24–26 | 28–32 |
| Body | 400 / 1.7 | 16 | 17 | 17 | 18–20 | 22–24 |
| Navigation | 600 / 1.45 | 16 | 16 | 15–16 | 17–18 | 20–22 |
| Buttons | 600 / 1.45 | 15–16 | 16 | 16 | 17–18 | 20–22 |
| Captions | 500 / 1.55 | 13 | 14 | 14 | 15–16 | 17–18 |

Sizes are CSS pixels at default zoom. Use bounded rem tokens and clamp, not physical screen dimensions. Keep long paragraphs within 75ch, and allow cards and program titles to grow. The English content container stops at 100rem; TV navigation may use up to 108rem.

### Language control and navigation

Keep Contact Us as the primary saffron action. Immediately follow it with the secondary language group: नेपाली and EN on desktop, नेपाली and English in the expanded menu through 87.5em (1400px by default). Keep the mobile program shortcut and hamburger. Allow brand text to wrap. Use the short label Vedic Astrology in navigation and Vedic Astrology Consultation on the page.

Use 44px minimum targets, 600 weight, own-script fonts, a surface background, 1px #D7C2A6 border and 10px corners. Selected: white on #783022. Inactive: #783022; hover: #F8EDD0. Provide a maroon focus outline, native buttons and an accessible pressed state. The URL, not a stored preference, determines selection. Keep the path, query and fragment when switching.
