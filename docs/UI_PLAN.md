# UI Plan — LeafSense

*Frontend design & engineering spec for the FYP team. Companion to `docs/PLAN.md`.*

Working product name: **LeafSense** (rename freely; it is centralized in
`src/lib/brand.ts`).

---

## 1. Design principles

1. **Calm and botanical** — warm off-white surfaces, deep forest green, soft
   shadows. It should feel like a trusted plant doctor, not a sci-fi dashboard.
2. **Chat is the product** — the conversation is the main surface; everything
   else (history, encyclopedia) supports it.
3. **Explain, don't just answer** — every diagnosis shows confidence, top
   alternatives and a short rationale. Never display a bare label.
4. **Honest AI** — disclaimers where the model can be wrong; no fake precision.
5. **Mobile-first, fast** — one thumb should be able to upload a photo and read
   the result. Skeleton loaders everywhere, never a blank screen.
6. **Accessible by default** — WCAG 2.1 AA, full keyboard support,
   `prefers-reduced-motion` respected.

---

## 2. Brand & visual language

- **Logo direction**: a leaf whose vein forms a speech bubble, single weight
  line icon. Placeholder: `lucide-react` `Leaf` + wordmark in Fraunces.
- **Voice**: friendly, expert, concise. "Looks like early blight on your tomato.
  Here's what I'd do."
- **Imagery**: real leaf photography (from the dataset) in cards; no stock
  corporate photos.

---

## 3. Design tokens

### Colors

| Token | Light | Dark | Usage |
|---|---|---|---|
| `primary` | `#2F6B4F` | `#4CAF7D` | Buttons, active nav, links |
| `primary-hover` | `#275A43` | `#5FC28F` | Hover states |
| `accent` | `#A3C958` | `#C4E07E` | Highlights, confidence bars good |
| `background` | `#F7F5F0` | `#121815` | App background |
| `surface` | `#FFFFFF` | `#1B2420` | Cards, sidebar |
| `surface-muted` | `#EFECE4` | `#232D28` | Secondary panels |
| `ink` | `#1C2B25` | `#EDF1EE` | Primary text |
| `ink-muted` | `#5F6F66` | `#9FB0A6` | Secondary text |
| `border` | `#E2DED3` | `#2E3A34` | Dividers, inputs |
| `success` | `#059669` | `#34D399` | Healthy plant, saved |
| `warning` | `#D97706` | `#FBBF24` | Moderate severity |
| `danger` | `#DC2626` | `#F87171` | High severity, errors |
| `info` | `#2563EB` | `#60A5FA` | Neutral notices |

Severity mapping: `low → success`, `moderate → warning`, `high → danger`.

### Typography

| Role | Font | Size / weight |
|---|---|---|
| Display (auth hero, page titles) | Fraunces | 32–40px / 600 |
| Headings | Inter | 20–24px / 600 |
| Body | Inter | 14–16px / 400 |
| Chat bubble | Inter | 15px / 400, line-height 1.6 |
| Caption / meta | Inter | 12–13px / 400–500 |
| Mono (scores, IDs) | JetBrains Mono | 12–13px |

Load Fraunces + Inter from Google Fonts (`display=swap`).

### Layout scale

- Spacing: 4px grid (`4, 8, 12, 16, 24, 32, 48, 64`).
- Radius: inputs `10px`, cards `16px`, bubbles `18px` (user bottom-right tail
  `4px`), pill buttons `999px`.
- Shadows: `soft` `0 1px 2px rgba(28,43,37,.06), 0 8px 24px rgba(28,43,37,.06)`;
  `lifted` for modals.
- Content widths: chat column `max-w-3xl (768px)`, page content `max-w-6xl`.

### Motion (framer-motion)

| Event | Spec |
|---|---|
| Message enter | `y: 8 → 0, opacity: 0 → 1`, 200ms ease-out |
| Diagnosis card reveal | staged: header 0ms, bars 80ms, actions 160ms |
| Typing indicator | 3 pulsing dots, 1.2s loop |
| Page transition | fade 150ms |
| Heatmap toggle | crossfade 250ms |
| All of the above | disabled under `prefers-reduced-motion` |

---

## 4. Tech setup (frontend)

```
React 18 + Vite + TypeScript
Tailwind CSS + shadcn/ui   (Button, Input, Dialog, Sheet, Tabs, Tooltip,
                           Skeleton, Badge, Avatar, DropdownMenu, Sonner)
lucide-react              icons
framer-motion             animations
@tanstack/react-query     server state
zustand                   UI state (theme, sidebar, composer draft)
react-router-dom          routing
axios                     API client
```

shadcn is copied into `src/components/ui/` so we own and can restyle it.

---

## 5. App shell & navigation

```
Desktop ≥1024px
┌────────────┬───────────────────────────────────────────────┐
│  LeafSense │  Top bar: breadcrumb · theme toggle · avatar  │
│            ├───────────────────────────────────────────────┤
│  ✦ Chat    │                                               │
│  ⏱ History │                                               │
│  📖 Guide  │              page content                     │
│  ⚙ Settings│                                               │
│            │                                               │
│  ──────    │                                               │
│  user card │                                               │
└────────────┴───────────────────────────────────────────────┘

Mobile <768px
┌──────────────────────────┐
│ ☰ LeafSense        🌙 👤 │
├──────────────────────────┤
│                          │
│        page              │
│                          │
├──────────────────────────┤
│  Chat  History  Guide  ⚙ │   ← bottom tab bar, 4 items
└──────────────────────────┘
```

- Sidebar width 260px, collapsible to 72px icon rail on tablet.
- Active item: `primary/10` background, `primary` text, left 3px indicator.
- Routes: `/login`, `/register`, `/chat`, `/chat/:sessionId`, `/history`,
  `/history/:predictionId`, `/guide`, `/guide/:diseaseId`, `/settings`.
- Protected routes redirect to `/login` keeping `?next=`.

---

## 6. Pages

### 6.1 Auth — `/login`, `/register`

Split layout: left 45% brand panel (soft gradient `background → primary/10`,
logo, one-line pitch, three-leaf illustration), right form card.

```
┌───────────────────────┬────────────────────────────┐
│  🌿 LeafSense         │   Welcome back             │
│                       │   ┌──────────────────────┐ │
│  Diagnose plant       │   │ Email                │ │
│  diseases from a      │   ├──────────────────────┤ │
│  single leaf photo.   │   │ Password        👁   │ │
│                       │   └──────────────────────┘ │
│  ── 3 small feature  │   [     Sign in      ]     │
│  bullets             │   New here? Create account │
└───────────────────────┴────────────────────────────┘
```

- Fields: email, password (show/hide), name on register, confirm password.
- Inline validation on blur; submit disabled while pending; spinner in button.
- Error banner for invalid credentials (`role="alert"`).
- On mobile the brand panel collapses to a compact header.

### 6.2 Chat — `/chat` and `/chat/:sessionId`

Main screen. Column `max-w-3xl` centered, composer pinned at the bottom.

**Empty state (new chat)**

```
        🌿  (subtle leaf watermark)

   What's wrong with your plant?

   [ 📷 Drop a leaf photo ]   ← big dropzone card, dashed border
   or type a question below

   Try: "My tomato leaves have brown spots"
```

**Message types**

1. `user-text` bubble (right-aligned, `primary` background, white text).
2. `user-image` bubble (image thumbnail 160px, right-aligned).
3. `assistant-text` (left, surface bubble, markdown-lite: bold, lists, links).
4. `diagnosis-card` (see below).
5. `error-card` (danger tint, retry button).
6. `typing` indicator.

**Diagnosis card** — the centerpiece:

```
┌───────────────────────────────────────────────┐
│ 🍅 Tomato · Early blight      [ severity: ● ]  │
│ ┌──────────┐  Confidence 94%                  │
│ │  leaf    │  ████████████████░░░  Early blight│
│ │  image   │  ████░░░░░░░░░░░░░░  Septoria    │
│ │ [heatmap]│  ██░░░░░░░░░░░░░░░░  Healthy     │
│ └──────────┘                                  │
│ Fungal infection; brown concentric spots on   │
│ older leaves. Improve airflow, remove affected│
│ leaves, apply copper-based fungicide.          │
│                                               │
│ [ View full details ]  [ Why? ]               │
│ Follow up:  "How do I treat it?"  "Is it      │
│              contagious?"                     │
│ Was this helpful?  👍 👎                       │
└───────────────────────────────────────────────┘
```

- Heatmap toggle button overlays a Grad-CAM image (when available) with a
  0–100% opacity slider; hidden if no heatmap.
- Confidence bars animate width on reveal, colors: `>=80 success`,
  `50–79 warning`, `<50 danger`.
- "Why?" expands the rationale panel (§7.3).

**Composer**

```
┌─────────────────────────────────────────────┐
│ [🖼]  Ask about your plant…         [ ➤ ]   │
└─────────────────────────────────────────────┘
```

- Auto-growing textarea (1–5 rows), Enter sends, Shift+Enter newline.
- Attach button opens file picker; drag & drop on the whole chat area shows a
  full-screen dashed overlay "Drop to attach".
- Paste from clipboard supported.
- Image chips above the input with remove (×) and upload progress.
- Send disabled when empty or while a request is in flight.
- Max 10 MB, jpg/png/webp; client-side error toast otherwise.
- Optional streaming: assistant text via SSE appears token by token.

**Session behavior**

- First message creates a session; title = first 40 chars of the first message.
- Sessions listed in a secondary column (desktop `lg`) or a sheet (mobile).
- Optimistic message insert with `sending → sent | failed(retry)`.

### 6.3 History — `/history`

```
History                         [ search … ]  [ Crop ▾ ] [ Date ▾ ]
┌──────────────────────────────────────────────────────────┐
│ [thumb] Tomato · Early blight  94%   Nov 12   ❯         │
│ [thumb] Potato · Late blight   88%   Nov 11   ❯         │
│ …                                                        │
└──────────────────────────────────────────────────────────┘
```

- Card list (not table) on mobile, same card grid `2-col` on desktop.
- Each item: thumbnail, crop · disease, confidence chip, relative time,
  chevron. Click → `/history/:predictionId`.
- Search debounced 300ms; filters are URL query params (`?q=&crop=`).
- Empty state with illustration + CTA "Start a diagnosis".
- Infinite scroll (`useInfiniteQuery`, page size 20) with a sentinel skeleton.
- Detail page: large image + heatmap, full diagnosis card, raw explanation,
  session link, delete button (confirm dialog).

### 6.4 Encyclopedia (Guide) — `/guide`, `/guide/:diseaseId`

- Header: title + search + filter chips (crop, cause type, severity).
- Grid of cards: image, crop tag, disease name, severity dot, one-line symptom.
- Detail page: hero image banner, sticky TOC on desktop
  (Overview / Symptoms / Treatment / Prevention), treatment steps as numbered
  list, "Ask in chat" button that opens chat pre-filled.

### 6.5 Settings — `/settings`

Tabs: **Profile** (name, email), **Security** (change password),
**Appearance** (theme: light/dark/system, language), **Data** (clear history,
export my data). Destructive actions use a typed-confirmation dialog.

---

## 7. Key components inventory

All under `src/components/`, shadcn primitives in `src/components/ui/`.

```
layout/     AppShell, Sidebar, Topbar, BottomNav, PageHeader
auth/       AuthCard, AuthLayout
chat/       ChatWindow, MessageList, MessageBubble, ImageMessage,
            DiagnosisCard, ConfidenceBars, TypeWriter, Composer,
            DropOverlay, SessionList, EmptyChat
xai/        HeatmapViewer, RationalePanel, DisclaimerNote
history/    HistoryCard, HistoryFilters, HistoryDetail
guide/      DiseaseCard, DiseaseGrid, FilterChips, TreatmentSteps
common/     SeverityBadge, ConfidenceChip, EmptyState, ErrorState,
            LoadingSkeleton, PageLoader, ConfirmDialog
```

Example contracts:

```ts
type DiagnosisCardProps = {
  prediction: Prediction;        // from API
  onOpenDetails: () => void;
  onAskFollowUp: (question: string) => void;
  onFeedback: (v: "up" | "down") => void;
};

type ComposerProps = {
  onSend: (payload: { text?: string; image?: File }) => void;
  disabled?: boolean;
  pending?: boolean;
};

type HeatmapViewerProps = {
  imageUrl: string;
  heatmapUrl?: string;           // hide toggle when absent
  defaultOpacity?: number;
};
```

---

## 8. States & feedback

| Situation | UI |
|---|---|
| Initial page load | Skeleton matching final layout (never spinner-on-blank) |
| Sending message | Optimistic bubble + typing dots |
| Upload in progress | Progress bar on the image chip |
| API error | Error card in the chat with Retry + short human message |
| Offline | Sticky banner "You're offline — cached results available" |
| Rate limited (429) | Toast + disabled send 5s countdown |
| No results in history | EmptyState with CTA |
| Session expired (401) | Redirect to login, toast "Please sign in again" |

Mock-first: the frontend ships with fixtures + MSW handlers so UI work isn't
blocked by the backend. Hook names mirror the REST API:

```ts
useAuth()            // login, register, me
useSessions()        // list / create
useSession(id)       // messages
useSendMessage(id)   // text or image
usePredict()         // image -> diagnosis
useHistory(params)   // paginated
useDiseases()        // guide
```

TanStack Query keys: `["sessions"]`, `["session", id]`, `["history", params]`,
`["diseases"]`. Zustand: `theme`, `sidebarOpen`, `composerDraft`.

---

## 9. Accessibility

- Contrast ≥ 4.5:1 for text, 3:1 for UI elements (verified tokens above).
- Every icon-only button has `aria-label`.
- Chat log is `role="log" aria-live="polite"`; new assistant messages announced.
- Images: alt = "Tomato leaf with early blight" style descriptions.
- Focus visible ring `2px primary` offset `2px`; logical tab order.
- Modals: focus trap, Esc closes, focus returns to trigger.
- Keyboard: upload via button, all actions reachable, skip-to-content link.
- Reduced motion respected globally.
- Form errors tied with `aria-describedby`.

---

## 10. Responsive rules

| Breakpoint | Behavior |
|---|---|
| `< 640` | Single column, bottom nav, composer full width, cards stacked |
| `640–1023` | Sidebar becomes icon rail, 2-col history grid |
| `≥ 1024` | Full sidebar + chat column + session list column |
| `≥ 1280` | Guide 3–4 col grid, wider media in cards |

Touch targets ≥ 44px. Test on 375px width (iPhone SE) as the minimum.

---

## 11. Frontend folder structure

```
frontend/src/
├─ api/            client.ts, auth.ts, chat.ts, predict.ts, history.ts, guide.ts
├─ components/     (see §7)
├─ pages/          ChatPage, HistoryPage, HistoryDetailPage, GuidePage,
│                  DiseasePage, LoginPage, RegisterPage, SettingsPage
├─ hooks/          useAuth.ts, useSessions.ts, useSendMessage.ts, …
├─ store/          ui.ts (zustand)
├─ lib/            utils.ts, brand.ts, formatters.ts
├─ mocks/          fixtures.ts, handlers.ts (MSW)
├─ types/          api.ts (Prediction, Disease, Message, Session, User)
└─ main.tsx, App.tsx, router.tsx
```

---

## 12. Build order (team split)

**Phase 0 (shared, 1–2 days)**: Vite + Tailwind + shadcn setup, tokens,
AppShell, router, MSW fixtures with fake data. *Everyone pulls this first.*

**Phase 1**: Auth pages + form validation (Dev A) · Chat window + bubbles +
composer (Dev B).

**Phase 2**: DiagnosisCard + ConfidenceBars + HeatmapViewer (Dev B) · History
list + filters + detail (Dev A).

**Phase 3**: Guide pages (Dev A) · LLM follow-up integration + streaming (Dev B).

**Phase 4**: Settings, empty/error states sweep, accessibility pass, Vitest
tests, polish.

Definition of done for each PR: matches this spec, responsive at 375 / 768 /
1280, no console errors, keyboard navigable, loading + empty + error states
implemented, and screenshots attached to the PR.

---

## 13. Quality checklist (copy into PR template)

- [ ] Uses design tokens, no hard-coded hex values
- [ ] Loading, empty and error states implemented
- [ ] Works at 375px, 768px, 1280px
- [ ] Keyboard-only usable; focus visible
- [ ] `prefers-reduced-motion` respected
- [ ] Images have alt text; icon buttons have aria-labels
- [ ] No layout shift on load (skeletons match final layout)
- [ ] TypeScript strict, no `any`
- [ ] Component has a Vitest test for its main interaction

---

## 14. Microcopy deck

Keep all copy in `src/lib/copy.ts` (single file, easy to review and translate).

### Global

| Key | Text |
|---|---|
| `app.name` | LeafSense |
| `app.tagline` | Diagnose plant diseases from a single leaf photo. |
| `nav.chat` | Chat |
| `nav.history` | History |
| `nav.guide` | Plant guide |
| `nav.settings` | Settings |
| `common.retry` | Try again |
| `common.cancel` | Cancel |
| `common.save` | Save changes |
| `common.delete` | Delete |
| `common.loading` | Loading… |

### Auth

- Login title: **Welcome back** · subtitle: "Sign in to continue diagnosing."
- Register title: **Create your account** · subtitle: "Start helping your plants in minutes."
- Errors: "That email or password doesn't look right." · "Email already in use."
  · "Password must be at least 8 characters."
- Button: **Sign in** / **Create account**

### Chat

- Empty title: **What's wrong with your plant?**
- Empty subtitle: "Drop a leaf photo or describe the symptoms."
- Dropzone: **Drop a leaf photo here** · "or click to browse · JPG, PNG, WEBP up to 10 MB"
- Composer placeholder: "Ask about your plant…"
- Typing: "LeafSense is thinking…"
- Suggestions: "My tomato leaves have brown spots" · "Why are my leaves yellow?"
- Follow-up chips: "How do I treat it?" · "Is it contagious?" · "Prevention tips?"

### Diagnosis card

- Confidence label: **Confidence**
- Alternatives label: **Other possibilities**
- Actions: **View full details** · **Why this result?** · **Ask a follow-up**
- Feedback: "Was this helpful?" 👍 👎 (thanks toast: "Thanks — this helps us improve.")
- Disclaimer: "AI diagnosis can be wrong. For severe cases, consult an agricultural expert."

### Errors & toasts

| Situation | Copy |
|---|---|
| Upload too large | "That image is over 10 MB. Try a smaller one." |
| Wrong type | "Please upload a JPG, PNG or WEBP image." |
| Classification failed | "I couldn't analyze that image. Try again in a moment." |
| Offline | "You're offline. Cached results are still available." |
| Rate limited | "Too many requests. Try again in a few seconds." |
| Session expired | "Please sign in again." |
| Saved | "Saved." |
| Deleted | "Deleted from history." |

---

## 15. Mock data fixtures (for MSW)

`src/types/api.ts`:

```ts
export type Severity = "none" | "low" | "moderate" | "high";

export type User = {
  id: number; name: string; email: string;
  role: "user" | "admin"; createdAt: string;
};

export type Disease = {
  id: number; label: string; crop: string; name: string;
  causeType: "healthy" | "fungal" | "bacterial" | "viral";
  symptoms: string; treatment: string; prevention: string;
  severity: Severity;
};

export type TopK = { label: string; name: string; confidence: number };

export type Prediction = {
  id: number; imagePath: string; heatmapPath?: string;
  disease: Disease | null; confidence: number; topK: TopK[];
  provider: string; createdAt: string;
};

export type Message = {
  id: number; sessionId: number;
  role: "user" | "assistant";
  content: string;
  imagePath?: string;
  prediction?: Prediction;
  status?: "sending" | "sent" | "failed";
  createdAt: string;
};

export type Session = {
  id: number; title: string; createdAt: string; updatedAt: string;
};
```

`src/mocks/fixtures.ts` (trimmed):

```ts
export const diseaseEarlyBlight: Disease = {
  id: 1, label: "Tomato___Early_blight", crop: "Tomato",
  name: "Early blight", causeType: "fungal",
  symptoms: "Brown concentric spots on older leaves, yellow halos.",
  treatment: "Remove affected leaves, apply copper fungicide, improve airflow.",
  prevention: "Rotate crops, water at the base, mulch to avoid soil splash.",
  severity: "moderate",
};

export const predictionSample: Prediction = {
  id: 101, imagePath: "/uploads/demo-tomato.jpg",
  heatmapPath: "/uploads/demo-tomato-cam.png",
  disease: diseaseEarlyBlight, confidence: 0.94,
  topK: [
    { label: "Tomato___Early_blight", name: "Early blight", confidence: 0.94 },
    { label: "Tomato___Septoria_leaf_spot", name: "Septoria leaf spot", confidence: 0.04 },
    { label: "Tomato___healthy", name: "Healthy", confidence: 0.02 },
  ],
  provider: "plant-api", createdAt: "2026-11-12T10:30:00Z",
};
```

MSW handlers to implement first: `POST /api/auth/login`, `GET /api/chat/sessions`,
`GET /api/chat/sessions/:id/messages`, `POST /api/predict`,
`GET /api/history`, `GET /api/diseases`. Use `delay(400)` to feel realistic.

---

## 16. QA matrix (acceptance criteria per page)

| Area | Checks |
|---|---|
| Auth | valid/invalid submit, inline errors, password toggle, loading state, redirect to `?next=` |
| Chat | send text, send image, drag & drop, paste, remove attachment, optimistic bubble, retry on failure, session created, title from first message, scroll-to-bottom on new message |
| Diagnosis card | bars animate, severity colors, heatmap toggle hidden without heatmap, opacity slider, follow-up chips prefill composer, feedback toast |
| History | search debounce, filter chips update URL, infinite scroll stops at end, open detail, delete with confirm, empty state |
| Guide | search, filters combine, detail sections, "Ask in chat" prefills composer |
| Settings | edit profile, password change validation, theme persists after reload, destructive confirm |
| Global | 401 redirect, offline banner, toasts, skeletons, keyboard-only pass, 375px layout, reduced motion, screen reader labels |

Manual test browsers: Chrome, Edge, Firefox; mobile emulation 375×667.

---

## 17. Performance budget

- Route-level code splitting; chat page loads first.
- Images: lazy `loading="lazy"`, thumbnail max 320px, uploads compressed client-side to ≤ 1600px longest edge (canvas) before send.
- Initial JS ≤ 250 KB gzipped (excluding fonts).
- Lighthouse targets: Performance ≥ 90, Accessibility ≥ 95 on the deployed app.
- No layout shift: every skeleton matches its final layout.

---

## 18. Design references (mood)

For visual direction, borrow from: **ChatGPT / Claude** (chat rhythm & composer),
**Plant.id** (diagnosis trust signals), **Linear** (clean sidebar + spacing),
**Notion** (guide content typography). Avoid: neon gradients, glassmorphism
everywhere, emoji as icons.

Figma structure (if the team uses it): `01 Tokens` · `02 Components` · `03 Pages`
· `04 Prototype` · `05 Handoff notes`.

---

## 19. Sprint board (ready to paste into GitHub Issues)

| # | Ticket | Labels | Est. |
|---|---|---|---|
| 1 | Setup Vite + TS + Tailwind + shadcn + router + AppShell | setup | 1d |
| 2 | Design tokens in `tailwind.config.ts` + dark mode | setup | 0.5d |
| 3 | MSW fixtures & handlers for all endpoints | infra | 1d |
| 4 | Auth pages + validation | frontend | 1.5d |
| 5 | Chat window: bubbles, list, autoscroll | frontend | 1.5d |
| 6 | Composer: text, attach, drag & drop, paste | frontend | 1.5d |
| 7 | Diagnosis card + confidence bars | frontend | 1.5d |
| 8 | Heatmap viewer + rationale panel | frontend | 1d |
| 9 | Session list + mobile sheet | frontend | 1d |
| 10 | History list + filters + infinite scroll | frontend | 1.5d |
| 11 | History detail + delete | frontend | 1d |
| 12 | Guide grid + filters | frontend | 1d |
| 13 | Guide detail + "Ask in chat" | frontend | 1d |
| 14 | Settings tabs | frontend | 1d |
| 15 | Empty / error / offline states sweep | polish | 1d |
| 16 | Accessibility pass (axe + keyboard) | polish | 1d |
| 17 | Vitest component tests | test | 1d |
| 18 | Lighthouse + bundle check | polish | 0.5d |

Suggested split: Dev A → 1–2 (shared first), then 4, 10, 11, 12, 13, 14, 16.
Dev B → 3, 5, 6, 7, 8, 9, 15, 17, 18. Pair on 1–3 before splitting.

---

## 20. Page-by-page walkthrough (plain language)

A quick, human-readable tour of every screen. Useful for onboarding a new
teammate or writing the report's UI chapter.

### 20.1 Login / Register (`/login`, `/register`)
The front door. Left side is a brand panel (logo, tagline, leaf illustration);
right side is the form.
- Email + password (show/hide eye), plus name on register.
- Inline validation on blur, e.g. "Password must be at least 8 characters".
- Submit button shows a spinner and is disabled while pending.
- Success redirects to Chat (or to `?next=` if the user was sent here from a
  protected page).

### 20.2 Chat (`/chat`, `/chat/:sessionId`) — the main page
The heart of the app, laid out like a messaging app.
- **Empty state**: "What's wrong with your plant?", a dashed dropzone for a
  leaf photo, and clickable example questions.
- **Messages**: the user's text/images on the right, the assistant on the left.
  The assistant replies with text or a **Diagnosis Card**.
- **Diagnosis Card**: leaf image (heatmap toggle when available), crop +
  disease name, severity badge, top-3 confidence bars, short explanation,
  treatment summary, "View full details" / "Why this result?", follow-up chips
  and 👍/👎 feedback.
- **Composer**: auto-growing text box, attach button, drag & drop and paste,
  image chip with progress + remove, send disabled while empty or pending.
- Each conversation is a **session**: the first message creates it and the
  title comes from its first 40 characters. Desktop shows a session column,
  mobile a slide-up sheet.

### 20.3 History (`/history`)
The archive of every diagnosis.
- Debounced search + crop/date filter chips, kept in the URL (bookmarkable).
- Card per entry: thumbnail, "Tomato · Early blight", confidence chip, date.
- Infinite scroll, 20 per page, skeleton at the bottom.
- Empty state: illustration + "Start a diagnosis" button.

### 20.4 History detail (`/history/:predictionId`)
One past diagnosis, opened full size: large image with heatmap, the complete
diagnosis card, the original explanation, a link to its chat session, and a
Delete button behind a confirm dialog.

### 20.5 Plant Guide (`/guide`)
An encyclopedia of diseases, independent of any diagnosis.
- Search + filter chips (crop, cause type, severity).
- Grid cards: image, crop tag, disease name, severity dot, one-line symptom.

### 20.6 Disease detail (`/guide/:diseaseId`)
The full article for one disease: hero image, sticky TOC (Overview / Symptoms /
Treatment / Prevention), treatment as numbered steps, and an "Ask in chat"
button that jumps to Chat with the composer pre-filled.

### 20.7 Settings (`/settings`)
Four tabs: **Profile** (name, email), **Security** (password), **Appearance**
(theme, language), **Data** (clear history, export). Destructive actions need a
typed confirmation.

### 20.8 Shared shell
Every page lives in the same frame: sidebar (desktop) / bottom tabs (mobile),
top bar with breadcrumb, theme toggle and avatar. Every page covers the three
standard states: **loading** (skeleton), **empty**, **error** (with retry).
