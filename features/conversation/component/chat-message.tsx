"use client";

import { isTextUIPart, type UIMessage } from "ai";
import type { ChatStatus } from "ai";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { GitBranchPlus } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
    Conversation,
    ConversationContent,
    ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
    Message,
    MessageAvatar,
    MessageContent,
    MessageResponse,
} from "@/components/ai-elements/message";
import { Loader } from "@/components/ai-elements/loader";
import { cn } from "@/lib/utils";
import { createBranchConversation } from "../action/conversation-action";

/** Extracts plain text from a `UIMessage` by joining all text parts. */
function getMessageText(message: UIMessage) {
    return message.parts
        .filter(isTextUIPart)
        .map((part) => part.text)
        .join("");
}

type ChatMessagesProps = {
    conversationId: string;
    messages: UIMessage[];
    status: ChatStatus;
};

function MessageRow({
    isUser,
    avatarSrc,
    avatarName,
    children,
}: {
    isUser: boolean;
    avatarSrc?: string;
    avatarName: string;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                "flex w-fit max-w-[95%] items-end gap-2",
                isUser ? "ml-auto flex-row-reverse" : "mr-auto"
            )}
        >
            <MessageAvatar src={avatarSrc} name={avatarName} />
            {children}
        </div>
    );
}

export function ChatMessages({
    conversationId,
    messages,
    status,
}: ChatMessagesProps) {
    const { user } = useUser();
    const router = useRouter();

    const isWaiting =
        status !== "ready" &&
        messages.at(-1)?.role === "user";

    async function handleBranch(messageId: string) {
        try {
            const branch = await createBranchConversation(
                conversationId,
                messageId
            );

            router.push(`/c/${branch.id}`);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <Conversation>
            <ConversationContent className="py-8">
                {messages.map((message) => {
                    const isUser = message.role === "user";

                    return (
                        <MessageRow
                            key={message.id}
                            isUser={isUser}
                            avatarSrc={isUser ? user?.imageUrl : '/logo.png'}
                            avatarName={isUser ? user?.fullName ?? "You" : "AI"}
                        >
                            <Message
                                from={message.role}
                                className="group ml-0 max-w-full"
                            >
                                <MessageContent>
                                    <MessageResponse>
                                        {getMessageText(message)}
                                    </MessageResponse>

                                    {message.role === "assistant" && (
                                        <div className="mt-2 flex justify-end">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
                                                onClick={() =>
                                                    handleBranch(message.id)
                                                }
                                            >
                                                <GitBranchPlus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}
                                </MessageContent>
                            </Message>
                        </MessageRow>
                    );
                })}

                {isWaiting && (
                    <MessageRow isUser={false} avatarName="AI">
                        <Message
                            from="assistant"
                            className="ml-0 max-w-full"
                        >
                            <MessageContent>
                                <Loader />
                            </MessageContent>
                        </Message>
                    </MessageRow>
                )}
            </ConversationContent>

            <ConversationScrollButton />
        </Conversation>
    );
}