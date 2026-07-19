"use server";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";

export async function startNewChat() {
    const { userId } = await auth.protect();

    const conversation = await prisma.conversation.create({
        data: {
            userId,
            title: "New Chat"
        }
    });

    return conversation.id;
}