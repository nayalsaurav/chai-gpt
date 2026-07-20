"use server";

import { isTextUIPart, type UIMessage } from "ai";
import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";

function getMessageText(message: UIMessage) {
    return message.parts.filter(isTextUIPart).map((part) => part.text).join("");
}

function toUIMessageParts(
    parts: Prisma.JsonValue | null,
    content: string
): UIMessage["parts"] {
    const stored = parts as UIMessage["parts"] | null;
    if (Array.isArray(stored) && stored.length > 0) {
        return stored;
    }

    return [{ type: "text", text: content }];
}

export async function loadChatMessages(
    conversationId: string
): Promise<UIMessage[]> {

    const rows = await buildConversationHistory(conversationId);

    return rows.map((row) => ({
        id: row.id,
        role: row.role === "ASSISTANT" ? "assistant" : "user",
        parts: toUIMessageParts(row.parts, row.content),
    }));
}

type SaveChatMessagesOptions = {
    updateTitle?: boolean;
};

export async function saveChatMessages(
    conversationId: string,
    messages: UIMessage[],
    options: SaveChatMessagesOptions = {}
) {
    const { updateTitle = true } = options;

    for (const message of messages) {
        if (message.role === "system") continue;

        const content = getMessageText(message);
        const role = message.role === "assistant" ? "ASSISTANT" : "USER";

        await prisma.message.upsert({
            where: { id: message.id },
            create: {
                id: message.id,
                conversationId,
                role,
                status: "COMPLETE",
                content,
                parts: message.parts as Prisma.InputJsonValue,
            },
            update: {
                content,
                parts: message.parts as Prisma.InputJsonValue,
                status: "COMPLETE",
            },
        });
    }

    const conversation = await prisma.conversation.findUniqueOrThrow({
        where: { id: conversationId },
        select: { title: true },
    });

    const firstUser = messages.find((message) => message.role === "user");
    const firstUserText = firstUser ? getMessageText(firstUser).trim() : "";

    await prisma.conversation.update({
        where: { id: conversationId },
        data: {
            lastMessageAt: new Date(),
            title:
                updateTitle && conversation.title === "New Chat" && firstUserText
                    ? firstUserText.slice(0, 48)
                    : conversation.title,
        },
    });
}


async function buildConversationHistory(conversationId: string) {
    const chain = [];

    let current = await prisma.conversation.findUnique({
        where: { id: conversationId },
    });

    if (!current) return [];

    while (current) {
        chain.unshift(current);

        if (!current.parentConversationId) break;

        current = await prisma.conversation.findUnique({
            where: {
                id: current.parentConversationId,
            },
        });
    }

    const history = [];

    for (let i = 0; i < chain.length; i++) {
        const conversation = chain[i];

        const isLeaf = i === chain.length - 1;

        if (isLeaf) {
            const rows = await prisma.message.findMany({
                where: {
                    conversationId: conversation.id,
                },
                orderBy: {
                    createdAt: "asc",
                },
            });

            history.push(...rows);
            continue;
        }

        const nextConversation = chain[i + 1];

        const forkMessage = await prisma.message.findUnique({
            where: {
                id: nextConversation.forkedFromMessageId!,
            },
        });

        if (!forkMessage) continue;

        const rows = await prisma.message.findMany({
            where: {
                conversationId: conversation.id,
                createdAt: {
                    lte: forkMessage.createdAt,
                },
            },
            orderBy: {
                createdAt: "asc",
            },
        });

        history.push(...rows);
    }

    return history;
}