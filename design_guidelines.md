# Airpark Pro - Design Guidelines

## Design Approach

**Selected Approach**: Design System Foundation with Custom Refinement

This parking management PWA combines enterprise-grade functionality with consumer-friendly aesthetics. Drawing inspiration from **Linear** (clean data displays, crisp typography), **Stripe** (minimalist forms, clear hierarchy), and **Notion** (intuitive dashboards, organized information architecture), the design prioritizes efficiency while maintaining visual lightness.

**Core Principles**:
- Information clarity over decoration
- Generous whitespace for breathing room
- Consistent patterns for learned behavior
- Progressive disclosure for complex workflows

---

## Typography System

**Font Stack**: Inter (Google Fonts) for all text
- **Display/Headers**: 
  - H1: text-3xl (30px), font-semibold, tracking-tight
  - H2: text-2xl (24px), font-semibold
  - H3: text-xl (20px), font-medium
  - H4: text-lg (18px), font-medium

- **Body Text**:
  - Large: text-base (16px), font-normal - for primary content, table cells
  - Regular: text-sm (14px), font-normal - for labels, descriptions
  - Small: text-xs (12px), font-normal - for metadata, timestamps

- **Interactive Elements**:
  - Buttons: text-sm, font-medium
  - Links: text-sm, font-medium, underline on hover
  - Navigation: text-sm, font-medium

**Hierarchy Rules**:
- Page titles use H1 with generous bottom spacing (mb-8)
- Section headers use H2/H3 with moderate spacing (mb-4 to mb-6)
- Card titles use H4 with tight spacing (mb-2)
- All caps avoided except for small labels (uppercase tracking-wide text-xs)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** (e.g., p-4, gap-6, mb-8)

**Container Structure**:
- Max-width: max-w-7xl for main content areas
- Padding: px-4 sm:px-6 lg:px-8 (responsive horizontal padding)
- Section spacing: py-8 between major sections
- Card padding: p-6 for standard cards, p-4 for compact cards

**Grid Systems**:
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Vehicle gallery: grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4
- Forms: Single column max-w-2xl for optimal completion
- Tables: Full-width with sticky headers

**Responsive Breakpoints**:
- Mobile-first approach
- sm: 640px (2-column layouts begin)
- md: 768px (sidebar becomes visible)
- lg: 1024px (full multi-column dashboards)

---

## Component Library

### Navigation
**Sidebar Navigation** (Desktop):
- Fixed left sidebar, width w-64
- Navigation items with icon + label, p-3, rounded-lg
- Active state: subtle background, medium font weight
- Grouped sections with dividers (border-t my-4)
- User profile at bottom with photo thumbnail + name

**Mobile Navigation**:
- Slide-out drawer triggered by hamburger menu
- Full-screen overlay with backdrop blur
- Same navigation structure as desktop

**Top Bar**:
- Height h-16, sticky top-0
- Contains: breadcrumbs (left), user profile dropdown + notifications (right)
- Profile dropdown shows: view profile, settings, logout

### Dashboard Cards
**Stat Cards** (Summary Metrics):
- Compact design: p-6, rounded-xl, border with soft shadow
- Structure: Icon (top-left), Label (text-sm, muted), Value (text-2xl, font-bold), Trend indicator (optional, bottom)
- Grid layout: 4 cards on lg, 2 on md, 1 on mobile

**List Cards** (Recent Activity):
- Header with title + "View All" link
- List items with icon, primary text, secondary metadata, action button
- Max 5 items visible, scrollable if needed
- Empty state with icon + message

### Forms
**Input Fields**:
- Standard height: h-11
- Border: border with rounded-lg
- Padding: px-4
- Labels: text-sm font-medium mb-2
- Helper text: text-xs muted, mt-1
- Error state: border-red-500, error message in red text-xs

**Form Layout**:
- Vertical spacing between fields: space-y-6
- Required indicator: asterisk in red next to label
- Submit buttons: full-width on mobile, auto-width on desktop (align right)

**Multi-Step Forms** (New Reservation):
- Progress indicator: stepped line with numbered circles
- One step visible at a time
- Navigation: "Back" + "Continue" buttons (or "Submit" on final step)

### Tables
**Data Tables** (Reservations, Vehicles):
- Sticky header: sticky top-0 with backdrop-blur
- Row height: h-14 for comfortable touch targets
- Alternating row backgrounds for readability
- Column headers: text-xs font-medium uppercase tracking-wide
- Cell padding: px-4 py-3
- Actions column (right): icon buttons for edit/delete/view
- Mobile: Transform to stacked card layout

**Table Features**:
- Tabs for filtering (Ativas, Este mês, Histórico): border-b with active indicator
- Search/filter bar above table
- Pagination: centered below table, showing "X-Y of Z"

### Buttons
**Primary CTA**:
- Height: h-11, px-6
- Rounded: rounded-lg
- Font: text-sm font-medium
- Full-width on mobile, auto-width on desktop

**Secondary**:
- Same dimensions, outlined style with transparent background

**Icon Buttons**:
- Square: w-10 h-10, rounded-lg
- Centered icon

**Button Groups**:
- gap-3 for separation
- Right-aligned in forms

### Modals & Overlays
**Dialog/Modal**:
- Centered on screen, max-w-md to max-w-2xl depending on content
- Backdrop: backdrop-blur-sm with semi-transparent overlay
- Modal: rounded-xl, shadow-2xl
- Header: p-6 with title (H3) + close button (top-right)
- Body: px-6 py-4
- Footer: px-6 py-4 with action buttons (right-aligned)

**Confirmation Dialogs** (Delete actions):
- Compact: max-w-sm
- Icon (warning/question), title, description, two buttons (Cancel + Confirm)

### Photo Upload Components
**Profile Photo**:
- Circle: w-24 h-24 rounded-full
- Upload button overlays bottom-right corner
- Preview immediately after selection

**Vehicle Photos**:
- Gallery grid: grid-cols-2 sm:grid-cols-3 gap-4
- Each photo: aspect-square, rounded-lg
- "Add Photo" tile with dashed border + plus icon
- Delete button (×) appears on hover in top-right corner

### Status Indicators
**Reservation Status Badges**:
- Pill shape: rounded-full, px-3, py-1
- Text: text-xs font-medium
- States: Próxima, Ativa, Concluída, Cancelada (each with appropriate semantic styling)

**Empty States**:
- Centered content with icon, heading (H3), description (text-sm), CTA button
- Minimum height to avoid jarring layout shifts

---

## Data Visualization

**Financial Summary** (Dashboard):
- Large number displays: text-4xl font-bold
- Comparison indicators: arrows + percentage change
- Compact sparkline charts for trends (optional enhancement)

**Monthly Summary** (Reservas):
- Horizontal stat bar: Total reservations | Gross value | Discount | Net total
- Each stat in separate segment with divider

---

## Iconography

**Icon Library**: Heroicons (via CDN)
- Use outline style for navigation and general UI
- Use solid style for active states and emphasis
- Consistent sizing: w-5 h-5 for inline icons, w-6 h-6 for standalone

---

## Responsive Behavior

**Mobile Optimizations**:
- Bottom navigation bar for primary actions (if needed)
- Collapsible filters (drawer pattern)
- Full-width CTAs for easier tapping
- Increased touch targets (min 44px height)

**Desktop Enhancements**:
- Multi-column layouts for efficiency
- Hover states for interactive elements
- Tooltips for additional context
- Keyboard navigation support

---

## Loading & Feedback States

**Skeleton Loaders**:
- Card skeletons: animated gradient pulse
- Table row skeletons: repeated rows with shimmer effect
- Match dimensions of actual content

**Toasts/Notifications**:
- Top-right position, max-w-sm
- Auto-dismiss after 4 seconds
- Success/error/info variants with appropriate icons
- Stacked if multiple appear

---

## Accessibility Notes

- Minimum contrast ratios maintained (WCAG AA)
- Focus indicators visible on all interactive elements (ring-2)
- ARIA labels for icon-only buttons
- Keyboard navigation fully supported (Tab, Enter, Escape)
- Form validation messages announced to screen readers

---

## Images

**Profile Photos**: Required for all users, displayed as circular avatars throughout the interface (sidebar, dropdowns, user lists)

**Vehicle Photos**: Minimum 1 per vehicle, displayed in:
- Card thumbnails in vehicle list (aspect-square, rounded corners)
- Full gallery in vehicle detail view (2-3 columns)
- Small thumbnail in reservation details

No hero images needed - this is a utility application focused on dashboard efficiency.