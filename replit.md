# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Anime-themed Hindi-to-Japanese language learning mobile app (Expo) with AI assistance.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile**: Expo (expo-router, React Native)
- **AI**: OpenAI via Replit AI Integrations (TTS with `nova` voice, streaming chat)

## Artifacts

- `artifacts/anime-hindi-japanese` — Expo mobile app "Nihongo Dojo"
- `artifacts/api-server` — Express API server (TTS + AI chat endpoints)

## App Features

- **Flashcards** — flip cards to learn 35+ Hindi/Japanese vocabulary pairs with category filtering
- **Vocabulary Test** — 10-question quiz with Hindi→Japanese and Japanese→Hindi modes
- **Grammar Guide** — 6 lessons covering sentence structure, particles, verb forms, adjectives, and questions with Hindi comparisons
- **Reading Notes** — full CRUD note-taking with AsyncStorage persistence
- **AI Sensei** — streaming chat with Hana (anime fox sensei character), TTS via OpenAI `nova` voice

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## API Routes

- `POST /api/ai/tts` — text-to-speech (OpenAI nova voice), returns audio/mpeg
- `POST /api/ai/chat` — streaming SSE chat with gpt-5.2

## Design

- Pink/purple anime theme (`#e91e8c` primary)
- Nunito font
- Animated sakura petals on home screen
- Flip card animations for vocabulary
- Cute AI mascot (fox spirit)
