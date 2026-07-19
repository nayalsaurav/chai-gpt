"use client"

import { useTheme } from "next-themes"
import { UserButton } from "@clerk/nextjs"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    Moon02Icon,
    Sun03Icon,
    NoteEditIcon,
} from "@hugeicons/core-free-icons"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme()

    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                            setTheme(resolvedTheme === "dark" ? "light" : "dark")
                        }
                        aria-label="Toggle theme"
                    />
                }
            >
                <HugeiconsIcon
                    icon={resolvedTheme === "dark" ? Sun03Icon : Moon02Icon}
                    strokeWidth={2}
                />
            </TooltipTrigger>
            <TooltipContent side="top">Toggle theme</TooltipContent>
        </Tooltip>
    )
}

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon">
            {/* ── Header: Logo + New Chat ── */}
            <SidebarHeader>
                <div className="flex items-center justify-between group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:gap-4">
                    <span className="font-heading text-base font-semibold tracking-tight">
                        <span className="group-data-[state=collapsed]:hidden">
                            chai<span className="text-primary">GPT</span>
                        </span>
                        <span className="hidden group-data-[state=collapsed]:inline text-primary font-bold text-lg">
                            c
                        </span>
                    </span>
                    <div className="flex items-center gap-1 group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:gap-2">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button variant="ghost" size="icon-sm" aria-label="New chat" />
                                }
                            >
                                <HugeiconsIcon icon={NoteEditIcon} strokeWidth={2} />
                            </TooltipTrigger>
                            <TooltipContent side="right">New chat</TooltipContent>
                        </Tooltip>
                    </div>
                </div>
            </SidebarHeader>

            {/* ── Content: Conversations ── */}
            <SidebarContent>
                <SidebarGroup className="group-data-[state=collapsed]:hidden">
                    <SidebarGroupLabel>Conversations</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {/* Conversation items will be rendered here */}
                            <SidebarMenuItem>
                                <SidebarMenuButton>No conversations yet</SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* ── Footer: Theme Toggle + User ── */}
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
    )
}
