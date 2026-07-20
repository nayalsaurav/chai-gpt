"use server";

import { requireUser } from "@/features/auth/action/require-auth";
import { prisma } from "@/lib/db";

export async function startNewChat() {
    const user = await requireUser();

    const existingConversation = await prisma.conversation.findFirst({
        where: {
            userId: user.id,
            title: "New Chat",
            messages: {
                none: {},
            },
        },
        orderBy: {
            updatedAt: "desc",
        },
        select: {
            id: true,
        },
    });

    if (existingConversation) {
        return existingConversation.id;
    }

    const conversation = await prisma.conversation.create({
        data: {
            userId: user.id,
            title: "New Chat",
        },
        select: {
            id: true,
        },
    });

    return conversation.id;
}