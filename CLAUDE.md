# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start development server (http://localhost:3000)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
```

No test framework is configured — there are no test commands.

## Environment Setup

Required variables in `.env.local`:
```
OPENAI_API_KEY=...            # Required for OpenAI provider
AUTH_SECRET=...               # Required for JWT signing
OLLAMA_BASE_URL=...           # Optional, defaults to http://localhost:11434

# Seed users (email + password required for Admin; others have defaults)
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
ADMIN_NAME=Admin              # Optional, defaults to "Admin"
ADMIN_ROLE=Admin              # Optional, defaults to "Admin"

MANAGER_EMAIL=manager@example.com
MANAGER_PASSWORD=manager
MANAGER_NAME=Manager          # Optional
MANAGER_ROLE=Manager          # Optional

DEVELOPER_EMAIL=developer@example.com
DEVELOPER_PASSWORD=developer
DEVELOPER_NAME=Developer      # Optional
DEVELOPER_ROLE=Developer      # Optional

QA_EMAIL=qa@example.com
QA_PASSWORD=qa
QA_NAME=QA Engineer           # Optional
QA_ROLE=QA                    # Optional
```

## Architecture

**Next.js 15 App Router** full-stack app that generates structured test cases from requirements using AI.

### Key Architectural Decisions

**AI Generation** (`src/lib/openai.ts`, `src/lib/prompts.ts`): Uses Vercel AI SDK's `generateObject()` with Zod schemas — returns validated JSON rather than streaming text. Supports both OpenAI and Ollama (via OpenAI-compatible API at Ollama's `/v1` endpoint). The `getModel()` dispatcher in `openai.ts` routes to the correct provider.

**File-Based Storage** (`src/lib/storage.ts`): All test cases are stored in `data/test-cases.json`. No database. API routes use `export const dynamic = "force-dynamic"` to prevent Next.js caching.

**Auth** (`src/middleware.ts`, `src/lib/auth.ts`): JWT in HTTP-only `auth-token` cookie (7-day expiry, signed with `AUTH_SECRET`). Middleware enforces role-based access — `/generate` requires QA or Admin role. Users defined in `src/lib/users.ts` with bcrypt-hashed passwords.

**Validation** (`src/lib/schemas.ts`): Zod schemas shared between client and server for request validation and AI response parsing.

### API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/generate` | POST | Generate test cases (OpenAI or Ollama) |
| `/api/test-cases` | GET, POST | List/filter or save test cases |
| `/api/test-cases/[id]` | GET, PUT, DELETE | CRUD on individual test case |
| `/api/parse-file` | POST | Parse .txt/.csv/.xlsx to extract user stories |
| `/api/models` | GET | Auto-detect available Ollama models |
| `/api/export` | GET | Export as `?format=csv\|xlsx\|json` |
| `/api/auth/login` | POST | Authenticate and set JWT cookie |
| `/api/auth/logout` | POST | Clear auth cookie |

### Core Types (`src/types/index.ts`)

`TestCase`, `User`, `Session`, and enums for `Role`, `Priority`, `TestType`, `Status`.

### UI Components

shadcn/ui components live in `src/components/ui/` (copy-paste, not a package dependency). Feature components (`test-case-form.tsx`, `file-upload-form.tsx`, `model-picker.tsx`, `test-case-table.tsx`, `export-dialog.tsx`) wrap shadcn primitives. Path alias `@/*` maps to `src/`.
