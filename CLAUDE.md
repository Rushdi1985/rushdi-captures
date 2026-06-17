# Rushdi Captures v2 — Claude Code Context

## Project
Photography portfolio + admin dashboard for **Rushdi Ashique**, Ottawa-based photographer.  
Live: https://www.rushdicaptures.com  
Repo: https://github.com/jobayer1007/rushdi-captures-v2

---

## Tech Stack
| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router, React 18 |
| Database | MongoDB + Mongoose (no SQL, no Prisma) |
| Images | Cloudinary — all uploads and delivery |
| Admin UI | MUI v5 + Emotion (admin only) |
| Auth | JWT + cookies via `jose`, no NextAuth |
| Email | Nodemailer + Gmail |
| Lightbox | `yet-another-react-lightbox` ✅ installed |
| Grid/Masonry | `react-photo-album` ✅ installed |
| Animations | Install `framer-motion` for all scroll/page animations |
| Carousel | Swiper.js |
| Styling | CSS Modules per component (no Tailwind) |
| Fonts | Cormorant Garamond (headings), Open Sans (body) |

---

## Directory Map
```
src/
├── app/
│   ├── (root)/            ← Public pages
│   ├── (admin)/dashboard/ ← Admin pages
│   ├── api/               ← API routes
│   └── login/
├── components/
│   ├── Dashboard/         ← Admin-only components
│   ├── Home/              ← Homepage section components
│   ├── Gallery/
│   ├── Shared/            ← Button, Modal, ContactForm, etc.
│   └── NavigationBar/
├── models/                ← Mongoose schemas
├── service/               ← Data fetching (use fetchWithFallback from ./request)
├── libs/                  ← connectToDb, sendEmail, deleteFromCloudinary, etc.
├── constants/
│   └── index.js           ← Admin sidebar nav (drawerData[])
└── middleware.js           ← Protects /dashboard/* via JWT
```

---

## Conventions

### Components
- Functional components only, no class components
- `"use client"` only when using hooks or browser events — prefer async server components for data fetching
- Co-locate CSS: `MyComponent.jsx` + `MyComponent.css` in same folder
- All new components go in `src/components/[Section]/ComponentName/`

### Adding Admin Nav Items
Edit `src/constants/index.js` → add to `drawerData[]`:
```js
{ href: '/dashboard/analytics', text: 'Analytics', icon: <LuBarChart2 size={20} /> }
```

### New Admin Page
`src/app/(admin)/dashboard/[section]/page.jsx`

### New Public Page
`src/app/(root)/[section]/page.jsx`

### New API Route
`src/app/api/[resource]/route.js`

### New Mongoose Model
`src/models/[Category]/ModelName.js`  
Always: `mongoose.models.X || mongoose.model('X', schema)`

### Data Fetching
Use `fetchWithFallback` from `src/service/request.js` for all GET service functions:
```js
import { fetchWithFallback } from './request';
export const getMyData = async () =>
  fetchWithFallback(url, options, () => ({ success: false, data: null }), 'label');
```

---

## Environment Variables
```
MONGODB_URI
MONGODB_DB_NAME
TOKEN_SECRET
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
NODEMAILER_EMAIL
NODEMAILER_PW
NEXT_PUBLIC_BASE_URL
GA4_MEASUREMENT_ID          ← add when setting up analytics
GA4_SERVICE_ACCOUNT_KEY     ← add when setting up analytics
```

---

## Design System — Public Site

### Philosophy
Dark, cinematic, breathing room. Photos are the hero — every design decision serves them.
Think editorial photography book, not a typical web portfolio.

### Colors
```css
--color-bg:        #111010;   /* near-black body */
--color-surface:   #1a1a1a;   /* card/section backgrounds */
--color-white:     #ffffff;
--color-accent:    #C9A96E;   /* warm gold — use sparingly, CTAs only */
--color-muted:     rgba(255,255,255,0.5);
--color-border:    rgba(255,255,255,0.08);
```

### Typography
```css
--font-heading: 'Cormorant Garamond', serif;   /* all headings, large display text */
--font-body:    'Open Sans', sans-serif;        /* body, UI, captions */
```
- H1 hero: 80–120px, font-weight 300, letter-spacing 0.05em
- H2 section: 48–64px, font-weight 400
- Body: 14–16px, line-height 1.8, color rgba(255,255,255,0.75)
- All-caps labels: 11–12px, letter-spacing 0.2em, font-weight 600

### Spacing
- Section padding: 120px vertical (80px mobile)
- Container max-width: 1400px, padding 0 40px
- Between elements: multiples of 8px

### Animation (Framer Motion — install it)
```
npm install framer-motion
```
Standard patterns to use consistently:
- **Fade up on scroll**: `initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} transition={{ duration:0.7, ease:'easeOut' }}`
- **Stagger children**: wrap with `motion.div` + `staggerChildren: 0.12`
- **Image reveal**: clip-path expand from bottom `clipPath: 'inset(100% 0 0 0)' → 'inset(0% 0 0 0)'`
- **Page transitions**: `AnimatePresence` + `motion.main` with opacity 0→1, duration 0.4s
- **Hover on cards**: `whileHover={{ scale: 1.02 }}` + `transition={{ duration: 0.3 }}`
- NO janky, fast, or bouncy animations — everything ease-out, 0.4–0.8s

### Image Optimization (Cloudinary)
Replace `q=75` URL params with Cloudinary's auto transformation.
In `next.config.js`, add a custom Cloudinary loader so all `next/image` calls auto-use:
`f_auto,q_auto,w_auto` — this serves WebP/AVIF automatically.
```js
// next.config.js addition
images: {
  loader: 'custom',
  loaderFile: './src/libs/cloudinaryLoader.js',
}
// src/libs/cloudinaryLoader.js
export default function cloudinaryLoader({ src, width, quality }) {
  const base = src.split('/upload/')[0];
  const path = src.split('/upload/')[1];
  return `${base}/upload/f_auto,q_auto,w_${width}/${path}`;
}
```

---

## Design System — Admin Dashboard (keep existing)
- Sidebar: dark navy gradient (already implemented, don't change)
- Main content: `#f8fafc` light grey (already implemented)
- Accent: blue `rgba(59,130,246,x)`

---

## SEO Requirements
Every public page must use Next.js Metadata API:
```js
// In each page.jsx
export const metadata = {
  title: 'Page Title | Rushdi Ashique — Ottawa Photographer',
  description: '...',
  openGraph: {
    title: '...',
    description: '...',
    images: [{ url: 'https://res.cloudinary.com/...', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};
```

Add JSON-LD structured data to the homepage layout:
```js
// LocalBusiness schema for a photographer
{
  "@context": "https://schema.org",
  "@type": "Photographer",
  "name": "Rushdi Ashique",
  "url": "https://www.rushdicaptures.com",
  "telephone": "+16132201165",
  "address": { "@type": "PostalAddress", "addressLocality": "Ottawa", "addressRegion": "ON" },
  "sameAs": ["instagram URL", "facebook URL"]
}
```

Sitemap: create `src/app/sitemap.js` (Next.js built-in) — generates `/sitemap.xml` automatically.
Robots: create `src/app/robots.js`.

---

## What's Already Done (Don't Rebuild)
- ✅ Admin panel: sidebar, auth, galleries, stories, hero, highlights, testimonials, about
- ✅ Lightbox on gallery pages (yet-another-react-lightbox)
- ✅ Cloudinary upload (DropZone component)
- ✅ JWT auth + middleware
- ✅ Email sending (Nodemailer)
- ✅ Swiper carousel
- ✅ Scroll-based navbar transparency

---

## Known Bugs to Fix First
**1. Email routing bug** — `src/app/api/send-mail/route.js`
```js
// Current (wrong — sends TO client, Rushdi only gets BCC)
to: email,
bcc: process.env.NODEMAILER_EMAIL,

// Fix — Rushdi gets it, client gets a copy
to: process.env.NODEMAILER_EMAIL,  // rushdi.ashique@gmail.com
replyTo: email,
cc: email,
```
Also update phone in HTML template: `+880-1713-279557` → `+1 613 220 1165`

**2. The 01-05 placeholder sections** are from the old deployed build, not the current code.
`HomeServices.jsx` already shows Stories. Deploying v2 fixes this automatically.

**3. Lorem ipsum in Latest Story** — DB content problem, not code.
Rushdi fixes via `/dashboard/stories` → edit "rushdi-photography2" description.

---

## Phase 1 — Critical Fixes + Deploy v2 (Day 1)
- [ ] Fix email routing bug (above)
- [ ] Update contact details: Ottawa, ON | +1 613 220 1165
- [ ] Update Navbar: "Galleries" → "Portfolio" (in `src/components/NavigationBar/Navbar.jsx`, change the label text; keep href `/galleries` for now)
- [ ] Add `framer-motion` to package.json
- [ ] Add Cloudinary custom loader to `next.config.js`
- [ ] Add `sitemap.js` and `robots.js` to `src/app/`
- [ ] Deploy v2 to production

## Phase 2 — Public Site Redesign (Days 2–4)
- [ ] **Homepage**: Full redesign — cinematic hero, animated gallery strip, categorized portfolio tiles, latest story section, about teaser, contact CTA. Apply Framer Motion throughout.
- [ ] **Navbar**: Redesign — thinner, cleaner, blur backdrop, active state underline animation. Links: Home | Portfolio | Stories | About | Contact
- [ ] **Footer**: Redesign — columns: logo + tagline, quick links, social, contact info
- [ ] **Portfolio landing page** (`/portfolio`): 3 category tiles (Portraits & Families | Events & Concert | Nature & Documentary) using `react-photo-album` masonry
- [ ] **Strangers gallery** (`/portfolio/strangers`): Full-screen dark, `yet-another-react-lightbox`, vertical scroll focus on faces/emotion
- [ ] **Gallery pages**: Improve masonry layout, add smooth lightbox transition
- [ ] **Stories pages**: Improve typography hierarchy, reading experience
- [ ] **About page**: Redesign with photo + bio split layout
- [ ] **Contact page**: Ottawa, ON + Canadian phone, redesigned form

## Phase 3 — Gallery Category System (Day 3)
- [ ] Add `category` field to `GalleryModel.js` (enum: portraits, events, documentary, strangers, other)
- [ ] Update gallery admin (`/dashboard/galleries/add`) to include category dropdown
- [ ] Filter gallery list by `?category=` query param
- [ ] Update `/portfolio` tiles to link to filtered gallery views

## Phase 4 — Admin Enhancements (Days 5–7)
- [ ] **Contact submissions log**: Save form submits to DB (new `ContactModel`) + admin page `/dashboard/contacts`
- [ ] **Analytics dashboard** (`/dashboard/analytics`): Install `@google-analytics/data`, GA4 API route, charts for visitors / top pages / traffic sources / devices
- [ ] **Site settings page** (`/dashboard/settings`): Contact details, social links, SEO defaults — stored in MongoDB, fetched by public pages
- [ ] Add nav entries to `src/constants/index.js` for all new admin sections

## Phase 5 — Ponxia Integration (When Ponxia API Ready)
- [ ] Add "Book a Session" button to hero + contact page → `/book`
- [ ] `/book` page: Phase A = redirect to Ponxia hosted page; Phase B = embed widget
- [ ] `/dashboard/bookings`: Show Ponxia booking data via API
- [ ] Rushdi's services in Ponxia: Free Consultation (30min), Portrait (1hr), Mini Session (30min), Family (1.5hr), Event (custom)
- [ ] Stripe payment (Canadian account) — tests Ponxia's global payment flow

---

## DO NOT
- Use `localStorage` or `sessionStorage`
- Use Prisma, TypeORM, or any SQL
- Install Tailwind (not in this project — use CSS Modules)
- Store images locally (always Cloudinary)
- Create a new auth system (JWT is done)
- Use fast/bouncy animations (ease-out only, 0.4–0.8s)
- Add Tailwind utility classes (this project uses CSS Modules)
- Fetch data client-side when a server component can handle it
- Add more than one animation type per component (keep it restrained)
