# Design Brief

## Direction

SouqOnline — Bilingual Arabic/English e-commerce marketplace. Warm, inviting aesthetic balancing professional trust with approachability. Role-based interfaces: buyer product browse, seller dashboard, admin approval workflows.

## Tone

Modern marketplace (Linear, Notion caliber). Ocean blue primary (trust), terracotta accent (warmth). Not corporate-stiff; not playful. Clarity over decoration.

## Differentiation

Warm yet professional. Bilingual RTL/LTR layout. Seller badges and approval workflows visible. Product cards with rounded shadows. Subtle golden success states.

## Color Palette

| Token              | OKLCH       | Role                                |
| ------------------ | ----------- | ----------------------------------- |
| background         | 0.98 0.008  | Cream-cool light; 0.13/0.01 dark    |
| foreground         | 0.18 0.015  | High contrast text; 0.92/0.008 dark |
| primary            | 0.42 0.14   | Ocean blue — trust (0.72/0.16 dark) |
| accent             | 0.58 0.15   | Terracotta — warmth (0.72/0.17 dark) |
| success            | 0.68 0.15   | Soft green — approval, live status  |
| warning            | 0.72 0.18   | Warm amber — pending actions        |
| info               | 0.65 0.16   | Cool cyan — notifications           |
| muted              | 0.94 0.01   | Subtle backgrounds, dividers        |
| destructive        | 0.55 0.22   | Red alert, removals                 |
| chart-1–5          | Varied      | Data visualization palette          |

## Typography

Display: Space Grotesk (geometric sans, headings). Body: Figtree (modern sans, UI). Mono: JetBrains Mono (code, validation). Arabic: Noto Sans Arabic (body fallback for RTL text). Scale: Hero 5xl/6xl bold, H2 3xl/4xl, label sm semibold, body base.

## Bilingual & RTL

HTML lang="ar" dir="rtl" for Arabic. Language toggle in header. Logical properties: margin-inline, padding-inline-start/end, text-align start/end. Icons flip on RTL. Smooth script switching via CSS font-family stacks.

## Elevation & Depth

Marketplace shadow hierarchy: shadow-subtle for cards, shadow-marketplace for elevated product cards, shadow-elevated for modals. Depth via background colors (muted sections alternate) not heavy shadows.

## Structural Zones

| Zone       | Background   | Border                 | Notes                                     |
| ---------- | ------------ | ---------------------- | ----------------------------------------- |
| Header     | bg-background | border-b border-border | Bilingual toggle, branding, user profile |
| Sidebar    | bg-card/muted | border-r border-border | Role-based navigation (buyer/seller/admin) |
| Content    | bg-background | —                      | Product grid, seller requests, dashboards |
| Alt rows   | bg-muted/40  | —                      | Table rows, list items                    |
| Modals     | bg-card      | border border-border   | Forms, approval workflows                 |
| Footer     | bg-muted/30  | border-t border-border | Links, support, copyright                 |

## Spacing & Rhythm

Section padding 2rem (sm: 1.5rem); card gaps via grid-gap-4; interior card padding 1.5rem; headline-to-body rhythm via text-scale rather than margin overrides.

## Component Patterns

Buttons: primary bg-primary rounded-lg py-2 px-4, secondary outline hover:bg-muted, accent for CTAs (publish, approve), destructive for remove/reject. Badges: success/warning/info for seller status. Product cards: bg-card border rounded-lg shadow-marketplace hover:shadow-elevated. Seller form: structured layout with section dividers. Admin approval: clear action buttons with status badges.

## Motion

Entrance: page load fade-in 0.3s, modal slide-in from bottom. Hover: card shadow elevation, text color shift on links. Loading: success-color spinner with label. Approval flow: smooth state transitions (pending → approved → live).

## Constraints

Logical properties for RTL: margin-inline, padding-inline-start/end, text-align start/end. No arbitrary hex colors — OKLCH tokens only. Product grids responsive: sm 2 cols, md 3 cols, lg 4 cols. Dense admin tables; spacious buyer browse. Arabic text uses Noto Sans Arabic fallback.

## Signature Detail

Warm terracotta (0.58/0.15/30) paired with cool ocean blue (0.42/0.14/240). Marketplace energy without sacrificing trust. Soft green success states signal approval. Bilingual toggle in header invites engagement. Seller approval badges with status badges create clear workflow visibility.

## KYC & Buyer Registration

Document upload zones: dashed borders, hover-to-primary, drag-highlight state. Preview thumbnails in 2–3 col grid with borders. Status badges (pending/approved/rejected) color-coded with icons. ID validation UI emphasizes front+back photo clarity.

## Buyer Dashboard

Product grid responsive (sm: 2 cols, md: 3 cols, lg: 4 cols). Seller badges in primary/success (verified). Filter sidebar sticky, card-styled, grouped filter sections. Category chips with border-primary on active.

## Admin KYC Review

Modal layout: document thumbnails in 2–3 col grid, full-size preview on click. Action buttons (approve/reject) with destructive/success colors. Fee config: text input in muted box with inline currency label and validation.

## Enhanced Patterns

KYC upload zone ▸ drag-highlight bg-primary/5. Status pulse animation (success-colored dot). Fee input ▸ mono font, muted background. Seller badge ▸ verified state bg-success/10. Document grid ▸ aspect-square thumbnails, border hover.

## Dark Mode KYC

Document zones: muted/20 → muted/30 on hover. Preview borders: border-border (0.28/0.012). Status badges: inverted text contrast. Upload feedback via primary-foreground text on dark.
