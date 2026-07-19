# ChaiGPT Streaming App ☕️
### GenAI with JS (2026)

ChaiGPT is a ChatGPT-like streaming chat application featuring autonomous AI web search (tool calling) and multi-track conversation branching.

---

## 🚀 Live Demo & Links
- **Live URL:** [https://chaigpt.nayalsaurav.in](https://chaigpt.nayalsaurav.in)
- **GitHub Repository:** [https://github.com/nayalsaurav/chai-gpt](https://github.com/nayalsaurav/chai-gpt)
- **Demo Video:** *[Insert Demo Video Link]*

---

## 🛠️ Technology Stack
- **Frontend/Backend:** Next.js 16.2.6 (App Router), React 19.2.4, Tailwind CSS v4, shadcn/ui
- **AI SDK:** Vercel AI SDK Core & React Hooks (`ai` v7.0.31, `@ai-sdk/react` v4.0.34)
- **LLM Endpoint:** OpenRouter Client Integration (default: `gpt-4o-mini`)
- **Web Search:** Tavily Search & Extract SDK (`@tavily/ai-sdk` v0.5.0)
- **Database & Auth:** Neon Serverless PostgreSQL + Prisma ORM (v7.8.0), Clerk Authentication (v7.5.20)
- **Cache Management:** TanStack React Query (v5.101.2)
- **Package Manager:** Bun

---

## 💡 Features & Implementation

### Phase 1: Real-Time Web Search (AI Tools)
- **Tool Integration:** Uses Tavily search (`searchWeb`, `searchNews`) and extraction (`extractPage`) in `app/api/chat/route.ts`.
- **Dynamic Invocation:** LLM autonomously decides when to trigger search via Vercel AI SDK `tools` config based on prompt guidelines.
- **Streaming response:** Streams tool executions and results back in real-time.
- **Persistence:** Tool calls and search outputs are saved as JSON parts within the database using `saveChatMessages` in `chat-store.tsx`.

### Phase 2: Conversational Branching
- **Database Schema:** Messages implement a self-referencing tree relation (`parentId` pointing to parent `Message` in `schema.prisma`).
- **Branch Selector UI:** Multi-branch navigation components (`MessageBranch`, `MessageBranchContent`, `MessageBranchSelector`) in `components/ai-elements/message.tsx` allow sliding between message pathways.
- **Conversation Management:** AppSidebar supports conversation renaming, pinning, archiving, and deletion via server actions.

---

## 🗄️ Database Schema (ERD)

```mermaid
erDiagram
    User ||--o{ Conversation : owns
    Conversation ||--o{ Message : contains
    Message }o--o| Message : "branching (parentId)"
```

---

## 📁 Project Structure
- `app/` - Next.js App Router endpoints, pages, and `api/chat/route.ts` API.
- `features/` - Domain-specific logic (`ai` model/storage, `auth`, `conversation` sidebar/actions, `messages` CRUD & branching).
- `components/` - Global primitives (shadcn UI) and custom elements (`ai-elements` for prompt inputs/branches/loaders).
- `lib/` - Prisma client instantiation (`db.ts`) and global config.

---

## 🔧 Environment Configuration (`.env`)
```env
DATABASE_URL="postgresql://..."
OPENROUTER_API_KEY="sk-or-v1-..."
TAVILY_API_KEY="tvly-..."
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
```

---

## ⚡ Getting Started

1. **Install Dependencies:**
   ```bash
   bun install
   ```
2. **Setup Database:**
   ```bash
   bunx prisma db push
   ```
3. **Run Dev Server:**
   ```bash
   bun run dev
   ```
   *Access at [http://localhost:3000](http://localhost:3000)*
