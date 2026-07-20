"use client"

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { UserButton } from "@clerk/nextjs"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    NoteEditIcon,
    MoreHorizontalIcon,
    PencilEdit02Icon,
    PinIcon,
    PinOffIcon,
    Archive02Icon,
    Delete02Icon,
} from "@hugeicons/core-free-icons"
import { useParams, useRouter } from "next/navigation"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "@/components/theme-toggle"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    useConversations,
    useCreateConversation,
    useDeleteConversation,
    useUpdateConversation,
} from "@/features/conversation/hook/use-conversation"
import Image from "next/image"

type Conversation = NonNullable<ReturnType<typeof useConversations>["data"]>[number];

interface ConversationRowProps {
    conversation: Conversation;
    isActive: boolean;
    isRenaming: boolean;
    renameValue: string;
    renamePending: boolean;
    actionPending: boolean;
    onNavigate: (id: string) => void;
    onRenameChange: (value: string) => void;
    onRenameCommit: () => void;
    onRenameCancel: () => void;
    onStartRename: (id: string, title: string) => void;
    onTogglePin: (id: string, isPinned?: boolean) => void;
    onArchive: (id: string) => void;
    onDelete: (id: string, title: string) => void;
}

const ConversationRow = memo(function ConversationRow({
    conversation,
    isActive,
    isRenaming,
    renameValue,
    renamePending,
    actionPending,
    onNavigate,
    onRenameChange,
    onRenameCommit,
    onRenameCancel,
    onStartRename,
    onTogglePin,
    onArchive,
    onDelete,
}: ConversationRowProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isRenaming) {
            inputRef.current?.select();
        }
    }, [isRenaming]);

    if (isRenaming) {
        return (
            <SidebarMenuItem>
                <Input
                    ref={inputRef}
                    value={renameValue}
                    disabled={renamePending}
                    onChange={(e) => onRenameChange(e.target.value)}
                    onBlur={onRenameCommit}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            onRenameCommit();
                        }
                        if (e.key === "Escape") {
                            e.preventDefault();
                            onRenameCancel();
                        }
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="h-8 px-2 text-sm"
                />
            </SidebarMenuItem>
        );
    }

    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                onClick={() => onNavigate(conversation.id)}
                className="justify-start"
                isActive={isActive}
            >
                <span className="truncate">{conversation.title}</span>
            </SidebarMenuButton>

            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <SidebarMenuAction
                            showOnHover
                            aria-label="Conversation options"
                            onClick={(e) => e.stopPropagation()}
                        />
                    }
                >
                    <HugeiconsIcon icon={MoreHorizontalIcon} size={16} strokeWidth={2} />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start">
                    <DropdownMenuItem
                        onClick={() => onStartRename(conversation.id, conversation.title)}
                    >
                        <HugeiconsIcon icon={PencilEdit02Icon} size={16} strokeWidth={2} />
                        Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        disabled={actionPending}
                        onClick={() => onTogglePin(conversation.id, conversation.isPinned)}
                    >
                        <HugeiconsIcon
                            icon={conversation.isPinned ? PinOffIcon : PinIcon}
                            size={16}
                            strokeWidth={2}
                        />
                        {conversation.isPinned ? "Unpin" : "Pin"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        disabled={actionPending}
                        onClick={() => onArchive(conversation.id)}
                    >
                        <HugeiconsIcon icon={Archive02Icon} size={16} strokeWidth={2} />
                        Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        variant="destructive"
                        disabled={actionPending}
                        onClick={() => onDelete(conversation.id, conversation.title)}
                    >
                        <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={2} />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    );
});

export function AppSidebar() {
    const router = useRouter();
    const params = useParams<{ id?: string }>();
    const activeId = params?.id;

    const { data: conversations = [], isLoading } = useConversations();
    const createConversation = useCreateConversation();
    const updateConversation = useUpdateConversation();
    const deleteConversation = useDeleteConversation(activeId);

    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [renameValue, setRenameValue] = useState("");

    // Guards against Enter-then-blur double-commits and Escape-then-blur
    // re-committing a stale value (blur fires after the keydown handler
    // unmounts the input, using that render's closure).
    const renameOriginalRef = useRef("");
    const renameHandledRef = useRef(true);

    const handleStartRename = useCallback((id: string, currentTitle: string) => {
        renameOriginalRef.current = currentTitle;
        renameHandledRef.current = false;
        setRenamingId(id);
        setRenameValue(currentTitle);
    }, []);

    const handleRenameCommit = useCallback(() => {
        if (renameHandledRef.current) return;
        renameHandledRef.current = true;

        const trimmed = renameValue.trim();
        if (renamingId && trimmed && trimmed !== renameOriginalRef.current) {
            updateConversation.mutate({ id: renamingId, title: trimmed });
        }
        setRenamingId(null);
    }, [renamingId, renameValue, updateConversation]);

    const handleRenameCancel = useCallback(() => {
        if (renameHandledRef.current) return;
        renameHandledRef.current = true;
        setRenamingId(null);
        setRenameValue("");
    }, []);

    const handleTogglePin = useCallback((id: string, isPinned?: boolean) => {
        updateConversation.mutate({ id, isPinned: !isPinned });
    }, [updateConversation]);

    const handleArchive = useCallback((id: string) => {
        updateConversation.mutate({ id, isArchived: true });
    }, [updateConversation]);

    const handleDelete = useCallback((id: string, title: string) => {
        if (window.confirm(`Delete "${title}"? This can't be undone.`)) {
            deleteConversation.mutate(id);
        }
    }, [deleteConversation]);

    const handleNavigate = useCallback((id: string) => {
        router.push(`/c/${id}`);
    }, [router]);

    const { pinned, unpinned } = useMemo(() => {
        const visible = conversations.filter((c) => !c.isArchived);
        return {
            pinned: visible.filter((c) => c.isPinned),
            unpinned: visible.filter((c) => !c.isPinned),
        };
    }, [conversations]);

    const actionPending = updateConversation.isPending || deleteConversation.isPending;

    const renderRow = (conversation: Conversation) => (
        <ConversationRow
            key={conversation.id}
            conversation={conversation}
            isActive={activeId === conversation.id}
            isRenaming={renamingId === conversation.id}
            renameValue={renameValue}
            renamePending={updateConversation.isPending}
            actionPending={actionPending}
            onNavigate={handleNavigate}
            onRenameChange={setRenameValue}
            onRenameCommit={handleRenameCommit}
            onRenameCancel={handleRenameCancel}
            onStartRename={handleStartRename}
            onTogglePin={handleTogglePin}
            onArchive={handleArchive}
            onDelete={handleDelete}
        />
    );

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <div className="flex items-center justify-between group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:gap-4">

                    <Image
                        src="/logo.png"
                        alt="ChaiGPT"
                        width={40}
                        height={40}
                        className="h-10 w-10 shrink-0"
                    />

                    <span className="font-heading text-base font-semibold tracking-tight group-data-[state=collapsed]:hidden">
                        chai<span className="text-primary">GPT</span>
                    </span>
                    <div className="flex items-center group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:gap-2">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label="New chat"
                                        onClick={() => createConversation.mutate("New Chat")}
                                    />
                                }
                            >
                                <HugeiconsIcon icon={NoteEditIcon} strokeWidth={2} />
                            </TooltipTrigger>
                            <TooltipContent side="right">New chat</TooltipContent>
                        </Tooltip>
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent>
                {pinned.length > 0 && (
                    <SidebarGroup className="group-data-[state=collapsed]:hidden">
                        <SidebarGroupLabel>Pinned</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {pinned.map(renderRow)}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}

                <SidebarGroup className="group-data-[state=collapsed]:hidden">
                    <SidebarGroupLabel>Conversations</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {isLoading && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton disabled>Loading…</SidebarMenuButton>
                                </SidebarMenuItem>
                            )}

                            {!isLoading && unpinned.length === 0 && pinned.length === 0 && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton disabled>No conversations yet</SidebarMenuButton>
                                </SidebarMenuItem>
                            )}

                            {!isLoading && unpinned.map(renderRow)}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <div className="flex items-center justify-between group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:gap-3 group-data-[state=collapsed]:py-1" suppressHydrationWarning>
                    <UserButton
                        appearance={{
                            elements: {
                                avatarBox: "size-7",
                            },
                        }}
                    />
                    <ThemeToggle />
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}