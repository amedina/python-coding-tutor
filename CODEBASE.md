# Python Practice Lab — Codebase Documentation

A full-stack web application that provides collaborative, AI-powered Python programming tutoring. It uses Claude (Anthropic API) as an intelligent tutor to help students work through coding problems step-by-step, guiding learning rather than just providing answers.

## Tech Stack

| Layer        | Technology              | Purpose                              |
| ------------ | ----------------------- | ------------------------------------ |
| UI Framework | React 18                | Component-based UI rendering         |
| Build Tool   | Vite 6                  | Fast dev server and production builds|
| Backend      | Express.js              | HTTP API server                      |
| AI Engine    | Claude (Sonnet 4)       | Intelligent tutoring responses       |
| Runtime      | Node.js (ES modules)    | JavaScript server runtime            |
| Styling      | CSS-in-JS (inline)      | Dark-themed UI with orange accents   |
| Fonts        | Google Fonts            | Space Grotesk, JetBrains Mono, Inter |

## Directory Structure

```
python-coding-tutor/
├── package.json                        Root — orchestrates both packages
├── server/
│   ├── package.json                    Server dependencies & scripts
│   ├── index.js                        Express server with /api/chat endpoint
│   ├── .env.example                    Environment variable template
│   └── .gitignore                      Ignores node_modules/ and .env
└── client/
    ├── package.json                    Client dependencies & scripts
    ├── vite.config.js                  Vite config — proxies /api → server
    ├── index.html                      HTML shell with Google Fonts
    ├── .gitignore                      Ignores node_modules/ and dist/
    └── src/
        ├── main.jsx                    React entry point
        └── components/
            ├── PythonTutor.jsx         Main app — state, views, API calls
            ├── PhaseIndicator.jsx      5-phase teaching progress bar
            ├── Markdown.jsx            Custom markdown → React renderer
            └── problems.js             Problem definitions (data)
```

## Server

### `server/index.js`

The backend is a single Express server with one endpoint.

**System Prompt** — A large prompt injected as Claude's `system` message that defines the tutoring persona:

- Work *with* the student, not *for* them
- Follow a 5-phase structure: Understand → Pattern → Plan → Implement → Verify
- Use questions like "What would happen if...?" to guide discovery
- Adapt difficulty based on student confidence
- Respond in Markdown with `python` code blocks

**`POST /api/chat`** — The only endpoint:

- **Request:** `{ messages: [{ role, content }, ...] }` — full conversation history
- **Response:** `{ text: "..." }` — Claude's Markdown-formatted tutoring response
- **Error:** `{ error: "..." }` with status 500
- Uses `@anthropic-ai/sdk` to call `claude-sonnet-4-20250514` with `max_tokens: 1024`
- The `ANTHROPIC_API_KEY` is read from the environment (never exposed to the client)

### Environment Variables

| Variable           | Required | Default | Description              |
| ------------------ | -------- | ------- | ------------------------ |
| `ANTHROPIC_API_KEY`| Yes      | —       | Your Anthropic API key   |
| `PORT`             | No       | `3001`  | Server port              |

## Client

### `client/vite.config.js`

- Runs the dev server on port **5173**
- Proxies all `/api` requests to `http://localhost:3001` so the client can call the backend without CORS issues during development

### `client/src/main.jsx`

Standard React 18 entry point — renders `<PythonTutor />` into `#root` with StrictMode.

### `client/src/components/PythonTutor.jsx`

The main component that manages the entire application. It has **two views**:

#### 1. Problem Picker (`showProblems === true`)

- Displays a header with the "Py" logo and "Python Practice Lab" title
- Renders a responsive grid of **problem cards** from `problems.js`
  - Each card shows title, difficulty badge (color-coded green/orange/red), description, and tags
  - Hover effects: border highlight, lift, shadow
- Provides a **custom problem textarea** where students can describe their own problem
- Clicking a card or pressing "Start →" calls `startProblem()` / `startCustomProblem()`

#### 2. Chat Session (`showProblems === false`)

- **Top bar:** Problem title, difficulty badge, `PhaseIndicator`, and "New Problem" button
- **Messages area:** Scrollable list of user (right-aligned, blue avatar) and tutor (left-aligned, orange avatar) messages, each rendered through `renderMarkdown()`
- **Loading indicator:** Three pulsing orange dots while awaiting a response
- **Input bar:** Textarea (Enter to send, Shift+Enter for newline) with a send button
- **Quick replies:** Four suggestion chips ("I'm not sure where to start", "Can you give me a hint?", "Let me try implementing it", "Can we check edge cases?")

**State:**

| State             | Type     | Purpose                                 |
| ----------------- | -------- | --------------------------------------- |
| `messages`        | array    | Conversation history `[{ role, content }]` |
| `input`           | string   | Current textarea value                  |
| `loading`         | boolean  | True while waiting for API response     |
| `phase`           | string   | Current teaching phase key              |
| `selectedProblem` | object   | The active problem `{ title, difficulty, description }` |
| `showProblems`    | boolean  | Toggle between picker and chat views    |
| `customProblem`   | string   | Text from the custom problem textarea   |

**Key functions:**

- `sendMessage(text)` — Appends user message, calls `POST /api/chat` with full history, appends assistant response, updates phase
- `detectPhase(text)` — Keyword-based heuristic that scans the response to set the phase indicator (e.g., seeing `` ```python `` → "implement")
- `startProblem(problem)` — Resets state, selects the problem, sends an initial prompt to Claude
- `resetSession()` — Clears everything and returns to the problem picker

### `client/src/components/PhaseIndicator.jsx`

Renders a horizontal progress bar of 5 teaching phases:

| Phase       | Icon | Meaning                            |
| ----------- | ---- | ---------------------------------- |
| Understand  | 🔍   | Restate the problem in plain terms |
| Pattern     | 🧩   | Identify relevant concept/pattern  |
| Plan        | 📐   | Break solution into logical steps  |
| Implement   | ⚡   | Write code incrementally           |
| Verify      | ✓    | Test and discuss edge cases        |

Visual states: **active** (orange gradient), **completed** (dark bg, orange text), **future** (transparent, gray text). Phases are connected by thin lines that turn orange as they're completed.

### `client/src/components/Markdown.jsx`

A custom Markdown-to-React renderer tailored for tutoring output. Exports a single function: `renderMarkdown(text)`.

**Block-level parsing:**

- Fenced code blocks (`` ```lang ... ``` ``) → styled `<pre><code>` with a language badge
- Headings (`#`, `##`, `###`) → `<h2>`, `<h3>`, `<h4>`
- Unordered lists (`- ` / `* `) → items with orange `→` bullets
- Ordered lists (`1. `) → items with orange numbered circles
- Empty lines → vertical spacers
- Paragraphs → `<p>` elements

**Inline parsing** (`renderInline`):

- `**bold**` → `<strong>` (light color)
- `` `code` `` → `<code>` (orange on dark background, JetBrains Mono)
- `_italic_` → `<em>` (muted color)

### `client/src/components/problems.js`

Exports `EXAMPLE_PROBLEMS`, an array of 6 problem objects:

| #  | Title                | Difficulty | Tags                              |
| -- | -------------------- | ---------- | --------------------------------- |
| 1  | Two Sum              | Easy       | Hash Map, Arrays                  |
| 2  | Palindrome Check     | Easy       | Strings, Two Pointers             |
| 3  | FizzBuzz Variants    | Easy       | Loops, Dictionaries               |
| 4  | Binary Search        | Medium     | Search, Recursion                 |
| 5  | Linked List Reversal | Medium     | Linked Lists, Pointers            |
| 6  | LRU Cache            | Hard       | Hash Map, Doubly Linked List, Design |

Each object has: `title`, `difficulty`, `description`, `tags`.

## Data Flow

```
User clicks problem card
        │
        ▼
startProblem() builds initial prompt
        │
        ▼
sendMessage() appends user msg to state
        │
        ▼
POST /api/chat  ──►  Express server
{ messages }          │
                      ▼
                Anthropic SDK
                claude-sonnet-4
                (system prompt injected)
                      │
                      ▼
              { text: "..." }  ◄── Claude response
        │
        ▼
detectPhase() updates phase indicator
        │
        ▼
renderMarkdown() renders response in chat
```

## Running the App

```bash
# Install all dependencies
npm run install:all

# Set up your API key
cp server/.env.example server/.env
# Edit server/.env and add your ANTHROPIC_API_KEY

# Start both server and client
npm run dev
# Server → http://localhost:3001
# Client → http://localhost:5173
```

### Individual services

```bash
npm run dev:server    # Express with --watch (port 3001)
npm run dev:client    # Vite dev server (port 5173)
```

### Production build

```bash
cd client && npm run build    # Outputs to client/dist/
```
