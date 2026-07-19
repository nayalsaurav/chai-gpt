"use client"
import { ClerkProvider } from "@clerk/nextjs";
import { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip"
export function Providers({ children }: { children: ReactNode }) {
    return (
        <ClerkProvider afterSignOutUrl="/">
            <TooltipProvider>{children}</TooltipProvider>
        </ClerkProvider>
    )
} 