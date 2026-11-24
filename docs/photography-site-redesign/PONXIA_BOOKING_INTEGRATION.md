# Ponxia Booking Integration — Evaluation

> This is an evaluation only. Nothing has been integrated, no Ponxia account was accessed and no booking was created.
>
> **Evidence base.** Public pages read on 2026-11-24:
> - `https://ponxia.com/` (features and pricing)
> - `https://ponxia.com/docs` (documentation index)
> - `https://ponxia.com/docs/embed` (embed guide)
> - `https://ponxia.com/integrations`
>
> **Not used.** The local Ponxia repository was **not** inspected. The owner declined folder access and asked that nothing outside the `rushdi-captures` project be touched. Capabilities that only the repo or the Ponxia team could confirm are listed as **Unknown**.
>
> Labels: **Verified (public docs)** · **Unknown** · **Recommended**.

---

## 1. Booking goals

1. A visitor moves from photographs, to a session, to booking with as few steps as possible.
2. Rushdi manages availability, appointments, confirmations and reminders in **one** place.
3. The photography site does **not** become a second scheduling system.
4. Booking still works, through the inquiry form, if Ponxia is unavailable or not ready.

## 2. Ponxia capabilities

### Verified from public documentation

| Capability | Evidence | Relevance |
|---|---|---|
| Shareable **booking pages** | Homepage features ("works on any device"). The Free plan allows 2 published pages per monthly cycle; Starter and above are unlimited. | Core. **Plan limit matters**: one page per session means more than 2 pages on any real catalogue. |
| **Services with durations**, **availability rules** (hours, buffers, limits) | Homepage features | Maps to session durations |
| **Google Calendar** two-way sync | `/integrations` (available) | Protects Rushdi's private calendar; busy times are hidden, not exposed |
| Outlook / Apple Calendar | marked "Soon" | Only matters if Rushdi uses these |
| **Confirmation emails**, **reminders** (24 h and 1 h by default), host notified on booking | Homepage | Removes the need for our own notifications |
| **Embeddable booking page** (one `<script>` + one `<div>`) | `/docs/embed` | Enables Option B |
| Embed URL pattern `https://app.ponxia.com/u/<account>/<booking-page>?embed=1` | `/docs/embed` | Gives the **hosted page URL format** too (same URL without `embed=1`) |
| Embed params | `embed`, `maxHeight` (320–2000), `details` (host panel), `name` / `email` prefill (editable by the invitee) | Prefill exists. We recommend **not** using it from URL params (privacy, §7). |
| Auto-height; responsive from about 320 px; calendar and time list switch views below 600 px | `/docs/embed` | Mobile-friendly |
| Security | Only the booking route is frameable (others send `frame-ancestors 'none'`); no third-party session cookie in frames; messages are origin-validated and carry only height | Low risk to our site |
| CSP needs | `https://app.ponxia.com` in `script-src` and `frame-src` | Our site sends **no CSP today** (verified: `next.config.js` has no `headers`), so nothing is needed now. Note it for any future CSP. |
| JS API | `window.PonxiaEmbed.init()` for containers added after load | Needed because Next.js client navigation mounts containers late |
| Branding | Custom brand colour (Starter); remove Ponxia branding (Pro) | Premium look may need Pro |
| Analytics | Basic (Free), revenue (Starter), client source tracking (Pro) | Booking analytics live in Ponxia |
| Pricing | Free $0; Starter $9/mo; Pro $19/mo; Business $13/seat/mo — paid plans "free during early access" | Cost decision |

### Verified *limitations* (public docs)

- **No booking-completion event, callback or webhook** is documented for the embed. Webhooks are listed as a Pro feature with no details.
- **No service preselection.** The embed shows one booking page per container, so **each photography session needs its own Ponxia booking page**.
- **Paid booking pages cannot be embedded** (explicitly unsupported). Popup and floating-badge embeds are unsupported.
- **Payments are not live.** Stripe and SSLCommerz are "pending billing launch", so paid bookings and deposits are not switched on yet.
- **No public REST API**, API keys, OAuth or webhooks are documented on the docs or integrations pages.
- Zapier, Slack, HubSpot and Zoom are "Soon".

### Unknown (must be confirmed with the Ponxia team or repo)

| # | Unknown | Why it matters |
|---|---|---|
| U1 | **Timezone handling.** Is availability defined in the host's timezone (America/Toronto) and shown in the visitor's? DST? | Ottawa clients; out-of-town visitors |
| U2 | Client **reschedule / cancel** self-service and policy settings. The FAQ question is present but no answer is shown. | Owner workflow |
| U3 | **Custom booking-form fields** (e.g. due date for maternity, number of people, notes) | Maternity and newborn scheduling depends on due dates |
| U4 | Multiple services on one booking page | Could reduce the page count |
| U5 | Booking **confirmation redirect / thank-you URL** | Conversion tracking, return to site |
| U6 | Webhook payloads, signing and availability on plans | Only needed for Option C or an inquiry sync |
| U7 | Public API (availability, create booking) and its auth model | Required for Option C |
| U8 | Production readiness and SLA during early access; data export | Long-term ownership |
| U9 | Privacy: data location, retention, client consent text, deletion requests | PIPEDA expectations for Canadian clients |
| U10 | Email branding (from-address, logo) and language | Premium experience |
| U11 | Whether pricing or deposits can be shown on a free booking page (as text) | Transparency |
| U12 | Whether booking-page limits on the Free plan count per session page | Cost |

## 3. Integration options

| Criterion | **A. Hosted Ponxia page (link)** | **B. Embedded widget** | **C. API-based custom UI** | **D. Inquiry form (existing)** |
|---|---|---|---|---|
| Ponxia capability | Verified (booking pages) | Verified (`/docs/embed`) | **Not documented**, so not feasible today | n/a (ours) |
| Integration complexity | Lowest: a URL per session | Low: one small client component + per-session URL | High: availability UI, booking writes, errors, auth, sync | Exists; needs hardening (Phase 1) |
| UX continuity | Leaves the site (new tab or same tab) | Stays on the session page | Seamless | Stays on site, but no real-time slot choice |
| Mobile | Good (Ponxia responsive) | Good (auto-height, view switch below 600 px) | Depends on our build | Good |
| Security | Nothing to secure on our side | Low risk (see §2). No cookies. Height-only messages. | Server credentials, webhook verification, PII handling | Our responsibility (escape, throttle, recipient) |
| Paid bookings / deposits | Supported when billing launches | **Not supported** (paid pages can't be embedded) | Unknown | No |
| Maintainability | Excellent | Good (one component) | Poor for a solo developer; duplicates Ponxia | Good |
| Photographer workflow | Bookings in Ponxia | Bookings in Ponxia | Risk of split records | Inquiries in dashboard + email |
| Deployment dependencies | Ponxia account + pages | Same + embed script reachable | API, keys, webhooks | None |
| Long-term ownership | Ponxia | Ponxia | Both (coupled) | Ours |

### Feasibility verdict

- **A: feasible.**
- **B: feasible for free booking pages.** It falls back to A for paid pages.
- **C: not feasible now.** It is not recommended even later unless a documented API covers availability and booking writes, and B or A demonstrably fail a user need.
- **D: keep permanently.** It handles general inquiries, events and press, and serves as the fallback.

## 4. Recommended approach

**B with A and D as fallbacks, per session (D-13):**

- Each `Session` record (new; see the CMS plan) has a booking mode:
  - `inquiry` — the default until Ponxia is ready;
  - `ponxia`, with the Ponxia booking-page URL and an `embed` yes/no option;
  - `external`, for any other booking link.
- **Session page:**
  - If `ponxia` and `embed` are set, render the Ponxia embed inside a "Choose a time" section, lazy-mounted when scrolled into view. Use `data-title="Book {session name}"`.
  - Otherwise show a **Book this session** button linking to the hosted URL, opening in the same tab with a clear "You'll book on our scheduling page" note.
- **Graceful outage.**
  - If the embed script fails to load or no frame appears within a timeout, show the hosted link and the inquiry option ("Can't see the calendar? Book here or send us a message").
  - The inquiry form is always one click away.
- **Free consultation:** a dedicated Ponxia booking page (30 min; this service is planned in `CLAUDE.md` Phase 5), used by "Schedule a free consultation" CTAs when Ponxia is enabled.
- **Global switch:** the existing `Settings.bookingActive` turns Ponxia booking on or off site-wide without editing each session. When it is off, every session uses the inquiry form.

### Why not wait for an API?

Ponxia already provides the scheduling, confirmations, reminders and calendar sync that we would otherwise rebuild. The embed keeps visitors on the site with documented, low-risk mechanics. Building a custom UI on an undocumented API would duplicate Ponxia and couple two early-stage products.

## 5. Proposed customer journey

```mermaid
flowchart LR
  P["Portfolio / Story"] --> S["/sessions"]
  S --> D["/sessions/maternity"]
  D --> E{"Plan your session?<br/>(optional estimator)"}
  E --> B{"Booking mode"}
  B -->|ponxia + embed| W["Ponxia widget on page<br/>pick date/time → details → confirm"]
  B -->|ponxia, no embed or paid| H["Ponxia hosted page"]
  B -->|inquiry| F["/contact?session=maternity<br/>(estimate summary attached)"]
  W --> C1["Ponxia confirmation email + reminders"]
  H --> C1
  F --> C2["Inquiry saved in dashboard + email to Rushdi"]
  C1 --> R["Rushdi manages in Ponxia"]
  C2 --> R2["Rushdi replies / sends Ponxia link"]
```

**Estimator handoff.** The estimator selection *cannot* be passed into Ponxia: there are no documented custom fields or preselection.
- **Recommended:** show the estimate and checklist on the session page.
- Offer "Email me this summary" through the inquiry form (Could).
- For Ponxia bookings, add a note: "Mention your chosen extras in the booking notes", if Ponxia has a notes field (U3).

## 6. Session ↔ service mapping and data authority

| Data | Authoritative system | Stored on photography site? |
|---|---|---|
| Session presentation (name, photos, description, inclusions, preparation, indicative price, extras) | **Photography site** (`Session`) | Yes |
| Bookable service (duration, availability, buffers, limits) | **Ponxia** booking page | Only the **booking-page URL** on `Session.booking.url` |
| Availability / calendar | **Ponxia** (Google Calendar sync) | No (never exposed) |
| Appointments, customer booking details, status, reschedules, cancellations | **Ponxia** | **No.** No duplication. |
| Confirmations and reminders | **Ponxia** | No |
| General inquiries / consultation requests via form | **Photography site** (`Contact`) | Yes |
| Timezone | Ponxia account setting (to verify: U1) | No |
| Prices actually charged | Ponxia, when billing launches; otherwise agreed directly | Indicative only |

**Duration consistency.** The session page shows the duration typed by Rushdi, while Ponxia enforces its own. Acceptance check: the two match, and the editor shows a reminder ("Make sure the Ponxia page uses the same duration").

## 7. API, authentication, security and privacy

- **Options A and B need no credentials**, because booking pages are public and unauthenticated per the docs. Nothing secret is stored in the photography app.
- **Option C (future)** would need server-side keys in env, webhook signature verification, idempotency and least-privilege scopes. All of this is unknown today.
- **Do not prefill `name` / `email` via URL params from our site.** It would put personal data in URLs, which leak through logs and referrers. Let visitors type them in the widget.
- **Privacy.**
  - Add a short notice on session pages: "Bookings are handled by our scheduling provider, Ponxia", with a link to its privacy policy.
  - The inquiry form gets its own consent line ("We use your details only to reply").
  - Confirm Ponxia's data location and retention (U9).
- **Spam / repeat submissions.**
  - The widget is Ponxia's responsibility (unknown protections).
  - Our inquiry form gets a honeypot, server-side validation and IP/email throttling (Phase 1).
- **Private calendar.** Only free/busy is used by Ponxia's sync per the docs. Nothing from Rushdi's calendar is rendered by our site.
- **Outages.** Timeout fallback to the hosted link plus the inquiry form (§4). The site never blocks on Ponxia during server rendering, because the embed is client-only.
- **CSP.** None today. If CSP is added later, allow `https://app.ponxia.com` in `script-src` and `frame-src`.

## 8. Operational dependencies (must be complete before Phase 5 implementation)

1. A Ponxia account for Rushdi, with the correct timezone and Google Calendar connected (if he uses it).
2. One booking page **per session** plus a Free Consultation page. Check the plan limit: Free allows 2 published pages per cycle.
3. Plan decision (branding removal = Pro). Early-access pricing currently waives paid plans.
4. Confirmation of unknowns U1–U3 and U9 at minimum.
5. A decision on whether deposits are needed. If yes, the embed is unavailable for those sessions and booking waits for billing launch, or uses the hosted page.
6. Sessions data in the photography site (Phase 4), because Ponxia URLs attach to Session records.
7. A test booking on a staging page, then one production test with Rushdi's agreement.

## 9. Fallback approach

Keep **Option D** (the hardened inquiry form) as the default booking mode for every session until the dependencies above are met. It also remains for general inquiries permanently. Turning Ponxia on is then a configuration action (paste URLs + enable), not a code release.

## 10. Technical risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Ponxia early-access changes (embed params, URL format) | Medium | Medium | One wrapper component; owner-editable URLs; outage fallback |
| No completion event, so no on-site conversion tracking | Certain (today) | Low | Use Ponxia analytics; revisit if a thank-you redirect appears (U5) |
| Booking-page count vs plan limits | Medium | Low | Plan choice; combine sessions only if U4 allows |
| Timezone mistakes | Unknown | High | Verify U1 before launch; test with a non-Ottawa browser timezone |
| Styling mismatch (brand colour only) | Medium | Low | Starter brand colour; Pro removes branding |
| Script blocked by visitor extensions | Low | Low | Hosted link fallback |
| Deposits needed but embed unsupported for paid pages | Medium | Medium | Use hosted page for those sessions |

## 11. Questions requiring confirmation

**Product (Rushdi / Jobayer):**
1. Slot booking for all sessions, or consultation-first for maternity and newborn (often scheduled around due dates)?
2. Is a deposit required? (It affects embed vs hosted page.)
3. Which Ponxia plan? Is the visible Ponxia branding acceptable?
4. Which sessions become bookable first?

**Ponxia (team or repo; owner to confirm):** U1–U12 above, especially timezone, rescheduling and cancellation, custom fields, redirect after booking, and privacy and data location.
