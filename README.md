# Python Practice Lab

An AI-powered collaborative coding tutor that helps students work through Python programming problems step by step. Instead of giving answers directly, it guides learners through a structured thinking process — building real understanding.

Powered by Claude (Anthropic API).

## How It Works

1. **Pick a problem** — choose from 6 built-in challenges (Two Sum, Palindrome Check, FizzBuzz, Binary Search, Linked List Reversal, LRU Cache) or describe your own.
2. **Work through it together** — the tutor follows a 5-phase approach:
   - **Understand** — restate the problem in plain language
   - **Pattern** — identify which programming concept applies
   - **Plan** — break the solution into logical steps
   - **Implement** — write Python code incrementally with explanations
   - **Verify** — test mentally and discuss edge cases
3. **Stay in the driver's seat** — use quick replies like "Give me a hint" or "Let me try implementing it" to control the pace.

## Project Structure

```
python-coding-tutor/
├── server/          Express API that talks to Claude
│   ├── index.js     POST /api/chat endpoint
│   └── .env         Your ANTHROPIC_API_KEY (not committed)
└── client/          React + Vite frontend
    └── src/
        └── components/
            ├── PythonTutor.jsx      Main app (problem picker + chat)
            ├── PhaseIndicator.jsx   5-phase progress bar
            ├── Markdown.jsx         Renders Claude's markdown responses
            └── problems.js          Problem definitions
```

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Setup

```bash
# Install dependencies for both server and client
npm run install:all

# Configure your API key
cp server/.env.example server/.env
# Edit server/.env and set ANTHROPIC_API_KEY=sk-ant-...

# Start both server and client
npm run dev
```

The client runs at **http://localhost:5173** and proxies API requests to the server on port 3001.

### Run individually

```bash
npm run dev:server    # Express server with auto-reload (port 3001)
npm run dev:client    # Vite dev server (port 5173)
```

## Tech Stack

- **Frontend:** React 18, Vite
- **Backend:** Express.js
- **AI:** Anthropic Claude API (claude-sonnet-4-20250514)
