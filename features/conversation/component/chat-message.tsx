"use client";

import { isTextUIPart, type UIMessage } from "ai";
import type { ChatStatus } from "ai";
import { useUser } from "@clerk/nextjs";
import type { ReactNode } from "react";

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

/** Extracts plain text from a `UIMessage` by joining all text parts. */
function getMessageText(message: UIMessage) {
    return message.parts
        .filter(isTextUIPart)
        .map((part) => part.text)
        .join("");
}

type ChatMessagesProps = {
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

/**
 * Renders the conversation message list with avatars, markdown responses, and a loading indicator.
 */
export function ChatMessages({ messages, status }: ChatMessagesProps) {
    const { user } = useUser();

    const isWaiting =
        status !== "ready" &&
        messages.at(-1)?.role === "user";

    return (
        <Conversation>
            <ConversationContent className="py-8">
                {messages.map((message) => {
                    const isUser = message.role === "user";

                    return (
                        <MessageRow
                            key={message.id}
                            isUser={isUser}
                            avatarSrc={isUser ? user?.imageUrl : undefined}
                            avatarName={isUser ? user?.fullName ?? "You" : "AI"}
                        >
                            <Message from={message.role} className="ml-0 max-w-full">
                                <MessageContent>
                                    <MessageResponse>{getMessageText(message)}</MessageResponse>
                                </MessageContent>
                            </Message>
                        </MessageRow>
                    );
                })}

                {isWaiting ? (
                    <MessageRow isUser={false} avatarName="AI">
                        <Message from="assistant" className="ml-0 max-w-full">
                            <MessageContent>
                                <Loader />
                            </MessageContent>
                        </Message>
                    </MessageRow>
                ) : null}
            </ConversationContent>

            <ConversationScrollButton />
        </Conversation>
    );
}