# Plant Disease Classification — FYP Plan

*v2: classification through an external online API, chat via LLM API.*

Chat-style web app that diagnoses plant diseases from leaf photos, explains the
prediction, keeps history, and gives treatment details.

## 0. Decisions

| Decision | Choice |
|---|---|
| Classification | External online API (no local model training) |
| Chat follow-ups | LLM API |
| Dataset | Download PlantVillage subset for **evaluation** of the API |
| DB | SQLite (dev) → PostgreSQL (prod), same SQLAlchemy models |

## 1. Product features

### MVP
1. **Auth** — register / login (JWT), per-user data.
2. **Chat interface** — user uploads a leaf image; the app calls the classification
   API and replies with a diagnosis card: crop, disease, confidence, explanation,
   treatment summary.
3. **History** — every chat session and prediction saved; list, search, reopen.
4. **Disease details / encyclopedia** — symptoms, cause type, treatment, prevention.
5. **Explainability** (see §6) — confidence + top-k from the API, LLM-written rationale,
   and optionally a local heatmap.

### Stretch
- PDF report export, admin dashboard, feedback loop ("was this correct?"),
- dark mode, i18n (English/Urdu), mobile-first responsive UI.

## 2. Tech stack

| Layer | Choice |
|---|---|
| Backend | Python 3.11+, Flask 3, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended, Flask-CORS, httpx/requests, Pillow |
| Classification | Online plant-disease API (e.g. Plant.id by Kindwise, or a Hugging Face inference endpoint) |
| Chat / rationale | LLM API (OpenAI / Anthropic / Gemini / HF) |
| DB | SQLite (dev) → PostgreSQL (prod), identical SQLAlchemy models |
| Frontend | React 18 + Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, framer-motion |
| Testing | pytest (backend), Vitest (frontend) |
| Deploy | Render/Railway (API + Postgres), Vercel/Netlify (React) |

API keys live only in backend `.env` — never in the React app.

## 3. Repository layout

```
plant-disease-classification/
├─ backend/
│  ├─ app/
│  │  ├─ __init__.py        # create_app() factory
│  │  ├─ config.py         # Dev/Prod configs (SQLite / PostgreSQL), API keys
│  │  ├─ extensions.py     # db, migrate, jwt, cors
│  │  ├─ models/           # user, disease, prediction, chat
│  │  ├─ routes/           # auth, predict, chat, history, diseases
│  │  ├─ services/         # classifier client, llm client, chat engine
│  │  └─ seed/             # disease catalog seed data
│  ├─ migrations/
│  ├─ tests/
│  ├─ requirements.txt
│  └─ run.py
├─ frontend/
│  └─ src/
│     ├─ api/              # axios client, endpoint wrappers
│     ├─ components/       # ChatWindow, MessageBubble, DiagnosisCard,
│     │                    # ConfidenceBars, DiseaseDetails, UploadDropzone
│     ├─ pages/            # Chat, History, Encyclopedia, Login
│     ├─ hooks/  store/  lib/
│     └─ main.tsx
├─ evaluation/             # PlantVillage subset + script measuring API accuracy
├─ docs/                   # PLAN.md, diagrams, report
├─ docker-compose.yml      # optional: postgres + api
└─ README.md
```

## 4. Database schema (portable SQLite ↔ PostgreSQL)

```
users(id PK, name, email UQ, password_hash, role, created_at)

diseases(id PK, label UQ, crop, name, cause_type,
         symptoms TEXT, treatment TEXT, prevention TEXT, severity)

chat_sessions(id PK, user_id FK, title, created_at, updated_at)

messages(id PK, session_id FK, role, content TEXT,
         image_path, prediction_id FK NULL, created_at)

predictions(id PK, user_id FK, disease_id FK NULL, confidence FLOAT,
            top_k JSON, provider VARCHAR, image_path,
            raw_response JSON, created_at)
```

`raw_response` keeps the full API JSON so results can be re-rendered without
calling the API again (audit + offline demo).

## 5. REST API

```
POST /api/auth/register      POST /api/auth/login      GET /api/auth/me

POST /api/predict                      # multipart image -> diagnosis (+ saved record)
GET  /api/history?page=&q=             # paginated predictions
GET  /api/history/<id>

POST /api/chat/sessions                GET  /api/chat/sessions
GET  /api/chat/sessions/<id>/messages
POST /api/chat/sessions/<id>/messages  # text or image message

GET  /api/diseases                    GET /api/diseases/<id>
```

## 6. AI services & explainability

### Classification flow
1. Frontend uploads image → Flask validates (type, size) and stores it.
2. Flask calls the classification API (timeout, retry, error mapping).
3. Response normalized into `{crop, disease, confidence, top_k}` and matched to
   the local `diseases` catalog.
4. LLM generates a short patient-friendly explanation from the result.
5. Everything saved to `predictions` + `messages`.

### Explainability options (external API can't give Grad-CAM)
- **A. Textual rationale** (always available): confidence, top-k alternatives,
  LLM explanation of symptoms. Cheap and honest.
- **B. Local heatmap model** (optional): a small open-source PlantVillage model
  runs only to produce Grad-CAM overlays as a *visual aid*. Note in the report
  that it is indicative, not the API's reasoning.
- **C. Open hosted model**: if using a Hugging Face endpoint with an open model,
  attention-based visualization is possible.

**Recommendation: A now, B if time allows.** Be transparent in the report.

### Evaluation (important for the FYP report)
Download a PlantVillage test subset (e.g. 10–20 images × 10 classes) and measure
the API's accuracy per class. This gives you real numbers: accuracy, confusion
matrix, response time, failure cases.

### Non-AI input handling
Reject non-leaf images: confidence threshold + a "not a leaf" prompt to the LLM,
or the API's own unknown class.

## 7. Milestones (8 weeks)

| Week | Deliverable |
|---|---|
| 1 | Repo scaffold, accounts/API keys working, first API call from a script |
| 2 | Flask skeleton, DB models + migrations, auth API, disease seed data |
| 3 | Predict endpoint (API client + normalization), image storage |
| 4 | React chat UI with upload + diagnosis card |
| 5 | History page + session persistence, LLM chat follow-ups |
| 6 | Encyclopedia, confidence bars, evaluation script + results |
| 7 | Tests, error handling, polish, deployment |
| 8 | Report, demo video, presentation |

## 8. Risks

- **"Where is your ML contribution?"** (examiner question): mitigate with the
  evaluation study, prompt engineering, hybrid XAI, and a clear architecture
  chapter explaining the pipeline.
- **API downtime / rate limits**: cache raw responses, retry with backoff,
  keep cached demo results for the presentation.
- **Cost**: free tiers of Plant.id/HF are enough for a demo; log usage.
- **No heatmap from third-party API**: use option A, or B if time allows.
- **Accuracy on real photos**: measure it in §6 evaluation and discuss
  limitations in the report.
