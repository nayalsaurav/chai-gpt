# ChaiGPT Streaming App ☕️

### GenAI with JS (2026)

ChaiGPT is a ChatGPT-like streaming AI chat application featuring autonomous web search through tool calling and multi-track conversation branching. It provides real-time streaming responses, persistent chat history, and an intuitive branching interface for exploring multiple conversation paths.

---

## 🚀 Live Demo & Links

- **Live Demo:** https://chaigpt.nayalsaurav.in
- **GitHub Repository:** https://github.com/nayalsaurav/chai-gpt
- **Demo Video :** [ link ](https://res.cloudinary.com/dcoqmeswp/video/upload/v1784648268/fkkqp11j31jekvsk1gyr.mp4)

---

## ✨ Features

- AI-powered streaming chat interface
- Autonomous web search using AI tool calling
- Real-time streaming responses
- Multi-track conversation branching
- Persistent chat history
- Conversation management
  - Rename conversations
  - Pin conversations
  - Archive conversations
  - Delete conversations
- Markdown rendering
- Authentication with Clerk
- Responsive UI
- Dark & Light mode

---

## 🛠 Tech Stack

### Frontend

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4

### AI

- Vercel AI SDK
- OpenRouter
- GPT-4o Mini
- Tavily Search API

### Backend

- Next.js Route Handlers
- Server Actions

### Database

- PostgreSQL (Neon)
- Prisma ORM

### Authentication

- Clerk

### State Management

- TanStack React Query

### Package Manager

- Bun

---

## 🤖 AI Capabilities

### Autonomous Web Search

The AI can automatically decide when external information is required and perform live web searches without user intervention.

Supported tools include:

- Web Search
- News Search
- Web Page Extraction

Search results are streamed back to the client and stored alongside the conversation for future reference.

---

## 🌳 Conversation Branching

ChaiGPT supports conversation branching similar to ChatGPT.

Features include:

- Create alternative conversation paths from any message
- Navigate between branches
- Preserve complete conversation history
- Store branches using a self-referencing message tree

---

## 🗄 Database Schema

```mermaid
flowchart LR
    User --> Conversation
    Conversation --> Message
    Conversation --> Conversation

    class User,Conversation,Message table;

    classDef table fill:#4F46E5,stroke:#1E1B4B,stroke-width:2px,color:#fff;
```

---

## Conversation Branching Visualization

```mermaid
flowchart LR
    C1["Conversation A"]

    M1["Message 1"]
    M2["Message 2"]
    M3["Message 3"]

    C2["Branch B"]
    C3["Branch C"]

    B1["Message 4"]
    B2["Message 5"]

    C1 --> M1
    M1 --> M2
    M2 --> M3

    M2 -. Fork .-> C2
    M3 -. Fork .-> C3

    C2 --> B1
    B1 --> B2
```

---

## ⚙️ Environment Variables

Create a `.env` file.

```env
DATABASE_URL=

OPENROUTER_API_KEY=
TAVILY_API_KEY=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/nayalsaurav/chai-gpt.git
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file and add the required API keys.

### 4. Push the database schema

```bash
bunx prisma db push
```

### 5. Start the development server

```bash
bun run dev
```

Visit:

```
http://localhost:3000
```

---

## 📦 Scripts

```bash
bun run dev      # Start development server
bun run build    # Build application
bun run start    # Start production server
bun run lint     # Run linter
```
