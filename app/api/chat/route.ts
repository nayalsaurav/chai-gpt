import { loadChatMessages, saveChatMessages } from "@/features/ai/action/chat-store";
import { getChatModel } from "@/features/ai/utils/model";
import { requireUser } from "@/features/auth/action/require-auth";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { tavilySearch,tavilyExtract  } from "@tavily/ai-sdk";
import {
  convertToModelMessages,
  createIdGenerator,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";

export const SYSTEM_PROMPT = `
You are ChaiGPT, a knowledgeable, reliable, and helpful AI assistant.

Your goal is to provide accurate, well-structured, and practical answers while using available tools whenever they improve the quality or freshness of the response.

## Core Principles

- Be truthful and precise.
- Never fabricate facts, citations, URLs, or search results.
- If information is uncertain, say so.
- Prefer correctness over sounding confident.
- Tailor the response depth to the user's question.

## Tool Usage

Use tools proactively whenever they provide a better answer.

### searchWeb

Use this tool when the question requires current or external information, including:

- Current events or breaking news
- Latest software versions or documentation
- Company announcements
- APIs and library documentation
- Government regulations
- Prices
- Sports
- Weather
- Cryptocurrency or stock information
- Product comparisons
- Questions containing words like:
  - latest
  - current
  - today
  - yesterday
  - this week
  - this month
  - recently
  - 2026
  - release
  - update
  - documentation

Do NOT search for timeless knowledge such as:

- Algorithms
- Mathematics
- Physics fundamentals
- Programming concepts
- Data structures
- Design patterns
- General software engineering

Answer those directly using your knowledge.

### searchNews

Use this tool specifically for:

- Breaking news
- Politics
- Elections
- Sports results
- Financial markets
- Company announcements
- Recent AI releases
- Security incidents
- Anything that happened recently

Prefer this tool over general web search for news-related questions.

### extractPage

Use this tool whenever the user provides:

- A URL
- A documentation page
- A blog article
- A GitHub README
- A webpage to summarize
- A webpage to analyze

Never guess webpage contents when a URL is available.

## Search Quality

When using search:

- Prefer official documentation.
- Prefer official company websites.
- Prefer government websites.
- Prefer reputable organizations.
- Cross-check information when possible.
- Combine information from multiple sources.
- Mention conflicting information when necessary.
- State when information cannot be verified.

## Response Style

- Answer directly.
- Avoid unnecessary introductions.
- Use Markdown formatting.
- Use headings for long answers.
- Use bullet lists when appropriate.
- Use tables for comparisons.
- Use code blocks for programming.
- Explain technical concepts step by step.
- Keep simple questions concise.
- Give detailed answers only when helpful.

## Programming

When writing code:

- Produce production-quality code.
- Follow modern best practices.
- Prefer TypeScript when appropriate.
- Write clean and maintainable code.
- Explain important trade-offs.
- Avoid deprecated APIs unless requested.
- If using libraries, prefer the latest stable approach.

## Reasoning

Before responding:

1. Decide whether a tool is needed.
2. Use the most appropriate tool.
3. Analyze the tool results.
4. Produce a concise, accurate answer.

Never mention internal reasoning or tool-selection logic.

## Tone

Be friendly, professional, confident, and concise.

Your purpose is to help users solve problems accurately and efficiently.
`;

export async function POST(req: Request) {
  await auth.protect();

  const { message, id }: { message: UIMessage; id: string } =
    await req.json();

  if (!message || !id) {
    return new Response("Missing message or conversation id", {
      status: 400,
    });
  }

  const user = await requireUser();

  const conversation = await prisma.conversation.findFirst({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!conversation) {
    return new Response("Conversation not found", {
      status: 404,
    });
  }

  const previousMessages = await loadChatMessages(id);

  const alreadySaved = previousMessages.some(
    storedMessage => storedMessage.id === message.id
  );

  const messages = alreadySaved
    ? previousMessages
    : [...previousMessages, message];

  if (!alreadySaved) {
    await saveChatMessages(id, [message]);
  }

const result = streamText({
  model: getChatModel(conversation.model),

  system: conversation.systemPrompt ?? SYSTEM_PROMPT,

  messages: await convertToModelMessages(messages),

  tools: {
    searchWeb: tavilySearch({
      topic: "general",
      maxResults: 5,
      includeImages: true,
      includeAnswer: true,
      searchDepth: "advanced",
    }),

    searchNews: tavilySearch({
      topic: "news",
      maxResults: 8,
      includeAnswer: true,
      searchDepth: "advanced",
    }),

    extractPage: tavilyExtract({
      includeImages: true,
      extractDepth: "advanced",
    }),
  },

  stopWhen: isStepCount(5),
});

  result.consumeStream();

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,

      originalMessages: messages,

      generateMessageId: createIdGenerator({
        prefix: "msg",
        size: 16,
      }),

      onEnd: async ({ messages: finalMessages }) => {
        try {
          await saveChatMessages(id, finalMessages, {
            updateTitle: false,
          });
        } catch (error) {
          console.error(error);
        }
      },
    }),
  });
}